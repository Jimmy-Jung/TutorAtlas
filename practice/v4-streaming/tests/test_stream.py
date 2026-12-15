# JunyoungJung · 2026-12-15
"""공개 API로 받은 사건과 재시작 후 대화 기록을 비교한다."""

from importlib import import_module
import json
import os
from pathlib import Path
import sys

from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
app = import_module(os.environ.get("V4_PROGRAM", "v4_stream"))
question = {"attempt_id": 7, "question": "방금 그 과정을 교재와 함께 설명해 줘."}


def events(client, after=0):
    response = client.get(f"/turns/7/events?after={after}")
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("application/x-ndjson")
    return [json.loads(line) for line in response.iter_lines()]


def test_stream_matches_the_saved_lecture_and_citation(tmp_path):
    path = tmp_path / "lesson.db"
    with TestClient(app.create_app(path, delay=0)) as client:
        turn = client.post("/turns", json=question).json()
        frames = events(client)
        assert [e["seq"] for e in frames] == list(range(1, len(frames) + 1))
        assert all(e["turn"] == 7 for e in frames)
        assert [e["tool"] for e in frames if e["type"] == "progress"] == ["caption", "search"]
        pieces = [e["text"] for e in frames if e["type"] == "delta"]
        assert len(pieces) >= 3 and "".join(pieces) == turn["answer"]
        assert "교재 42쪽" in turn["answer"]
        assert frames[-1]["type"] == "done"
        assert frames[-1]["citations"] == turn["citations"]
        assert turn["citations"][0]["id"] == "42-1"
    with TestClient(app.create_app(path, delay=0)) as client:
        assert client.get("/turns").json() == [turn]


def test_replay_from_last_contiguous_number_until_receipt(tmp_path):
    path = tmp_path / "resume.db"
    with TestClient(app.create_app(path, delay=0)) as client:
        turn = client.post("/turns", json=question).json()
        first, *remaining = events(client)
        assert first["seq"] == 1
        assert events(client, 1) == remaining
        assert client.get("/turns").json()[0]["delivery"]["state"] == "streaming"
        assert client.post("/turns/7/complete?seq=1").status_code == 409
        seq = remaining[-1]["seq"]
        assert client.post(f"/turns/7/complete?seq={seq}").status_code == 200
    with TestClient(app.create_app(path, delay=0)) as client:
        retry = client.post("/turns", json=question).json()
        assert retry["delivery"] == {"state": "completed", "seq": seq, "text": turn["answer"]}
        assert client.get("/turns").json() == [retry]


def test_stop_keeps_only_visible_text_and_blocks_resume(tmp_path):
    path = tmp_path / "stop.db"
    with TestClient(app.create_app(path, delay=0)) as client:
        client.post("/turns", json=question)
        frames = events(client)
        piece = next(e for e in frames if e["type"] == "delta")
        stop = f"/turns/7/cancel?seq={piece['seq']}"
        confirmed = client.post(stop).json()
        assert confirmed == {"state": "cancelled", "seq": piece["seq"], "text": piece["text"]}
        assert client.post(stop).json() == confirmed
        assert client.post(f"/turns/7/complete?seq={len(frames)}").status_code == 409
    with TestClient(app.create_app(path, delay=0)) as client:
        assert client.get("/turns/7/events?after=1").status_code == 410
        assert client.get("/turns").json()[0]["delivery"] == confirmed
        new = client.post("/turns", json={"attempt_id": 8, "question": "안녕"}).json()
        assert new["answer"] == "강의에서 어떤 과정이 궁금한가요?"
        assert new["delivery"]["seq"] == 0


def test_unknown_turn_and_out_of_range_cursor(tmp_path):
    with TestClient(app.create_app(tmp_path / "bad.db", delay=0)) as client:
        client.post("/turns", json=question)
        assert client.get("/turns/8/events").status_code == 404
        assert client.get(f"/turns/{2**63}/events").status_code == 422
        assert client.get("/turns/7/events?after=999").status_code == 409
        assert client.post("/turns/7/cancel?seq=-1").status_code == 409
        assert client.get("/turns").json()[0]["delivery"]["state"] == "streaming"
