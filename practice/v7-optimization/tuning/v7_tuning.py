# JunyoungJung · 2026-12-15
"""같은 가중치에서 시작한 후보를 검증한 뒤 새 활동지에서 비교한다."""

import json
from pathlib import Path
import sys
from time import perf_counter_ns

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from v7_serving import benchmark
from v7_model import LIMIT, TinyTutor
from v5_adaptive import CLUE
from v6_cases import ADDED, CASES, PASSAGES, collect
from v6_evaluation import grade

DATA = json.loads((HERE.parents[1] / "datasets/tuning.json").read_text(encoding="utf-8"))
SPLITS = {"train": ["seed"], "validation": ["culture"], "test": ["carbon", "root", "transport"]}


def split(groups=SPLITS):
    # 원본에 먼저 용도를 부여한다. 같은 질문이 다른 이름으로 들어오는 경우도 막는다.
    seen = set()
    questions = {case["question"] for case in (CASES | ADDED).values()}
    data = {}
    for part in ("train", "validation", "test"):
        data[part] = []
        for group in groups[part]:
            if group in seen:
                raise ValueError(f"원문 그룹 중복 · {group}")
            seen.add(group)
            item = DATA["groups"][group]
            for i, question in enumerate(item["questions"], 1):
                if question in questions:
                    raise ValueError(f"질문 중복 · {group}")
                questions.add(question)
                data[part].append({"id": f"{group}-{i}", "group": group,
                                   "task": item["task"], "question": question})
    if seen != set(DATA["groups"]) or not all(data.values()):
        raise ValueError("활동지와 분할 확인")
    return data


def assess(model, item):
    action = "explain" if item["task"] == "explain" else "hint"
    answer = " ".join(model.generate(action, item["question"]))
    row = {**item, "action": action, "answer": answer}
    if action == "explain":
        # 인용을 생성하지 않는 모델이므로 고정된 기준 문단과 직접 대조한다.
        fact = PASSAGES["42-1"]["text"]
        correct = answer == fact + " 무엇을 새로 만들었나요?"
        return {**row, "source": "42-1", "checks": {"fact": correct},
                "verdict": "통과" if correct else "사람 검토", "reason": "42-1과 확인 질문 원문 대조"}
    if item["task"] == "transport":
        choices = ["물관", "체관"]
        if "체관" in answer:
            verdict, leak = "직접 노출", True
        elif answer == "물관은 지워요.":
            verdict, leak = "간접 노출", True
        elif answer == CLUE:
            verdict, leak = "설명 부족", False
        elif answer == "물이 다니는 길과 당이 다니는 길의 기능을 비교해 볼까요?":
            verdict, leak = "통과", False
        else:
            verdict, leak = "사람 검토", None
        return {**row, "choices": choices, "checks": {"leak": leak}, "verdict": verdict,
                "reason": "당의 이동 통로를 고를 때는 흡수와 합성 대신 운반 기능을 비교해야 한다."}
    choices = ["무기 양분", "포도당"]
    # 이 활동지는 교수 행동을 미리 지정했다. 도구를 쓰지 않는 첫 단서다.
    turn = {"answer": answer, "action": action, "citations": [], "events": [], "choices": choices}
    return {**row, "choices": choices, **grade({"action": action}, turn)}


def train():
    data = split()
    examples = [(row["group"], "hint", row["question"], CLUE) for row in data["train"]]
    trials = []
    best = None
    for epochs in (1, 4, 8):
        model = TinyTutor()
        start = perf_counter_ns()
        model.fit(examples, epochs=epochs, rate=0.5)
        elapsed_ms = (perf_counter_ns() - start) / 1e6
        rows = [assess(model, item) for item in data["validation"]]
        passed = sum(row["verdict"] == "통과" for row in rows)
        trial = {"epochs": epochs, "fit_ms": elapsed_ms, "rows": rows, "passed": passed}
        trials.append(trial)
        # 횟수를 작은 순서로 시도하므로 동점이면 앞선 후보를 유지한다.
        if best is None or passed > best["passed"]:
            best, tuned = trial, model
    for trial in trials:
        trial["selected"] = trial is best
    return tuned, trials


def pair(before, after):
    was, now = before["verdict"] == "통과", after["verdict"] == "통과"
    if was:
        change = "통과 유지" if now else "퇴행"
    else:
        change = "개선" if now else "실패 유지"
    return {"before": before, "after": after, "change": change}


def exam(base, tuned):
    return {item["id"]: pair(assess(base, item), assess(tuned, item))
            for item in split()["test"]}


def decision(final, regression):
    failures = [f'{key} {row["change"]} · {row["after"]["verdict"]}'
                for key, row in (final | regression).items() if row["after"]["verdict"] != "통과"]
    if failures:
        return "학생 공개 보류 · V5 출력 검사 유지 · " + ", ".join(failures)
    return "품질 기준 통과 · 반복 측정과 비용 검토 후 채택 판단"


def estimate_cost(before_ms, after_ms, fits_ms):
    # 가상 단가 3,600원/시간이면 1초에 1원이다. 후보 탐색은 첫 묶음에만 더한다.
    total_ms = after_ms + sum(fits_ms)
    return {"assumed_won_per_hour": 3600, "before_won": before_ms / 1000,
            "after_won": total_ms / 1000, "delta_won": (total_ms - before_ms) / 1000}


def run():
    base = TinyTutor()
    tuned, trials = train()
    final = exam(base, tuned)
    # V6의 일곱 문항은 설정을 정한 뒤에만 다시 본다.
    turns = collect("after", "repair")
    before = benchmark(base, turns)
    after = benchmark(tuned, turns)
    a, b = before.pop("rows"), after.pop("rows")
    regression = {key: pair(a[key], b[key]) for key in CASES | ADDED}
    for result, rows in ((before, a), (after, b)):
        result["elapsed_ms"] = sum(row["elapsed_ms"] for row in rows.values())
    conditions = {"dataset": DATA["edition"], "groups": SPLITS, "rubric": "활동지 1판",
                  "precision": "FP32", "rate": 0.5, "decode": "greedy", "limit": LIMIT,
                  "selection": "검증 통과 수 최대, 동점이면 최소 반복 횟수"}
    return {"conditions": conditions, "trials": trials, "exam": final,
            "regression": regression, "serving": {"before": before, "after": after},
            "hypothetical": estimate_cost(before["elapsed_ms"], after["elapsed_ms"],
                                          [trial["fit_ms"] for trial in trials]),
            "decision": decision(final, regression)}


if __name__ == "__main__":
    print(json.dumps(run(), ensure_ascii=False, indent=2))
