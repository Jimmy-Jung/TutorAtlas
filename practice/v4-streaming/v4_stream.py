# JunyoungJung · 2026-12-15
"""V3 실행 기록과 답변을 한 줄에 한 사건씩 보낸다."""

from contextlib import closing
import json
from pathlib import Path
import sqlite3
import sys
from time import sleep

from fastapi import HTTPException, Query
from fastapi.responses import FileResponse, HTMLResponse, StreamingResponse

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "v3-agent"))
from v3_agent import run, server
from v1_server import Attempt


def frames(turn):
    # V3 도구 번호(#7, #8)는 모델과의 약속이다. 전송 순번은 매 턴 1부터 센다.
    events = [{"type": "progress", "tool": e["name"]}
              for e in turn["events"] if e["type"] == "tool_request"]
    answer = turn["answer"]
    events.extend({"type": "delta", "text": answer[i:i+8]} for i in range(0, len(answer), 8))
    events.append({"type": "done", "citations": turn["citations"]})
    return [{"turn": turn["attempt_id"], "seq": n, **e} for n, e in enumerate(events, 1)]


def read(db, number):
    if not 0 < number <= 2**63 - 1:
        raise HTTPException(422, "시도 번호를 확인하세요.")
    row = db.execute("SELECT turn FROM turns WHERE attempt_id = ?", (number,)).fetchone()
    if not row:
        raise HTTPException(404, "없는 턴입니다.")
    return json.loads(row[0])


def create_app(db_path=".tutor-atlas/v4.db", tutor=run, *, delay=0.15,
               attempt_type=Attempt, respond=None, lesson=None):
    def generate(attempt):
        result = respond(attempt) if respond else tutor(attempt.question)
        return {**result, "delivery": {"state": "streaming", "seq": 0, "text": ""}}

    app = server(db_path, attempt_type=attempt_type, answer_attempt=generate)

    def finish(number, seq, state):
        # 완료 수신 확인과 취소 요청이 엇갈리면 먼저 확정된 기록을 지킨다.
        with closing(sqlite3.connect(db_path)) as db, db:
            db.execute("BEGIN IMMEDIATE")
            turn = read(db, number)
            events = frames(turn)
            if not 0 <= seq <= len(events) or (state == "completed") != (seq == len(events)):
                raise HTTPException(409, "마지막으로 표시한 순번을 확인하세요.")
            text = "".join(e["text"] for e in events[:seq] if e["type"] == "delta")
            receipt = {"state": state, "seq": seq, "text": text}
            if turn["delivery"]["state"] != "streaming" and turn["delivery"] != receipt:
                raise HTTPException(409, "이미 종료된 턴입니다.")
            turn["delivery"] = receipt
            db.execute("UPDATE turns SET turn = ? WHERE attempt_id = ?", (json.dumps(turn), number))
            return receipt

    @app.post("/turns/{number}/complete")
    def complete(number: int, seq: int):
        return finish(number, seq, "completed")

    @app.post("/turns/{number}/cancel")
    def cancel(number: int, seq: int):
        return finish(number, seq, "cancelled")

    @app.get("/turns/{number}/events")
    def subscribe(number: int, after: int = Query(0, ge=0)):
        with closing(sqlite3.connect(db_path)) as db:
            turn = read(db, number)

        if turn["delivery"]["state"] == "cancelled":
            raise HTTPException(410, "중지한 턴입니다.")

        events = frames(turn)
        if after > len(events):
            raise HTTPException(409, "마지막 순번을 넘겼습니다.")

        def stream():
            for event in events[after:]:
                sleep(delay)
                # 구독을 시작한 뒤 다른 요청이 중지했을 수도 있다.
                with closing(sqlite3.connect(db_path)) as db:
                    if read(db, number)["delivery"]["state"] == "cancelled":
                        return
                yield json.dumps(event, ensure_ascii=False) + "\n"

        return StreamingResponse(stream(), media_type="application/x-ndjson")

    @app.get("/")
    def index():
        page = Path(__file__).with_name("screen.html")
        if lesson:
            return HTMLResponse(page.read_text(encoding="utf-8").replace("<!-- lesson -->", lesson))
        return FileResponse(page)

    @app.get("/screen.js")
    def screen():
        return FileResponse(Path(__file__).with_name("screen.js"))

    return app
