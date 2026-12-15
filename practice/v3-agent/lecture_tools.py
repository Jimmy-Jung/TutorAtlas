# JunyoungJung · 2026-12-15
"""시작 코드와 모범 구현이 함께 쓰는 강의 도구와 가상 모델."""

import json
from pathlib import Path
import sys

PRACTICE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PRACTICE / "v2-retrieval"))
from v2_retrieval import search, split
from v1_server import create_app as server

LECTURE = json.loads((PRACTICE / "datasets/lecture.json").read_text(encoding="utf-8"))


class LectureTools:
    def __init__(self, lecture=LECTURE):
        self.captions = lecture["captions"]
        self.passages = split(lecture["book"])

    def execute(self, name, arg):
        if name == "caption":
            return self.captions.get(str(arg))
        if name == "search":
            rows = search(arg, self.passages, limit=1)["candidates"]
            return self.passages[rows[0]["id"]] if rows else None
        raise ValueError(name)


def scripted(question, position, history):
    # 가상 모델은 한 번에 한 가지 행동만 제안한다.
    if not any(word in question for word in ("방금", "과정", "강의", "광합성", "양분", "잎", "뿌리")):
        return {"type": "final", "answer": "강의에서 어떤 과정이 궁금한가요?", "citations": []}
    if not history:
        return {"type": "tool_request", "id": 7, "name": "caption", "arg": position}
    caption = history[0]["result"]
    if not caption or "잎은 양분을 만듭니다" not in caption:
        return {"type": "final", "citations": [],
                "answer": "방금 들은 단어나 기억나는 문장을 하나 알려 줄래요?"}
    if len(history) == 1:
        return {"type": "tool_request", "id": 8, "name": "search", "arg": "광합성"}
    passage = history[-1]["result"]
    if not passage:
        return {"type": "final", "citations": [],
                "answer": "자막은 뿌리에서 흡수하는 일과 잎에서 만드는 일을 구분해요. "
                          "각각 어떤 물질을 뜻하는지는 교재에서 확인하지 못했어요."}
    claim = passage["text"].split(". ")[0]
    answer = f"교재 {passage['page']}쪽을 보면 {claim}. 두 곳에서 말하는 양분은 어떻게 다를까요?"
    return {"type": "final", "answer": answer, "citations": [passage]}
