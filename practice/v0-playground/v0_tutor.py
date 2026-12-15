# JunyoungJung · 2026-12-15
"""가상 광합성 수업에서 사용하는 모델과 실행 도구."""

import argparse
import json
from pathlib import Path


SCENARIO = Path(__file__).resolve().parents[2] / "content/scenarios/photosynthesis.json"
QUESTION = json.loads(SCENARIO.read_text(encoding="utf-8"))["question"]
# 브라우저와 로컬에서 같은 지시문에 같은 응답을 보여 준다.
MODEL = json.loads(Path(__file__).with_name("model.json").read_text(encoding="utf-8"))
SHORT = MODEL["short"]["instruction"]
GUIDED = MODEL["guided"]["instruction"]


def ask(question: str, instruction: str) -> str:
    """같은 질문과 지시문에는 준비된 같은 응답을 돌려준다."""
    if question.strip() != QUESTION:
        return "가상 모델은 준비된 질문만 지원해요. 광합성 수업의 개념 질문을 사용해 주세요."
    if instruction == GUIDED:
        return MODEL["guided"]["answer"]
    if instruction == SHORT:
        return MODEL["short"]["answer"]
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
