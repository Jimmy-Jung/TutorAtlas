# JunyoungJung · 2026-12-15
"""V3의 응답과 V6의 관측 기록을 같은 질문으로 대조한다."""

from importlib import import_module
import json
import os
from pathlib import Path
import sys

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
lab = import_module(os.environ.get("V6_PROGRAM", "v6_observation"))
QUESTION = "방금 그 과정을 교재와 함께 설명해 줘."


def test_one_request_connects_actual_caption_search_and_three_calls(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "fake-test-key")
    turn, trace = lab.observe(QUESTION + " 학생원문")
    assert "교재 42쪽" in turn["answer"] and turn["citations"][0]["id"] == "42-1"
    assert trace["status"] == turn["status"] == "final"
    assert [(s["name"], s["number"]) for s in trace["spans"]] == [
        ("model", 1), ("caption", 7), ("model", 2), ("search", 8), ("model", 3),
    ]
    assert trace["request_id"]
    _, other = lab.observe("다시 말해 줘")
    assert other["request_id"] != trace["request_id"]
    assert [s["name"] for s in other["spans"]] == ["model"]
    saved = json.dumps(trace, ensure_ascii=False)
    for text in ("학생원문", "fake-test-key", QUESTION, "광합성", turn["answer"]):
        assert text not in saved


def test_serial_search_changes_first_output_and_total_but_not_output_spacing():
    _, normal = lab.observe(QUESTION)
    _, fast = lab.observe(QUESTION, search_ms=100)
    assert normal["time_source"] == "simulated"
    assert [(s["start_ms"], s["end_ms"]) for s in normal["spans"]] == [
        (0, 50), (50, 350), (350, 400), (400, 800), (800, 1800),
    ]
    assert (normal["first_ms"], normal["gaps_ms"], normal["elapsed_ms"]) == (1100, [200, 400], 1800)
    assert (fast["first_ms"], fast["gaps_ms"], fast["elapsed_ms"]) == (900, [200, 400], 1600)
    assert fast["spans"][3]["end_ms"] == 600
    assert normal["overlap_ms"] == 0


def test_cost_uses_the_reports_not_the_number_of_chunks():
    _, trace = lab.observe(QUESTION)
    models = [s for s in trace["spans"] if s["name"] == "model"]
    assert [s["cost_won"] for s in models] == [1.1, 1.1, 5]
    assert models[-1]["input_tokens"] == 2000 and models[-1]["output_tokens"] == 500
    assert all(s["usage_source"] == "simulated" for s in models)
    assert trace["known_won"] == trace["total_won"] == 7.2


@pytest.mark.parametrize("limit, calls, cost", [(0, [], 0), (1, [1, 7], 1.1), (2, [1, 7, 2, 8], 2.2)])
def test_limit_counts_only_finished_calls(limit, calls, cost):
    turn, trace = lab.observe(QUESTION, limit=limit)
    assert not turn["answer"] and trace["status"] == "budget_exhausted"
    assert [s["number"] for s in trace["spans"]] == calls
    assert trace["total_won"] == cost
    assert trace["first_ms"] is None and trace["gaps_ms"] == []


def test_cancelled_second_call_keeps_only_confirmed_cost():
    turn, trace = lab.observe(QUESTION, cancel_at=2)
    assert turn["status"] == trace["status"] == "cancelled"
    assert not turn["answer"] and trace["first_ms"] is None and trace["gaps_ms"] == []
    assert [s["number"] for s in trace["spans"]] == [1, 7, 2]
    last = trace["spans"][-1]
    assert last["usage_source"] == "unknown"
    assert last["input_tokens"] is last["output_tokens"] is last["cost_won"] is None
    assert trace["known_won"] == 1.1 and trace["total_won"] is None


def test_measured_synchronous_call_has_no_per_token_or_billing_data():
    turn, trace = lab.observe(QUESTION, measured=True)
    assert turn["answer"] and trace["time_source"] == "measured"
    assert 0 <= trace["first_ms"] <= trace["elapsed_ms"]
    assert trace["gaps_ms"] == []
    previous = 0
    for span in trace["spans"]:
        assert previous <= span["start_ms"] <= span["end_ms"] <= trace["elapsed_ms"]
        previous = span["end_ms"]
        if span["name"] == "model":
            assert span["usage_source"] == "unknown" and span["cost_won"] is None
    assert trace["known_won"] == 0 and trace["total_won"] is None


@pytest.mark.parametrize("search_ms, parallel, overlap, elapsed", [
    (300, True, 300, 1400), (100, True, 200, 1300), (300, False, 0, 1700),
])
def test_185_independent_inputs_can_overlap(search_ms, parallel, overlap, elapsed):
    plan = lab.plan(search_ms=search_ms, parallel=parallel)
    assert plan["time_source"] == "simulated"
    assert plan["overlap_ms"] == overlap and plan["elapsed_ms"] == elapsed


def test_negative_delay_cannot_move_the_clock_backwards():
    with pytest.raises(ValueError):
        lab.observe(QUESTION, search_ms=-1)
    with pytest.raises(ValueError):
        lab.plan(search_ms=-1)
