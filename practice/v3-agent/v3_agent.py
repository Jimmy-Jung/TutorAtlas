# JunyoungJung · 2026-12-15
"""V3 도구를 사용하는 튜터 모범 구현."""

from copy import deepcopy

from lecture_tools import LectureTools, scripted, server


def valid_request(message, position, history):
    if set(message) != {"type", "id", "name", "arg"} or message["type"] != "tool_request":
        return False
    number, arg = message["id"], message["arg"]
    if type(number) is not int or number <= 0 or any(h["id"] == number for h in history):
        return False
    if message["name"] == "caption":
        return type(arg) is int and 0 <= arg == position
    return message["name"] == "search" and isinstance(arg, str) and bool(arg.strip())


def final_status(message, history):
    # 앱이 받은 교재 원문과 대조한다. 문장 자체의 타당성은 별도로 평가해야 한다.
    if set(message) != {"type", "answer", "citations"}:
        return "invalid_request"
    text, citations = message["answer"], message["citations"]
    if not isinstance(text, str) or not text.strip() or not isinstance(citations, list):
        return "invalid_request"
    sources = [h["result"] for h in history if h["request"]["name"] == "search" and h["result"]]
    if any(source not in sources for source in citations):
        return "invalid_request"
    if history and not history[-1]["result"]:
        return "no_caption" if history[-1]["request"]["name"] == "caption" else "no_passage"
    return "final"


def run(question, *, position=755, limit=3, model=scripted, tools=None,
        allowed=("caption", "search"), cancelled=lambda: False, on_event=None):
    tools = tools or LectureTools()
    history, events = [], []
    calls = 0

    def emit(event):
        events.append(event)
        if on_event:
            on_event(deepcopy(event))

    def stop(status, answer="", citations=()):
        emit({"type": "stop", "status": status})
        return {"status": status, "calls": calls, "events": events,
                "answer": answer, "citations": list(citations)}

    while calls < limit:
        if cancelled():
            return stop("cancelled")
        # 이전 결과를 담은 이력을 실제로 보낼 때에만 모델 호출을 센다.
        calls += 1
        emit({"type": "model_input", "call": calls, "result_ids": [h["id"] for h in history]})
        message = model(question, position, deepcopy(history))
        if cancelled():
            return stop("cancelled")
        if not isinstance(message, dict):
            return stop("invalid_request")
        if message.get("type") == "final":
            status = final_status(message, history)
            if status == "invalid_request":
                return stop(status)
            return stop(status, message["answer"], message["citations"])
        if not valid_request(message, position, history):
            return stop("invalid_request")
        emit(message)
        if cancelled():
            return stop("cancelled")
        if message["name"] not in allowed:
            return stop("denied")
        result = tools.execute(message["name"], message["arg"])
        # 중지는 이미 출발한 작업을 되돌릴 수 없다. 늦은 내용은 이력에 넣지 않는다.
        if cancelled():
            emit({"type": "discarded", "id": message["id"]})
            return stop("cancelled")
        reply = {"type": "tool_result", "id": message["id"], "result": result}
        emit(reply)
        # 요청과 결과가 함께 남더라도 한도가 끝나면 모델에 전달되지 않는다.
        history.append({"request": message, **reply})
    return stop("budget_exhausted")


def create_app(db_path=".tutor-atlas/v3.db"):
    return server(db_path, tutor=run)
