# JunyoungJung · 2026-12-15
"""학생이 보는 후보와 답변, 원문으로 검색과 인용을 따로 확인한다."""

import pytest

QUESTION = "뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?"
ATTEMPT = {"attempt_id": 1, "question": QUESTION}


def test_open_the_original_paragraph_in_its_edition(student):
    first = student.get("/passages/12-1").json()
    assert first["title"] == "식물의 하루" and first["edition"] == "제2판"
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

    # 브라우저에서 k를 2로 바꾸고 네 문단을 모두 펼친다.
    experiment = student.get("/experiments?k=2&limit=4").json()
    rows = experiment["candidates"]
    assert [row["id"] for row in rows] == ["12-1", "12-2", "13-2", "13-1"]
    assert [row["rrf"] for row in rows] == pytest.approx([2 / 3, 2 / 4, 2 / 5, 1 / 6])
    assert [row["semantic_rank"] for row in rows] == [1, 2, 3, 4]
    assert [row.get("lexical_rank") for row in rows] == [1, 2, 3, None]
    assert experiment["evaluation"] == {"retrieved": True, "grounded": True}
    limited = student.get("/experiments?k=2&limit=1").json()
    assert limited["candidates"] == rows[:1]
    assert limited["citations"] == []
    assert student.get("/turns").json() == [turn]
    for invalid in ("k=-1", "limit=0"):
        assert student.get("/experiments?" + invalid).status_code == 422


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


def test_unprepared_questions_can_match_a_synonym_or_lack_a_search_term(student):
    turn = student.post("/turns", json={"attempt_id": 1, "question": "언제 숨을 쉬어?"}).json()
    assert [row["id"] for row in turn["candidates"]] == ["13-1"]
    passage = turn["candidates"][0]
    assert passage["lexical"] == 0 and passage["rrf"] == pytest.approx(1 / 61)
    assert turn["citations"] == []
    assert turn["evaluation"] == {"retrieved": None, "grounded": None}

    # 같은 학생이 명칭을 생략하면 교재만으로는 검색할 개념을 정할 수 없다.
    vague = student.post("/turns", json={
        "attempt_id": 2, "question": "방금 그 과정을 교재와 함께 설명해 줘.",
    }).json()
    assert vague["embedding"] == [0, 0, 0, 0, 0]
    assert vague["candidates"] == vague["citations"] == []
    assert "자막" in vague["answer"]
    assert vague["evaluation"] == {"retrieved": None, "grounded": None}
