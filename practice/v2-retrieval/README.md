<!-- JunyoungJung · 2026-12-15 -->

# V2 교재를 읽는 튜터

[실전 프로젝트](../README.md) · [시작 코드](starter.py) · [테스트](tests/test_retrieval.py) · [가상 교재](../datasets/photosynthesis.json)

> 뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?

[V1](../v1-server/README.md)의 답변에는 흡수와 합성에 관한 두 문장이 있었습니다. 교재 12쪽을 찾았다고 해 볼게요. 첫 문단만 읽고서 잎에서 무엇을 만드는지도 확인할 수 있을까요?

## 1. 쪽 단위 검색의 한계 확인하기

Python 3.10 이상과 macOS 또는 Linux 셸을 사용합니다. 저장소 최상위 폴더에서 시작하세요. 처음 설치할 때만 인터넷이 필요하며 가상 모델에는 계정이 필요 없습니다.

```sh
cd practice/v2-retrieval
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r ../requirements.txt
python3 -m uvicorn starter:create_app --factory --port 8002
```

두 번째 터미널에서 실행하세요. [API 실험 화면](http://127.0.0.1:8002/docs)에서 각 경로를 열고 **Try it out → Execute**를 눌러도 됩니다.

```sh
url=http://127.0.0.1:8002
question='{"attempt_id":1,"question":"뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?"}'
curl -fsS -H 'Content-Type: application/json' -d "$question" "$url/turns" | python3 -m json.tool --no-ensure-ascii
curl -fsS "$url/passages/12-1" | python3 -m json.tool --no-ensure-ascii
```

`12-1`을 여니 두 문단이 함께 나옵니다. `unverified_claims`의 두 문장에 각각 어느 문단을 붙여야 할지 예상해 보세요. 검색 후보에 13쪽이 들어온 이유도 찾아봅니다.

첫 터미널에서 Ctrl+C로 서버를 종료하고 기본 검사 7건을 실행합니다. 시작 코드에서는 교사용 자료 접근을 막는 1건만 통과하고 6건은 실패합니다. [공통 테스트 설정](conftest.py)이 검사할 서버를 선택합니다. 응용 검사는 4절에서 판정을 공개한 뒤 실행하세요.

```sh
V2_PROGRAM=starter python3 -m pytest -q tests
```

## 2. 문단을 나누고 근거 찾기

[공통 서버](lesson.py)는 V1의 요청 검증과 SQLite 저장을 유지합니다. 직접 바꿀 곳은 [starter.py](starter.py)의 네 함수입니다. 한 단계씩 바꾼 뒤 위 테스트를 다시 실행하세요.

1. **`split`**. 읽기 허용 여부를 먼저 확인하는 조건을 유지합니다. 각 쪽의 `text`를 빈 줄(`\n\n`)로 나누고 문단을 1부터 셉니다. `12-2`는 12쪽 두 번째 문단입니다. 제목, 판본, 쪽, 문단 번호와 원문을 함께 보관하세요.
2. **`embed`**. [교재 데이터](../datasets/photosynthesis.json)의 `concepts`에는 표현을 다섯 묶음으로 모았습니다. 각 묶음의 표현이 하나라도 포함되면 1, 없으면 0입니다. ‘숨’과 ‘호흡’이 같은 축을 켜는지 살펴보세요.
3. **`search`**. 어휘 점수(`lexical`)는 `terms` 중 질문과 문단에 모두 있는 표현의 수입니다. 의미 점수(`semantic`)는 두 벡터의 내적을 길이의 곱으로 나눈 값입니다. 길이가 0이면 이 실습에서는 0점으로 처리합니다. 이진 벡터의 코사인은 0과 1 사이입니다. 길이를 곱할 때 생기는 반올림 오차로 1을 넘으면 1로 제한하세요. 순위는 표시용으로 반올림하기 전의 점수로 정합니다. 두 목록에서 각각 양수인 문단만 점수 내림차순으로 정렬하고 동점은 ID 오름차순으로 풉니다. 순위를 1부터 세고 등장한 목록마다 `1 / (60 + 순위)`를 더해 `rrf`에 저장하세요. 결합 점수순으로 정렬한 뒤 마지막에 `limit`건만 반환합니다.
4. **`answer`**. `draft["unverified_claims"]`의 각 문장에 대해 단서(`clues`)를 포함한 후보 원문을 찾습니다. 문장(`claim`), 문단 ID(`id`), 원문 경로(`url`)를 `citations`에 넣으세요. 하나라도 찾지 못하면 두 설명과 인용을 모두 보류하고 근거가 부족하다고 알려 주세요. 두 경우 모두 확인되지 않은 주장을 학생에게 남기지 않도록 `unverified_claims`를 비웁니다.

답변을 만든 뒤에만 `expected`를 사용합니다. `evaluation.retrieved`는 필요한 문단이 후보에 모두 있는지, `evaluation.grounded`는 각 주장에 맞는 문단을 인용했는지 나타냅니다. 인용을 보류하면 두 번째 값은 `None`입니다. 가상 모델이 준비하지 않은 질문도 검색할 수 있지만 두 판정은 비워 둡니다.

## 3. 세 경우를 실행하고 원문 대조하기

수정한 시작 서버를 다시 띄워 아래 실험을 진행하세요. 완성 코드와 비교할 때는 기존 서버를 종료하고 첫 터미널에서 다음 명령을 실행합니다.

```sh
python3 -m pytest -q tests
python3 -m uvicorn v2_retrieval:create_app --factory --port 8002
```

두 번째 터미널에서 실행하세요. 실험 요청은 대화 기록을 바꾸지 않습니다. 반복 전송하면 저장한 답을 돌려주는 `POST /turns`와 달리 매번 현재 코드로 계산합니다.

```sh
url=http://127.0.0.1:8002
for sample in normal missing wrong; do
  echo "$sample"
  curl -fsS "$url/experiments?case=$sample" | python3 -m json.tool --no-ensure-ascii
done
curl -fsS "$url/passages/12-2" | python3 -m json.tool --no-ensure-ascii
```

- `normal`에서 각 `citations`의 `url`을 열어 문장에 쓰인 물질과 과정이 원문에 있는지 확인하세요.
- `missing`에서 남은 문단의 점수를 앞선 결과와 비교하세요. 반환 수가 1일 때 어떤 주장을 확인할 수 없나요?
- `wrong`에서 처음과 달라진 문장과 출처의 연결을 찾아보세요. 검색 수를 늘리면 해결될까요?

## 4. 처음 보는 질문에 적용하기

직접 구현한 서버나 완성 서버에서 [새 질문과 두 응답](http://127.0.0.1:8002/review)을 엽니다. A와 B 각각에서 후보와 실제 인용을 비교하고 **어느 단계를 먼저 고칠지** 적어 보세요. 그다음 [판정 공개](http://127.0.0.1:8002/review?reveal=true)로 예측을 대조하세요. 같은 질문을 새 시도 번호로 `POST /turns`에 보내면 정상 응답도 확인할 수 있습니다.

판정을 대조한 뒤 첫 터미널에서 Ctrl+C로 서버를 종료하세요. 직접 수정한 시작 코드로 기본 7건과 응용 1건을 함께 검사합니다.

```sh
V2_PROGRAM=starter python3 -m pytest -q tests review
```

모범 구현으로 8건을 확인하려면 `python3 -m pytest -q tests review`를 실행하세요.

[해설과 모범 구현 확인하기](explanation.md)
