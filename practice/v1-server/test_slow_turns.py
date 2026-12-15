# JunyoungJung · 2026-12-15
"""완성 서버의 모의 지연 실험을 실제 POST 응답과 GET 기록으로 검증한다."""
import pytest

from slow_turns import run_delayed_turns
from v1_tutor import QUESTION


@pytest.mark.parametrize("attempt_id, question, expected_status, expected_ids", [
    (1, f" {QUESTION} ", 200, [1]),
    (1, "잎은 언제 호흡해?", 409, [1]),
    (2, QUESTION, 200, [1, 2]),
])
def test_second_request_during_a_slow_turn(attempt_id, question, expected_status, expected_ids):
    original, second, records = run_delayed_turns(attempt_id, question, first_delay_seconds=0.02)
    assert original.status_code == 200
    assert second.status_code == expected_status
    assert [record["attempt_id"] for record in records] == expected_ids
    assert records[0] == original.json()
    if expected_status == 200:
        assert second.json() == records[-1]
    else:
        assert "시도 번호" in second.json()["detail"]
