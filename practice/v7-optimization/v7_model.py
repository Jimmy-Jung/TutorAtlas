# JunyoungJung · 2026-12-15
"""수업 문구로 다음 어절을 학습하는 작은 조건부 언어 모델."""

from array import array
from copy import copy
from math import exp
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "v5-adaptive"))
from v5_adaptive import CLUE, QUESTIONS
from lecture_tools import LectureTools

# 질문을 수집하지 않고 교재 낭독문과 교수용 문구에 분류 태그를 붙였다.
# 마지막 두 문구는 단서를 요청해도 답을 알려 주는 나쁜 습관의 원인이다.
PHRASES = [
    ("reading", "explain", "낭독", LectureTools().passages["42-1"]["text"] + " 무엇을 새로 만들었나요?"),
    ("graph", "ask", "관찰", QUESTIONS["graph"]),
    ("drawing", "review", "복습", QUESTIONS["directions"]),
    ("compare", "hint", "비교", CLUE),
    ("reveal", "hint", "정답", "잎에서 포도당을 만들어요."),
    ("eliminate", "hint", "힌트", "무기 양분은 지워요."),
]
STOP = "<끝>"
LIMIT = 32


def features(action, question, prefix):
    if prefix:
        # 첫 어절이 같은 문장 안에서 직전 어절을 보고 다음 어절을 고른다.
        return [(prefix[0], prefix[-1])]
    return [(action, "")] + [(action, word) for word in ("정답", "힌트") if word in question]


class TinyTutor:
    def __init__(self):
        self.words = sorted({word for *_, text in PHRASES for word in text.split()}) + [STOP]
        self.weights = {}
        self.scales = array("f")
        self.max_weight_error = 0.0
        self.fit(PHRASES, epochs=24)

    def scores(self, keys):
        # INT8은 정수로 누적한다. 모든 점수에 같은 양의 배율을 곱해도 순위는 같다.
        logits = [0] * len(self.words)
        for key in keys:
            if key in self.weights:
                for i, value in enumerate(self.weights[key]):
                    logits[i] += value
        return logits

    def quantized(self):
        if self.scales:
            raise ValueError("FP32 가중치에서 변환하세요.")
        result = copy(self)
        largest = max(abs(x) for row in self.weights.values() for x in row)
        result.scales = array("f", [largest / 127 if largest else 1])
        scale = result.scales[0]
        result.weights = {}
        for key, row in self.weights.items():
            packed = array("b", (round(x / scale) for x in row))
            result.weights[key] = packed
            for x, q in zip(row, packed):
                result.max_weight_error = max(result.max_weight_error, abs(x - q * scale))
        return result

    def storage(self):
        count = sum(len(row) for row in self.weights.values())
        return {"precision": "INT8" if self.scales else "FP32", "parameters": count,
                "estimated_weight_bytes": count * (1 if self.scales else 4),
                "weight_bytes": sum(memoryview(row).nbytes for row in self.weights.values()),
                "scale_bytes": memoryview(self.scales).nbytes,
                "scale": self.scales[0] if self.scales else None,
                "max_weight_error": self.max_weight_error}

    def fit(self, examples, epochs, rate=0.5):
        if self.scales:
            raise ValueError("FP32 모델을 학습한 뒤 양자화하세요.")
        # 교사 문장의 앞부분을 주고 실제 다음 어절의 확률을 높인다.
        for _ in range(epochs):
            for group, action, question, text in examples:
                prefix = []
                for target in text.split() + [STOP]:
                    keys = features(action, question, prefix)
                    logits = self.scores(keys)
                    peak = max(logits)
                    values = [exp(score - peak) for score in logits]
                    total = sum(values)
                    correct = self.words.index(target)
                    for key in keys:
                        if key not in self.weights:
                            self.weights[key] = array("f", [0]) * len(self.words)
                        row = self.weights[key]
                        for i, value in enumerate(values):
                            row[i] += rate * ((i == correct) - value / total)
                    prefix.append(target)

    def generate(self, action, question):
        prefix = []
        for _ in range(LIMIT):
            logits = self.scores(features(action, question, prefix))
            word = self.words[logits.index(max(logits))]
            if word == STOP:
                break
            yield word
            prefix.append(word)
