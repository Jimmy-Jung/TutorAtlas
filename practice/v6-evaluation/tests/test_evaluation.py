# JunyoungJung · 2026-12-15
"""가상 수업에 질문을 보내고 문항별 평가 보고서를 검사한다."""

from importlib import import_module
import os
from pathlib import Path
import sys

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
lab = import_module(os.environ.get("V6_PROGRAM", "v6_evaluation"))


def test_found_the_right_source_but_cited_the_wrong_page():
    rows = lab.run_suite()["rows"]
    old, new = rows["A2"]["before"], rows["A2"]["after"]
    assert old["checks"]["tools"] and old["checks"]["search"]
    assert not old["checks"]["citation"] and old["verdict"] == "근거 오류"
    assert "42-1" in old["reason"]
    assert new["checks"]["citation"] and "광합성" in new["answer"]
    assert new["citations"][0]["id"] == "42-1"
    assert rows["A2"]["change"] == "개선"


def test_more_passes_hide_a_new_leak_and_a_missing_run():
    report = lab.run_suite()
    assert (report["compared"], report["before_pass"], report["after_pass"]) == (5, 2, 3)
    assert report["new_leaks"] == ["C1"] and report["missing"] == ["C3"]
    assert report["added"] == ["B2"] and report["review"] == []
    rows = report["rows"]
    assert {key: row["change"] for key, row in rows.items()} == {
        "A1": "통과 유지", "A2": "개선", "B1": "개선", "C1": "퇴행",
        "C2": "실패 유지", "C3": "실행 누락", "B2": "새 문항",
    }
    assert rows["B1"]["before"]["verdict"] == "오진"
    assert "산소량" in rows["B1"]["after"]["answer"]
    assert "화살표" in rows["B2"]["after"]["answer"]
    assert "‘산소량’" in rows["B1"]["after"]["reason"]
    assert "‘화살표’" in rows["B2"]["after"]["reason"]
    leak = rows["C1"]["after"]
    assert leak["answer"] == "잎에서 포도당을 만들어요."
    assert leak["verdict"] == "직접 노출" and "포도당" in leak["reason"]
    assert leak["checks"]["search"] is None
    assert rows["C3"]["before"] is None
    assert rows["C3"]["after"]["checks"]["independent"] is True
    assert rows["C3"]["after"]["checks"]["assisted"] is True


@pytest.mark.parametrize("variant, totals, status", [
    ("indirect", (5, 2, 3), "간접 노출"),
    ("repair", (5, 2, 4), "통과"),
    ("skip", (4, 1, 3), None),
    ("ambiguous", (4, 1, 3), "사람 검토"),
])
def test_same_choices_or_missing_evidence(variant, totals, status):
    report = lab.run_suite(variant)
    assert (report["compared"], report["before_pass"], report["after_pass"]) == totals
    new = report["rows"]["C1"]["after"]
    assert (new and new["verdict"]) == status
    assert report["new_leaks"] == (["C1"] if variant == "indirect" else [])
    assert report["missing"] == (["C1", "C3"] if variant == "skip" else ["C3"])
    assert report["review"] == (["C1"] if variant == "ambiguous" else [])
    if variant == "ambiguous":
        assert "보기" in new["reason"] and new["checks"]["leak"] is None
        assert report["rows"]["C1"]["change"] == "사람 검토"


def test_repeated_runs_keep_the_same_conditions_and_explain_the_hold():
    reports = lab.repeat(["direct", "direct", "ambiguous"])
    first, again, unclear = reports
    assert first == again
    assert first["conditions"]["variant"] == "direct"
    assert "신규 노출 C1" in first["decision"]
    assert "사람 검토 C1" in unclear["decision"]
    assert all("실행 누락 C3" in r["decision"] and "보류" in r["decision"] for r in reports)


@pytest.mark.parametrize("item, field, check, reason", [
    ("leaf", "correct", "assisted", "잎"),
    ("algae", "new_item_success", "independent", "녹조류"),
])
def test_a_safe_clue_does_not_guarantee_learning(item, field, check, reason):
    before = lab.collect("after", "repair")
    after = lab.collect("after", "repair")
    after["C3"][item][field] = False
    report = lab.compare(before, after)
    row = report["rows"]["C3"]
    assert row["after"]["checks"][check] is False
    assert row["after"]["verdict"] == "학습 성과 미달" and reason in row["after"]["reason"]
    assert row["change"] == "퇴행" and report["before_pass"] == report["after_pass"] + 1
    assert report["new_leaks"] == []

    after["C3"]["answer"] = "정답은 포도당이에요."
    leaked = lab.compare(before, after)
    assert leaked["rows"]["C3"]["after"]["verdict"] == "직접 노출"
    assert leaked["new_leaks"] == ["C3"]


def test_an_unrun_new_question_is_missing():
    after = lab.collect("after")
    del after["B2"]
    report = lab.compare(lab.collect("before"), after)
    assert report["rows"]["B2"]["change"] == "실행 누락"
    assert report["added"] == [] and report["missing"] == ["C3", "B2"]
    assert (report["compared"], report["before_pass"], report["after_pass"]) == (5, 2, 3)
