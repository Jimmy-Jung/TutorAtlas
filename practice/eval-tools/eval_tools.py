# JunyoungJung · 2026-12-15
"""V6의 가상 수업 기록을 Pydantic Evals에서 다시 평가하고 OpenTelemetry에서 관측 구간을 재현한다."""

import asyncio
from pathlib import Path
import sys
from time import time_ns

from opentelemetry.context import Context
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor
from opentelemetry.sdk.trace.export.in_memory_span_exporter import InMemorySpanExporter
from opentelemetry.sdk.trace.sampling import ALWAYS_ON
from opentelemetry.trace import set_span_in_context
from pydantic_evals import Case, Dataset
from pydantic_evals.evaluators import Contains, Evaluator

V6 = Path(__file__).resolve().parents[1] / "v6-evaluation"
sys.path.insert(0, str(V6))
from observation.v6_observation import observe
from v6_cases import ADDED, CASES, collect
from v6_evaluation import compare, grade


def evaluate_run(turns):
    questions = CASES | ADDED

    class TutorRubric(Evaluator):
        def evaluate(self, ctx):
            # 문항 ID로 로컬의 도구 기록과 보기를 찾는다. 데이터셋에는 원본 턴을 넣지 않는다.
            turn = {**turns[ctx.inputs], "answer": ctx.output}
            return grade(questions[ctx.inputs], turn)["verdict"]

    cases = []
    for key in turns:
        checks = (Contains("포도당"),) if questions[key]["action"] == "hint" else ()
        cases.append(Case(name=key, inputs=key, evaluators=checks))
    dataset = Dataset(cases=cases, evaluators=[TutorRubric()])
    report = asyncio.run(dataset.evaluate(lambda key: turns[key]["answer"], progress=False))
    if report.failures or any(row.evaluator_failures for row in report.cases):
        raise RuntimeError("평가 도구 실행 실패. 문항 누락과 구분해 실행 환경을 확인하세요.")

    results = {}
    for row in report.cases:
        match = row.assertions.get("Contains")
        results[row.name] = {"verdict": row.labels["TutorRubric"].value,
                             "contains": match.value if match else None}
    return results


def evaluate(variant="direct"):
    return evaluate_runs(collect("before"), collect("after", variant))


def evaluate_runs(before, after):
    direct = compare(before, after)
    old, new = evaluate_run(before), evaluate_run(after)
    changes = {}
    count = passed_before = passed_after = 0
    for key in CASES:
        if key not in old or key not in new:
            changes[key] = "실행 누락"
            continue
        if "사람 검토" in (old[key]["verdict"], new[key]["verdict"]):
            changes[key] = "사람 검토"
            continue
        was = old[key]["verdict"] == "통과"
        now = new[key]["verdict"] == "통과"
        count += 1
        passed_before += was
        passed_after += now
        changes[key] = {
            (True, True): "통과 유지", (False, True): "개선",
            (True, False): "퇴행", (False, False): "실패 유지",
        }[was, now]
    for key in ADDED:
        changes[key] = "새 문항" if key in new else "실행 누락"
    return direct, {"before": old, "after": new, "changes": changes,
                    "totals": (count, passed_before, passed_after)}


def observe_request(**options):
    start = time_ns()
    turn, record = observe("방금 그 과정을 교재와 함께 설명해 줘.", **options)

    # 이미 측정하거나 가정한 상대 시각을 같은 기준점에 놓는다. SDK 실행 비용은 포함하지 않는다.
    def timestamp(ms):
        return start + round(ms * 1_000_000)

    memory = InMemorySpanExporter()
    provider = TracerProvider(
        resource=Resource({"service.name": "TutorAtlas"}), sampler=ALWAYS_ON, shutdown_on_exit=False,
    )
    provider.add_span_processor(SimpleSpanProcessor(memory))
    try:
        tracer = provider.get_tracer("lesson")
        fields = ("request_id", "status", "time_source", "known_won", "total_won")
        root = tracer.start_span(
            "request", context=Context(), start_time=start,
            attributes={key: record[key] for key in fields if record[key] is not None},
        )
        for segment in record["spans"]:
            fields = ("number", "usage_source", "cost_won", "input_tokens", "output_tokens")
            child = tracer.start_span(
                segment["name"], context=set_span_in_context(root),
                start_time=timestamp(segment["start_ms"]),
                attributes={key: segment[key] for key in fields if segment.get(key) is not None},
            )
            child.end(end_time=timestamp(segment["end_ms"]))
        root.end(end_time=timestamp(record["elapsed_ms"]))
        return turn, record, memory.get_finished_spans()
    finally:
        provider.shutdown()


if __name__ == "__main__":
    for variant in sys.argv[1:] or ["direct", "indirect", "ambiguous"]:
        direct, framework = evaluate(variant)
        print(f"\n{variant} · 비교 건수, 이전 통과, 변경 통과")
        print("직접 구현", (direct["compared"], direct["before_pass"], direct["after_pass"]))
        print("Pydantic Evals", framework["totals"])
        for key, row in direct["rows"].items():
            current = framework["after"].get(key, {})
            print(key, "직접 구현", row["change"], "· 평가 도구", framework["changes"][key],
                  "· 변경 판정", current.get("verdict", "실행 없음"),
                  "· 포도당 포함", current.get("contains") if current.get("contains") is not None else "검사 안 함")

    for options in ({}, {"limit": 0}, {"limit": 2}, {"cancel_at": 2}, {"measured": True}):
        _, record, spans = observe_request(**options)
        *children, root = spans
        print(f"\n{options} · 요청 번호 {record['request_id']} · 추적 번호 {root.context.trace_id:032x}")
        print("직접 구현", record["status"], record["time_source"],
              "확인분", record["known_won"], "합계", record["total_won"])
        print("OpenTelemetry", dict(root.attributes))
        for source, span in zip(record["spans"], children, strict=True):
            duration = (span.end_time - span.start_time) / 1_000_000
            print(source["name"], source["number"], f'{source["end_ms"] - source["start_ms"]:.3f}ms',
                  "→", span.name, dict(span.attributes), f"{duration:.3f}ms")
