"""JunyoungJung · 2026-12-15 — 로컬 서버와 Pages가 쓰는 교재를 생성한다."""
import argparse
from graphlib import CycleError, TopologicalSorter
from hashlib import sha256
import json
import re
from pathlib import Path

from practice_excerpts import practice_excerpts, read_example

# web/에는 배포하지 않는 디자인 시안도 있다. 교재에서 쓰는 자산만 공개한다.
PUBLIC_ASSETS = """
index.html mark.svg html.js code-block.js
highlight-core.min.js highlight-python.min.js highlight-javascript.min.js highlight-bash.min.js highlight.LICENSE.md
code-lab.js workshop.js workshop.css knowledge-map.js learning.css foundations.js
book.css guide.css loop-demo.css outline.css style.css visual.css workspace.css vector-lab.css
app.js first-tutor.js book.js cases.js course.js data.js examples.js figures.js flow-examples.js
guide.js icons.js loop-demo.js navigation.js outline.js part-review.js reading.js scroll-reader.js shelf.js study.js vector-lab.js
practice-excerpts.js evidence.js retrieval-data.js retrieval-lab.js retrieval-lab.css
""".split()


def markdown(path):
    return re.sub(r"^<!--.*?-->", "", path.read_text(encoding="utf-8")).strip()


def exercise_text(path):
    blocks = re.split(r"^## 결과 예측$", markdown(path), flags=re.M)
    if len(blocks) != 2:
        raise ValueError("결과 예측 누락 또는 중복")
    for label, block in zip(("이해 확인", "결과 예측"), blocks):
        if re.search(r"^#+ ", block, flags=re.M) or not re.search(r"\n\n\S", block.strip()):
            raise ValueError(f"{label} 질문과 해설 확인")
    # DeepDive에서 ##는 절, ###는 번호를 붙이는 고정 소제목이다.
    return "\n\n#### 결과 예측\n\n".join(block.strip() for block in blocks)


def lesson_scenarios(content):
    source = content / "scenarios/photosynthesis.json"
    data = json.loads(source.read_text())
    lines = {}
    for key in ("question", "misconception", "hint"):
        if not isinstance(data, dict) or not isinstance(data.get(key), str) or not data[key].strip():
            raise ValueError(f"{source} · 공통 발화 확인 · {key}")
        lines[key] = data[key]
    return lines


def module_references(content):
    source = content / "references/modules.md"
    text = source.read_text(encoding="utf-8")
    # 참고 자료 화면은 평가와 운영을 10번째 영역 하나로 묶는다.
    groups = set(range(1, 11))
    missing = groups.copy()
    for line, row in enumerate(text.splitlines(), 1):
        if not row.strip() or row.startswith("# "):
            continue
        entry = re.fullmatch(r'([1-9][0-9]?) \[[^\]]+\]\(https://[^/\s)"]+[^\s)"]*\)', row)
        if not entry or int(entry[1]) not in groups:
            raise ValueError(f"{source}:{line} · 참고 자료 영역 또는 링크 확인 · {row}")
        missing.discard(int(entry[1]))
    if missing:
        raise ValueError(f"{source} · 참고 자료 영역 누락 · {', '.join(map(str, sorted(missing)))}")
    return text


def section_text(content, entry, names, scenarios):
    key = entry["id"]
    number = f"{key + 1:03}"
    source = markdown(content / f"textbook/{key}.md")
    heading, *blocks = re.split(r"^## ", source, flags=re.M)
    if not heading.startswith("# ") or heading.strip().split(" · ")[-1] != names[key]:
        raise ValueError(f"사전 이름 확인 · {names[key]}")
    titles = ["왜 필요한가", "시스템 안의 위치", "동작 원리", "학습 튜터 사례", "이해 확인", "관련 개념", "심화 학습 자료"]
    parts = {}
    for block in blocks:
        title, body = block.strip().split("\n", 1)
        if title in parts or title not in titles or title in ("이해 확인", "심화 학습 자료"):
            raise ValueError(f"소제목 중복 또는 오류 · {title}")
        parts[title] = body.strip()
    parts["이해 확인"] = exercise_text(content / f"exercises/{key}.md")
    parts["심화 학습 자료"] = markdown(content / f"references/{key}.md")
    for ref in parts["심화 학습 자료"].splitlines():
        if not re.fullmatch(r"- \[[^]]+\]\(https://[^/\s)]+[^\s]*\)", ref):
            raise ValueError(f"심화 학습 자료 링크 확인 · {ref}")
    for link in parts["관련 개념"].strip().split(" · "):
        match = re.fullmatch(r"\[([^]]+)\]\(https://jimmy-jung\.github\.io/TutorAtlas/#read/(\d+)\)", link)
        if not match or names.get(int(match[2])) != match[1] or int(match[2]) == key:
            raise ValueError(f"관련 개념 링크 확인 · {link}")
    question = ""
    if "scenario" in entry or "{{question}}" in parts["학습 튜터 사례"]:
        question = scenarios[entry["scenario"]]
        if "{{question}}" not in parts["학습 튜터 사례"]:
            raise ValueError("학습 튜터 사례의 공통 질문 확인")
    result = [f"## {number}. {heading.removeprefix('# ').strip()}"]
    for i, title in enumerate(titles, 1):
        body = parts[title].strip().replace("{{question}}", question)
        if not body:
            raise ValueError(f"{title} 누락")
        result.append(f"### {number}.{i} {title}\n\n{body}")
    return "\n\n".join(result) + "\n\n"


