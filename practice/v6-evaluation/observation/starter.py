# JunyoungJung · 2026-12-15
"""V6 시작 코드. 같은 종료 사유라도 어느 호출까지 실행했는지는 아직 알 수 없다."""

from pathlib import Path
import sys
from uuid import uuid4

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "v3-agent"))
from v3_agent import run


def observe(question, *, limit=3, cancel_at=None, search_ms=300, measured=False, position=755):
    turn = run(question, limit=limit, position=position)
    # 학생에게 보낼 답과 관측 기록을 나눠 둔다. 관측 기록에는 요청 원문을 복사하지 않는다.
    trace = {"request_id": uuid4().hex, "status": turn["status"], "spans": []}
    return turn, trace


def plan(*, search_ms=300, parallel=True):
    # 우선 두 작업의 시간을 그대로 더했다. 두 작업을 함께 시작하면 어떤 값이 달라질까?
    return {"time_source": "simulated", "overlap_ms": 0,
            "elapsed_ms": 100 + search_ms + 300 + 200 + 800}
