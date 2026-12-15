# JunyoungJung · 2026-12-15
"""시작 코드와 모범 구현이 공유하는 로컬 추론 서버."""

from contextlib import contextmanager
from socket import socket
from threading import Thread
from time import sleep
from typing import Literal

from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import uvicorn


class Prompt(BaseModel):
    action: Literal["hint", "explain", "review", "ask"]
    question: str


@contextmanager
def serve(model):
    app = FastAPI()

    @app.post("/draft")
    async def draft(prompt: Prompt):
        async def tokens():
            for word in model.generate(prompt.action, prompt.question):
                yield word + "\n"

        return StreamingResponse(tokens(), media_type="text/plain")

    # 운영체제가 빈 포트를 고른다. 외부에 공개하지 않고 실험이 끝나면 닫는다.
    with socket() as sock:
        sock.bind(("127.0.0.1", 0))
        server = uvicorn.Server(uvicorn.Config(app, log_level="error", ws="none"))
        worker = Thread(target=server.run, kwargs={"sockets": [sock]})
        worker.start()
        try:
            while not server.started:
                if not worker.is_alive():
                    raise RuntimeError("로컬 서버 시작 실패")
                sleep(0.01)
            yield f"http://127.0.0.1:{sock.getsockname()[1]}/draft"
        finally:
            server.should_exit = True
            worker.join()
