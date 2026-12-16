"""JunyoungJung · 2026-12-15 — 집필 원본에서 독자가 받는 정적 파일까지 검사한다."""
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class PublishedBook(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        for folder in ("web", "content"):
            shutil.copytree(ROOT / folder, self.root / folder)
        (self.root / "practice").symlink_to(ROOT / "practice", target_is_directory=True)
        self.site = self.root / "site"

    def publish(self):
        return subprocess.run(
            [sys.executable, ROOT / "build_book.py", "--output", self.site],
            cwd=self.root, capture_output=True, text=True,
        )

    def test_invalid_outline_identifies_the_source(self):
        (self.root / "content/textbook/index.json").write_text("{}")
        result = self.publish()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("index.json", result.stderr)

    def test_shared_reader_and_tutor_files_are_published_together(self):
        result = self.publish()
        self.assertEqual(result.returncode, 0, result.stderr)
        for name in ("style.css", "scroll-reader.js", "practice-excerpts.js", "app.js"):
            self.assertTrue((self.site / name).is_file(), name)
        self.assertFalse((self.site / "book-data.js").exists())
        self.assertIn('alt="Tutor Atlas"', (self.site / "index.html").read_text())
        sections = json.loads((self.root / "content/textbook/index.json").read_text())["sections"]
        self.assertEqual(len(sections), (self.site / "DeepDive.md").read_text().count("\n## "))

    def test_source_directories_are_protected_even_through_symlinks(self):
        manuscript = self.root / "content/textbook/DeepDive.md"
        original = manuscript.read_bytes()
        alias = self.root / "alias"
        alias.symlink_to(manuscript.parent, target_is_directory=True)
        self.site.mkdir()
        (self.site / "DeepDive.md").symlink_to(manuscript)
        for destination in (manuscript.parent, alias, self.root / "web/assets", self.site):
            with self.subTest(destination=destination):
                self.site = destination
                result = self.publish()
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("원본과 분리", result.stderr)
                self.assertEqual(manuscript.read_bytes(), original)

    def test_publish_the_book_without_legacy_manuscripts(self):
        for name in ("DeepDive.md", "chapters.js", "Handbook.md", "references.md"):
            (self.root / "web" / name).unlink(missing_ok=True)
        result = self.publish()
        self.assertEqual(result.returncode, 0, result.stderr)
        details = (self.site / "DeepDive.md").read_text()
        for row in (ROOT / "tests/legacy-concepts.tsv").read_text().splitlines()[1:]:
            key, name, title = row.split("\t")
            with self.subTest(id=key):
                self.assertEqual(details.count(f"## {int(key)+1:03}. {title} · {name}\n"), 1)
        self.assertIn("모델도 네 조각으로 읽을까?", (self.site / "chapters.js").read_text())
        self.assertIn("| Tokenizer / Token |", (self.site / "Handbook.md").read_text())
        self.assertIn("Attention Is All You Need", (self.site / "references.md").read_text())

    def test_reference_page_rejects_invisible_sources_with_line_number(self):
        source = self.root / "content/references/modules.md"
        original = source.read_text()
        for row in ("11 [이름](https://example.org)", "1 [사라진 주소](https://)",
                    "2 [로컬](http://localhost:8000)", "3 [빈 주소]()"):
            with self.subTest(row=row):
                source.write_text(original.rstrip() + "\n" + row + "\n")
                result = self.publish()
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(f"modules.md:{len(original.splitlines()) + 1}", result.stderr)
                self.assertIn(row, result.stderr)

    def test_reference_page_reports_missing_categories(self):
        source = self.root / "content/references/modules.md"
        rows = source.read_text().splitlines()
        source.write_text("\n".join(row for row in rows if not row.startswith("10 ")))
        result = self.publish()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("modules.md", result.stderr)
        self.assertIn("영역 누락 · 10", result.stderr)

    def test_prediction_keeps_the_original_section_and_answer(self):
        exercise = self.root / "content/exercises/70.md"
        exercise.write_text("개념 질문\n\n개념 풀이\n\n## 결과 예측\n\n예측 질문\n\n예측 풀이")
        result = self.publish()
        self.assertEqual(result.returncode, 0, result.stderr)
        text = (self.site / "DeepDive.md").read_text()
        section = text.split("## 071. ")[1].split("\n## ")[0]
        self.assertIn("개념 풀이", section)
        self.assertIn("예측 풀이", section)
        self.assertIn("071.6 관련 개념", section)

    def test_incomplete_or_repeated_prediction_is_rejected(self):
        exercise = self.root / "content/exercises/70.md"
        for body in ["질문", "질문\n\n풀이\n\n## 결과 예측\n\n다른 질문\n\n풀이"]:
            exercise.write_text("개념 질문\n\n풀이\n\n## 결과 예측\n\n" + body)
            result = self.publish()
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("개념 ID 70", result.stderr)

    def test_missing_part_is_rejected_even_without_its_lab_assets(self):
        (self.root / "content/workshops/part-11.json").unlink()
        for asset in (self.root / "web").glob("part-11.*"):
            asset.unlink()
        result = self.publish()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("part-11", result.stderr)

    def test_missing_prediction_names_the_section(self):
        (self.root / "content/exercises/196.md").write_text("질문\n\n풀이")
        result = self.publish()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("개념 ID 196", result.stderr)
        self.assertIn("결과 예측", result.stderr)

    def test_changing_the_shared_lesson_updates_published_tasks(self):
        source = self.root / "content/scenarios/photosynthesis.json"
        lines = dict(question="뿌리 질문 변경?", misconception="호흡 오답 변경.", hint="단서 요청 변경.")
        source.write_text(json.dumps(lines))
        result = self.publish()
        self.assertEqual(result.returncode, 0, result.stderr)
        tasks = (self.site / "workshop-data.js").read_text()
        for line in lines.values():
            self.assertGreater(tasks.count(line), 0, line)
        for filename in ("DeepDive.md", "retrieval-data.js", "chapters.js"):
            self.assertIn(lines["question"], (self.site / filename).read_text())

    def test_workshop_rejects_unknown_or_unclosed_references(self):
        source = self.root / "content/workshops/part-1.json"
        part = json.loads(source.read_text())
        for bad in ("{{unknown}}", "{{author}}", "{{hint}"):
            with self.subTest(reference=bad):
                part["final"]["reason"] = bad
                source.write_text(json.dumps(part))
                result = self.publish()
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("part-1", result.stderr)
                self.assertIn(bad, result.stderr)

    def test_scenario_requires_nonempty_lines(self):
        source = self.root / "content/scenarios/photosynthesis.json"
        original = json.loads(source.read_text())
        for bad in (None, " ", 12):
            with self.subTest(hint=bad):
                data = dict(original, hint=bad)
                if bad is None:
                    del data["hint"]
                source.write_text(json.dumps(data))
                result = self.publish()
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("scenarios/photosynthesis.json", result.stderr)
                self.assertIn("hint", result.stderr)

    def test_workshop_requires_every_chapter_and_a_lab_in_the_same_part(self):
        folder = self.root / "content/workshops"
        folder.mkdir(exist_ok=True)
        manifest = folder / "part-1.json"
        task = dict(case="관찰", diagnose="원인", reason="근거", apply="응용", solution="풀이", transfer="과목")
        chapters = [dict(task, chapter=i) for i in range(1, 5)]
        part = dict(part=1, chapters=chapters, final=task, labs=[3])
        manifest.write_text(json.dumps(part))
        module = self.root / "web/part-1.js"
        module.write_text("export function renderLab(){}\nexport function bindLab(){}")
        style = self.root / "web/part-1.css"
        style.write_text(".chapter-lab {color: inherit}")
        result = self.publish()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual((self.site / module.name).read_bytes(), module.read_bytes())
        self.assertIn(style.name, (self.site / "workshop-styles.css").read_text())
        self.assertIn("관찰", (self.site / "workshop-data.js").read_text())
        for change in [dict(part=2), dict(chapters=chapters[:-1]), dict(labs=[]), dict(labs=[3, 3]),
                       dict(labs=[70]), dict(final=dict(task, reason=" "))]:
            with self.subTest(change=change):
                manifest.write_text(json.dumps(dict(part, **change)))
                result = self.publish()
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("part-1", result.stderr)
        manifest.write_text(json.dumps(part))
        module.unlink()
        result = self.publish()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("part-1.js", result.stderr)

    def test_duplicate_subheading_cannot_silently_replace_the_original(self):
        section = self.root / "content/textbook/96.md"
        section.write_text(section.read_text() + "\n## 동작 원리\n\n덮어쓴 설명\n")
        result = self.publish()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("개념 ID 96", result.stderr)
        self.assertIn("동작 원리", result.stderr)

    def test_publish_representative_and_existing_sections(self):
        result = self.publish()
        self.assertEqual(result.returncode, 0, result.stderr)
        details = (self.site / "DeepDive.md").read_text()
        self.assertIn("트랜스포머 · Transformer", details)
        section = details.split("## 071. ")[1].split("\n## ")[0]
        self.assertIn("벡터 비교 기준", section)
        self.assertIn("뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?", section)
        self.assertIn("좌표가 모두 0인 문단", section)
        self.assertIn("https://jimmy-jung.github.io/TutorAtlas/#read/67", section)
        self.assertIn("https://github.com/pgvector/pgvector", section)
        self.assertTrue((self.site / "index.html").is_file())
        self.assertFalse((self.site / "practice").exists())

    def test_static_asset_urls_change_together_when_only_the_manuscript_changes(self):
        def published_index():
            result = self.publish()
            self.assertEqual(result.returncode, 0, result.stderr)
            return (self.site / "index.html").read_text()

        first = published_index()
        self.assertEqual(first, published_index())
        manuscript = self.root / "content/textbook/DeepDive.md"
        example = "예시 경로 './shelf.js' · https://example.org/book.css?v=3"
        manuscript.write_text(manuscript.read_text() + "\n" + example + "\n")
        revised = published_index()
        self.assertIn(example, (self.site / "DeepDive.md").read_text())
        self.assertNotEqual(first, revised, "본문만 바뀌어도 브라우저가 새 앱을 요청해야 한다")

    def test_missing_material_names_the_affected_section(self):
        for filename in ("foundations/vectors.md", "exercises/70.md", "references/70.md",
                         "textbook/70.md", "scenarios/photosynthesis.json"):
            with self.subTest(filename=filename):
                path = self.root / "content" / filename
                path.unlink()
                result = self.publish()
                shutil.copyfile(ROOT / "content" / filename, path)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("개념 ID 70", result.stderr)
                self.assertIn(filename, result.stderr)

    def test_invalid_links_name_the_affected_section_and_target(self):
        index = self.root / "content/textbook/index.json"
        for name, value in (("prerequisites", [9999]), ("project", 99), ("chapter", "없는 장"),
                            ("scenario", "unknown")):
            with self.subTest(name=name):
                data = json.loads((ROOT / "content/textbook/index.json").read_text())
                entry = next(item for item in data["sections"] if item["id"] == 70)
                entry[name] = value
                index.write_text(json.dumps(data))
                result = self.publish()
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("개념 ID 70", result.stderr)
                self.assertIn(str(value).strip("[]"), result.stderr)

    def test_incomplete_section_is_rejected_before_upload(self):
        for filename, old, new in [
            ("references/70.md", "https://github.com", "not-an-address"),
            ("textbook/70.md", "#read/67", "#read/9876"),
            ("textbook/70.md", "## 동작 원리", "## 설명 누락"),
            ("exercises/70.md", None, "해설 없는 질문"),
            ("foundations/vectors.md", None, "# 기초\n\n"),
        ]:
            with self.subTest(filename=filename, change=new):
                path = self.root / "content" / filename
                original = path.read_text()
                path.write_text(original.replace(old, new) if old else new)
                result = self.publish()
                path.write_text(original)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("개념 ID 70", result.stderr)

    def test_design_drafts_are_excluded_from_the_public_site(self):
        draft = self.root / "web/blue.html"
        draft.write_text("개인 시안")
        result = self.publish()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertFalse((self.site / draft.name).exists())

    def test_foundation_map_and_text_share_the_lesson_and_executable_source(self):
        foundations = self.root / "content/foundations"
        topic = dict(id="arrows", title="벡터의 길이와 방향", source="vectors", example="vectors",
                     concepts=[3, 70], projects=[2], prerequisites=[])
        (foundations / "math.json").write_text(json.dumps([topic]))
        for ext in ["js", "css"]:
            (self.root / f"web/foundation-math.{ext}").write_text("/* illustration */")
        result = self.publish()
        self.assertEqual(result.returncode, 0, result.stderr)
        module = (self.site / "foundation-data.js").read_text()
        topics = json.loads(module.split("export const topics = ")[1].splitlines()[0])
        lesson = next(t for t in topics if t["id"] == "arrows")
        self.assertEqual(lesson["domain"], "math")
        self.assertIn("[0.8, 0.6]", lesson["body"])
        self.assertEqual(lesson["code"], (ROOT / "practice/foundations/vectors.py").read_text())
        for ext in ["js", "css"]:
            self.assertTrue((self.site / f"foundation-math.{ext}").is_file())

    def test_foundation_links_and_sources_are_checked_before_publication(self):
        manifest = self.root / "content/foundations/math.json"
        topic = dict(id="arrows", title="벡터의 길이와 방향", source="vectors", example="vectors",
                     concepts=[3, 70], projects=[2], prerequisites=[])
        for ext in ["js", "css"]:
            (self.root / f"web/foundation-math.{ext}").write_text("/* illustration */")
        for key, value in [("prerequisites", ["missing"]), ("prerequisites", ["arrows"]),
                           ("concepts", [9876]), ("projects", [8]), ("source", "../textbook/70"),
                           ("title", "설명과 다른 제목"), ("example", "../v1-server/starter")]:
            with self.subTest(key=key):
                manifest.write_text(json.dumps([{**topic, key: value}]))
                result = self.publish()
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("arrows", result.stderr)
                self.assertIn(str(value).strip("[]'"), result.stderr)

    def test_circular_foundations_report_the_cycle(self):
        manifest = self.root / "content/foundations/math.json"
        base = dict(title="벡터의 길이와 방향", source="vectors", concepts=[70], projects=[2])
        for ext in ["js", "css"]:
            (self.root / f"web/foundation-math.{ext}").write_text("/* illustration */")
        manifest.write_text(json.dumps([dict(base, id="q", prerequisites=["p"]),
                                        dict(base, id="p", prerequisites=["q"])]))
        result = self.publish()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("순환", result.stderr)
        self.assertIn("p", result.stderr)
        self.assertIn("q", result.stderr)
