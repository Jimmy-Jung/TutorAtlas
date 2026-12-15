# JunyoungJung · 2026-12-15
"""V3 시작 코드. 도구 순서가 고정된 워크플로를 모델이 선택하는 반복문으로 바꿔 보자."""

from lecture_tools import LectureTools, scripted, server


def run(question, *, position=755, limit=3, model=scripted, tools=None,
        allowed=("caption", "search"), cancelled=lambda: False, on_event=None):
    tools = tools or LectureTools()
    history, events = [], []
    # 자막이 비어 있어도 두 번째 조회까지 실행한다. 모델은 마지막에 한 번만 부른다.
    for number, name, arg in [(7, "caption", position), (8, "search", "광합성")]:
        request = {"type": "tool_request", "id": number, "name": name, "arg": arg}
        if name not in allowed or cancelled():
            status = "denied" if name not in allowed else "cancelled"
            return {"status": status, "answer": "", "citations": [], "calls": 0, "events": events}
        result = tools.execute(name, arg)
        reply = {"type": "tool_result", "id": number, "result": result}
        history.append({"request": request, **reply})
        events.extend([request, reply])

    # 현재는 도구와 인자를 앱이 고정하므로 모델이 도구를 요청할 기회가 없다.
    message = model(question, position, history)
    return {"status": "final", "calls": 1, "events": events,
            "answer": message.get("answer", ""), "citations": message.get("citations", [])}


def create_app(db_path=".tutor-atlas/v3-starter.db"):
    return server(db_path, tutor=run)
