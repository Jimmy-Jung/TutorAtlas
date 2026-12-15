<!-- JunyoungJung · 2026-12-15 -->

# V3 도구를 사용하는 튜터

[실전 프로젝트](../README.md) · [시작 코드](starter.py) · [테스트](tests/test_agent.py) · [가상 강의](../datasets/lecture.json)

> 방금 그 과정을 교재와 함께 설명해 줘.

## 1. V2에서 ‘방금’을 찾아보기

저장소 최상위 폴더에서 시작합니다. Python 3.10 이상과 macOS 또는 Linux 셸을 사용하세요. 앞 단계에서 설치한 환경을 활성화했다면 가상 환경 생성과 설치는 건너뜁니다. 계정이나 API 키는 필요 없습니다.

```sh
cd practice/v3-agent
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r ../requirements.txt
python3 - <<'PY'
from lecture_tools import search, split
from v2_retrieval import BOOK
q = "방금 그 과정을 교재와 함께 설명해 줘."
print(search(q, split(BOOK), limit=4))
PY
```

[V2](../v2-retrieval/README.md)에서 검색한 후보가 비어 있습니다. 질문만 읽으면 어느 과정을 말하는지 알 수 없습니다. 앱은 학생이 강의 12분 35초를 보고 있다는 사실을 압니다. 이 위치의 자막에는 어떤 단서가 있을까요?

## 2. 결과가 도착하면 모델도 알게 될까?

```text
학생 질문 + 755초 → 모델 → 최종 설명이면 응답 검사 후 종료
                    ↓ 도구 제안
           앱이 인자·권한 검사 → 오류·거부면 종료
                    ↓
           자막 #7 또는 검색 #8 실행 → 취소됐으면 늦은 결과 폐기
                    ↓
           요청과 같은 번호로 결과 기록 → 한도 소진이면 종료
                    ↓
           질문 + 그동안의 요청과 결과 → 모델로 돌아가기
```

[103번 개념의 그림과 실험](https://jimmy-jung.github.io/TutorAtlas/#book/103)에서 모델 호출 한도를 1회, 2회, 3회로 바꾸세요. 결과 #8이 기록되는 시점과 모델이 42쪽을 읽는 시점을 먼저 예상해 보세요. 학습 자료를 ‘자막 없음’으로 바꾸면 검색은 몇 번 실행될까요?

## 3. 고정된 순서에서 다음 행동을 고르는 반복문으로

[시작 코드](starter.py)는 앱이 두 도구를 차례로 실행하고 마지막에만 모델을 부릅니다. 자막이 없는 756초에서도 교재를 찾는지 살펴보세요.

```sh
python3 -c 'from starter import run; print(run("방금 그 과정은?", position=756))'
V3_PROGRAM=starter python3 -m pytest -q tests
```

첫 실행에서 실패한 [테스트](tests/test_agent.py)를 한 건씩 읽고 `starter.py`의 `run`을 수정합니다. [lecture_tools.py](lecture_tools.py)의 가상 모델과 두 도구는 그대로 씁니다. V2의 문단 분할과 검색을 재사용하되, 학생 교재 12·13쪽과 별개인 강의용 판본에서 41·42쪽을 검색합니다.

1. 학생 질문, 현재 위치, 처음엔 비어 있는 요청·결과 이력을 `model(question, position, history)`에 보냅니다. 모델이 최종 문장을 보내면 검사를 거쳐 종료합니다.
2. 도구 제안이면 요청 번호 중복, 허용한 도구 이름과 인자, 수강 권한을 확인합니다. 자막은 현재 위치만, 검색은 비어 있지 않은 검색어만 허용합니다. `tools.execute(name, arg)`의 결과를 요청과 짝지으세요.
3. `events`와 `on_event`가 같은 순서로 진행 상황을 보여 주게 합니다. 모델이 읽은 결과 번호와 앱에 도착한 번호를 구분하세요. 중간에 취소하면 도구에서 돌아온 내용을 폐기합니다.
4. 호출 한도, 자료 누락, 거부, 취소의 종료 이유를 구분하세요. 도구 결과로 받은 적 없는 출처를 모델이 만들어 내면 거절합니다.

## 4. 검증하고 다음 문제 찾기

수정한 뒤 위 테스트를 다시 실행하세요. 아래 명령은 완성 코드로 같은 질문을 보냅니다.

```sh
python3 -m pytest -q tests
python3 - <<'PY'
from v3_agent import run
for limit in (1, 2, 3):
    turn = run("방금 그 과정을 교재와 함께 설명해 줘.", limit=limit)
    print(limit, turn["status"], turn["events"], turn["answer"])
PY
python3 -m uvicorn v3_agent:create_app --factory --port 8003
```

다른 터미널에서 V1과 같은 경로로 질문을 저장하고 다시 읽습니다. 이 서버의 재생 위치는 755초입니다.

```sh
curl -fsS -H 'Content-Type: application/json' -d '{"attempt_id":1,"question":"방금 그 과정을 교재와 함께 설명해 줘."}' http://127.0.0.1:8003/turns | python3 -m json.tool --no-ensure-ascii
curl -fsS http://127.0.0.1:8003/turns | python3 -m json.tool --no-ensure-ascii
```

`citations`의 42쪽 원문과 답변을 비교하고 서버를 Ctrl+C로 종료하세요. 지금은 두 도구와 세 번의 모델 호출이 끝나야 화면에 결과를 보여 줄 수 있습니다. [V4](https://jimmy-jung.github.io/TutorAtlas/#project/4)에서는 도중에 진행 상황을 보여 주고 학생이 중지를 누르면 어떻게 처리할지 살펴봅니다.

[과제 해설](explanation.md) · [모범 구현](v3_agent.py)

[다음 로컬 실습 · V4 실시간 튜터 앱](../v4-streaming/README.md)
