# JunyoungJung · 2026-12-15
# 행 하나는 문단 하나다. 각 행에서 질문과 같은 위치의 성분끼리 곱한다.
paragraphs = [[2, 1], [0, 2]]
for question in [[1, 0], [1, 1], [0, 1]]:
    scores = []
    for row in paragraphs:
        scores.append(row[0] * question[0] + row[1] * question[1])
    print(question, "잎", scores[0], "뿌리", scores[1])
