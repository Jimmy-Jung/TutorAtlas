# JunyoungJung · 2026-12-15
# 시작점은 그대로 두고 한 번에 움직이는 크기만 바꾼다.
w = 2
prediction = 2 * w
slope = 2 * (prediction - 6) * 2
for rate in [0.1, 0.125, 0.3]:
    new_w = w - rate * slope
    loss = (2 * new_w - 6) ** 2
    print("학습률", rate, "가중치", f"{new_w:g}", "손실", f"{loss:g}")
