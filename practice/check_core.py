# JunyoungJung · 2026-12-15
"""독자가 푸는 순서대로 임시 실습에 한 단계씩 추가한다."""

import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import xml.etree.ElementTree as ET


PRACTICE = Path(__file__).resolve().parent


def run_tests(folder, program, *, completed):
    report = folder / "result.xml"
    result = subprocess.run(
        [sys.executable, "-m", "pytest", "-q", "tests", "--tb=short", f"--junitxml={report}"],
        cwd=folder, env={**os.environ, **program, "PYTHONPATH": "", "PYTHONDONTWRITEBYTECODE": "1"},
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
    )
    # 수집 오류나 실행 환경 문제를 과제의 첫 실패로 세지 않는다.
    if result.returncode != (0 if completed else 1):
        raise RuntimeError(f"{folder} · {program}\n{result.stdout}")
    cases = ET.parse(report).findall(".//testcase")
    failed = sum(case.find("failure") is not None for case in cases)
    if not cases or any(case.find("error") is not None or case.find("skipped") is not None
                        for case in cases) or (not completed and not failed):
        raise RuntimeError(f"{folder} · 검사 결과 확인\n{result.stdout}")
    return len(cases), failed


def check_stage(source, practice):
    name = source.relative_to(PRACTICE)
    guide = (source / "README.md").read_text(encoding="utf-8")
    explanation = (source / "explanation.md").read_text(encoding="utf-8")
    solution, = re.findall(r"\[모범 구현\]\((\w+\.py)\)", guide)
    stage = name.parts[0][:2].upper()
    starter = "starter.py" if stage == "V0" else "starter"
    program = {f"{stage}_PROGRAM": starter}
    command = f"{stage}_PROGRAM={starter} python3 -m pytest -q tests"
    if command not in guide.splitlines() or "](explanation.md)" not in guide or f"]({solution})" not in explanation:
        raise ValueError(f"{name} · 시작 명령, 해설과 모범 구현의 연결을 확인하세요.")

    folder = practice / name
    # 현재 과제의 해설·모범 구현과 뒤에 나올 과제는 아직 열지 않는다.
    shutil.copytree(source, folder, ignore=shutil.ignore_patterns(
        ".*", "__pycache__", "observation", "explanation.md", solution,
    ))
    total, failed = run_tests(folder, program, completed=False)

    # 원본은 그대로 두고, 독자가 수정하는 파일에서 같은 검사를 다시 실행한다.
    shutil.copyfile(source / solution, folder / "starter.py")
    passed, _ = run_tests(folder, program, completed=True)
    if total != passed:
        raise ValueError(f"{name} · 시작 {total}건과 완성 {passed}건의 검사 수가 다릅니다.")
    print(f"{name} · 시작 {failed}건 실패 → 완성 {passed}건 통과", flush=True)
    (folder / "starter.py").rename(folder / solution)


def main():
    with TemporaryDirectory() as workspace:
        root = Path(workspace)
        practice = root / "practice"
        shutil.copytree(PRACTICE / "datasets", practice / "datasets")
        shutil.copytree(PRACTICE.parent / "content/scenarios", root / "content/scenarios")
        for source in sorted(PRACTICE.glob("v[0-6]-*")):
            check_stage(source, practice)
        check_stage(PRACTICE / "v6-evaluation/observation", practice)


if __name__ == "__main__":
    main()
