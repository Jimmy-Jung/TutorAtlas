<!-- JunyoungJung · 2026-12-15 -->

# V0·V1 선택 실습 · 같은 질문을 실제 모델에도 보내기

[V0 첫 번째 튜터](../v0-playground/README.md) · [V1 튜터 서버](../v1-server/README.md) · [실행 코드](compare_models.py) · [테스트](test_compare_models.py)

“뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?”에 가상 모델은 매번 똑같이 답합니다. 실제 모델도 매번 같은 문장을 돌려줄까요? 서버에서 같은 답을 두 번 받으면 모델이 두 번 답했다고 볼 수 있을까요?

## 1. 가상 모델로 기준 세우기

저장소 최상위 폴더에서 Python 3.10 이상으로 실행하세요. V1 가상 환경을 이미 활성화했다면 새로 만들거나 설치할 필요가 없습니다. 패키지를 처음 설치할 때만 인터넷이 필요합니다.

```sh
cd practice/model-api
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r ../requirements.txt
python3 compare_models.py
python3 compare_models.py --v1
```

두 실행 모두 [사례 A](../../content/scenarios/photosynthesis.json)의 질문과 [비교와 확인 지시문](../v0-playground/model.json)을 사용합니다. [브라우저 V0](https://jimmy-jung.github.io/TutorAtlas/#project/0)에서 두 번째 지시문을 ‘비교와 확인’으로 바꾸고 답변을 대조하세요. [브라우저 V1](https://jimmy-jung.github.io/TutorAtlas/#project/1)에서는 ‘같은 요청 재전송’을 선택하세요.

```text
V0   고정 질문과 지시문 → 모델 → 답변
V1   첫 POST /turns → 시도 1번 없음 → 모델 → 답변 저장
     두 번째 POST   → 시도 1번 있음 → 저장한 답변 반환
     GET /turns     → 기록 1건 확인
```

`--v1`은 같은 프로세스에서 FastAPI의 TestClient로 [V1 완성 서버](../v1-server/v1_server.py)를 실행합니다. 모델별로 빈 임시 SQLite 파일을 써서 먼저 저장한 가상 답변이 실제 답변으로 보이는 일을 막습니다. 비교가 끝나면 임시 파일을 지웁니다. 기존 V1 대화는 읽거나 변경하지 않습니다.

## 2. 선택한 경우에만 OpenAI에 전송하기

**API 사용료가 발생할 수 있습니다.** [OpenAI API 시작 안내](https://developers.openai.com/api/docs/quickstart/)에서 API 키와 사용 가능한 텍스트 모델 ID를 준비하고 [요금](https://openai.com/api/pricing/)을 확인하세요. 이 실습은 터미널에서만 실행합니다. 교재 Playground의 Codex·Claude 로그인과 독립적입니다.

아래 명령은 macOS의 zsh와 bash에서 쓸 수 있습니다. 먼저 모델 ID를 입력하고 다음 입력란에는 키만 붙여 넣으세요. 키는 화면에 표시되지 않습니다. 키를 명령문이나 소스, 브라우저에 직접 넣지 마세요.

```sh
printf '모델 ID > '
read -r TUTORATLAS_MODEL
printf 'API 키 > '
read -rs TUTORATLAS_API_KEY
printf '\n'
export TUTORATLAS_MODEL TUTORATLAS_API_KEY
python3 compare_models.py --live
```

화면에 표시된 모델 ID와 가상 질문, 지시문을 확인하세요. 실제 학생 자료가 들어가면 전송하지 마세요. **전송**을 입력해야 [Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create/)에 한 번 요청합니다. 엔터만 누르면 취소합니다. 질문과 지시문, 모델 ID, `store: false`를 본문으로 보내고 키는 인증 헤더로 전달합니다. 제공자의 [데이터 보관 정책](https://developers.openai.com/api/docs/guides/your-data/)도 확인하세요.

V1에서도 비교하려면 아래 명령을 별도로 실행하세요. 전송을 승인하면 새 요청 한 건에 비용이 들 수 있습니다. 같은 실행 안에서 재전송할 때는 V1이 저장한 답변을 읽습니다.

```sh
python3 compare_models.py --v1 --live
```

## 3. 답변과 기록을 구분해 읽기

‘가상 모델’은 준비한 문장을 읽습니다. ‘실제 모델’은 입력에 따라 문장을 생성하므로 새로 실행하면 표현이나 되묻는 내용이 달라질 수 있습니다. 같은 문장이 나올 수도 있습니다. 두 답변에서 뿌리가 흡수하는 물질과 잎이 합성하는 물질을 각각 찾아보세요. 마지막 질문만 읽고도 학생이 둘을 구별했는지 확인할 수 있나요?

V1의 ‘재전송 응답 일치’는 같은 시도에 저장된 답을 다시 받았다는 뜻입니다. 두 모델 모두 ‘인용 0건’입니다. 실제 모델의 자유로운 답변은 전체를 검토 대상으로 남깁니다. [V2](../v2-retrieval/README.md)에서 배운 방법으로 각 주장을 뒷받침할 문단을 찾아보세요.

## 4. 실패하거나 중단했을 때

| 관찰한 결과 | 확인할 사항 |
| --- | --- |
| 설정 안내만 나옴 | 같은 터미널에서 두 환경변수를 다시 설정하세요. 키를 출력해 확인하지 마세요. |
| HTTP 오류 | 401·403은 인증과 권한, 404는 모델 ID, 429는 사용 한도와 요청 빈도를 확인하세요. |
| 연결 실패, 시간 초과, 완성된 응답 없음 | 네트워크와 제공자 상태, 모델의 Responses API 지원 여부를 확인하세요. 자동 재시도는 없습니다. |
| Ctrl+C로 중단 | 전송 전에는 취소합니다. 전송 뒤에는 로컬에서 중단해도 제공자가 처리할 수 있습니다. 다시 보내기 전에 API 사용 내역을 확인하세요. |

연결을 해제하려면 아래와 같이 설정을 지우세요. 설정이 남아 있어도 `--live`를 빼면 가상 모델만 사용합니다.

```sh
unset TUTORATLAS_API_KEY TUTORATLAS_MODEL
python3 compare_models.py --v1
python3 -m pytest -q test_compare_models.py
python3 -m pytest -q ../v0-playground/tests ../v1-server/tests
```

자동 검사는 [HTTPX 0.28.1의 MockTransport](https://github.com/encode/httpx/blob/0.28.1/docs/advanced/transports.md)로 외부 전송을 대체합니다. 요청 내용과 횟수, 응답 구분, 재전송, 오류와 중단 안내를 확인합니다. 실제 API로 인증 성공, 모델의 응답 품질과 변동 폭, 지연 시간, 과금은 확인하지 않았습니다.
