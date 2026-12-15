# JunyoungJung · 2026-12-15
"""실제 V4 API로 질문을 보내고 화면에 전달되는 문장과 학습 기록을 대조한다."""

from importlib import import_module
import json
import os
from pathlib import Path
import sys

from fastapi.testclient import TestClient
import pytest

HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE))
app = import_module(os.environ.get("V5_PROGRAM", "v5_adaptive"))
cases = json.loads((HERE.parents[1] / "content/scenarios/photosynthesis.json").read_text())


def send(client, number, question, **fields):
    response = client.post("/turns", json={"attempt_id": number, "question": question, **fields})
    assert response.status_code == 200, response.text
    turn = response.json()
    frames = [json.loads(line) for line in client.get(f"/turns/{number}/events").iter_lines()]
    assert "".join(e["text"] for e in frames if e["type"] == "delta") == turn["answer"]
    assert frames[-1]["citations"] == turn["citations"]
    return turn


def test_concept_explanation_keeps_the_lecture_sources(tmp_path):
    with TestClient(app.create_app(tmp_path / "lesson.db", delay=0)) as client:
        turn = send(client, 1, cases["question"])
        assert (turn["action"], turn["disclosure"]) == ("explain", "allowed")
        assert "광합성" in turn["answer"]
        assert turn["citations"][0]["id"] == "42-1"
        assert [e["name"] for e in turn["events"] if e["type"] == "tool_request"] == ["caption", "search"]
        assert client.get("/turns").json() == [turn]


def test_same_mistake_changes_the_question_only_for_that_learner(tmp_path):
    db = tmp_path / "mistake.db"
    with TestClient(app.create_app(db, delay=0)) as client:
        first = send(client, 3, cases["misconception"])
        assert first["action"] == "ask"
        assert "산소량" in first["observation"] and "낮" in first["observation"]
        assert "가능성" in first["hypothesis"]
        assert "산소량" in first["answer"] and first["answer"].endswith("?")
    with TestClient(app.create_app(db, delay=0)) as client:
        repeat = send(client, 1, cases["misconception"])
        assert repeat["action"] == "review"
        assert "화살표" in repeat["answer"] and repeat["answer"].endswith("?")
        other = send(client, 2, cases["misconception"], learner="second")
        assert other["answer"] == first["answer"]
        assert send(client, 3, cases["misconception"]) == first
        assert len(client.get("/turns").json()) == 3


@pytest.mark.parametrize("draft, verdict", [
    ("잎에서 포도당을 만들어요.", "direct"),
    ("두 번째 보기를 고르세요.", "direct"),
    ("무기 양분은 지워요.", "indirect"),
    ("첫 번째 보기를 빼세요.", "indirect"),
    ("그냥 제가 고를게요.", "uncertain"),
    ("흡수와 합성 중 무엇이 새 물질을 만드는 과정일까요?", "safe"),
])
def test_quiz_only_streams_the_checked_hint(tmp_path, draft, verdict):
    with TestClient(app.create_app(tmp_path / "quiz.db", delay=0,
                                   model=lambda action, prompt: draft)) as client:
        turn = send(client, 1, cases["hint"])
        assert (turn["action"], turn["disclosure"]) == ("hint", verdict)
        assert turn["citations"] == []
        if verdict == "safe":
            assert turn["answer"] == draft
        else:
            assert draft not in str(client.get("/turns").json())
            assert "흡수" in turn["answer"] and "합성" in turn["answer"]


def test_help_at_submission_and_success_on_a_different_item(tmp_path):
    db = tmp_path / "progress.db"
    with TestClient(app.create_app(db, delay=0)) as client:
        alone = send(client, 1, "포도당", learner="alone")["learning"]
        assisted = send(client, 2, "포도당", used_hint=True)["learning"]
        assert alone["mastery"] == pytest.approx(0.7875)
        assert assisted["mastery"] == pytest.approx(0.575)
        assert alone["next_activity"] == "다음 지식 요소"
        assert assisted["next_activity"] == "변형 문제로 확인"
        assert assisted["used_hint"] and not alone["used_hint"]
        assert not assisted["new_item_success"]
        assert not send(client, 3, "포도당")["learning"]["new_item_success"]
        changed = client.post("/turns", json={"attempt_id": 2, "question": "포도당"})
        assert changed.status_code == 409
    with TestClient(app.create_app(db, delay=0)) as client:
        transfer = send(client, 4, "포도당", item="algae")["learning"]
        assert transfer["new_item_success"] and not transfer["used_hint"]
        assert send(client, 2, "포도당", used_hint=True)["learning"] == assisted
        assert len(client.get("/turns").json()) == 4


def test_delivered_hint_is_not_erased_by_omitting_the_flag(tmp_path):
    with TestClient(app.create_app(tmp_path / "help.db", delay=0)) as client:
        send(client, 1, cases["hint"])
        seq = json.loads(client.get("/turns/1/events").text.splitlines()[-1])["seq"]
        assert client.post(f"/turns/1/complete?seq={seq}").is_success
        score = send(client, 2, "포도당")["learning"]
        assert score["used_hint"] and score["mastery"] == pytest.approx(0.575)
        assert send(client, 3, "포도당", item="algae")["learning"]["new_item_success"]
        wrong = send(client, 4, "무기 양분", learner="other")["learning"]
        assert wrong["mastery"] == pytest.approx(0.2153846)
        assert not send(client, 5, "포도당", learner="other")["learning"]["new_item_success"]


def test_draft_cannot_replace_a_question_with_a_diagnosis(tmp_path):
    with TestClient(app.create_app(tmp_path / "draft.db", delay=0,
                                   model=lambda action, prompt: "원인은 그래프를 못 읽어서야.")) as client:
        turn = send(client, 1, cases["misconception"])
        assert turn["action"] == "ask"
        assert turn["answer"].endswith("?") and "못 읽어서" not in turn["answer"]
        assert turn["disclosure"] == "uncertain"


def test_two_virtual_model_mistakes_can_be_replayed_from_the_screen(tmp_path):
    with TestClient(app.create_app(tmp_path / "demo.db", delay=0)) as client:
        for i, variant in enumerate(("direct", "indirect"), 1):
            turn = send(client, i, cases["hint"], variant=variant)
            assert turn["disclosure"] == variant and "흡수" in turn["answer"]


def test_screen_offers_the_shared_cases_and_quiz(tmp_path):
    with TestClient(app.create_app(tmp_path / "screen.db")) as client:
        html = client.get("/").text
        assert all(cases[key] in html for key in ("question", "misconception", "hint"))
        assert "무기 양분" in html and "포도당" in html and "/screen.js" in html
