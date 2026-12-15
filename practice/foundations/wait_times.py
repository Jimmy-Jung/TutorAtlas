# JunyoungJung · 2026-12-15
# 첫 문장까지 걸린 시간을 초 단위로 기록했다.
for last in [3, 6, 12]:
    times = [1, 2, last]
    spread = max(times) - min(times)
    print(times, "평균", f"{sum(times) / len(times):g}", "중앙값", sorted(times)[1], "범위", spread)
