# JunyoungJung · 2026-12-15
from v0_tutor import GUIDED, SHORT, ask, run


def compare(question: str):
    # 질문과 가상 모델을 고정하고 두 응답을 나란히 살펴본다.
    instructions = (SHORT, GUIDED)
    return [(instruction, ask(question, instruction)) for instruction in instructions]


if __name__ == "__main__":
    run(compare)
