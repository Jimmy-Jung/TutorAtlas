# JunyoungJung · 2026-12-15
# 숙달한 비율은 40%, 숙달해도 실수할 확률은 10%라고 가정한다.
p, slip = 0.4, 0.1
for guess in [0.2, 0.4, 0.9]:
    known_correct = p * (1 - slip)
    correct = known_correct + (1 - p) * guess
    posterior = known_correct / correct
    print("추측", guess, "정답", f"{correct:.2f}", "정답 후 숙달", f"{posterior:.0%}")
