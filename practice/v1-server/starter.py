# JunyoungJung · 2026-12-15
"""V1 시작 코드. 서버를 다시 시작하면 목록이 사라진다."""

from pathlib import Path

from fastapi import FastAPI
from pydantic import BaseModel

from v1_tutor import respond


class Attempt(BaseModel):
    attempt_id: int
    question: str


def create_app(db_path=Path(".tutor-atlas/v1.db"), tutor=respond) -> FastAPI:
    app = FastAPI()
    # 재시작하면 이 목록은 비게 된다. db_path의 파일로 기록을 옮겨 보자.
    turns = []

    @app.post("/turns")
    def submit(attempt: Attempt):
        # 응답이 도착하지 않아 앱에서 같은 요청을 다시 보내면 어떻게 될까?
        turn = {**tutor(attempt.question), **attempt.model_dump()}
        turns.append(turn)
        return turn

    @app.get("/turns")
    def history():
        return turns

    return app
