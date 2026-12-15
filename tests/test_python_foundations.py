"""JunyoungJung · 2026-12-15 — 교재의 Python 실행 결과와 로컬 실습을 비교한다."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class PythonFoundations(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with tempfile.TemporaryDirectory() as folder:
            subprocess.run([sys.executable, "build_book.py", "--output", folder], cwd=ROOT, check=True)
            published = subprocess.check_output(
                ["node", "--input-type=module", "-e",
                 "import {topics} from './foundation-data.js'; console.log(JSON.stringify(topics))"],
                cwd=folder, text=True,
            )
        cls.examples = {topic["example"]: topic for topic in json.loads(published) if topic["domain"] == "python"}

    def check_output(self, example, expected):
        lesson = self.examples[example]
        path = ROOT / "practice/foundations" / f"{example}.py"
        self.assertEqual(lesson["code"], path.read_text())
        result = subprocess.run(
            [sys.executable, path],
            cwd=ROOT, capture_output=True, text=True, timeout=10,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.strip(), expected)
        self.assertEqual(lesson["output"], expected)

    def test_unanswered_questions_keep_submission_order(self):
        self.check_output("python-questions", "잎에서 무엇을 만들어요?\n뿌리는 무엇을 흡수해요?")

    def test_two_models_answer_the_same_question_differently(self):
        self.check_output("python-protocol", "잎은 포도당을 만들어요.\n잎에서 새로 만든 당의 이름을 떠올려 볼래요?")

    def test_waiting_message_appears_before_the_coroutine_starts(self):
        self.check_output("python-async", "답변 준비 중\n모델 호출\n잎은 포도당을 만들어요.")
