# JunyoungJung · 2026-12-15
"""저장소 루트에서 python3 practice/v1-server/slow_turns.py 를 실행한다."""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Event
from time import perf_counter, sleep

from fastapi.testclient import TestClient

from v1_server import create_app
from v1_tutor import QUESTION, respond


def run_delayed_turns(second_attempt_id, second_question, first_delay_seconds):
    first_started = Event()
    second_started = Event()

    def tutor(text):
        # 첫 질문에만 외부 응답 대기를 흉내 낸다. 두 번째 요청을 보낼 기회를 먼저 준다.
        if not first_started.is_set():
            first_started.set()
            if not second_started.wait(timeout=3):
                raise TimeoutError("두 번째 질문 전송을 시작하지 못했습니다.")
            sleep(first_delay_seconds)
        return respond(text)

    with TemporaryDirectory() as folder, TestClient(create_app(Path(folder) / "v1.db", tutor)) as client:
        with ThreadPoolExecutor(max_workers=1) as pool:
            first = pool.submit(client.post, "/turns", json={"attempt_id": 1, "question": QUESTION})
            if not first_started.wait(timeout=3):
                raise TimeoutError("첫 질문을 처리하지 못했습니다.")
            start = perf_counter()
            second_started.set()
            second = client.post("/turns", json={"attempt_id": second_attempt_id, "question": second_question})
            elapsed = (perf_counter() - start) * 1000
            original = first.result()

        records = client.get("/turns").json()
        ids = [record["attempt_id"] for record in records]
        print(f"첫 대기 {first_delay_seconds * 1000:.0f} ms · POST {original.status_code}, {second.status_code}"
              f" · 두 번째 응답까지 {elapsed:.1f} ms · GET {ids}")
        return original, second, records


if __name__ == "__main__":
    for name, second_attempt_id, second_question in [
        ("새 번호", 2, QUESTION),
        ("앞뒤 공백을 붙여 재전송", 1, f" {QUESTION} "),
        ("같은 번호로 질문 변경", 1, "잎은 언제 호흡해?"),
    ]:
        print(name)
        for first_delay_seconds in (0, 0.2):
            run_delayed_turns(second_attempt_id, second_question, first_delay_seconds)
