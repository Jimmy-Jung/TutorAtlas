# JunyoungJung · 2026-12-15
"""V1 튜터 서버 모범 구현."""

from contextlib import closing
import json
from pathlib import Path
import sqlite3

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from v1_tutor import respond


class Attempt(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    # SQLite가 정수로 저장할 수 있는 범위에서 양의 시도 번호만 받는다.
    attempt_id: int = Field(strict=True, gt=0, le=2**63 - 1)
    question: str = Field(min_length=1)


def create_app(db_path=Path(".tutor-atlas/v1.db"), tutor=respond) -> FastAPI:
    app = FastAPI()
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(db_path)) as db:
        db.execute(
            "CREATE TABLE IF NOT EXISTS turns ("
            "id INTEGER PRIMARY KEY, attempt_id INTEGER UNIQUE NOT NULL, turn TEXT NOT NULL)"
        )

    @app.post("/turns")
    def submit(attempt: Attempt):
        with closing(sqlite3.connect(db_path)) as db, db:
            # 같은 시도가 동시에 와도 조회와 저장 사이에 다른 쓰기가 끼지 않게 한다.
            db.execute("BEGIN IMMEDIATE")
            row = db.execute(
                "SELECT turn FROM turns WHERE attempt_id = ?", (attempt.attempt_id,)
            ).fetchone()
            if row is not None:
                saved = json.loads(row[0])
                if saved["question"] != attempt.question:
                    raise HTTPException(409, "같은 시도 번호에 다른 질문이 저장되어 있습니다.")
                return saved

            turn = {**tutor(attempt.question), **attempt.model_dump()}
            db.execute(
                "INSERT INTO turns (attempt_id, turn) VALUES (?, ?)",
                (attempt.attempt_id, json.dumps(turn, ensure_ascii=False)),
            )
            return turn

    @app.get("/turns")
    def history():
        with closing(sqlite3.connect(db_path)) as db:
            return [json.loads(row[0]) for row in db.execute("SELECT turn FROM turns ORDER BY id")]

    return app
