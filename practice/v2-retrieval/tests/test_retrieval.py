# JunyoungJung · 2026-12-15
"""학생이 보는 후보와 답변, 원문으로 검색과 인용을 따로 확인한다."""

from importlib import import_module
import os
from pathlib import Path
import sys

from fastapi.testclient import TestClient
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
create_app = import_module(os.environ.get("V2_PROGRAM", "v2_retrieval")).create_app
QUESTION = "뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?"
ATTEMPT = {"attempt_id": 1, "question": QUESTION}


@pytest.fixture
def student(tmp_path):
    with TestClient(create_app(tmp_path / "turns.db")) as client:
        yield client


def test_open_the_original_paragraph_in_its_edition(student):
    source = student.get("/passages/12-2")
    assert source.status_code == 200
    paragraph = source.json()
    assert paragraph["title"] == "식물의 하루"
    assert paragraph["edition"] == "제2판"
    assert paragraph["page"] == 12
    assert paragraph["paragraph"] == 2
    assert paragraph["text"].startswith("잎은 빛에너지를 이용해")
    assert "뿌리" not in paragraph["text"]


def test_a_restricted_page_is_unavailable_like_a_missing_page(student):
    hidden = student.get("/passages/99-1")
    assert "교사용" not in hidden.text
    missing = student.get("/passages/100-1")
    assert hidden.status_code == missing.status_code == 404
    assert hidden.json() == missing.json()


def test_compare_search_scores_and_combined_candidates(student):
    turn = student.post("/turns", json=ATTEMPT).json()
    assert turn["embedding"] == [1, 1, 1, 0, 0]
    assert [row["id"] for row in turn["candidates"]] == ["12-1", "12-2"]
    root, leaf = turn["candidates"]
    assert root["lexical"] == 3
    assert leaf["lexical"] == 2
    assert root["semantic"] == pytest.approx(0.81649658)
    assert leaf["semantic"] == pytest.approx(0.81649658)
    assert root["rrf"] == pytest.approx(2 / 61)
    assert leaf["rrf"] == pytest.approx(2 / 62)
    history = student.get("/turns")
    assert "99-1" not in history.text and "교사용" not in history.text
    assert history.json() == [turn]


def test_each_claim_links_to_its_own_evidence(student):
    turn = student.post("/turns", json=ATTEMPT).json()
    assert "물과 무기질을 흡수" in turn["answer"]
    assert "포도당을 합성" in turn["answer"]
    assert turn["answer"].endswith("?")
    assert turn["unverified_claims"] == []
    root, leaf = turn["citations"]
    for cite, evidence in [(root, "흡수"), (leaf, "합성")]:
        assert cite["claim"] in turn["answer"]
        assert evidence in cite["claim"]
        assert evidence in student.get(cite["url"]).json()["text"]
    assert turn["evaluation"] == {"retrieved": True, "grounded": True}


def test_missing_candidate_holds_back_both_claims_and_citations(student):
    response = student.get("/experiments", params={"case": "missing"})
    assert response.status_code == 200
    turn = response.json()
    assert [row["id"] for row in turn["candidates"]] == ["12-1"]
    assert turn["candidates"][0]["rrf"] == pytest.approx(2 / 61)
    assert turn["citations"] == []
    assert "근거" in turn["answer"] and "포도당을 합성" not in turn["answer"]
    assert turn["evaluation"] == {"retrieved": False, "grounded": None}
    assert student.get("/turns").json() == []


def test_the_same_candidates_can_still_lead_to_wrong_citations(student):
    normal = student.get("/experiments").json()
    wrong = student.get("/experiments", params={"case": "wrong"}).json()
    assert wrong["candidates"] == normal["candidates"]
    assert wrong["answer"] == normal["answer"]
    assert wrong["evaluation"] == {"retrieved": True, "grounded": False}
    root = wrong["citations"][0]
    assert "뿌리" in root["claim"]
    assert "포도당을 합성" in student.get(root["url"]).json()["text"]
    assert "99-1" not in str(wrong) and "교사용" not in str(wrong)


def test_predict_the_cause_on_another_question_before_revealing_scores(student):
    review = student.get("/review").json()
    assert "이동" in review["question"]
    assert "evaluation" not in review["A"] and "evaluation" not in review["B"]
    revealed = student.get("/review?reveal=true").json()
    assert revealed["A"].pop("evaluation") == {"retrieved": True, "grounded": False}
    assert revealed["B"].pop("evaluation") == {"retrieved": False, "grounded": None}
    assert review == revealed
    turn = student.post("/turns", json={"attempt_id": 1, "question": review["question"]}).json()
    assert turn["evaluation"] == {"retrieved": True, "grounded": True}
    assert [cite["id"] for cite in turn["citations"]] == ["12-2", "13-2"]
    assert "체관" in turn["answer"]


def test_synonym_can_retrieve_evidence_without_a_prepared_answer(student):
    turn = student.post("/turns", json={"attempt_id": 1, "question": "언제 숨을 쉬어?"}).json()
    assert [row["id"] for row in turn["candidates"]] == ["13-1"]
    passage = turn["candidates"][0]
    assert passage["lexical"] == 0 and passage["rrf"] == pytest.approx(1 / 61)
    assert turn["citations"] == []
    assert turn["evaluation"] == {"retrieved": None, "grounded": None}
