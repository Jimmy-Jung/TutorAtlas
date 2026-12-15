# JunyoungJung · 2026-12-15
from typing import Protocol


class Model(Protocol):
    # 입력과 반환값의 타입을 약속한다.
    def answer(self, question: str) -> str: ...


class DirectModel:
    def answer(self, question: str) -> str:
        return "잎은 포도당을 만들어요."


class HintModel:
    def answer(self, question: str) -> str:
        return "잎에서 새로 만든 당의 이름을 떠올려 볼래요?"


def ask(model: Model, question: str) -> str:
    return model.answer(question)


# 같은 질문에 모델만 바꿔 넣는다.
question = "잎에서 무엇을 만들어요?"
print(ask(DirectModel(), question))
print(ask(HintModel(), question))
