"""JunyoungJung · 2026-12-16 · TutorAtlas 정적 교재를 생성한다."""
import argparse
from pathlib import Path

from tutor_atlas.book import build_site


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    output = parser.parse_args().output.resolve()
    root = Path.cwd()
    sources = [(root / name).resolve() for name in ("web", "content", "practice", "tutor_atlas")]

    def check_destination(target):
        if target == root or any(target.is_relative_to(source) for source in sources):
            parser.error("원본과 분리한 출력 폴더를 지정하세요.")

    check_destination(output)
    try:
        files = build_site(root)
    except (OSError, ValueError, KeyError) as error:
        parser.error(str(error))
    for name in files:
        check_destination((output / name).resolve())
    output.mkdir(parents=True, exist_ok=True)
    for name, data in files.items():
        (output / name).write_bytes(data)


if __name__ == "__main__":
    main()
