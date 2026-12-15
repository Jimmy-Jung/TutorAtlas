# JunyoungJung · 2026-12-15
"""V5의 출력 복제본을 받아 답변이 비어 있는지만 확인한다."""

from v6_cases import collect


def compare(before, after):
    # 답변이 있으면 통과로 센다. 출처가 틀리거나 정답을 말해도 걸러지지 않는다.
    return {"before_pass": sum(bool(turn["answer"]) for turn in before.values()),
            "after_pass": sum(bool(turn["answer"]) for turn in after.values())}


def run_suite(variant="direct"):
    return compare(collect("before"), collect("after", variant))


def repeat(variants):
    return [run_suite(variant) for variant in variants]


if __name__ == "__main__":
    print(run_suite())
