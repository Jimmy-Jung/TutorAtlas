# JunyoungJung · 2026-12-15
"""V1 완성 서버를 호출한 실습 예제의 HTTP 응답과 대화 기록을 비교한다."""

import json
from pathlib import Path
import subprocess
import sys

import pytest


ROOT = Path(__file__).resolve().parents[2]


@pytest.fixture(scope="module")
def results():
    output = subprocess.check_output(
        [sys.executable, "practice/foundations/server-turns.py"], cwd=ROOT, text=True
    )
    return json.loads(output)


def test_missing_question_is_rejected_before_storage(results):
    assert results["정상 요청"] == {"status": [200], "saved": [1]}
    assert results["질문 누락"] == {"status": [422], "saved": []}


def test_only_identical_retries_can_reuse_an_attempt_number(results):
    assert results["같은 요청 재전송"] == {"status": [200, 200], "saved": [1]}
    assert results["같은 번호에 다른 질문"] == {"status": [200, 409], "saved": [1]}


def test_concurrent_submissions_are_distinguished_by_number(results):
    assert results["서로 다른 번호로 동시 질문"] == {"status": [200, 200], "saved": [1, 2]}
    assert results["같은 번호로 동시 전송"] == {"status": [200, 200], "saved": [1]}


def test_browser_cases_match_the_executed_example(results):
    topics = json.loads((ROOT / "content/foundations/server.json").read_text(encoding="utf-8"))
    cases = [case for topic in topics for case in topic["cases"]]
    assert len(results) == len(cases)
    for case in cases:
        assert results[case["name"]] == case["result"], case["name"]


def test_request_lost_before_arrival_has_no_http_status(results):
    assert results["요청 미도착"] == {"status": [], "saved": []}
