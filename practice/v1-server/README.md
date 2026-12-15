<!-- JunyoungJung · 2026-12-15 -->

# V1 튜터 서버

[시작 코드](starter.py) · [테스트](tests/test_server.py) · [실전 프로젝트](../README.md)

학생이 질문을 보낸 뒤 응답이 오기 전에 앱의 연결이 끊겼습니다. 서버가 이미 답변을 저장했다면 앱이 다시 보낸 질문을 어떻게 처리해야 할까요?

[V0](../v0-playground/README.md)에서 흡수와 합성을 비교한 가상 모델을 그대로 씁니다. V0에서 터미널에 출력한 두 번째 응답을 [연결 코드](v1_tutor.py)가 같은 질문과 지시문으로 다시 만듭니다. V0 파일을 복사하거나 먼저 고칠 필요는 없습니다. 이번에는 앱이 HTTP로 질문하고, 서버를 껐다 켜도 학생이 이전 대화를 다시 볼 수 있게 만듭니다.

## 1. 서버에 같은 질문 두 번 보내기

저장소 최상위 폴더에서 시작하세요. Python 3.10 이상과 macOS 또는 Linux 셸을 사용합니다. 처음에 패키지를 설치할 때만 인터넷이 필요합니다. 모델 계정은 필요하지 않습니다.

```sh
cd practice/v1-server
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r ../requirements.txt
python3 -m uvicorn starter:create_app --factory --port 8001
```

두 번째 터미널에서 아래 명령을 실행합니다. 같은 시도 번호를 재사용해 앱의 재전송을 흉내 냅니다.

```sh
url=http://127.0.0.1:8001/turns
question='{"attempt_id":1,"question":"뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?"}'
curl -sS -H 'Content-Type: application/json' -d "$question" "$url"
curl -sS -H 'Content-Type: application/json' -d "$question" "$url"
curl -sS "$url" | python3 -m json.tool --no-ensure-ascii
```

터미널의 `curl`이 학생 앱 역할을 합니다. `-d`를 쓰면 대화를 보내는 POST 요청이 되고 마지막 명령은 대화를 읽는 GET 요청입니다. 응답의 `answer`가 V0에서 ‘비교와 확인’을 선택했을 때와 같은지 확인하세요.

처음에는 같은 대화가 두 건 나옵니다. 첫 터미널에서 Ctrl+C로 종료한 뒤 같은 서버를 다시 띄워 보세요. 두 번째 터미널에서 마지막 조회 명령만 실행하면 대화가 몇 건 남았나요?

