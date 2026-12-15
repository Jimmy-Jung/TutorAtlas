# JunyoungJung · 2026-12-15
"""독자가 실행하는 명령에서 질문과 응답을 확인한다."""

import os
from pathlib import Path
import subprocess
import sys


ROOT = Path(__file__).resolve().parents[1]
PROGRAM = os.environ.get("V0_PROGRAM", "solution.py")
QUESTION = "뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?"


def run_tutor(*args):
    return subprocess.check_output(
        [sys.executable, ROOT / PROGRAM, *args], text=True, encoding="utf-8"
    )


def test_first_question_is_reproducible():
    first = run_tutor(QUESTION)
    assert "가상 모델" in first
    assert QUESTION in first
    assert "잎에서 광합성으로 포도당을 만들어." in first
    assert run_tutor(QUESTION) == first
    assert run_tutor() == first


def test_only_second_instruction_requests_comparison_and_check():
    lines = run_tutor(QUESTION).splitlines()
    prompts = [line for line in lines if line.startswith("지시문 ")]
    short, guided = [line for line in lines if line.startswith("응답 ")]
    assert "짧게" in prompts[0]
    assert "비교" in prompts[1] and "확인" in prompts[1]
    assert "포도당" in short and "?" not in short
    assert "뿌리" in guided and "물과 무기질" in guided and "흡수" in guided
    assert "잎" in guided and "광합성" in guided and "포도당" in guided
    assert "포도당을 합성" in guided and guided.endswith("?")


def test_unprepared_question_does_not_receive_the_sample_answer():
    result = run_tutor("잎은 언제 호흡해?")
    assert "잎은 언제 호흡해?" in result
    assert "준비된 질문" in result
    assert "포도당" not in result


def test_model_marks_an_unknown_instruction_instead_of_guessing(monkeypatch):
    monkeypatch.syspath_prepend(str(ROOT))
    from v0_tutor import ask

    assert "지원하지 않는 지시문" in ask(QUESTION, "시로 써 줘.")