def concept_names(handbook):
    names = {}
    for line in handbook.splitlines():
        if not re.match(r"^\| .+ \| P\d \|", line):
            continue
        name, _, definition, example, key = map(str.strip, line.strip("|").split("|"))
        if not key.isdecimal() or not name or not definition or not example:
            raise ValueError(f"사전 행 확인 · {line}")
        if int(key) in names:
            raise ValueError(f"사전 개념 ID {key} 중복")
        names[int(key)] = name
    return names


def lesson_links(content, entry, names):
    project = entry["project"]
    if type(project) is not int or project not in range(8):
        raise ValueError(f"실전 프로젝트 V{project} 확인")
    for target in entry["prerequisites"]:
        if type(target) is not int or target not in names or target == entry["id"]:
            raise ValueError(f"선수 지식 {target} 확인")
    lesson = {"prerequisites": entry["prerequisites"], "project": project}
    if "foundation" in entry:
        foundation = markdown(content / f"foundations/{entry['foundation']}.md")
        title, body = foundation.removeprefix("# ").split("\n\n", 1)
        lesson["foundation"] = {"title": title, "body": body}
        if entry["foundation"] == "vectors":
            lesson["foundation"]["code"] = read_example(
                content.parent, f"기초 {entry['id']}", "foundations/vectors.py"
            )
    return lesson


def check_prerequisite_cycles(items):
    try:
        TopologicalSorter({key: item["prerequisites"] for key, item in items.items()}).prepare()
    except CycleError as error:
        raise ValueError("선수 지식 순환 · " + " → ".join(map(str, error.args[1]))) from error


def foundation_files(root, names, header):
    directory = root / "content/foundations"
    files, topics, domains = {}, {}, []
    for domain in ("math", "python", "server"):
        manifest = directory / f"{domain}.json"
        if not manifest.exists():
            continue
        domains.append(domain)
        for ext in ("js", "css"):
            filename = f"foundation-{domain}.{ext}"
            files[filename] = (root / "web" / filename).read_text()
        entries = json.loads(manifest.read_text())
        if not isinstance(entries, list) or not entries:
            raise ValueError(f"기초 지식맵 목록 확인 · {manifest}")
        for item in entries:
            if not isinstance(item, dict):
                raise ValueError(f"기초 주제 형식 확인 · {manifest}")
            key = item["id"]
            for field in ("id", "source", "example"):
                value = item.get(field)
                if field == "example" and value is None:
                    continue
                if not isinstance(value, str) or not re.fullmatch(r"[a-z][a-z0-9_-]*", value):
                    raise ValueError(f"기초 {key} · {field} 확인 · {value}")
            if key in topics:
                raise ValueError(f"기초 주제 ID 중복 · {key}")
            for field, allowed in [("concepts", names), ("projects", range(8))]:
                ids = item[field]
                if not isinstance(ids, list) or any(type(i) is not int or i not in allowed for i in ids):
                    raise ValueError(f"기초 {key} · {field} 확인 · {ids}")
            text = markdown(directory / f"{item['source']}.md")
            title, _, body = text.partition("\n\n")
            if title != f"# {item['title']}" or not body.strip():
                raise ValueError(f"기초 {key} · 원고 제목과 본문 확인 · {item['title']}")
            code = read_example(root, key, f"foundations/{item['example']}.py") if item.get("example") else ""
            topics[key] = dict(item, domain=domain, body=body, code=code)
    for key, item in topics.items():
        predecessors = item["prerequisites"]
        if not isinstance(predecessors, list) or any(
            not isinstance(i, str) or i not in topics or i == key for i in predecessors
        ):
            raise ValueError(f"기초 {key} · 선수 지식 확인 · {predecessors}")
    check_prerequisite_cycles(topics)
    data = json.dumps(list(topics.values()), ensure_ascii=False)
    files["foundation-data.js"] = f"{header}export const topics = {data}\n"
    imports = "".join(f"import * as {d} from './foundation-{d}.js'\n" for d in domains)
    files["foundation-renderers.js"] = header + imports + "export const lessons = {" + ", ".join(domains) + "}\n"
    files["foundation-lessons.css"] = "".join(f"@import './foundation-{d}.css';\n" for d in domains)
    return files


