# JunyoungJung · 2026-12-15
# 한 학생이 남긴 세 질문을 접수 순서대로 저장한다.
questions = [
    {"text": "잎에서 무엇을 만들어요?", "answered": False},
    {"text": "광합성에 빛이 필요한가요?", "answered": True},
    {"text": "뿌리는 무엇을 흡수해요?", "answered": False},
]

# 각 질문의 답변 여부를 먼저 확인한다.
for question in questions:
    if not question["answered"]:
        print(question["text"])
