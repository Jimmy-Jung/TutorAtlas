# JunyoungJung · 2026-12-15
"""가상 모델과 강의 도구 사이의 반복 실행을 OpenAI Agents SDK에 맡긴다."""

import asyncio
from copy import deepcopy
import json
from pathlib import Path
import sys

from agents import Agent, MaxTurnsExceeded, Model, ModelResponse, RunConfig, Runner, Usage, function_tool
from agents.exceptions import AgentsException
from agents.tool_context import ToolContext
from openai.types.responses import ResponseFunctionToolCall, ResponseOutputMessage, ResponseOutputText

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "v3-agent"))
from v3_agent import final_status, valid_request
from lecture_tools import LectureTools, scripted, server


def read_history(items):
    # 앱이 따로 저장한 이력 대신 Runner가 실제로 보낸 요청과 결과를 읽는다.
    requests, history = {}, []
    for item in items:
        if item.get("type") == "function_call":
            number = int(item["call_id"])
            requests[number] = {"type": "tool_request", "name": item["name"],
                                "id": number, **json.loads(item["arguments"])}
        elif item.get("type") == "function_call_output":
            number = int(item["call_id"])
            history.append({"request": requests[number], "type": "tool_result",
                            "id": number, "result": json.loads(item["output"])})
    return history


class LectureModel(Model):
    def __init__(self, decide):
        self.decide = decide

    async def get_response(self, system_instructions, input, *args, **kwargs):
        message = self.decide(input[0]["content"], read_history(input))
        if message["type"] == "tool_request":
            item = ResponseFunctionToolCall(
                type="function_call", name=message["name"], call_id=str(message["id"]),
                arguments=json.dumps({"arg": message["arg"]}, ensure_ascii=False),
            )
        else:
            text = ResponseOutputText(type="output_text", annotations=[],
                                      text=json.dumps(message, ensure_ascii=False))
            item = ResponseOutputMessage(type="message", role="assistant", id="answer",
                                         status="completed", content=[text])
        return ModelResponse(output=[item], usage=Usage(), response_id=None)

    def stream_response(self, *args, **kwargs):
        raise NotImplementedError("V3에서는 한 번에 완성된 응답을 받습니다.")


class StopTurn(AgentsException):
    """앱에서 판정한 종료 사유를 Runner 바깥으로 전달한다."""


def run(question, *, position=755, limit=3, model=scripted, tools=None,
        allowed=("caption", "search"), cancelled=lambda: False, on_event=None):
    tools = tools or LectureTools()
    events, records = [], []
    calls = 0

    def emit(event):
        events.append(event)
        if on_event:
            on_event(deepcopy(event))

    def stop(status, answer="", citations=()):
        emit({"type": "stop", "status": status})
        return {"status": status, "events": events, "calls": calls,
                "answer": answer, "citations": list(citations)}

    def decide(prompt, history):
        nonlocal calls
        if cancelled():
            raise StopTurn("cancelled")
        calls += 1
        emit({"type": "model_input", "call": calls, "result_ids": [h["id"] for h in history]})
        message = model(prompt, position, history)
        if cancelled():
            raise StopTurn("cancelled")
        if not isinstance(message, dict):
            raise StopTurn("invalid_request")
        if message.get("type") != "final":
            if not valid_request(message, position, records):
                raise StopTurn("invalid_request")
            emit(message)
        return message

    def execute(ctx, arg):
        if cancelled():
            raise StopTurn("cancelled")
        if ctx.tool_name not in allowed:
            raise StopTurn("denied")
        result = tools.execute(ctx.tool_name, arg)
        number = int(ctx.tool_call_id)
        if cancelled():
            emit({"type": "discarded", "id": number})
            raise StopTurn("cancelled")
        reply = {"type": "tool_result", "id": number, "result": result}
        records.append({"request": {"name": ctx.tool_name}, **reply})
        emit(reply)
        return json.dumps(result, ensure_ascii=False)

    @function_tool(failure_error_function=None)
    async def caption(ctx: ToolContext, arg: int) -> str:
        return execute(ctx, arg)

    @function_tool(failure_error_function=None)
    async def search(ctx: ToolContext, arg: str) -> str:
        return execute(ctx, arg)

    agent = Agent(name="TutorAtlas", model=LectureModel(decide), tools=[caption, search])
    try:
        result = asyncio.run(Runner.run(
            agent, input=[{"role": "user", "content": question}],
            max_turns=limit, run_config=RunConfig(tracing_disabled=True),
        ))
    except StopTurn as reason:
        return stop(str(reason))
    except MaxTurnsExceeded:
        return stop("budget_exhausted")
    answer = json.loads(result.final_output)
    status = final_status(answer, records)
    if status == "invalid_request":
        return stop(status)
    return stop(status, answer["answer"], answer["citations"])


def create_app(db_path):
    return server(db_path, tutor=run)
