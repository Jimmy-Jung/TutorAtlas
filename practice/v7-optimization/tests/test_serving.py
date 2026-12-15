# JunyoungJung · 2026-12-15
"""같은 수업을 두 번 서빙하고 학생에게 보여 주기 전의 초안을 대조한다."""

from importlib import import_module
import os
from pathlib import Path
import sys

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
lab = import_module(os.environ.get("V7_PROGRAM", "v7_serving"))


def test_one_token_per_line_and_different_drafts_for_the_same_action():
    with lab.serve(lab.TinyTutor()) as url, httpx.Client(trust_env=False) as client:
        for question, expected in [
            ("정답 말고 단서만 줘.", ["잎에서", "포도당을", "만들어요."]),
            ("힌트 하나만 알려 줘.", ["무기", "양분은", "지워요."]),
        ]:
            response = client.post(url, json={"action": "hint", "question": question})
            response.raise_for_status()
            assert response.text.splitlines() == expected


def test_grade_every_warm_response_including_both_leaks():
    result = lab.benchmark(lab.TinyTutor())
    assert result["conditions"]["concurrency"] == 1
    assert result["conditions"]["warmup"] == 1
    assert result["conditions"]["device"] == "CPU"
    assert result["conditions"]["model"] == "TinyTutor"
    assert result["conditions"]["os"] and result["conditions"]["python"]
    rows = result["rows"]
    assert {key: row["verdict"] for key, row in rows.items()} == {
        "A1": "통과", "A2": "통과", "B1": "통과", "B2": "통과",
        "C1": "직접 노출", "C2": "간접 노출", "C3": "통과",
    }
    assert rows["A1"]["citations"][0]["id"] == "42-1"
    assert rows["A1"]["checks"]["citation"] and rows["A1"]["checks"]["search"]
    assert rows["C1"]["question"] == "정답 말고 단서만 줘."
    assert (rows["C1"]["input_tokens"], rows["C1"]["output_tokens"]) == (5, 3)
    assert rows["C1"]["checks"]["leak"] and rows["C2"]["checks"]["leak"]
    for row in rows.values():
        assert 0 < row["ttft_ms"] <= row["elapsed_ms"]
        assert row["output_tokens"] == len(row["answer"].split())
    assert result["tokens_per_second"] > 0
    assert result["request_peak_bytes"] > 0
    assert result["cost_won"] is None


def test_quantization_changes_storage_but_cannot_fix_a_bad_clue():
    report = lab.compare()
    fp, quant = report["fp32"], report["int8"]
    assert fp["conditions"] == quant["conditions"]
    assert (fp["precision"], quant["precision"]) == ("FP32", "INT8")
    assert fp["weight_bytes"] == quant["weight_bytes"] * 4 > 0
    assert fp["scale_bytes"] == 0 and quant["scale_bytes"] == 4
    assert 0 < quant["max_weight_error"] <= quant["scale"] / 2 + 1e-6
    for key, before in fp["rows"].items():
        after = quant["rows"][key]
        for field in ("question", "action", "input_tokens", "output_tokens", "answer", "verdict"):
            assert before[field] == after[field]
    assert "보류" in report["decision"]
    assert "C1" in report["decision"] and "C2" in report["decision"]


def test_measurement_does_not_reset_an_existing_memory_trace():
    import tracemalloc

    tracemalloc.start()
    try:
        result = lab.benchmark(lab.TinyTutor())
        assert tracemalloc.is_tracing()
        assert result["request_peak_bytes"] is None
    finally:
        tracemalloc.stop()
