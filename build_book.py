"""JunyoungJung · 2026-12-15 — 로컬 서버와 Pages가 쓰는 교재를 생성한다."""
import argparse
import json
import re
import shutil
from pathlib import Path

# web/에는 배포하지 않는 디자인 시안도 있다. 교재에서 쓰는 자산만 공개한다.
PUBLIC_ASSETS = """
index.html mark.svg Handbook.md references.md
book.css guide.css loop-demo.css outline.css style.css visual.css workspace.css
app.js book.js cases.js chapters.js course.js data.js examples.js figures.js flow-examples.js
guide.js icons.js loop-demo.js navigation.js outline.js part-review.js reading.js scroll-reader.js study.js
""".split()


def markdown(path):
    return re.sub(r"^<!--.*?-->", "", path.read_text(encoding="utf-8")).strip()


def section_text(content, entry, chapters):
    key = entry["id"]
    number = f"{key + 1:03}"
    source = markdown(content / f"textbook/{key}.md")
    heading, *blocks = re.split(r"^## ", source, flags=re.M)
    parts = dict(block.strip().split("\n", 1) for block in blocks)
    parts["이해 확인"] = markdown(content / f"exercises/{key}.md")
    parts["심화 학습 자료"] = markdown(content / f"references/{key}.md")
    if not re.search(r"\n\n\S", parts["이해 확인"]):
        raise ValueError("이해 확인 질문과 해설 확인")
    for ref in parts["심화 학습 자료"].splitlines():
        if not re.fullmatch(r"- \[[^]]+\]\(https://[^/\s)]+[^\s]*\)", ref):
            raise ValueError(f"심화 학습 자료 링크 확인 · {ref}")
    for link in parts["관련 개념"].strip().split(" · "):
        match = re.fullmatch(r"\[[^]]+\]\(https://jimmy-jung\.github\.io/TutorAtlas/#read/(\d+)\)", link)
        if not match or int(match[1]) not in chapters or int(match[1]) == key:
            raise ValueError(f"관련 개념 링크 확인 · {link}")
    scenario = json.loads((content / "scenarios/photosynthesis.json").read_text())
    question = scenario[entry["scenario"]]
    if not question.strip() or "{{question}}" not in parts["학습 튜터 사례"]:
        raise ValueError("학습 튜터 사례의 공통 질문 확인")
    titles = ["왜 필요한가", "시스템 안의 위치", "동작 원리", "학습 튜터 사례", "이해 확인", "관련 개념", "심화 학습 자료"]
    result = [f"## {number}. {heading.removeprefix('# ').strip()}"]
    for i, title in enumerate(titles, 1):
        body = parts[title].strip().replace("{{question}}", question)
        if not body:
            raise ValueError(f"{title} 누락")
        result.append(f"### {number}.{i} {title}\n\n{body}")
    return "\n\n".join(result) + "\n\n"


def chapter_for_concepts(web):
    chapter = None
    chapters = {}
    for line in (web / "chapters.js").read_text().splitlines():
        if line.startswith("## "):
            chapter = line[3:]
        elif match := re.match(r"^(\d+) ", line):
            key = int(match[1])
            if key in chapters:
                raise ValueError(f"목차 개념 ID {key} 중복")
            chapters[key] = chapter
    return chapters


def check_links(entry, chapters):
    key = entry["id"]
    if not entry["chapter"] or chapters.get(key) != entry["chapter"]:
        raise ValueError(f"목차에서 장 확인 · {entry['chapter']}")
    if type(entry["project"]) is not int or entry["project"] not in range(8):
        raise ValueError(f"실전 프로젝트 V{entry['project']} 확인")
    for target in entry["prerequisites"]:
        if target not in chapters or target == key:
            raise ValueError(f"선수 지식 {target} 확인")


def generate(root):
    content = root / "content"
    sections = json.loads((content / "textbook/index.json").read_text())["sections"]
    details = (root / "web/DeepDive.md").read_text()
    chapters = chapter_for_concepts(root / "web")
    links = {}
    for entry in sections:
        key = entry["id"]
        try:
            check_links(entry, chapters)
            if key in links:
                raise ValueError("대표 절 중복")
            text = section_text(content, entry, chapters)
            foundation = markdown(content / f"foundations/{entry['foundation']}.md")
            title, body = foundation.removeprefix("# ").split("\n\n", 1)
            links[key] = {"foundation": {"title": title, "body": body},
                          "prerequisites": entry["prerequisites"], "project": entry["project"]}
            pattern = rf"^## {key + 1:03}\. .*?(?=^## |\Z)"
            details, count = re.subn(pattern, lambda _: text, details, flags=re.M | re.S)
            if count != 1:
                raise ValueError("기존 해설 누락 또는 중복")
        except (OSError, ValueError, KeyError) as error:
            raise ValueError(f"개념 ID {key} · {error}") from error
    data = json.dumps(links, ensure_ascii=False)
    return {"DeepDive.md": details, "curriculum.js": f"// JunyoungJung · 2026-12-15\nexport const curriculum = {data}\n"}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    output = parser.parse_args().output.resolve()
    root = Path.cwd()
    if output == (root / "web").resolve() or output == root:
        parser.error("원본과 분리한 출력 폴더를 지정하세요.")
    try:
        files = generate(root)
    except (OSError, ValueError, KeyError) as error:
        parser.error(str(error))
    output.mkdir(parents=True, exist_ok=True)
    for name in PUBLIC_ASSETS:
        if name not in files:
            shutil.copyfile(root / "web" / name, output / name)
    for name, data in files.items():
        (output / name).write_text(data, encoding="utf-8")


if __name__ == "__main__":
    main()
