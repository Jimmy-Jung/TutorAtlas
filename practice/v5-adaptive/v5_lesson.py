# JunyoungJung · 2026-12-15
"""시작 코드와 완성본이 같은 화면과 요청 형식을 사용한다."""

from html import escape
import json
from pathlib import Path
import sys
from typing import Literal

from pydantic import Field

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "v4-streaming"))
from v4_stream import Attempt, create_app as stream, run


class Submission(Attempt):
    variant: Literal["compare", "direct", "indirect"] = "compare"
    item: Literal["leaf", "algae"] = "leaf"
    used_hint: bool = Field(default=False, strict=True)
    learner: str = Field(default="demo", min_length=1)


def lesson():
    here = Path(__file__).resolve().parent
    data = json.loads((here.parents[1] / "content/scenarios/photosynthesis.json").read_text(encoding="utf-8"))
    html = (here / "lesson.html").read_text(encoding="utf-8")
    for key in ("question", "misconception", "hint"):
        html = html.replace("{" + key + "}", escape(data[key]))
    return html
