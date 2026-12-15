# JunyoungJung · 2026-12-15
"""공통 사례 A로 가상 모델과 실제 모델을 비교하는 선택 실습."""

import argparse
import os
from pathlib import Path
import re
import sys
from tempfile import TemporaryDirectory

import httpx
from fastapi.testclient import TestClient

PRACTICE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PRACTICE / "v1-server"))
from v1_server import create_app
from v1_tutor import respond
from v0_tutor import GUIDED, QUESTION, ask


def ask_live(key, model, transport):
    # 가상 사례의 질문과 지시문만 전송한다. V1 기록은 요청 본문에 넣지 않는다.
    with httpx.Client(transport=transport, timeout=30, trust_env=False) as client:
        response = client.post(
            "https://api.openai.com/v1/responses",
            headers={"Authorization": f"Bearer {key}"},
            json={"model": model, "instructions": GUIDED, "input": QUESTION, "store": False},
        )
        response.raise_for_status()
    data = response.json()
    # 추론 항목 등이 먼저 올 수 있으므로 답변 메시지 안의 텍스트만 모은다.
    if data["status"] != "completed":
        raise ValueError("미완성 응답")
    answer = "".join(
        part["text"]
        for item in data["output"] if item["type"] == "message"
        for part in item["content"] if part["type"] == "output_text"
    ).strip()
    if not answer or key in answer:
        raise ValueError("표시할 수 없는 응답")
    return answer


def show_v1(label, tutor):
    # 각 모델을 빈 DB에서 시작해 같은 시도 번호로도 서로의 답을 읽지 않게 한다.
    attempt = {"attempt_id": 1, "question": QUESTION}
    with TemporaryDirectory() as folder:
        app = create_app(Path(folder) / "lesson.db", tutor=tutor)
        with TestClient(app) as client:
            first = client.post("/turns", json=attempt).raise_for_status().json()
            retry = client.post("/turns", json=attempt).raise_for_status().json()
            history = client.get("/turns").raise_for_status().json()
    if first != retry or history != [first]:
        raise RuntimeError("재전송 결과와 기록을 확인하세요.")
    print(f"{label} · {first['answer']}")
    print(f"재전송 응답 일치 · 기록 {len(history)}건 · 인용 {len(first['citations'])}건")


def main(argv=None, *, transport=None):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--live", action="store_true", help="확인 후 OpenAI에 한 번 전송")
    parser.add_argument("--v1", action="store_true", help="V1 서버에서 재전송과 기록까지 비교")
    args = parser.parse_args(argv)
    print(f"학생 질문 · {QUESTION}\n지시문 · {GUIDED}")
    if args.v1:
        show_v1("가상 모델", respond)
    else:
        print(f"가상 모델 · {ask(QUESTION, GUIDED)}")
    if not args.live:
        return 0

    key = os.getenv("TUTORATLAS_API_KEY", "").strip()
    model = os.getenv("TUTORATLAS_MODEL", "").strip()
    # 키가 모델 입력란에 붙여 넣어진 경우에도 확인 화면에 그대로 나타내지 않는다.
    valid_model = re.fullmatch(r"[a-zA-Z0-9._:-]+", model) and not model.startswith("sk-")
    if not re.fullmatch(r"[!-~]+", key) or not valid_model or key in model:
        print("TUTORATLAS_API_KEY와 TUTORATLAS_MODEL을 설정한 뒤 다시 실행하세요.")
        return 2

    print(f"OpenAI({model})에 위 질문과 지시문을 한 번 보냅니다. 비용이 발생할 수 있습니다.")
    print("계속하려면 ‘전송’을 입력하세요. 다른 입력은 취소합니다.")
    try:
        confirmed = input() == "전송"
    except (EOFError, KeyboardInterrupt):
        confirmed = False
    if not confirmed:
        print("전송을 취소했습니다.")
        return 0

    def live_tutor(question):
        if question != QUESTION:
            raise ValueError("공통 사례 A만 사용할 수 있습니다.")
        answer = ask_live(key, model, transport)
        # 가상 모델에 맞춘 문장 분리는 적용하지 않는다. 답변 전체가 검토 대상이다.
        return {"answer": answer, "citations": [], "unverified_claims": [answer]}

    label = f"실제 모델({model})"
    try:
        if args.v1:
            show_v1(label, live_tutor)
        else:
            print(f"{label} · {ask_live(key, model, transport)}")
    except KeyboardInterrupt:
        print("로컬 실행을 중단했습니다. 이미 보낸 요청은 API 사용 내역을 확인하세요.")
        print("--live 없이 가상 모델로 계속할 수 있습니다.")
        return 130
    except httpx.HTTPStatusError as error:
        print(f"HTTP {error.response.status_code} · 키, 모델 권한과 한도를 확인하세요.")
    except httpx.RequestError:
        print("연결 실패 또는 시간 초과 · 네트워크와 API 사용 내역을 확인하세요.")
    except (ValueError, KeyError, TypeError):
        print("완성된 응답을 읽을 수 없습니다. 모델과 API 응답 형식을 확인하세요.")
    else:
        return 0
    print("--live 없이 가상 모델로 계속할 수 있습니다.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
