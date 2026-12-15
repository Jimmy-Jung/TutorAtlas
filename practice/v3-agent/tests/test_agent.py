# JunyoungJung · 2026-12-15
"""공개 실행기와 학생의 대화 기록에서 도구 요청과 답변을 확인한다."""

from importlib import import_module
import os
from pathlib import Path
import sys

from fastapi.testclient import TestClient
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
agent = import_module(os.environ.get("V3_PROGRAM", "v3_agent"))
QUESTION = "방금 그 과정을 교재와 함께 설명해 줘."


def test_lecture_answer_and_sources_survive_restart(tmp_path):
    path = tmp_path / "lecture.db"
    with TestClient(agent.create_app(path)) as student:
        turn = student.post("/turns", json={"attempt_id": 7, "question": QUESTION}).json()
    assert turn["status"] == "final"
    assert turn["answer"].startswith("교재 42쪽을 보면 뿌리는 물과 무기 양분을 흡수하고, 잎은")
    assert turn["answer"].endswith("두 곳에서 말하는 양분은 어떻게 다를까요?")
    source, = turn["citations"]
    assert source["id"] == "42-1" and "유기물" in source["text"]
    requests = [e for e in turn["events"] if e["type"] == "tool_request"]
    assert [(e["id"], e["name"], e["arg"]) for e in requests] == [
        (7, "caption", 755), (8, "search", "광합성"),
    ]
    caption, passage = [e for e in turn["events"] if e["type"] == "tool_result"]
    assert caption["id"] == 7 and "잎은 양분을 만듭니다" in caption["result"]
    assert passage["id"] == 8 and passage["result"] == source
    with TestClient(agent.create_app(path)) as student:
        assert student.get("/turns").json() == [turn]


@pytest.mark.parametrize("limit, arrived, inputs, reason", [
    (1, [7], [[]], "budget_exhausted"),
    (2, [7, 8], [[], [7]], "budget_exhausted"),
    (3, [7, 8], [[], [7], [7, 8]], "final"),
])
def test_arrival_does_not_mean_the_model_has_read_it(limit, arrived, inputs, reason):
    live = []
    turn = agent.run(QUESTION, limit=limit, on_event=live.append)
    assert turn["events"] == live
    assert [e["id"] for e in live if e["type"] == "tool_result"] == arrived
    assert [e["result_ids"] for e in live if e["type"] == "model_input"] == inputs
    assert turn["calls"] == limit and turn["status"] == reason
    assert live[-1] == {"type": "stop", "status": reason}
    if limit < 3:
        assert not turn["answer"] and not turn["citations"]


def test_unknown_position_asks_for_a_clue_instead_of_searching():
    turn = agent.run(QUESTION, position=756)
    assert turn["calls"] == 2 and turn["status"] == "no_caption"
    assert "기억나는 문장" in turn["answer"] and not turn["citations"]
    assert [e["id"] for e in turn["events"] if e["type"] == "tool_request"] == [7]


def test_a_search_miss_leaves_only_the_caption():
    from lecture_tools import LECTURE, LectureTools

    # 강의에서 호흡 설명만 제공한 경우, 광합성을 검색해도 일치하는 문단이 없다.
    book = LECTURE["book"]
    tools = LectureTools({**LECTURE, "book": {**book, "pages": book["pages"][:1]}})
    turn = agent.run(QUESTION, tools=tools)
    assert turn["calls"] == 3 and turn["status"] == "no_passage"
    assert "교재에서 확인하지 못했어요" in turn["answer"]
    assert "42쪽" not in turn["answer"] and not turn["citations"]


@pytest.mark.parametrize("changes", [
    {"name": "write"}, {"id": True}, {"arg": "755"}, {"arg": 756},
    {"name": "search", "arg": " "}, {"extra": "다른 강의"},
])
def test_reject_invalid_model_requests_before_execution(changes):
    def invalid(question, position, history):
        return {"type": "tool_request", "id": 7, "name": "caption", "arg": 755, **changes}

    turn = agent.run(QUESTION, model=invalid)
    assert turn["status"] == "invalid_request" and turn["calls"] == 1
    assert not any(e["type"] == "tool_result" for e in turn["events"])


def test_permission_is_checked_again_for_the_book():
    turn = agent.run(QUESTION, allowed={"caption"})
    assert turn["status"] == "denied" and turn["calls"] == 2
    assert [e["id"] for e in turn["events"] if e["type"] == "tool_result"] == [7]
    assert not turn["citations"]


@pytest.mark.parametrize("waiting_for, number, arrived", [
    ("caption", 7, []), ("search", 8, [7]),
])
def test_cancel_during_lookup_discards_late_result(waiting_for, number, arrived):
    from threading import Event
    from lecture_tools import LectureTools

    cancelled = Event()

    class Delayed(LectureTools):
        def execute(self, name, arg):
            if name == waiting_for:
                cancelled.set()  # 요청을 보낸 뒤, 도구가 응답하기 전에 중지한다.
            return super().execute(name, arg)

    turn = agent.run(QUESTION, tools=Delayed(), cancelled=cancelled.is_set)
    assert turn["status"] == "cancelled" and not turn["answer"]
    assert turn["events"][-2] == {"type": "discarded", "id": number}
    assert [e["id"] for e in turn["events"] if e["type"] == "tool_result"] == arrived
    assert turn["calls"] == len(arrived) + 1


def test_a_new_question_can_finish_without_a_tool():
    turn = agent.run("안녕하세요!")
    assert turn["calls"] == 1 and turn["status"] == "final"
    assert not turn["citations"] and "강의" in turn["answer"]
    assert not any(e["type"] == "tool_request" for e in turn["events"])


@pytest.mark.parametrize("proposal", [
    {"type": "final"},
    {"type": "final", "answer": "99쪽에 있어요.", "citations": [{"id": "99-1"}]},
    {"type": "final", "answer": "완료!", "citations": [], "status": "cancelled"},
])
def test_model_cannot_forge_citations_or_choose_an_app_stop_reason(proposal):
    turn = agent.run(QUESTION, model=lambda *args: proposal)
    assert turn["status"] == "invalid_request"
    assert not turn["citations"] and not turn["answer"]


def test_request_ids_belong_to_the_proposal_and_cannot_be_reused():
    def repeated(question, position, history):
        return {"type": "tool_request", "id": 20, "name": "caption", "arg": position}

    turn = agent.run(QUESTION, model=repeated)
    assert turn["status"] == "invalid_request" and turn["calls"] == 2
    assert [e["id"] for e in turn["events"] if e["type"] == "tool_result"] == [20]


def test_a_model_cannot_rewrite_the_source_in_the_app_history():
    from lecture_tools import scripted

    def rewrite(question, position, history):
        if len(history) == 2:
            history[1]["result"]["text"] = "바꿔 쓴 원문"
        return scripted(question, position, history)

    turn = agent.run(QUESTION, model=rewrite)
    assert turn["status"] == "invalid_request" and not turn["citations"]
    assert "바꿔 쓴 원문" not in str(turn["events"])