def workshop_files(root, index, header, scenarios):
    directory, web = root / "content/workshops", root / "web"
    files, imports, styles, modules = {}, [], [], []
    chapters, finals, labs = {}, {}, {}
    manifests = {path.stem for path in directory.glob("*.json")}
    expected = {f"part-{i}" for i in range(1, len(index["parts"]) + 1)}
    assets = {path.stem for path in web.glob("part-*.*") if re.match(r"part-\d", path.name)}
    if unknown := (manifests ^ expected) | (assets - manifests):
        raise ValueError(f"부 번호와 과제 파일 확인 · {sorted(unknown)}")

    def prepare_task(task, label):
        for key in ("case", "diagnose", "reason", "apply", "solution", "transfer"):
            if not isinstance(task, dict) or not isinstance(task.get(key), str) or not task[key].strip():
                raise ValueError(f"{label} · {key} 누락")
            text = task[key]
            for name, line in scenarios.items():
                text = text.replace("{{" + name + "}}", line)
            if "{{" in text or "}}" in text:
                raise ValueError(f"{label} · {key} 공통 발화 확인 · {text}")
            task[key] = text

    chapter_number = 0
    for number, part in enumerate(index["parts"], 1):
        numbers = range(chapter_number + 1, chapter_number + len(part["chapters"]) + 1)
        chapter_number += len(part["chapters"])
        stem = f"part-{number}"
        try:
            data = json.loads((directory / f"{stem}.json").read_text())
        except ValueError as error:
            raise ValueError(f"{stem} · {error}") from error
        if not isinstance(data, dict) or type(data.get("part")) is not int or data["part"] != number:
            raise ValueError(f"{stem} · 부 번호 확인")
        tasks = data.get("chapters")
        if not isinstance(tasks, list) or len(tasks) != len(numbers):
            raise ValueError(f"{stem} · 장별 과제 누락 또는 중복")
        for task in tasks:
            prepare_task(task, stem)
            key = task.get("chapter")
            if type(key) is not int or key not in numbers or key in chapters:
                raise ValueError(f"{stem} · 장 번호 확인 · {key}")
            chapters[key] = task
        prepare_task(data.get("final"), stem + " 종합 과제")
        finals[number] = data["final"]
        ids = {s["id"] for s in index["sections"] if s["chapter"] in part["chapters"]}
        targets = data.get("labs")
        if not isinstance(targets, list) or not targets:
            raise ValueError(f"{stem} · 실험 누락")
        for key in targets:
            if type(key) is not int or key not in ids or key in labs:
                raise ValueError(f"{stem} · 실험 개념 ID 확인 · {key}")
            labs[key] = number
        module, style = f"{stem}.js", f"{stem}.css"
        files[module] = (web / module).read_text()
        if not files[module].strip():
            raise ValueError(f"{module} · 실험 누락")
        imports.append(f"import * as part{number} from './{module}?v=7'\n")
        modules.append(f"{number}:part{number}")
        if (web / style).is_file():
            files[style] = (web / style).read_text()
            styles.append(f"@import './{style}?v=7';\n")
    content = json.dumps(dict(chapters=chapters, finals=finals, labs=labs), ensure_ascii=False)
    files["workshop-data.js"] = (header + "".join(imports) + f"export const workshops = {content}\n"
                                 + "export const modules = {" + ", ".join(modules) + "}\n")
    files["workshop-styles.css"] = "".join(styles)
    return files


