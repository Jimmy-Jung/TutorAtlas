# JunyoungJung · 2026-12-15
"""추가 도구가 설치된 환경에서 이 파일을 명시해 실행하는 비교 테스트."""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import sys

from fastapi.testclient import TestClient
import pytest

PRACTICE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PRACTICE / "v1-server"))
from v1_server import create_app
from v1_tutor import QUESTION

ATTEMPT = {"attempt_id": 7, "question": QUESTION}


@pytest.fixture(params=["SQLite", "PostgreSQL"])
def server(request, tmp_path):
    if request.param == "SQLite":
        yield lambda **options: create_app(tmp_path / "v1.db", **options)
    else:
        from postgres_turns import cluster, postgres_app

        with cluster() as connection:
            yield lambda **options: postgres_app(connection, **options)


def test_reopen_after_app_restart(server):
    with TestClient(server()) as client:
        first = client.post("/turns", json=ATTEMPT)
        assert first.status_code == 200
        turn = first.json()
        assert turn["question"] == QUESTION and "물과 무기질을 흡수" in turn["answer"]
    with TestClient(server()) as restarted:
        assert restarted.get("/turns").json() == [turn]


def test_simultaneous_retries_and_replay_with_a_new_tutor(server):
    with TestClient(server()) as client, ThreadPoolExecutor(max_workers=2) as pool:
        posts = [pool.submit(client.post, "/turns", json=ATTEMPT) for _ in range(2)]
        first, retry = [post.result() for post in posts]
        assert first.status_code == retry.status_code == 200
        assert first.json() == retry.json()
        assert client.get("/turns").json() == [first.json()]

    with TestClient(server(tutor=lambda question: {"answer": "새 답변"})) as restarted:
        assert restarted.post("/turns", json=ATTEMPT).json() == first.json()
        new = restarted.post("/turns", json={**ATTEMPT, "attempt_id": 1}).json()
        assert new["answer"] == "새 답변"
        assert restarted.get("/turns").json() == [first.json(), new]


def test_conflict_preserves_the_original(server):
    with TestClient(server()) as client:
        first = client.post("/turns", json=ATTEMPT)
        changed = {**ATTEMPT, "question": "밤에도 호흡해?"}
        conflict = client.post("/turns", json=changed)
        assert conflict.status_code == 409
        assert "시도 번호" in conflict.json()["detail"]
        assert client.get("/turns").json() == [first.json()]