브라우저에서도 [API 실험 화면](http://127.0.0.1:8001/docs)을 열 수 있습니다. **POST /turns → Try it out**에서 번호와 질문을 바꾸고 **Execute**를 누른 뒤 **GET /turns**로 기록을 비교하세요.

## 2. 앱과 서버의 약속 정하기

한 학생의 대화 하나를 다룹니다. 앱은 새 질문에 새 번호를 붙이고, 전송 결과를 모를 때만 같은 번호를 다시 씁니다. 앞뒤 공백을 제거한 뒤 질문을 비교합니다.

| 요청 | 완성 후 기대하는 결과 |
| --- | --- |
| 처음 보는 시도 번호와 질문을 POST | 200과 함께 질문과 답변을 돌려주고 한 번 저장합니다. |
| 같은 번호와 같은 질문을 POST | 200과 함께 보관한 응답을 돌려줍니다. |
| 같은 번호와 다른 질문을 POST | 409로 충돌을 알리고 원래 기록을 유지합니다. |
| 필수 값이 없거나 입력 규칙을 어긴 POST | 422로 거절합니다. 대화는 그대로입니다. |
| 서버를 다시 시작한 뒤 GET | 저장된 질문과 답변을 접수 순서대로 돌려줍니다. |

### 그림으로 이해하기

```text
앱 → POST /turns → 번호와 질문 검증 ── 잘못된 입력 → 422
                          ↓
                   SQLite에서 번호 조회
                  ├─ 처음 본 번호 → V0 호출 → 저장 → 200
                  └─ 이미 있는 번호 ┬─ 질문 일치 → 저장한 응답 → 200
                                   └─ 질문 변경 → 충돌 → 409
앱 → GET /turns  → SQLite에 남은 대화를 읽기
```

앱이 응답을 놓쳐도 서버는 이미 기록을 남겼을 수 있습니다. 재시도에서 다시 모델을 호출하면 그사이 바뀐 모델이 예전과 다른 답을 줄 수도 있습니다. 재전송에는 저장한 답을 그대로 돌려주세요.

[브라우저 실험 V1](https://jimmy-jung.github.io/TutorAtlas/#project/1)에서 **요청 사례**를 ‘같은 요청 재전송’으로 바꾸세요. 예상 응답과 기록 수를 고른 뒤 **예제 결과 확인**을 누르세요. ‘같은 번호에 다른 질문’과 ‘질문 누락’도 비교하세요. 브라우저는 완성 서버에서 검증한 결과를 보여 줍니다. 시작 서버로 재현한 두 건과 어떻게 다른가요?

## 3. 실패를 확인하고 직접 구현하기

첫 터미널에서 서버를 종료한 뒤 실행하세요. 시작 코드에서는 11건이 실패하고 4건이 통과합니다. 테스트마다 임시 데이터베이스를 쓰므로 방금 보낸 대화와 섞이지 않습니다.

```sh
V1_PROGRAM=starter python3 -m pytest -q tests
```

[starter.py](starter.py)를 다음 순서로 바꿉니다. 한 단계씩 위 명령을 다시 실행해 남은 실패를 확인하세요.

1. `Attempt`에서 두 필드만 허용하세요. `attempt_id`는 1부터 2⁶³−1 사이의 정수만 받습니다. 문자열과 참·거짓은 거절합니다. `question`은 앞뒤 공백을 제거한 뒤 한 글자 이상이어야 합니다. Pydantic의 `Field`와 `ConfigDict`에서 범위, 공백 처리, 추가 필드 허용 여부를 지정할 수 있습니다.
2. `create_app`에서 `db_path`의 상위 폴더와 SQLite 테이블을 준비하세요. 시도 번호에 유일성 제약을 두고 질문과 응답 전체를 JSON으로 저장합니다. `history`가 이 파일을 다시 읽게 만드세요.
3. `submit`에서 모델에 묻기 전에 번호를 찾아보세요. 기존 질문과 같다면 저장된 대화를 그대로 돌려주고, 다르면 `HTTPException`으로 409를 돌려주세요. 동시에 요청이 와도 번호 확인과 저장이 한 번에 끝나도록 같은 트랜잭션에서 처리합니다.

15건 모두 통과하면 첫 터미널에서 `python3 -m uvicorn starter:create_app --factory --port 8001`로 직접 고친 서버를 다시 실행하고 1절의 전송과 조회를 반복하세요. 이제 재시작 후에도 한 건이 보여야 합니다. 두 번째 터미널에서 아래 요청을 보내 422와 409가 나오는지도 확인하세요.

```sh
curl -i -H 'Content-Type: application/json' -d '{"attempt_id":2}' "$url"
curl -i -H 'Content-Type: application/json' -d '{"attempt_id":1,"question":"잎은 언제 호흡해?"}' "$url"
```

별도의 빈 데이터베이스에 7번 대화를 저장한 뒤 새 모델로 서버를 다시 시작했다고 가정해 보세요. 같은 질문을 7번으로 다시 보내고, 그다음 새 연습으로 1번을 쓰면 어느 답변이 바뀌어야 할까요? `test_retry_after_restart_preserves_the_old_answer_but_new_attempt_uses_new_tutor`에서 두 답변과 대화 순서를 확인하세요.

[선택 실습 · 실제 모델과 비교하기](../model-api/README.md)에서 모델이 매번 다른 답을 만들 수 있어도 재전송 응답이 같은 이유를 확인하세요.

## 4. 답변에서 근거 찾기

`answer`에서 뿌리가 흡수하는 물질과 잎이 합성하는 물질을 설명한 문장을 찾아보세요. `unverified_claims`에 표시된 두 문장은 어느 교재의 몇 번째 문단과 대조할 수 있나요? `citations`도 확인하세요.

[V2 교재를 읽는 튜터](../v2-retrieval/README.md)에서는 가상 교재에서 각 주장을 뒷받침하는 문단을 찾습니다. 한쪽 근거만 찾았다면 다른 주장에도 같은 출처를 붙여도 될지 생각해 보세요.

[과제 해설](explanation.md) · [모범 구현](v1_server.py)