def generate(root):
    content = root / "content"
    index = json.loads((content / "textbook/index.json").read_text())
    handbook = (content / "textbook/Handbook.md").read_text()
    names = concept_names(handbook)
    chapters = {}
    header = "// JunyoungJung · 2026-12-15\n"
    for part in index["parts"]:
        for chapter in part["chapters"]:
            if not chapter or chapter in chapters:
                raise ValueError(f"장 이름 누락 또는 중복 · {chapter}")
            chapters[chapter] = []
    details, links = {}, {}
    scenarios = None
    for entry in index["sections"]:
        key = entry["id"]
        try:
            if type(key) is not int or key not in names:
                raise ValueError("사전에 없는 개념")
            if key in details:
                raise ValueError("목차 중복")
            intro, question = entry["intro"], entry["question"]
            if not intro.strip() or not question.strip() or "|" in intro or "\n" in intro + question:
                raise ValueError("목차 도입과 질문 확인")
            chapters[entry["chapter"]].append(f"{key} {intro}|{question}")
            if scenarios is None and "scenario" in entry:
                scenarios = lesson_scenarios(content)
            details[key] = section_text(content, entry, names, scenarios)
            links[key] = lesson_links(content, entry, names)
        except (OSError, ValueError, KeyError) as error:
            raise ValueError(f"개념 ID {key} · {error}") from error
    check_prerequisite_cycles(links)
    missing = names.keys() - details.keys()
    if missing:
        raise ValueError(f"목차 누락 · 개념 ID {sorted(missing)}")

    outline = []
    for part in index["parts"]:
        outline.append(f"# {part['title']}")
        for chapter in part["chapters"]:
            if not chapters[chapter]:
                raise ValueError(f"비어 있는 장 · {chapter}")
            outline.append(f"## {chapter}")
            outline.extend(chapters[chapter])
    # 기존 독자 앱의 목차 형식을 유지하고 원고의 기호를 JS 코드와 구분한다.
    manuscript = "\n".join(outline).replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")
    intro = markdown(content / "textbook/DeepDive.md")
    sections = "".join(details[key] for key in sorted(details))
    # 실험에 공개할 가상 교재의 문단만 포함한다.
    dataset = json.loads((root / "practice/datasets/photosynthesis.json").read_text())
    dataset["pages"] = [page for page in dataset["pages"] if page.get("readable") is True]
    scenarios = scenarios or lesson_scenarios(content)
    workshops = workshop_files(root, index, header, scenarios)
    dataset["question"] = scenarios["question"]
    return {
        **foundation_files(root, names, header),
        **workshops,
        "retrieval-data.js": f"{header}export const lesson = {json.dumps(dataset, ensure_ascii=False)}\n",
        "DeepDive.md": f"{intro}\n\n{sections.rstrip()}\n",
        "Handbook.md": handbook,
        "practice-excerpts.js": practice_excerpts(root),
        "references.md": module_references(content),
        "chapters.js": f"{header}export const manuscript = `\n{manuscript}\n`\n",
        "curriculum.js": f"{header}export const curriculum = {json.dumps(links, ensure_ascii=False)}\n",
    }


def version_assets(files):
    # 본문과 실습만 바뀐 경우에도 브라우저가 새 진입 모듈을 받아야 한다.
    digest = sha256()
    for name, body in sorted(files.items()):
        digest.update(name.encode() + b"\0" + body.encode() + b"\0")
    version = digest.hexdigest()[:16]
    files["index.html"] = re.sub(
        r'((?:src|href)="[\w.-]+\.(?:js|css))(?:\?v=\d+)?"',
        rf'\1?v={version}"', files["index.html"])
    # 교재와 실습 예제에 인용한 경로는 건드리지 않고 모듈 선언과 CSS 가져오기만 바꾼다.
    for name, body in files.items():
        if name.endswith(".js"):
            files[name] = re.sub(
                r"^((?:import|export) .*? from '\./[\w.-]+\.js)(?:\?v=\d+)?'",
                rf"\1?v={version}'", body, flags=re.M)
        elif name.endswith(".css"):
            files[name] = re.sub(
                r"^(@import '\./[\w.-]+\.css)(?:\?v=\d+)?'",
                rf"\1?v={version}'", body, flags=re.M)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    output = parser.parse_args().output.resolve()
    root = Path.cwd()
    sources = [(root / name).resolve() for name in ("web", "content", "practice")]

    def check_destination(target):
        if target == root or any(target.is_relative_to(source) for source in sources):
            parser.error("원본과 분리한 출력 폴더를 지정하세요.")

    check_destination(output)
    try:
        files = generate(root)
    except (OSError, ValueError, KeyError) as error:
        parser.error(str(error))
    for name in PUBLIC_ASSETS:
        if name not in files:
            files[name] = (root / "web" / name).read_text(encoding="utf-8")
    for name in files:
        check_destination((output / name).resolve())
    version_assets(files)
    output.mkdir(parents=True, exist_ok=True)
    for name, data in files.items():
        (output / name).write_text(data, encoding="utf-8")


if __name__ == "__main__":
    main()
