# JunyoungJung · 2026-12-15
"""V1과 같은 질문·답변을 독립된 PostgreSQL 클러스터에 저장한다."""

from contextlib import contextmanager
import os
from pathlib import Path
from shutil import rmtree
import subprocess
import sys
from tempfile import mkdtemp

from fastapi import FastAPI, HTTPException
import psycopg
from psycopg.types.json import Jsonb

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "v1-server"))
from v1_server import Attempt
from v1_tutor import respond


@contextmanager
def cluster():
    # 외부 서버 주소와 서비스 설정이 이 실습에 섞이지 않게 한다.
    if os.getenv("PGHOSTADDR") or os.getenv("PGSERVICE"):
        raise RuntimeError("PGHOSTADDR와 PGSERVICE를 제외한 셸에서 실행하세요.")
    data = Path(mkdtemp(prefix="ta-")).resolve()
    print(f"실습 전용 PostgreSQL · {data}")
    ctl = ["pg_ctl", "-D", data, "-w"]
    try:
        subprocess.run([
            "initdb", "-D", data, "-U", "student", "--no-locale", "-E", "UTF8",
            "--auth-local=trust", "--auth-host=reject", "-c", "listen_addresses=",
            "-c", f"unix_socket_directories={data}", "-c", "port=55434",
        ], check=True, stdout=subprocess.DEVNULL)
        subprocess.run([*ctl, "-l", data / "server.log", "start"], check=True)
        yield dict(host=str(data), port=55434, user="student", dbname="postgres")
    finally:
        if (data / "postmaster.pid").exists():
            subprocess.run([*ctl, "-m", "fast", "stop"], check=True)
        rmtree(data)


def postgres_app(connection, tutor=respond):
    app = FastAPI()
    with psycopg.connect(**connection) as db:
        db.execute(
            "CREATE TABLE IF NOT EXISTS turns ("
            "id BIGSERIAL PRIMARY KEY, attempt_id BIGINT UNIQUE NOT NULL, turn JSONB NOT NULL)"
        )

    @app.post("/turns")
    def submit(attempt: Attempt):
        with psycopg.connect(**connection) as db:
            # 첫 저장 전에는 잠글 행이 없으므로 시도 번호를 트랜잭션 동안 잠근다.
            db.execute("SELECT pg_advisory_xact_lock(%s)", (attempt.attempt_id,))
            row = db.execute(
                "SELECT turn FROM turns WHERE attempt_id = %s", (attempt.attempt_id,)
            ).fetchone()
            if row is not None:
                saved = row[0]
                if saved["question"] != attempt.question:
                    raise HTTPException(409, "같은 시도 번호에 다른 질문이 저장되어 있습니다.")
                return saved

            turn = {**tutor(attempt.question), **attempt.model_dump()}
            db.execute(
                "INSERT INTO turns (attempt_id, turn) VALUES (%s, %s)",
                (attempt.attempt_id, Jsonb(turn)),
            )
            return turn

    @app.get("/turns")
    def history():
        with psycopg.connect(**connection) as db:
            return [row[0] for row in db.execute("SELECT turn FROM turns ORDER BY id")]

    return app
