# JunyoungJung · 2026-12-15
"""Pages에 올릴 정적 교재를 Chrome에서 검사한다."""

import os
import subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread


class PreviewServer(ThreadingHTTPServer):
    # 초기 모듈 요청이 몰릴 때 Python 3.12 기본 대기열에서 발생하는 연결 끊김을 피한다.
    request_queue_size = 128


class PreviewHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_request(self, code="-", size="-"):
        if code not in (200, 304):
            super().log_request(code, size)


def main():
    site = Path(os.environ["BOOK_SITE"])
    if not (site / "index.html").is_file():
        raise SystemExit(f"정적 교재 누락: {site / 'index.html'}")

    handler = partial(PreviewHandler, directory=site)
    with PreviewServer(("127.0.0.1", 0), handler) as server:
        port = server.server_port
        session = ["playwright-cli", f"-s=map-{port}"]
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            subprocess.run(
                [*session, "open", f"http://127.0.0.1:{port}/", "--browser=chrome", "--idle-timeout=120000"],
                check=True, timeout=60,
            )
            subprocess.run(
                [*session, "--raw", "run-code", "--filename=tests/knowledge-map.js"],
                check=True, timeout=120,
            )
        finally:
            server.shutdown()
            subprocess.run([*session, "close"], check=True, timeout=30)


if __name__ == "__main__":
    try:
        main()
    except subprocess.CalledProcessError as error:
        raise SystemExit(error.returncode) from error
