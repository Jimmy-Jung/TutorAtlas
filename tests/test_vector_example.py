"""JunyoungJung · 2026-12-15 — 독자가 교재에서 복사하는 예제를 그대로 실행한다."""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class VectorExample(unittest.TestCase):
    def test_doubling_paragraph_length_changes_only_dot_product(self):
        # 공개 교재의 코드를 복사한 뒤 원본과 대조하고 별도 파일에서 실행한다.
        with tempfile.TemporaryDirectory() as folder:
            subprocess.run([sys.executable, "build_book.py", "--output", folder], cwd=ROOT, check=True)
            code = subprocess.check_output(
                ["node", "--input-type=module", "-e",
                 "import {curriculum} from './curriculum.js'; process.stdout.write(curriculum[70].foundation.code)"],
                cwd=folder, text=True,
            )
            self.assertEqual(code, (ROOT / "practice/foundations/vectors.py").read_text())
            example = Path(folder) / "example.py"
            example.write_text(code)
            result = subprocess.run([sys.executable, example], text=True, capture_output=True)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.splitlines(), [
            "[0.8, 0.6] 내적 0.8 코사인 0.8",
            "[1.6, 1.2] 내적 1.6 코사인 0.8",
            "[0, 0] 내적 0 코사인 정의되지 않음",
        ])
