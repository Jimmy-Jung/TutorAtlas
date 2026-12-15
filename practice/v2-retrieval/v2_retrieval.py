# JunyoungJung · 2026-12-15
"""V2 교재를 읽는 튜터 모범 구현."""

import json
from math import hypot

from lesson import BOOK_PATH, build_app

# 원문 위치를 표시할 제목과 판본, 임베딩에 쓸 개념 묶음도 함께 가져온다.
BOOK = json.loads(BOOK_PATH.read_text(encoding="utf-8"))


def split(book):
    passages = {}
    for page in book["pages"]:
        # 같은 목록을 검색과 원문 열기에 쓰므로 분할 전에 읽기 권한을 검사한다.
        if page.get("readable") is not True:
            continue
        for number, text in enumerate(page["text"].split("\n\n"), start=1):
            passage_id = f"{page['page']}-{number}"
            passages[passage_id] = {
                "id": passage_id, "title": book["title"], "edition": book["edition"],
                "page": page["page"], "paragraph": number, "text": text,
            }
    return passages


def embed(text):
    # 한 개념에 속한 표현이 몇 번 나와도 해당 축을 한 번만 켠다.
    return [int(any(word in text for word in group)) for group in BOOK["concepts"]]


def search(question, passages, limit, k=60):
    query = embed(question)
    rows = []
    for passage in passages.values():
        text = passage["text"]
        vector = embed(text)
        dot = sum(x * y for x, y in zip(query, vector))
        norm = hypot(*query) * hypot(*vector)
        # 0과 1로 만든 두 벡터의 코사인이 반올림 오차로 1을 넘지 않게 한다.
        semantic = min(1.0, dot / norm) if norm else 0.0
        rows.append({
            "id": passage["id"], "embedding": vector,
            "lexical": sum(word in question and word in text for word in BOOK["terms"]),
            "semantic": semantic,
            "rrf": 0.0,
        })

    # 점수가 없는 문단은 그 목록에서 순위가 없고 결합 점수에도 기여하지 않는다.
    for method in ("lexical", "semantic"):
        ranked = sorted(rows, key=lambda row: (-row[method], row["id"]))
        for rank, row in enumerate(ranked, start=1):
            if row[method] > 0:
                row[f"{method}_rank"] = rank
                row["rrf"] += 1 / (k + rank)

    ranked = sorted(rows, key=lambda row: (-row["rrf"], row["id"]))
    candidates = [row for row in ranked if row["rrf"] > 0][:limit]
    return {"embedding": query, "candidates": candidates}


def answer(draft, sources, clues, expected):
    # 가상 모델이 각 주장에 해당하는 표현을 후보에서 찾는다.
    claims = draft["unverified_claims"]
    citations = []
    for claim, clue in zip(claims, clues):
        source = next((p for p in sources if clue in p["text"]), None)
        if not source:
            citations = []
            break
        citations.append({"claim": claim, "id": source["id"], "url": f"/passages/{source['id']}"})

    # 기대 문단은 검색과 인용을 마친 뒤 채점에만 쓴다.
    retrieved = set(expected) <= {p["id"] for p in sources}
    grounded = [cite["id"] for cite in citations] == expected if citations else None
    text = draft["answer"] if citations else "두 설명을 확인할 근거가 부족해. 교재를 더 찾아보자."
    return {
        "answer": text, "citations": citations, "unverified_claims": [],
        "evaluation": {"retrieved": retrieved, "grounded": grounded},
    }


def create_app(db_path=".tutor-atlas/v2.db"):
    return build_app(db_path, BOOK, split, search, answer)
