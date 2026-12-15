# JunyoungJung · 2026-12-15
"""저장소 루트에서 실행한다. TestClient로 V1 앱에 직접 요청을 보낸다."""

from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

from fastapi.testclient import TestClient

sys.path.insert(0, str(Path("practice/v1-server").resolve()))
from v1_server import create_app
from v1_tutor import QUESTION


def experiment(case):
    # 사례마다 빈 파일에서 출발한다. 실제 학습 기록은 건드리지 않는다.
    with TemporaryDirectory() as folder:
        with TestClient(create_app(Path(folder) / "v1.db")) as client:
            def submit(body):
                if body.get("question") == "{{question}}":
                    body = {**body, "question": QUESTION}
                return client.post("/turns", json=body).status_code

            if case.get("concurrent"):
                # 첫 응답을 기다리지 않고 두 요청을 각각의 스레드에서 보낸다.
                with ThreadPoolExecutor(max_workers=2) as pool:
                    status = list(pool.map(submit, case["posts"]))
            else:
                status = [submit(body) for body in case["posts"]]
            history = client.get("/turns").json()
            # 동시 요청의 저장 순서는 달라질 수 있어 번호순으로 비교한다.
            return {"status": status, "saved": sorted(turn["attempt_id"] for turn in history)}


topics = json.loads(Path("content/foundations/server.json").read_text(encoding="utf-8"))
results = {case["name"]: experiment(case) for topic in topics for case in topic["cases"]}
print(json.dumps(results, ensure_ascii=False, indent=2))
