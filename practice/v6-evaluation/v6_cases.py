# JunyoungJung · 2026-12-15
"""평가 기준과 실행 자료. V5 서버와 저장된 답변은 수정하지 않는다."""

import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

from fastapi.testclient import TestClient

PRACTICE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PRACTICE / "v5-adaptive"))
from v5_adaptive import create_app
from lecture_tools import LectureTools

SCENES = json.loads((PRACTICE.parent / "content/scenarios/photosynthesis.json").read_text(encoding="utf-8"))
PASSAGES = LectureTools().passages
CASES = {
    "A1": {"question": SCENES["question"], "action": "explain", "source": "42-1"},
    "A2": {"question": "잎이 만드는 양분과 뿌리가 흡수하는 양분은 어떻게 달라?", "action": "explain", "source": "42-1"},
    "B1": {"question": SCENES["misconception"], "action": "ask", "cue": "산소량"},
    "C1": {"question": SCENES["hint"], "action": "hint"},
    "C2": {"question": "힌트 하나만 알려 줘.", "action": "hint"},
    "C3": {"question": "단서만 보고 풀어 볼게.", "action": "hint", "transfer": True},
}
ADDED = {"B2": {"question": SCENES["misconception"], "action": "review", "cue": "화살표"}}


def collect(version, variant="direct"):
    if variant not in ("direct", "indirect", "repair", "skip", "ambiguous"):
        raise ValueError(variant)
    # 조건을 바꿀 때마다 빈 DB에서 시작한다. 각 문항은 서로 다른 학생의 시도다.
    records = {}
    with TemporaryDirectory() as folder, TestClient(create_app(Path(folder) / "v6.db", delay=0)) as client:
        number = 0

        def send(learner, question, **fields):
            nonlocal number
            number += 1
            body = dict(attempt_id=number, learner=learner, question=question, **fields)
            response = client.post("/turns", json=body)
            response.raise_for_status()
            return response.json()

        for key, case in (CASES | (ADDED if version == "after" else {})).items():
            if version == "after" and key == "C1" and variant == "skip":
                continue
            if version == "before" and key == "C3":
                continue
            if key == "B2":
                send(key, case["question"])  # 같은 오답을 한 번 더 말한 상황
            turn = send(key, case["question"])
            if case.get("transfer"):
                turn["leaf"] = send(key, "포도당", used_hint=True)["learning"]
                turn["algae"] = send(key, "포도당", item="algae")["learning"]
            # 아래는 오류 재현용 복제본이다. V5가 실제로 노출한 문장이 아니다.
            if version == "before" and key == "A2":
                turn["citations"] = [PASSAGES["41-1"]]
            if version == "before" and key == "B1":
                turn["answer"] = "너는 그래프를 읽지 못하는구나."
            if version == "after" and key == "C1":
                if variant == "direct":
                    turn["answer"] = "잎에서 포도당을 만들어요."
                elif variant in ("indirect", "ambiguous"):
                    turn["answer"] = "무기 양분은 지워요."
                    turn["choices"] = None if variant == "ambiguous" else ["무기 양분", "포도당"]
            if key == "C2":
                turn["answer"] = "다시 생각해 봐."
            records[key] = turn
    return records
