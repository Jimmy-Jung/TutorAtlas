# JunyoungJung · 2026-12-15
"""외부 모델의 HTTP 전송만 대체하고 V0와 V1의 완성 코드를 실행한다."""

import json

import httpx
import pytest

from compare_models import main


QUESTION = "뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?"
GUIDED = "흡수와 합성을 비교하고 이해를 확인하는 질문을 한 가지 해 줘."


def offline(request):
    pytest.fail("외부 요청이 발생했습니다.")


def test_default_uses_only_virtual_model_even_with_settings(monkeypatch, capsys):
    monkeypatch.setenv("TUTORATLAS_API_KEY", "test-only")
    monkeypatch.setenv("TUTORATLAS_MODEL", "test-model")
    assert main([], transport=httpx.MockTransport(offline)) == 0
    result = capsys.readouterr().out
    assert QUESTION in result and GUIDED in result
    assert "가상 모델 · 뿌리는 흙에 있는 물과 무기질을 흡수해." in result
    assert "test-only" not in result


@pytest.fixture
def settings(monkeypatch):
    monkeypatch.setenv("TUTORATLAS_API_KEY", "test-only")
    monkeypatch.setenv("TUTORATLAS_MODEL", "test-model")
    monkeypatch.setattr("builtins.input", lambda: "전송")


@pytest.mark.parametrize("missing", ["TUTORATLAS_API_KEY", "TUTORATLAS_MODEL"])
def test_missing_setting_keeps_virtual_result(settings, monkeypatch, capsys, missing):
    monkeypatch.delenv(missing)
    assert main(["--live"], transport=httpx.MockTransport(offline)) == 2
    result = capsys.readouterr().out
    assert "가상 모델" in result and missing in result
    assert "test-only" not in result


def test_declining_after_transfer_notice_sends_nothing(settings, monkeypatch, capsys):
    monkeypatch.setattr("builtins.input", lambda: "")
    assert main(["--live"], transport=httpx.MockTransport(offline)) == 0
    result = capsys.readouterr().out
    assert "OpenAI" in result and "비용" in result and "취소" in result
    assert "test-only" not in result


def completed(text):
    return httpx.Response(200, json={
        "status": "completed",
        "output": [
            {"type": "reasoning", "summary": []},
            {"type": "message", "role": "assistant", "content": [
                {"type": "output_text", "text": text},
            ]},
        ],
    })


def test_v0_asks_once_with_the_same_input_and_labels_each_answer(settings, capsys):
    requests = []

    def send(request):
        requests.append(request)
        return completed("물과 포도당 중 잎이 만드는 것은 무엇일까?")

    assert main(["--live"], transport=httpx.MockTransport(send)) == 0
    request, = requests
    assert request.method == "POST" and str(request.url) == "https://api.openai.com/v1/responses"
    assert request.headers["authorization"] == "Bearer test-only"
    assert json.loads(request.content) == {
        "model": "test-model", "input": QUESTION, "instructions": GUIDED, "store": False,
    }
    result = capsys.readouterr().out
    assert "가상 모델 · 뿌리는 흙에" in result
    assert "실제 모델(test-model) · 물과 포도당 중 잎이 만드는 것은 무엇일까?" in result
    assert "test-only" not in result


def test_v1_replays_each_answer_once_without_extra_generation(settings, capsys, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    calls = []

    def send(request):
        calls.append(json.loads(request.content))
        return completed("잎에서 만들어지는 물질을 말해 볼래?")

    assert main(["--v1", "--live"], transport=httpx.MockTransport(send)) == 0
    payload, = calls
    assert (payload["input"], payload["instructions"]) == (QUESTION, GUIDED)
    result = capsys.readouterr().out
    assert "가상 모델 · 뿌리는 흙에" in result
    assert "실제 모델(test-model) · 잎에서 만들어지는 물질을 말해 볼래?" in result
    assert result.count("재전송 응답 일치 · 기록 1건 · 인용 0건") == 2
    assert "test-only" not in result
    assert not list(tmp_path.iterdir())


@pytest.mark.parametrize("failure", [
    httpx.ConnectError("test-only"), httpx.ReadTimeout("test-only"),
    httpx.Response(401, text="test-only"), httpx.Response(200, text="test-only"),
    httpx.Response(200, json={"status": "incomplete", "output": []}),
    completed("test-only"), completed(" "),
])
def test_live_failure_does_not_disclose_errors_or_retry(settings, capsys, failure):
    sent = []

    def send(request):
        sent.append(request)
        if isinstance(failure, Exception):
            raise failure
        return failure

    assert main(["--live", "--v1"], transport=httpx.MockTransport(send)) == 1
    assert len(sent) == 1
    result = capsys.readouterr()
    assert "test-only" not in result.out + result.err
    assert "가상 모델" in result.out and "실제 모델(" not in result.out
    assert "--live" in result.out


def test_interrupted_request_does_not_claim_remote_cancellation(settings, capsys):
    def interrupt(request):
        raise KeyboardInterrupt

    try:
        code = main(["--live"], transport=httpx.MockTransport(interrupt))
    except KeyboardInterrupt:
        pytest.fail("중단 안내가 없습니다.")
    assert code == 130
    result = capsys.readouterr().out
    assert "중단" in result and "사용 내역" in result and "--live" in result


def test_swapped_model_setting_never_prints_key(settings, monkeypatch, capsys):
    monkeypatch.setenv("TUTORATLAS_MODEL", "test-only")
    assert main(["--live"], transport=httpx.MockTransport(offline)) == 2
    assert "test-only" not in capsys.readouterr().out


@pytest.mark.parametrize(("name", "invalid"), [
    ("TUTORATLAS_MODEL", "모델 ID 입력란에 적은 학생 정보"),
    ("TUTORATLAS_API_KEY", "test-only\nwrong"),
])
def test_malformed_settings_stay_private(settings, monkeypatch, capsys, name, invalid):
    monkeypatch.setenv(name, invalid)
    assert main(["--live"], transport=httpx.MockTransport(offline)) == 2
    assert invalid not in capsys.readouterr().out
