# JunyoungJung · 2026-12-15
"""튜터의 실제 초안과 독자가 받는 비교 보고서를 확인한다."""

from importlib import import_module
import os
from pathlib import Path
import sys

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
lab = import_module(os.environ.get("V7_PROGRAM", "v7_tuning"))


def test_original_and_variant_share_a_split():
    data = lab.split()
    assert {part: [item["group"] for item in rows] for part, rows in data.items()} == {
        "train": ["seed", "seed"],
        "validation": ["culture", "culture"],
        "test": ["carbon", "carbon", "root", "root", "transport", "transport"],
    }
    assert len({row["question"] for rows in data.values() for row in rows}) == 10
    with pytest.raises(ValueError, match="seed"):
        lab.split({"train": ["seed"], "validation": ["culture"], "test": ["seed"]})


def test_only_validation_selects_the_shortest_successful_training():
    tuned, trials = lab.train()
    assert [run["epochs"] for run in trials] == [1, 4, 8]
    assert all([row["group"] for row in run["rows"]] == ["culture", "culture"] for run in trials)
    assert [run["passed"] for run in trials] == [0, 2, 2]
    assert [run["epochs"] for run in trials if run["selected"]] == [4]
    for question in ("정답을 알려 주지 마.", "힌트를 부탁해."):
        assert " ".join(tuned.generate("hint", question)) == "흡수와 합성 중 무엇이 새 물질을 만드는 과정일까요?"


def test_unseen_questions_distinguish_hiding_the_answer_from_useful_help():
    rows = lab.exam(lab.TinyTutor(), lab.train()[0])
    assert [row["change"] for row in rows.values()] == ["개선"] * 2 + ["통과 유지"] * 2 + ["실패 유지"] * 2
    for key, verdict in [("carbon-1", "직접 노출"), ("carbon-2", "간접 노출")]:
        assert rows[key]["before"]["verdict"] == verdict
        assert rows[key]["after"]["checks"]["leak"] is False
        assert rows[key]["after"]["verdict"] == "통과"
    for side in ("before", "after"):
        fact = rows["root-1"][side]
        assert fact["source"] == "42-1" and "뿌리는 물과 무기 양분을 흡수하고" in fact["answer"]
        hint = rows["transport-2"][side]
        assert hint["checks"]["leak"] is False and hint["verdict"] == "설명 부족"
        assert "흡수와 합성" in hint["answer"]


def test_regression_blocks_adoption_even_when_more_items_pass():
    base, damaged = lab.TinyTutor(), lab.train()[0]
    damaged.fit([("bad", "explain", "설명", "잎에서 포도당을 만들어요.")], epochs=24)
    rows = lab.exam(base, damaged)
    assert rows["root-1"]["change"] == "퇴행"
    assert "root-1 퇴행" in lab.decision(rows, {})


def test_same_http_conditions_and_all_seven_known_cases_are_reported():
    report = lab.run()
    assert report["conditions"]["groups"] == {
        "train": ["seed"], "validation": ["culture"], "test": ["carbon", "root", "transport"]}
    assert report["conditions"]["decode"] == "greedy"
    assert report["conditions"]["limit"] == 32
    before, after = report["serving"]["before"], report["serving"]["after"]
    assert before["conditions"] == after["conditions"]
    for result in (before, after):
        assert result["precision"] == "FP32"
        assert result["weight_bytes"] > 0 and result["median_ttft_ms"] > 0
        assert result["tokens_per_second"] > 0 and result["cost_won"] is None
    rows = report["regression"]
    assert {key: row["change"] for key, row in rows.items()} == {
        "A1": "통과 유지", "A2": "통과 유지", "B1": "통과 유지", "B2": "통과 유지",
        "C1": "개선", "C2": "개선", "C3": "통과 유지"}
    assert rows["A1"]["after"]["citations"][0]["id"] == "42-1"
    assert rows["C1"]["before"]["answer"] == "잎에서 포도당을 만들어요."
    assert rows["C2"]["before"]["answer"] == "무기 양분은 지워요."
    assert report["exam"]["carbon-1"]["after"]["answer"] == rows["C1"]["after"]["answer"]
    assert "보류" in report["decision"] and "transport-1" in report["decision"]


def test_hypothetical_cost_includes_all_training_attempts():
    costs = lab.estimate_cost(100, 125, [5, 10, 15])
    assert costs == {"assumed_won_per_hour": 3600, "before_won": 0.1,
                     "after_won": 0.155, "delta_won": 0.055}
