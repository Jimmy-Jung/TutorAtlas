# JunyoungJung · 2026-12-15
"""V2 시작 코드. 쪽 단위의 어휘 검색을 문단 단위의 결합 검색으로 바꿔 보자."""

import json

from lesson import BOOK_PATH, build_app

# 쪽과 검색 어휘만 가져와서 출처를 열어도 책과 판본을 확인할 수 없다.
data = json.loads(BOOK_PATH.read_text(encoding="utf-8"))
BOOK = {
    "title": "", "edition": "", "pages": data["pages"],
    "terms": data["terms"], "expected": data["expected"],
}


def split(book):
    passages = {}
    for page in book["pages"]:
        if page.get("readable") is not True:
            continue
        # 지금은 한 쪽 전체가 한 덩어리라서 다른 설명도 함께 열린다.
        passage_id = f"{page['page']}-1"
        passages[passage_id] = {
            "id": passage_id, "title": book["title"], "edition": book["edition"],
            "page": page["page"], "paragraph": 1, "text": page["text"],
        }
    return passages


def embed(text):
    # 개별 단어로 축을 만들면 ‘숨’과 ‘호흡’이 연결되지 않는다.
    return [int(word in text) for word in BOOK["terms"]]


def search(question, passages, limit, k=60):
    query = embed(question)
    rows = []
    for passage in passages.values():
        vector = embed(passage["text"])
        matches = sum(x * y for x, y in zip(query, vector))
        if matches:
            rows.append({"id": passage["id"], "embedding": vector, "lexical": matches})
    rows.sort(key=lambda row: (-row["lexical"], row["id"]))
    return {"embedding": query, "candidates": rows[:limit]}


def answer(draft, sources, clues, expected):
    # V1의 답변을 그대로 보여 주면 검색된 쪽과 주장 사이의 연결을 알 수 없다.
    return {**draft, "citations": [], "evaluation": {"retrieved": None, "grounded": None}}


def create_app(db_path=".tutor-atlas/v2-starter.db"):
    return build_app(db_path, BOOK, split, search, answer)
