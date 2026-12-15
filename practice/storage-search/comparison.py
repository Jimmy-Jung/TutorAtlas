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


@pytest.fixture(params=["V2", "cosine", "Qdrant"])
def method(request):
    return request.param


@pytest.fixture
def reader(method, tmp_path):
    from vector_search import textbook

    with textbook(method, tmp_path / "v2.db") as app, TestClient(app) as client:
        print(f"\n{method}", end=" · ")
        yield client


def describe(turn, single, expected):
    rows = turn["candidates"]
    metric = "rrf" if "rrf" in rows[0] else "semantic"
    ranking = " → ".join(f"{row['id']}({row[metric]:.6f})" for row in rows)
    sources = ", ".join(cite["id"] for cite in turn["citations"])
    kept = {row["id"] for row in single["candidates"]}
    missing = ", ".join(source for source in expected if source not in kept)
    return f"{turn['question']} · {metric} {ranking} · 인용 {sources} · 1건만 반환하면 {missing} 누락"


def test_same_question_and_sources(reader):
    turn = reader.post("/turns", json=ATTEMPT).json()
    assert turn["embedding"] == [1, 1, 1, 0, 0]
    assert [row["id"] for row in turn["candidates"]] == ["12-1", "12-2"]
    assert [row["semantic"] for row in turn["candidates"]] == pytest.approx([0.81649658] * 2)
    assert [cite["id"] for cite in turn["citations"]] == ["12-1", "12-2"]
    for cite, clue in zip(turn["citations"], ["흡수", "합성"]):
        assert cite["claim"] in turn["answer"]
        assert clue in reader.get(cite["url"]).json()["text"]
    assert turn["evaluation"] == {"retrieved": True, "grounded": True}
    assert reader.get("/turns").json() == [turn]
    assert reader.get("/passages/99-1").status_code == 404
    single = reader.get("/experiments?limit=1").json()
    assert single["candidates"] == turn["candidates"][:1]
    assert single["citations"] == []
    assert single["evaluation"] == {"retrieved": False, "grounded": None}
    print(describe(turn, single, ["12-1", "12-2"]))


def test_no_concept_returns_no_sources(reader):
    vague = {**ATTEMPT, "question": "방금 그 과정을 교재와 함께 설명해 줘."}
    turn = reader.post("/turns", json=vague).json()
    assert turn["candidates"] == turn["citations"] == []
    assert "자막" in turn["answer"]
    print(turn["question"], "· 후보와 인용 없음")


def test_transport_rank_and_missing_evidence(reader, method):
    from lesson import REVIEW

    question = REVIEW["question"]
    turn = reader.post("/turns", json={**ATTEMPT, "question": question}).json()
    rows = turn["candidates"]
    assert [cite["id"] for cite in turn["citations"]] == ["12-2", "13-2"]
    assert "체관" in turn["answer"]
    assert turn["evaluation"] == {"retrieved": True, "grounded": True}
    single = reader.get("/review?reveal=true").json()["B"]
    assert single["candidates"] == rows[:1]
    assert single["citations"] == []
    assert single["evaluation"] == {"retrieved": False, "grounded": None}
    assert "근거" in single["answer"]
    summary = describe(turn, single, REVIEW["expected"])
    print(summary)
    if method == "V2":
        assert [row["id"] for row in rows] == ["12-2", "13-2"]
        assert [row["rrf"] for row in rows] == pytest.approx([0.032522475] * 2)
        assert "13-2 누락" in summary
    else:
        assert [row["id"] for row in rows] == ["13-2", "12-2"]
        assert [row["semantic"] for row in rows] == pytest.approx([1, 0.81649658])
        assert "12-2 누락" in summary
