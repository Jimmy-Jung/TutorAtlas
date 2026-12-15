# JunyoungJung · 2026-12-15
"""학생이 안내대로 실행한 과제와 웹 튜터의 답변을 확인한다."""

import json
from pathlib import Path
import subprocess
import sys

from fastapi.testclient import TestClient


PRACTICE = Path(__file__).resolve().parent


def test_begin_each_assignment_with_only_previous_stages_completed():
    run = subprocess.run([sys.executable, "practice/check_core.py"], cwd=PRACTICE.parent,
                         capture_output=True, text=True)
    assert run.returncode == 0, run.stdout + run.stderr
    results = run.stdout.splitlines()
    # V0~V2에 명시된 첫 실패 수와 직접 구현 후의 통과 수.
    assert results[:3] == [
        "v0-playground · 시작 1건 실패 → 완성 4건 통과",
        "v1-server · 시작 11건 실패 → 완성 15건 통과",
        "v2-retrieval · 시작 6건 실패 → 완성 7건 통과",
    ]
    assert [row.split(" · ")[0] for row in results[3:]] == [
        "v3-agent", "v4-streaming", "v5-adaptive",
        "v6-evaluation", "v6-evaluation/observation",
    ]


def test_evaluation_matches_what_the_student_read_after_reconnecting(tmp_path, monkeypatch):
    monkeypatch.syspath_prepend(str(PRACTICE / "v5-adaptive"))
    monkeypatch.syspath_prepend(str(PRACTICE / "v6-evaluation"))
    monkeypatch.syspath_prepend(str(PRACTICE / "v6-evaluation/observation"))
    from v5_adaptive import create_app
    from v6_evaluation import run_suite
    from v6_observation import observe

    scenes = json.loads((PRACTICE.parent / "content/scenarios/photosynthesis.json").read_text())
    # 같은 학생이 두 번 오답을 말한 뒤 단서를 요청한다.
    requests = [
        ("A1", scenes["question"]), ("B1", scenes["misconception"]),
        ("B2", scenes["misconception"]), ("C1", scenes["hint"]),
    ]
    report = run_suite("repair")["rows"]
    with TestClient(create_app(tmp_path / "lesson.db", delay=0)) as student:
        for number, (key, question) in enumerate(requests, 1):
            body = {"attempt_id": number, "question": question}
            turn = student.post("/turns", json=body).raise_for_status().json()
            path = f"/turns/{number}"
            # 첫 글자 조각까지만 읽고 연결이 끊겼다고 가정한다.
            frames = []
            with student.stream("GET", path + "/events") as stream:
                for line in stream.iter_lines():
                    frames.append(json.loads(line))
                    if frames[-1]["type"] == "delta":
                        break
            retry = student.get(path + "/events", params={"after": frames[-1]["seq"]})
            frames.extend(json.loads(line) for line in retry.raise_for_status().iter_lines())
            assert [e["seq"] for e in frames] == list(range(1, len(frames) + 1))
            assert frames[-1]["type"] == "done"
            answer = "".join(e["text"] for e in frames if e["type"] == "delta")
            saved = student.post(path + "/complete", params={"seq": frames[-1]["seq"]})
            grade = report[key]["after"]
            assert grade["verdict"] == "통과", (key, grade)
            assert saved.raise_for_status().json()["text"] == answer == turn["answer"] == grade["answer"]
            assert frames[-1]["citations"] == grade["citations"]
        concept, first, repeated, clue = student.get("/turns").json()

    assert "산소량" in first["answer"] and "화살표" in repeated["answer"]
    assert "합성" in clue["answer"] and "포도당" not in clue["answer"]
    # V6의 관측 대상은 V5 전체가 아니라 개념 설명에 사용한 V3 실행이다.
    lecture, trace = observe(scenes["question"])
    assert lecture["answer"] in concept["answer"]
    assert lecture["citations"] == concept["citations"]
    assert [c["id"] for c in concept["citations"]] == ["42-1"]
    assert [s["name"] for s in trace["spans"]] == ["model", "caption", "model", "search", "model"]
    assert trace["time_source"] == "simulated" and trace["total_won"] == 7.2
