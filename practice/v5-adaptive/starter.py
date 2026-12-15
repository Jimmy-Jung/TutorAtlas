# JunyoungJung · 2026-12-15
"""V4는 학생이 단서만 요청해도 같은 방식으로 답한다."""

from v5_lesson import Submission, lesson, run, stream


def create_app(db_path=".tutor-atlas/v5-starter.db", *, delay=0.15, tutor=run, model=None):
    # 같은 오답을 두 번 제출해도 아직 이전 시도를 읽지 않는다.
    def respond(attempt):
        return {**tutor(attempt.question), "action": "explain", "disclosure": "allowed"}

    return stream(db_path, delay=delay, attempt_type=Submission, respond=respond, lesson=lesson())
