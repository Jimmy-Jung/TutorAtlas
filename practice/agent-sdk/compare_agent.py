# JunyoungJung · 2026-12-15
"""python -m pytest -vs compare_agent.py 로 두 실행기의 관찰 기록을 비교한다."""

from threading import Event

import pytest

import sdk_agent
import v3_agent
from lecture_tools import LECTURE, LectureTools


QUESTION = "방금 그 과정을 교재와 함께 설명해 줘."


@pytest.mark.parametrize("scenario, limit, reason", [
    ("강의", 1, "budget_exhausted"),
    ("강의", 2, "budget_exhausted"),
    ("강의", 3, "final"),
    ("자막 없음", 3, "no_caption"),
    ("교재 검색 실패", 3, "no_passage"),
    ("검색 권한 없음", 3, "denied"),
    ("자막 중지", 3, "cancelled"),
    ("검색 중지", 3, "cancelled"),
])
def test_same_lecture(scenario, limit, reason):
    direct = observe(v3_agent, scenario, limit)
    sdk = observe(sdk_agent, scenario, limit)
    assert direct["status"] == sdk["status"] == reason
    assert direct == sdk


def observe(agent, scenario, limit):
    # 두 실행에서 각각 새 취소 신호와 강의 도구를 만든다.
    stopped = Event()
    cancel_at = {"자막 중지": "caption", "검색 중지": "search"}.get(scenario)
    allowed = {"caption"} if scenario == "검색 권한 없음" else {"caption", "search"}
    lecture = LECTURE
    if scenario == "교재 검색 실패":
        book = LECTURE["book"]
        lecture = {**LECTURE, "book": {**book, "pages": book["pages"][:1]}}

    class Lesson(LectureTools):
        def execute(self, name, arg):
            assert name in allowed, "권한이 없는 조회가 실행됐습니다."
            if name == cancel_at:
                stopped.set()  # 요청을 보낸 뒤 결과를 받기 전에 학생이 중지한다.
            return super().execute(name, arg)

    turn = agent.run(
        QUESTION, position=756 if scenario == "자막 없음" else 755,
        limit=limit, tools=Lesson(lecture), allowed=allowed, cancelled=stopped.is_set,
    )
    print(f"\n{scenario} · {limit}회 · {agent.__name__}")
    for event in turn["events"]:
        print(event)
    print("학생 화면", turn["answer"] or "응답 없음")
    return turn
