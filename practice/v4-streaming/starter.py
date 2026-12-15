# JunyoungJung · 2026-12-15
"""시작 코드. 저장한 V3 답변을 통째로 한 번 보낸다."""

from contextlib import closing
import json
from pathlib import Path
import sqlite3
import sys

from fastapi import HTTPException
from fastapi.responses import FileResponse, StreamingResponse

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "v3-agent"))
from v3_agent import run, server


def frames(turn):
    # 답변 전체를 보내면 첫 조각만 받은 학생과 끝까지 받은 학생을 구별할 수 없다.
    return [{"turn": turn["attempt_id"], "seq": 1, "type": "delta", "text": turn["answer"]}]


def create_app(db_path=".tutor-atlas/v4-starter.db", tutor=run, *, delay=0.15):
    app = server(db_path, tutor=tutor)

    @app.get("/turns/{number}/events")
    def subscribe(number: int, after: int = 0):
        with closing(sqlite3.connect(db_path)) as db:
            row = db.execute("SELECT turn FROM turns WHERE attempt_id = ?", (number,)).fetchone()
        if not row:
            raise HTTPException(404, "없는 턴입니다.")
        # 다시 접속해도 항상 처음부터 보낸다. 진행과 완료를 어떻게 구분할까?
        events = frames(json.loads(row[0]))
        return StreamingResponse((json.dumps(e) + "\n" for e in events),
                                 media_type="application/x-ndjson")

    @app.get("/")
    def index():
        return FileResponse(Path(__file__).with_name("screen.html"))

    @app.get("/screen.js")
    def screen():
        return FileResponse(Path(__file__).with_name("screen.js"))

    return app
