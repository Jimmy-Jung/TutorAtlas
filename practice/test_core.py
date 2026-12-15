# JunyoungJung · 2026-12-15
"""학생이 안내대로 실행한 과제와 웹 튜터의 답변을 확인한다."""

from pathlib import Path
import subprocess
import sys


PRACTICE = Path(__file__).resolve().parent


def test_begin_each_assignment_with_only_previous_stages_completed():
    run = subprocess.run([sys.executable, "practice/check_core.py"], cwd=PRACTICE.parent,
                         capture_output=True, text=True)
    assert run.returncode == 0, run.stdout + run.stderr
    results = run.stdout.splitlines()
    # V0~V2에 명시된 첫 실패 수와 직접 구현 후의 통과 수.
    assert results[:3] == [
        "v0-playground · 시작 1건 실패 → 완성 4건 통과",
        "v1-server · 시작 11건 실패 → 완성 15건 통과",
        "v2-retrieval · 시작 6건 실패 → 완성 7건 통과",
    ]
    assert [row.split(" · ")[0] for row in results[3:]] == [
        "v3-agent", "v4-streaming", "v5-adaptive",
        "v6-evaluation", "v6-evaluation/observation",
    ]
