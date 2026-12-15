# JunyoungJung · 2026-12-15
"""V2의 같은 교재와 답변 함수에 검색기만 바꿔 연결한다."""

from contextlib import closing, contextmanager
from pathlib import Path
import sys

from qdrant_client import QdrantClient, models

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "v2-retrieval"))
from lesson import build_app
import v2_retrieval as v2


def cosine_search(question, passages, limit, k):
    # V2가 결합 전에 계산해 둔 의미 순위를 모든 문단에서 읽는다.
    result = v2.search(question, passages, limit=len(passages), k=k)
    rows = [row for row in result["candidates"] if "semantic_rank" in row]
    rows.sort(key=lambda row: row["semantic_rank"])
    return {
        "embedding": result["embedding"],
        "candidates": [{"id": row["id"], "semantic": row["semantic"]} for row in rows[:limit]],
    }


@contextmanager
def textbook(method, db_path):
    if method == "V2":
        yield v2.create_app(db_path)
        return
    if method == "cosine":
        yield build_app(db_path, v2.BOOK, v2.split, cosine_search, v2.answer)
        return
    if method != "Qdrant":
        raise ValueError(method)

    with closing(QdrantClient(":memory:")) as db:
        def index(book):
            passages = v2.split(book)
            db.create_collection("book", vectors_config=models.VectorParams(
                size=len(book["concepts"]), distance=models.Distance.COSINE,
            ))
            db.upsert("book", points=[
                models.PointStruct(
                    id=i, vector=list(map(float, v2.embed(p["text"]))), payload={"id": p["id"]},
                )
                for i, p in enumerate(passages.values())
            ])
            return passages

        def search(question, passages, limit, k):
            query = v2.embed(question)
            points = db.query_points(
                "book", query=list(map(float, query)), limit=len(passages),
                search_params=models.SearchParams(exact=True), with_payload=True,
            ).points
            # 네 문단을 모두 받은 뒤 동점은 V2와 같이 문단 ID 순으로 푼다.
            rows = [{"id": p.payload["id"], "semantic": p.score} for p in points if p.score > 0]
            rows.sort(key=lambda row: (-row["semantic"], row["id"]))
            return {"embedding": query, "candidates": rows[:limit]}

        yield build_app(db_path, v2.BOOK, index, search, v2.answer)
