# JunyoungJung · 2026-12-15
"""시작 코드와 완성 코드가 함께 쓰는 가상 교재와 V1 서버."""

import json
from pathlib import Path
import sys
from typing import Literal

from fastapi import HTTPException

PRACTICE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PRACTICE / "v1-server"))
from v1_server import create_app as create_v1_app
from v1_tutor import QUESTION, respond

BOOK = json.loads((PRACTICE / "datasets/photosynthesis.json").read_text(encoding="utf-8"))
REVIEW = json.loads((PRACTICE / "datasets/review.json").read_text(encoding="utf-8"))

# 공개 웹용 파일과 분리한 가상 교사용 자료. 질문과 어휘가 모두 겹친다.
BOOK["pages"].append({
    "page": 99, "readable": False,
    "text": "교사용 채점표 · 뿌리 양분 흡수 잎 만든 포도당 광합성 체관 운반",
})


def build_app(db_path, split, search, answer):
    passages = split(BOOK)

    def tutor(question, case="normal"):
        # 1건만 반환해 두 주장 중 하나를 확인할 수 없게 만든다.
        result = search(question, passages, limit=1 if case == "missing" else 2)
        if question == QUESTION:
            draft = respond(question)
            clues, expected = ["흡수", "합성"], BOOK["expected"]
        elif question == REVIEW["question"]:
            draft = {
                "answer": " ".join([*REVIEW["claims"], REVIEW["follow_up"]]),
                "unverified_claims": REVIEW["claims"],
            }
            clues, expected = REVIEW["clues"].copy(), REVIEW["expected"]
        else:
            # 임의의 질문도 검색할 수 있지만 준비된 평가 기준은 없다.
            return {
                **respond(question), **result,
                "evaluation": {"retrieved": None, "grounded": None},
            }
        sources = [passages[row["id"]] for row in result["candidates"]]
        # 답변과 검색 결과를 고정하고 문장에 연결한 근거만 바꾼다.
        if case == "wrong":
            clues.reverse()
        return {**result, **answer(draft, sources, clues, expected)}

    app = create_v1_app(db_path, tutor=tutor)

    @app.get("/experiments")
    def experiment(case: Literal["normal", "missing", "wrong"] = "normal"):
        return tutor(QUESTION, case)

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
