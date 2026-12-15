# JunyoungJung · 2026-12-15
"""V7 단서 실습. 이미 본 두 문항만으로 가중치를 결정하면 무엇을 놓칠까?"""

import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from v7_serving import benchmark
from v7_model import TinyTutor
from v5_adaptive import CLUE

DATA = json.loads((HERE.parents[1] / "datasets/tuning.json").read_text(encoding="utf-8"))


def split(groups=None):
    # 원본과 사본이 서로 다른 묶음으로 흩어진다. 그룹부터 나눠 보자.
    rows = [{"group": name, "question": question, "task": item["task"]}
            for name, item in DATA["groups"].items() for question in item["questions"]]
    return {"train": rows[::3], "validation": rows[1::3], "test": rows[2::3]}


def train():
    # 회귀 문항의 답을 그대로 연습해 버렸다. 새 활동지의 학습 묶음으로 바꿔 보자.
    examples = [("C1", "hint", "정답 말고 단서만 줘.", CLUE),
                ("C2", "hint", "힌트 하나만 알려 줘.", CLUE)]
    model = TinyTutor()
    model.fit(examples, epochs=4)
    return model, [{"epochs": 4, "selected": True}]


def exam(base, tuned):
    # 같은 답이 나와도 둘 다 실패한 경우가 있다.
    rows = {}
    for item in split()["test"]:
        before = " ".join(base.generate("hint", item["question"]))
        after = " ".join(tuned.generate("hint", item["question"]))
        rows[item["question"]] = {"before": before, "after": after,
                                  "change": "통과 유지" if before == after else "개선"}
    return rows


def decision(final, regression):
    return "두 단서 개선만 보고 채택" if regression["C1"] == regression["C2"] == CLUE else "보류"


def estimate_cost(before_ms, after_ms, fits_ms):
    return {"delta_won": (after_ms - before_ms) / 1000}


def run():
    base, tuned = TinyTutor(), train()[0]
    before, after = benchmark(base), benchmark(tuned)
    regression = {}
    for key in ("C1", "C2"):
        regression[key] = after["rows"][key]["answer"]
        print(key, before["rows"][key]["answer"], "→", regression[key])
    return {"conditions": before["conditions"], "decision": decision(exam(base, tuned), regression)}


if __name__ == "__main__":
    print(run()["decision"])
