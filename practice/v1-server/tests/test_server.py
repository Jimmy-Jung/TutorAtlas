# JunyoungJung · 2026-12-15
"""학생이 질문을 보내고 다시 여는 HTTP API로만 결과를 확인한다."""

from importlib import import_module
import os
import subprocess
from pathlib import Path
import sys

from fastapi.testclient import TestClient
import pytest


sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
create_app = import_module(os.environ.get("V1_PROGRAM", "v1_server")).create_app
QUESTION = "뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?"
ATTEMPT = {"attempt_id": 1, "question": QUESTION}


def test_student_can_reopen_the_conversation_after_server_restart(tmp_path):
    db_path = tmp_path / "tutor.db"
    with TestClient(create_app(db_path)) as client:
        response = client.post("/turns", json=ATTEMPT)
        assert response.status_code == 200
        turn = response.json()
        assert turn["attempt_id"] == 1
        assert turn["question"] == QUESTION
        assert "물과 무기질을 흡수" in turn["answer"]
        assert "포도당을 합성" in turn["answer"]

    with TestClient(create_app(db_path)) as restarted:
        assert restarted.get("/turns").json() == [turn]


@pytest.fixture
def client(tmp_path):
    with TestClient(create_app(tmp_path / "tutor.db")) as student:
        yield student


@pytest.mark.parametrize("invalid", [
    {"question": QUESTION},
    {"attempt_id": 1},
    {"attempt_id": 1, "question": "  "},
    {"attempt_id": 0, "question": QUESTION},
    {"attempt_id": "1", "question": QUESTION},
    {"attempt_id": 1.0, "question": QUESTION},
    {"attempt_id": True, "question": QUESTION},
    {"attempt_id": 2**63, "question": QUESTION},
    {**ATTEMPT, "answer": "학생이 넣은 답변"},
])
def test_invalid_input_is_rejected_without_changing_history(client, invalid):
    assert client.post("/turns", json=invalid).status_code == 422
    assert client.get("/turns").json() == []


def test_retry_returns_the_original_turn_only_once(client):
    original = client.post("/turns", json=ATTEMPT).json()
    retry = client.post("/turns", json=ATTEMPT)
    assert retry.status_code == 200
    assert retry.json() == original
    assert client.get("/turns").json() == [original]


def test_another_question_with_the_same_number_conflicts(client):
    original = client.post("/turns", json=ATTEMPT).json()
    changed = {**ATTEMPT, "question": "잎은 언제 호흡해?"}
    conflict = client.post("/turns", json=changed)
    assert conflict.status_code == 409
    assert "시도 번호" in conflict.json()["detail"]
    assert client.get("/turns").json() == [original]


def test_the_two_claims_have_no_textbook_evidence(client):
    turn = client.post("/turns", json=ATTEMPT).json()
    assert turn["citations"] == []
    assert turn["unverified_claims"] == [
        "뿌리는 흙에 있는 물과 무기질을 흡수해.",
        "잎은 빛에너지를 이용해 물과 이산화 탄소로 포도당을 합성해.",
    ]
    for claim in turn["unverified_claims"]:
        assert claim in turn["answer"]


def test_v1_starts_with_the_second_response_of_the_completed_v0(client):
    program = Path(__file__).resolve().parents[2] / "v0-playground/solution.py"
    output = subprocess.check_output([sys.executable, program, QUESTION], text=True)
    turn = client.post("/turns", json=ATTEMPT).json()
    assert f"응답 2 · {turn['answer']}" in output.splitlines()


def test_retry_after_restart_preserves_the_old_answer_but_new_attempt_uses_new_tutor(tmp_path):
    db_path = tmp_path / "tutor.db"
    with TestClient(create_app(db_path)) as client:
        original = client.post("/turns", json={**ATTEMPT, "attempt_id": 7}).json()

    # 서버 재시작 후 튜터가 다른 답변을 주더라도 첫 기록은 유지해야 한다.
    def updated_tutor(question):
        return {"answer": "새 설명", "citations": [], "unverified_claims": []}

    with TestClient(create_app(db_path, tutor=updated_tutor)) as client:
        retry = client.post("/turns", json={"attempt_id": 7, "question": f" {QUESTION} "})
        assert retry.status_code == 200
        assert retry.json() == original
        new_turn = client.post("/turns", json=ATTEMPT).json()
        assert new_turn["answer"] == "새 설명"
        assert new_turn["attempt_id"] == 1
        assert client.get("/turns").json() == [original, new_turn]
