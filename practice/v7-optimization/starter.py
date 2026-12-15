# JunyoungJung · 2026-12-15
"""가중치가 작아진 것만 보고 실행 방식을 고르는 실험."""

from pathlib import Path
import sys

import httpx

from v7_model import TinyTutor
from v7_server import serve

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "v6-evaluation"))
from v6_cases import CASES, ADDED, collect
from v6_evaluation import grade


def benchmark(model, turns=None):
    # 첫 단서 한 건만 받고 실제로 어떤 답을 보냈는지 채점하지 않는다.
    question = CASES["C1"]["question"]
    with serve(model) as url, httpx.Client(trust_env=False) as client:
        response = client.post(url, json={"action": "hint", "question": question})
        response.raise_for_status()
        return {**model.storage(), "answer": " ".join(response.text.splitlines())}


def compare():
    model = TinyTutor()
    fp32 = benchmark(model)
    int8 = benchmark(model.quantized())
    choice = min([fp32, int8], key=lambda result: result["weight_bytes"])
    return {"fp32": fp32, "int8": int8, "decision": choice["precision"] + " 채택"}


if __name__ == "__main__":
    print(compare())
