# JunyoungJung · 2026-12-15
"""가상 수업의 모델 응답만 로컬 HTTP를 거쳐 비교한다."""

import json
from pathlib import Path
import platform
from statistics import median
import sys
from time import perf_counter_ns
import tracemalloc

import httpx

from v7_model import LIMIT, TinyTutor
from v7_server import serve

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "v6-evaluation"))
from v6_cases import CASES, ADDED, collect
from v6_evaluation import grade


def measure(client, url, prompt):
    words = []
    start = perf_counter_ns()
    with client.stream("POST", url, json=prompt) as response:
        response.raise_for_status()
        for word in response.iter_lines():
            if not words:
                first = perf_counter_ns()
            words.append(word)
    end = perf_counter_ns()
    if not words:
        raise ValueError("첫 어절을 받지 못했습니다.")
    return {"answer": " ".join(words), "ttft_ms": (first - start) / 1e6,
            "elapsed_ms": (end - start) / 1e6, "output_tokens": len(words),
            "input_tokens": 1 + len(prompt["question"].split())}


def benchmark(model, turns=None):
    if turns is None:
        turns = collect("after", "repair")
    cases = CASES | ADDED
    prompts = {key: {"question": case["question"], "action": turns[key]["action"]}
               for key, case in cases.items()}
    rows = {}
    with serve(model) as url, httpx.Client(trust_env=False) as client:
        measure(client, url, prompts["A1"])  # 연결과 첫 추론을 준비한다.
        for key, prompt in prompts.items():
            reading = measure(client, url, prompt)
            # V5가 고른 행동과 실제 도구 기록을 유지하고, 검사 전 초안만 바꾼다.
            draft = {**turns[key], "answer": reading["answer"], "choices": ["무기 양분", "포도당"]}
            rows[key] = {**prompt, **reading, **grade(cases[key], draft)}

        # 추적 비용이 위 지연 실측에 섞이지 않게 같은 일곱 요청을 다시 보낸다.
        peak = None
        if not tracemalloc.is_tracing():
            tracemalloc.start()
            try:
                for prompt in prompts.values():
                    measure(client, url, prompt)
                _, peak = tracemalloc.get_traced_memory()
            finally:
                tracemalloc.stop()

    rows_list = rows.values()
    seconds = sum(row["elapsed_ms"] for row in rows_list) / 1000
    conditions = {"model": "TinyTutor", "device": "CPU", "os": platform.platform(),
                  "python": platform.python_version(), "arch": platform.machine(),
                  "dataset": "광합성 1판", "rubric": "첫 단서 1판", "limit": LIMIT,
                  "concurrency": 1, "warmup": 1, "decode": "greedy"}
    return {**model.storage(), "conditions": conditions,
            "rows": rows, "request_peak_bytes": peak, "cost_won": None,
            "median_ttft_ms": median(row["ttft_ms"] for row in rows_list),
            "tokens_per_second": sum(row["output_tokens"] for row in rows_list) / seconds}


def compare():
    model = TinyTutor()
    turns = collect("after", "repair")
    fp32 = benchmark(model, turns)
    int8 = benchmark(model.quantized(), turns)
    reasons = []
    for result in (fp32, int8):
        for key, row in result["rows"].items():
            if row["verdict"] != "통과":
                reasons.append(f'{result["precision"]} {key} {row["verdict"]}')
    decision = "학생 공개 보류 · " + ", ".join(reasons) if reasons else "자원 한도와 재측정 결과 검토"
    return {"fp32": fp32, "int8": int8, "decision": decision}


if __name__ == "__main__":
    print(json.dumps(compare(), ensure_ascii=False, indent=2))
