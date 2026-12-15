"""JunyoungJung · 2026-12-15 — 실습 원본을 바꾼 뒤 정적 교재에서 확인한다."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class PracticeExcerpts(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.site = self.root / "site"
        for folder in ("web", "content"):
            (self.root / folder).symlink_to(ROOT / folder, target_is_directory=True)
        shutil.copytree(ROOT / "practice", self.root / "practice",
                        ignore=shutil.ignore_patterns(".venv", "__pycache__", ".tutor-atlas"))

    def publish(self):
        return subprocess.run(
            [sys.executable, ROOT / "build_book.py", "--output", self.site],
            cwd=self.root, capture_output=True, text=True,
        )

    def test_each_core_guide_links_to_the_next_local_practice(self):
        guides = sorted((self.root / "practice").glob("v[0-6]-*/README.md"))
        self.assertEqual(len(guides), 7)
        for guide, following in zip(guides, guides[1:]):
            with self.subTest(guide=guide.parent.name):
                self.assertIn(f"](../{following.parent.name}/README.md)", guide.read_text())

    def test_regeneration_follows_the_executable_starter(self):
        source = self.root / "practice/v0-playground/starter.py"
        for comment in ("바꾸기 전", "바꾼 뒤 <질문> & 답변"):
            source.write_text(source.read_text() + f"\n    # {comment}\n")
            result = self.publish()
            self.assertEqual(result.returncode, 0, result.stderr)
            script = "import {practice} from './practice-excerpts.js'; process.stdout.write(practice[0].starter.code)"
            rendered = subprocess.check_output(["node", "--input-type=module", "-e", script], cwd=self.site, text=True)
            self.assertEqual(rendered, source.read_text())

    def test_missing_or_empty_example_names_the_stage_and_file(self):
        for stage, name in (("V0", "v0-playground/solution.py"), ("V1", "v1-server/tests/test_server.py")):
            with self.subTest(name=name):
                source = self.root / "practice" / name
                original = source.read_text()
                source.unlink()
                for replacement in (None, "", "def broken("):
                    if replacement is not None:
                        source.write_text(replacement)
                    result = self.publish()
                    self.assertNotEqual(result.returncode, 0)
                    self.assertIn(stage, result.stderr)
                    self.assertIn(name, result.stderr)
                source.write_text(original)

    def test_guide_command_is_not_maintained_as_a_second_web_example(self):
        path = self.root / "practice/v2-retrieval/README.md"
        path.write_text(path.read_text().replace("pytest -q tests", "pytest -x tests"))
        result = self.publish()
        self.assertEqual(result.returncode, 0, result.stderr)
        script = "import {practice} from './practice-excerpts.js'; console.log(practice[2].command)"
        actual = subprocess.check_output(["node", "--input-type=module", "-e", script], cwd=self.site, text=True)
        self.assertEqual(actual.strip(), "V2_PROGRAM=starter python3 -m pytest -x tests")
