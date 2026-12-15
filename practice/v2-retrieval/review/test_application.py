# JunyoungJung · 2026-12-15
"""응용 문제를 풀고 판정을 공개한 뒤 실행한다."""


def test_predict_the_cause_on_another_question_before_revealing_scores(student):
    review = student.get("/review").json()
    assert "이동" in review["question"]
    assert "evaluation" not in review["A"] and "evaluation" not in review["B"]
    for sample in ("A", "B"):
        assert all(0 <= row["semantic"] <= 1 for row in review[sample]["candidates"])
    transport = next(row for row in review["A"]["candidates"] if row["id"] == "13-2")
    assert transport["semantic"] == 1.0
    revealed = student.get("/review?reveal=true").json()
    assert revealed["A"].pop("evaluation") == {"retrieved": True, "grounded": False}
    assert revealed["B"].pop("evaluation") == {"retrieved": False, "grounded": None}
    assert review == revealed
    turn = student.post("/turns", json={"attempt_id": 1, "question": review["question"]}).json()
    assert turn["evaluation"] == {"retrieved": True, "grounded": True}
    assert [cite["id"] for cite in turn["citations"]] == ["12-2", "13-2"]
    assert "체관" in turn["answer"]
