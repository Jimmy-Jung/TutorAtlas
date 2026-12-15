"""JunyoungJung · 2026-12-15 — 로컬 실습에서 교재가 보여 줄 파일을 가져온다."""
import json

# 단계별로 시작 코드, 테스트와 모범 구현만 공개한다. 가상 환경과 개인 기록은 제외한다.
STAGES = {
    0: ("v0-playground", "tests/test_playground.py", "solution.py"),
    1: ("v1-server", "tests/test_server.py", "v1_server.py"),
    2: ("v2-retrieval", "tests/test_retrieval.py", "v2_retrieval.py"),
    3: ("v3-agent", "tests/test_agent.py", "v3_agent.py"),
    4: ("v4-streaming", "tests/test_stream.py", "v4_stream.py"),
    5: ("v5-adaptive", "tests/test_adaptive.py", "v5_adaptive.py"),
    6: ("v6-evaluation", "tests/test_evaluation.py", "v6_evaluation.py"),
    7: ("v7-optimization", "tests/test_serving.py", "v7_serving.py"),
}


def read_example(root, stage, path):
    try:
        code = (root / "practice" / path).read_text(encoding="utf-8")
        if not code.strip():
            raise ValueError("빈 파일")
        if path.endswith(".py"):
            compile(code, path, "exec")
        return code
    except (OSError, ValueError, SyntaxError) as error:
        raise ValueError(f"{stage} 예제 · {path} · {error}") from error


def starter_command(root, stage, folder, target="tests"):
    guide = root / "practice" / folder / "README.md"
    try:
        lines = guide.read_text(encoding="utf-8").splitlines()
    except OSError as error:
        raise ValueError(f"V{stage} 실습 안내 · {guide} · {error}") from error
    commands = {line for line in lines
                if line.startswith(f"V{stage}_PROGRAM=") and "pytest" in line
                and line.endswith(" " + target)}
    if len(commands) != 1:
        raise ValueError(f"V{stage} 시작 코드 테스트 명령 확인 · {target} · {guide}")
    return commands.pop()


def exercise(root, stage, folder, test, solution):
    files = {"starter": "starter.py", "test": test, "solution": solution}
    example = {"folder": folder, "command": starter_command(root, stage, folder)}
    if stage == 0:
        model = root / "practice" / folder / "model.json"
        example["model"] = json.loads(model.read_text(encoding="utf-8"))
    if stage == 2:
        example["reviewCommand"] = starter_command(root, stage, folder, "tests review")
    if stage == 4:
        files["screen"] = "screen.js"
    if stage == 7 and folder == STAGES[7][0]:
        files.update(decoder="v7_model.py", server="v7_server.py")
    for role, name in files.items():
        code = read_example(root, f"V{stage}", f"{folder}/{name}")
        example[role] = {"name": name, "code": code}
    return example


def practice_excerpts(root):
    data = {stage: exercise(root, stage, *files) for stage, files in STAGES.items()}
    data[6]["observation"] = exercise(root, 6, "v6-evaluation/observation",
                                      "tests/test_observation.py", "v6_observation.py")
    data[7]["tuning"] = exercise(root, 7, "v7-optimization/tuning",
                                 "tests/test_tuning.py", "v7_tuning.py")
    return "// JunyoungJung · 2026-12-15\nexport const practice = " + json.dumps(data, ensure_ascii=False) + "\n"
