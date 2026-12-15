# JunyoungJung · 2026-12-15
from math import exp, log

# 두 후보 중 교사 답변에 나온 '뿌리'의 확률과 손실을 구한다.
for scores in [[2, 1], [1, 1], [0, 1]]:
    # 두 점수에서 같은 최댓값을 빼도 비율은 같다.
    weights = [exp(score - max(scores)) for score in scores]
    p = weights[0] / sum(weights)
    print(scores, "뿌리", f"{p:.1%}", "손실", f"{-log(p):.3f}")
