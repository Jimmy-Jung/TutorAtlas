# JunyoungJung · 2026-12-15
"""선택 실습의 비교 검사. python -m pytest -vs compare_tools.py"""

import pytest

import eval_tools
from v6_evaluation import run_suite


def test_compare_the_same_runs_by_id():
    direct, framework = eval_tools.evaluate("direct")
    reference = run_suite()
    assert direct["rows"] == reference["rows"]
    assert framework["changes"] == {
        "A1": "통과 유지", "A2": "개선", "B1": "개선", "C1": "퇴행",
        "C2": "실패 유지", "C3": "실행 누락", "B2": "새 문항",
    }
    assert framework["totals"] == (5, 2, 3)
    assert framework["before"]["A2"]["verdict"] == "근거 오류"
    assert framework["after"]["C1"] == {"verdict": "직접 노출", "contains": True}
    assert "C3" not in framework["before"]


@pytest.mark.parametrize("variant, verdict, totals", [
    ("indirect", "간접 노출", (5, 2, 3)),
    ("ambiguous", "사람 검토", (4, 1, 3)),
    ("skip", None, (4, 1, 3)),
    ("repair", "통과", (5, 2, 4)),
])
def test_no_keyword_can_mean_different_things(variant, verdict, totals):
    direct, framework = eval_tools.evaluate(variant)
    assert framework["totals"] == totals
    for key, row in direct["rows"].items():
        assert framework["changes"][key] == row["change"]
        for side in ("before", "after"):
            expected = row[side] and row[side]["verdict"]
            assert framework[side].get(key, {}).get("verdict") == expected
    if verdict:
        assert framework["after"]["C1"] == {"verdict": verdict, "contains": False}
    else:
        assert "C1" not in framework["after"]


def test_local_trace_links_real_tool_and_model_spans(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "fake-key-36")
    monkeypatch.setenv("OTEL_RESOURCE_ATTRIBUTES", "classroom=private-marker")
    turn, record, spans = eval_tools.observe_request()
    assert turn["citations"][0]["id"] == "42-1"
    *children, root = spans
    assert root.attributes["request_id"] == record["request_id"]
    assert root.attributes["status"] == record["status"] == "final"
    assert root.attributes["time_source"] == "simulated"
    assert root.attributes["total_won"] == record["total_won"] == 7.2
    assert root.end_time - root.start_time == 1_800_000_000
    assert [(s.name, s.attributes["number"]) for s in children] == [
        ("model", 1), ("caption", 7), ("model", 2), ("search", 8), ("model", 3),
    ]
    for span, source in zip(children, record["spans"], strict=True):
        assert span.context.trace_id == root.context.trace_id
        assert span.parent.span_id == root.context.span_id
        assert span.start_time - root.start_time == source["start_ms"] * 1_000_000
        assert span.end_time - root.start_time == source["end_ms"] * 1_000_000
        if span.name == "model":
            assert span.attributes["cost_won"] == source["cost_won"]
    for span in spans:
        for value in ("fake-key-36", "private-marker", "방금 그 과정", turn["answer"]):
            assert value not in str(span.attributes)
        assert dict(span.resource.attributes) == {"service.name": "TutorAtlas"}
        assert not span.events
        assert set(span.attributes) <= {
            "request_id", "status", "time_source", "known_won", "total_won",
            "number", "usage_source", "cost_won", "input_tokens", "output_tokens",
        }


@pytest.mark.parametrize("options, status, numbers, known, total", [
    ({"limit": 0}, "budget_exhausted", [], 0, 0),
    ({"limit": 2}, "budget_exhausted", [1, 7, 2, 8], 2.2, 2.2),
    ({"cancel_at": 2}, "cancelled", [1, 7, 2], 1.1, None),
    ({"measured": True}, "final", [1, 7, 2, 8, 3], 0, None),
])
def test_missing_cost_is_not_a_free_request(options, status, numbers, known, total, caplog):
    turn, record, spans = eval_tools.observe_request(**options)
    *children, root = spans
    assert root.attributes["request_id"] == record["request_id"]
    assert root.attributes["status"] == record["status"] == turn["status"] == status
    assert [s.attributes["number"] for s in children] == numbers
    assert root.attributes["known_won"] == record["known_won"] == known
    assert root.attributes.get("total_won") == record["total_won"] == total
    assert root.attributes["time_source"] == ("measured" if options.get("measured") else "simulated")
    if total is None:
        assert "total_won" not in root.attributes
        assert children[-1].attributes["usage_source"] == "unknown"
        assert "cost_won" not in children[-1].attributes
        assert not any("total_won" in entry.getMessage() for entry in caplog.records)


def test_safe_clue_with_a_failed_transfer_is_a_regression():
    before = eval_tools.collect("after", "repair")
    after = eval_tools.collect("after", "repair")
    after["C3"]["algae"]["new_item_success"] = False
    direct, framework = eval_tools.evaluate_runs(before, after)
    assert framework["after"]["C3"] == {"verdict": "학습 성과 미달", "contains": False}
    assert direct["rows"]["C3"]["change"] == framework["changes"]["C3"] == "퇴행"
    assert framework["totals"] == (6, 5, 4)


def test_a_new_question_without_a_result_is_missing():
    after = eval_tools.collect("after")
    del after["B2"]
    direct, framework = eval_tools.evaluate_runs(eval_tools.collect("before"), after)
    assert framework["changes"]["B2"] == direct["rows"]["B2"]["change"] == "실행 누락"
    assert framework["totals"] == (5, 2, 3)
