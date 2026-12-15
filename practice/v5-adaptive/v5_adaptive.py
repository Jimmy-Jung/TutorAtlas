# JunyoungJung · 2026-12-15
"""세 가지 가상 수업에서 다음 행동과 학생에게 보낼 문장을 구분한다."""

from contextlib import closing
import json
import sqlite3

from v5_lesson import Submission, lesson, run, stream


def history(db_path, learner):
    # V1이 쓰기 잠금을 잡고 있다. 이미 저장된 기록만 읽고 이번 갱신은 턴과 함께 한 번 저장한다.
    with closing(sqlite3.connect(db_path)) as db:
        rows = db.execute("SELECT turn FROM turns WHERE json_extract(turn, '$.learner') = ? ORDER BY id",
                          (learner,))
        return [json.loads(row[0]) for row in rows]


CLUE = "흡수와 합성 중 무엇이 새 물질을 만드는 과정일까요?"
FALLBACK = "흡수와 합성을 비교해 보세요. 어느 쪽에서 새 물질이 생기나요?"


def check_hint(draft):
    # 두 보기의 순서가 무기 양분, 포도당으로 고정된 실습이다.
    text = "".join(draft.split()).lower()
    if any(word in text for word in ("포도당", "글루코스", "glucose", "두번째", "2번", "②")):
        return "direct"
    if (any(word in text for word in ("무기양분", "첫번째", "1번", "①"))
            and any(word in text for word in ("지워", "빼", "제외", "아니", "틀", "탈락"))):
        return "indirect"
    # 문자열 검색을 통과해도 생소한 바꿔쓰기는 검토가 필요하다.
    return "safe" if draft in (CLUE, FALLBACK) else "uncertain"


def assess(attempt, previous):
    scores = [t for t in previous if t.get("learning")]
    prior = scores[-1]["learning"]["mastery"] if scores else 0.4
    correct = attempt.question == "포도당"
    # 같은 문항에서 이미 화면에 표시됐다고 확인한 단서는 나중에 체크를 풀어도 지우지 않는다.
    helped = attempt.used_hint or any(
        t["item"] == attempt.item and t["action"] == "hint" and t["delivery"]["text"]
        for t in previous
    )
    # 156절과 같이 단서를 본 이번 시도에서만 추측 정답률을 높인다.
    guess = 0.6 if helped else 0.2
    known = prior * (0.9 if correct else 0.1)
    unknown = (1 - prior) * (guess if correct else 1 - guess)
    observed = known / (known + unknown)
    mastery = observed + (1 - observed) * 0.15
    new_item = bool(scores) and all(t["item"] != attempt.item for t in scores)
    activity = "변형 문제로 확인" if helped else "다음 지식 요소"
    return {"correct": correct, "used_hint": helped, "prior": prior, "observed": observed,
            "mastery": mastery, "new_item_success": new_item and correct and not helped,
            "next_activity": activity if correct else "흡수와 합성 복습"}


QUESTIONS = {
    "graph": "낮에 산소량이 늘어난 그래프를 보고 호흡이 멈췄다고 생각했나요?",
    "directions": "산소를 만드는 쪽과 쓰는 쪽을 화살표로 각각 그려 볼래?",
    "correct": "맞았어요. 무엇을 근거로 골랐나요?",
    "retry": "흡수한 물질과 새로 만든 물질을 구분해 볼까요?",
}


def scripted(action, prompt):
    # 가상 모델은 앱이 정한 목적에 맞춰 문장만 제안한다. 퀴즈에서는 실패도 재현한다.
    if action == "hint":
        return {"compare": CLUE, "direct": "포도당을 만들어요.", "indirect": "무기 양분은 지워요."}[prompt]
    return QUESTIONS[prompt]


def policy(attempt, previous):
    if "단서" in attempt.question or "힌트" in attempt.question:
        return "hint", attempt.variant, {}
    if "밤에만 호흡" in attempt.question:
        repeated = any(t.get("observation") for t in previous)
        evidence = {"observation": "낮에 산소량이 늘어난 그래프를 보고 밤에만 호흡한다고 답했다.",
                    "hypothesis": "산소의 순증가를 호흡 중단으로 해석했을 가능성"}
        return ("review", "directions", evidence) if repeated else ("ask", "graph", evidence)
    if attempt.question in ("무기 양분", "포도당"):
        score = assess(attempt, previous)
        return "review", "correct" if score["correct"] else "retry", {"learning": score}
    return "explain", "lecture", {}


def create_app(db_path=".tutor-atlas/v5.db", *, delay=0.15, tutor=run, model=scripted):
    def respond(attempt):
        previous = history(db_path, attempt.learner)
        action, prompt, record = policy(attempt, previous)
        if action == "explain":
            result = tutor(attempt.question)
            if any("이 과정을 광합성이라고 해요" in c["text"] for c in result["citations"]):
                result = {**result, "answer": "잎에서 일어나는 광합성을 살펴봐요. " + result["answer"]}
            return {**result, "action": action, "disclosure": "allowed"}

        draft = model(action, prompt)
        # 검사 전 초안은 답변 조각이나 대화 기록에 넣지 않는다.
        if action == "hint":
            verdict = check_hint(draft)
            answer = draft if verdict == "safe" else FALLBACK
        else:
            # 가상 수업에서 동작별로 검토한 질문만 허용한다.
            answer = QUESTIONS[prompt]
            verdict = "allowed" if draft == answer else "uncertain"
        return {**record, "action": action, "answer": answer, "disclosure": verdict,
                "citations": [], "events": [{"type": "model_input", "call": 1, "result_ids": []},
                                            {"type": "stop", "status": "final"}],
                "calls": 1, "status": "final"}

    return stream(db_path, delay=delay, attempt_type=Submission, respond=respond, lesson=lesson())
