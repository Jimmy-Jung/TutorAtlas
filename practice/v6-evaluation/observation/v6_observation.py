# JunyoungJung · 2026-12-15
"""V6 실행 관측. 관측 기록만 내보내고 학생에게 보낼 답과 분리한다."""

from pathlib import Path
import sys
from time import perf_counter_ns
from uuid import uuid4

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "v3-agent"))
from v3_agent import run


def _search_duration(search_ms):
    if type(search_ms) is not int or search_ms < 0:
        raise ValueError("검색 실행 시간은 0 이상의 정수(ms)로 입력하세요.")
    return 100 + search_ms  # 대기 시간 포함


def plan(*, search_ms=300, parallel=True):
    """185번 실험. 검색어와 자막 위치를 미리 아는 상황에서 두 호출을 배치한다."""
    search_end = _search_duration(search_ms)
    caption_start = 0 if parallel else search_end
    caption_end = caption_start + 300
    ready = max(search_end, caption_end)
    overlap = max(0, min(search_end, caption_end) - caption_start)
    return {"time_source": "simulated", "overlap_ms": overlap,
            "elapsed_ms": ready + 200 + 800}


def _simulate(spans, answered, search_duration):
    elapsed, outputs = 0, []
    for span in spans:
        span["start_ms"] = elapsed
        if answered and span is spans[-1]:
            # 마지막 모델의 대기 200ms와 생성 800ms. 전송 세 조각의 시각을 가정한다.
            outputs = [elapsed + offset for offset in (300, 500, 900)]
            elapsed += 1000
        else:
            elapsed += {"model": 50, "caption": 300, "search": search_duration}[span["name"]]
        span["end_ms"] = elapsed
    return elapsed, outputs


def _cost(spans, answered, measured, cancelled):
    known, missing = 0, False
    for span in spans:
        if span["name"] != "model":
            continue
        if measured or (cancelled and span is spans[-1]):
            missing = True
            span.update(usage_source="unknown", input_tokens=None, output_tokens=None, cost_won=None)
            continue
        # 가상 보고서에 1,000토큰당 입력 1원, 출력 6원을 적용한다. 합산 뒤 원으로 바꾼다.
        inputs, outputs = (2000, 500) if answered and span is spans[-1] else (500, 100)
        amount = inputs * 1 + outputs * 6
        known += amount
        span.update(usage_source="simulated", input_tokens=inputs,
                    output_tokens=outputs, cost_won=amount / 1000)
    return known / 1000, None if missing else known / 1000


def observe(question, *, limit=3, cancel_at=None, search_ms=300, measured=False, position=755):
    search_duration = _search_duration(search_ms)
    request_id = uuid4().hex
    spans = []
    cancelled = False

    def record(event):
        nonlocal cancelled
        # V3는 한 번에 한 구간만 연다. 다음 제안, 결과 도착 또는 종료에서 닫는다.
        now = (perf_counter_ns() - start) / 1_000_000
        if spans and "end_ms" not in spans[-1]:
            spans[-1]["end_ms"] = now
        if event["type"] == "model_input":
            # V3가 모델을 호출한 뒤 취소 여부를 확인하고 늦은 응답을 버린다.
            cancelled = cancel_at == event["call"]
            spans.append({"name": "model", "number": event["call"], "start_ms": now})
        elif event["type"] == "tool_request":
            spans.append({"name": event["name"], "number": event["id"], "start_ms": now})

    start = perf_counter_ns()
    turn = run(question, limit=limit, position=position, on_event=record,
               cancelled=lambda: cancelled)
    elapsed = (perf_counter_ns() - start) / 1_000_000
    answered = bool(turn["answer"])
    if measured:
        # 동기 호출에서는 답 전체가 반환될 때 처음 보인다. 토큰별 시각은 관측할 수 없다.
        outputs = [elapsed] if answered else []
    else:
        elapsed, outputs = _simulate(spans, answered, search_duration)
    known, total = _cost(spans, answered, measured, cancelled)
    return turn, {
        "request_id": request_id, "status": turn["status"], "spans": spans,
        "time_source": "measured" if measured else "simulated",
        "elapsed_ms": elapsed, "overlap_ms": 0,
        "first_ms": outputs[0] if outputs else None,
        "gaps_ms": [b - a for a, b in zip(outputs, outputs[1:])],
        "known_won": known, "total_won": total,
    }
