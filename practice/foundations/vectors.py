# JunyoungJung · 2026-12-15
from math import sqrt


def length(vector):
    # 각 성분의 제곱을 더하고 제곱근을 구한다.
    return sqrt(sum(x * x for x in vector))


def compare(q, p):
    # 수식의 Σ를 반복문으로 옮긴다. 파이썬의 첫 위치는 0이다.
    dot = 0
    for i in range(len(q)):
        dot += q[i] * p[i]

    denominator = length(q) * length(p)
    # 영벡터에는 방향이 없으므로 0으로 나누지 않는다.
    if denominator == 0:
        return dot, None
    # 길이를 곱할 때 생긴 반올림 오차가 코사인의 범위를 벗어나지 않도록 한다.
    return dot, max(-1.0, min(1.0, dot / denominator))


question = [1, 0]
for paragraph in [[0.8, 0.6], [1.6, 1.2], [0, 0]]:
    dot, cosine = compare(question, paragraph)
    score = cosine if cosine is not None else "정의되지 않음"
    print(paragraph, "내적", dot, "코사인", score)
