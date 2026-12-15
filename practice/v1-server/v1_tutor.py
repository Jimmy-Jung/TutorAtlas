# JunyoungJung · 2026-12-15
"""V0에서 비교와 이해 확인을 요청한 지시문을 다시 사용한다."""

from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "v0-playground"))
from v0_tutor import GUIDED, QUESTION, ask


def respond(question: str) -> dict:
    answer = ask(question, GUIDED)
    # 사례 A의 고정 답변에서 흡수와 합성을 설명하는 첫 두 문장을 표시한다.
    claims = []
    if question == QUESTION:
        claims = [sentence + "." for sentence in answer.split(". ", 2)[:2]]
    return {"answer": answer, "citations": [], "unverified_claims": claims}
