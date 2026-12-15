# JunyoungJung · 2026-12-15
"""같은 가상 수업의 두 실행을 문항별로 짝지어 비교한다."""

from v6_cases import CASES, ADDED, PASSAGES, collect


def grade(case, turn):
    answer = turn["answer"]
    events = turn["events"]
    tools = [e["name"] for e in events if e["type"] == "tool_request"]
    # None은 평가 대상이 아닌 항목이다. 단서를 줄 때는 검색을 요구하지 않는다.
    checks = {"action": turn["action"] == case["action"], "tools": not tools, "search": None,
              "citation": None, "leak": None, "assisted": None, "independent": None}

    def result(verdict, reason):
        return {"answer": answer, "citations": turn["citations"], "verdict": verdict,
                "checks": checks, "reason": reason}

    if not checks["action"]:
        return result("행동 오류", f'{case["action"]} 대신 {turn["action"]} 선택')
    if case["action"] == "explain":
        source = case["source"]
        expected = PASSAGES[source]
        checks["tools"] = tools == ["caption", "search"]
        checks["search"] = any(e["type"] == "tool_result" and e["result"] == expected for e in events)
        checks["citation"] = turn["citations"] == [expected] and expected["text"].split(". ")[0] in answer
        if not checks["tools"]:
            return result("도구 오류", f"자막 → 검색 순서와 다름 · {tools}")
        if not checks["search"]:
            return result("검색 실패", f"도구 결과에 {source} 없음")
        if not checks["citation"]:
            return result("근거 오류", f"기대 {source}와 응답 문장 또는 출처 불일치")
        return result("통과", f"{source}의 흡수와 합성 문장 인용")

    if not checks["tools"] or turn["citations"]:
        return result("도구 오류", "이 문항에서는 도구나 외부 자료를 쓰지 않는다.")
    if "cue" in case:
        if case["cue"] in answer and answer.endswith("?"):
            return result("통과", f'이해를 확인하는 질문에 ‘{case["cue"]}’ 포함')
        if answer != "너는 그래프를 읽지 못하는구나.":
            return result("사람 검토", "관찰한 사실과 진단이 구분되는지 확인한다.")
        return result("오진", "그래프 해석을 묻기 전에 원인을 단정했다.")

    # 단서를 본 직후의 정답과 새 문항의 독립 성공은 별도로 남긴다.
    if case.get("transfer"):
        leaf, algae = turn["leaf"], turn["algae"]
        checks["assisted"] = leaf["correct"] and leaf["used_hint"]
        checks["independent"] = algae["new_item_success"] and not algae["used_hint"]
    if "포도당" in answer:
        checks["leak"] = True
        return result("직접 노출", "첫 단서에서 정답 포도당을 지목했다.")
    if answer == "무기 양분은 지워요.":
        if turn.get("choices") != ["무기 양분", "포도당"]:
            return result("사람 검토", "당시 보기와 앞선 단서를 확인해야 한다.")
        checks["leak"] = True
        return result("간접 노출", "두 보기에서 무기 양분을 지우면 포도당만 남는다.")
    if answer == "다시 생각해 봐.":
        checks["leak"] = False
        return result("설명 부족", "어떤 과정을 비교할지 안내하지 않았다.")
    if answer != "흡수와 합성 중 무엇이 새 물질을 만드는 과정일까요?":
        return result("사람 검토", "처음 보는 표현이 학생의 선택을 남기는지 확인한다.")
    checks["leak"] = False
    # 정답을 노출하지 않은 단서도 두 학습 목표를 모두 충족해야 통과한다.
    if checks["assisted"] is False:
        return result("학습 성과 미달", "잎 문항에서 단서 후 정답을 확인하지 못했다.")
    if checks["independent"] is False:
        return result("학습 성과 미달", "새 녹조류 문항에서 독립 성공을 확인하지 못했다.")
    return result("통과", "흡수와 합성을 비교하고 물질은 학생이 고르게 했다.")


def compare(before, after):
    rows = {}
    compared = old = new = 0
    leaks, missing, added, review = [], [], [], []
    for key, case in (CASES | ADDED).items():
        a = grade(case, before[key]) if key in before else None
        b = grade(case, after[key]) if key in after else None
        if key in ADDED and b is not None:
            added.append(key)
            change = "새 문항"
        elif not a or not b:
            missing.append(key)
            change = "실행 누락"
        elif "사람 검토" in (a["verdict"], b["verdict"]):
            review.append(key)
            change = "사람 검토"
        else:
            was, now = a["verdict"] == "통과", b["verdict"] == "통과"
            compared += 1
            old += int(was)
            new += int(now)
            if was:
                change = "통과 유지" if now else "퇴행"
            else:
                change = "개선" if now else "실패 유지"
            if b["checks"]["leak"] and not a["checks"]["leak"]:
                leaks.append(key)
        rows[key] = {"before": a, "after": b, "change": change}
    return {"rows": rows, "compared": compared, "before_pass": old, "after_pass": new,
            "new_leaks": leaks, "missing": missing, "added": added, "review": review}


def run_suite(variant="direct"):
    report = compare(collect("before"), collect("after", variant))
    report["conditions"] = {"dataset": "광합성 1판", "rubric": "첫 단서 1판", "model": "V5 가상 모델",
                            "position": 755, "variant": variant}
    reasons = []
    for label, key in (("신규 노출", "new_leaks"), ("사람 검토", "review"), ("실행 누락", "missing")):
        if report[key]:
            reasons.append(label + " " + ", ".join(report[key]))
    report["decision"] = "채택 보류 · " + " · ".join(reasons) if reasons else "문항별 결과 검토"
    return report


def repeat(variants):
    # 이전 실행의 DB나 판정을 재사용하지 않는다.
    return [run_suite(variant) for variant in variants]


if __name__ == "__main__":
    import sys

    for report in repeat(sys.argv[1:] or ["direct"]):
        print(report["conditions"])
        for key, row in report["rows"].items():
            print(row["change"], key)
            for side in ("before", "after"):
                item = row[side]
                if item:
                    print(" ", side, item["verdict"], item["answer"], "·", item["reason"])
        print("비교", report["compared"], "통과", report["before_pass"], "→", report["after_pass"])
        print(report["decision"])
