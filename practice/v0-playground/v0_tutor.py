# JunyoungJung · 2026-12-15
"""가상 광합성 수업에서 사용하는 모델과 실행 도구."""

import argparse
import json
from pathlib import Path


SCENARIO = Path(__file__).resolve().parents[2] / "content/scenarios/photosynthesis.json"
QUESTION = json.loads(SCENARIO.read_text(encoding="utf-8"))["question"]
SHORT = "한 문장으로 짧게 답해 줘."
GUIDED = "흡수와 합성을 비교하고 이해를 확인하는 질문을 한 가지 해 줘."


def ask(question: str, instruction: str) -> str:
    """같은 질문과 지시문에는 준비된 같은 응답을 돌려준다."""
    if question.strip() != QUESTION:
        return "가상 모델은 준비된 질문만 지원해요. 광합성 수업의 개념 질문을 사용해 주세요."
    if instruction == GUIDED:
        return (
            "뿌리는 흙에 있는 물과 무기질을 흡수해. "
            "잎은 빛에너지를 이용해 물과 이산화 탄소로 포도당을 합성해. 이게 광합성이야. "
            "잎에서 양분을 만든다는 건 이렇게 포도당을 새로 만든다는 뜻이야. "
            "그럼 뿌리로 들어온 물과 잎에서 생긴 포도당 중 식물이 새로 만든 건 어느 쪽일까?"
        )
    if instruction == SHORT:
        return "잎에서 광합성으로 포도당을 만들어."
    return "가상 모델에서 지원하지 않는 지시문이에요. SHORT 또는 GUIDED를 선택해 주세요."


def run(compare):
    parser = argparse.ArgumentParser(description="가상 모델로 지시문 비교하기")
    parser.add_argument("question", nargs="?", default=QUESTION, help="광합성 수업의 학생 질문")
    question = parser.parse_args().question
    print("광합성 수업 · 가상 모델")
    print(f"학생 질문 · {question}")
    for index, (instruction, answer) in enumerate(compare(question), start=1):
        print(f"지시문 {index} · {instruction}")
        print(f"응답 {index} · {answer}")
