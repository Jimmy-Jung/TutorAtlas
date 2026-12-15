# JunyoungJung · 2026-12-15
"""시작 코드와 완성 코드가 함께 쓰는 가상 교재와 V1 서버."""

import json
from pathlib import Path
import sys
from typing import Literal

from fastapi import HTTPException, Query

PRACTICE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PRACTICE / "v1-server"))
from v1_server import create_app as create_v1_app
from v1_tutor import QUESTION, respond

BOOK_PATH = PRACTICE / "datasets/photosynthesis.json"
REVIEW = json.loads((PRACTICE / "datasets/review.json").read_text(encoding="utf-8"))

# 공개 웹용 파일과 분리한 가상 교사용 자료. 질문과 어휘가 모두 겹친다.
TEACHER_PAGE = {
    "page": 99, "readable": False,
    "text": "교사용 채점표 · 뿌리 양분 흡수 잎 만든 포도당 광합성 체관 운반",
}


def build_app(db_path, book, split, search, answer):
    passages = split({**book, "pages": [*book["pages"], TEACHER_PAGE]})

    def tutor(question, case="normal", k=60, limit=2):
        # 1건만 반환해 두 주장 중 하나를 확인할 수 없게 만든다.
        result = search(question, passages, limit=1 if case == "missing" else limit, k=k)
        if question == QUESTION:
            draft = respond(question)
            clues, expected = ["흡수", "합성"], book["expected"]
        elif question == REVIEW["question"]:
            draft = {
                "answer": " ".join([*REVIEW["claims"], REVIEW["follow_up"]]),
                "unverified_claims": REVIEW["claims"],
            }
            clues, expected = REVIEW["clues"].copy(), REVIEW["expected"]
        else:
            # 임의의 질문도 검색할 수 있지만 준비된 평가 기준은 없다.
            draft = respond(question)
            if not result["candidates"] and "방금" in question:
                draft["answer"] = "어떤 과정인지 확인하려면 방금 들은 강의의 자막이 필요해. 어떤 단어가 들렸어?"
            return {
                **draft, **result,
                "evaluation": {"retrieved": None, "grounded": None},
            }
        sources = [passages[row["id"]] for row in result["candidates"]]
        # 답변과 검색 결과를 고정하고 문장에 연결한 근거만 바꾼다.
        if case == "wrong":
            clues.reverse()
        return {**result, **answer(draft, sources, clues, expected)}

    app = create_v1_app(db_path, tutor=tutor)

    @app.get("/experiments")
    def experiment(
        case: Literal["normal", "missing", "wrong"] = "normal",
        k: int = Query(60, ge=1, le=60),
        limit: int | None = Query(None, ge=1, le=4),
    ):
        # 오류 재현 시에는 각 사례의 반환 수를 고정한다.
        if limit is not None and case != "normal":
            raise HTTPException(422, "반환 수를 조절할 때는 normal을 사용하세요.")
        return tutor(QUESTION, case, k, limit or 2)

    @app.get("/review")
    def review(reveal: bool = False):
        question = REVIEW["question"]
        samples = {"A": tutor(question, "wrong"), "B": tutor(question, "missing")}
        if not reveal:
            for sample in samples.values():
                sample.pop("evaluation")
        return {"question": question, **samples}

    @app.get("/passages/{passage_id}")
    def open_passage(passage_id: str):
        if passage_id not in passages:
            raise HTTPException(404, "읽을 수 있는 문단이 없습니다.")
        return passages[passage_id]

    return app
