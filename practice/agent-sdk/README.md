<!-- JunyoungJung · 2026-12-15 -->

# V3 선택 실습 · 도구 호출을 SDK에 맡기면 어떤 코드가 남을까?

[실전 프로젝트](../README.md) · [V3 직접 구현](../v3-agent/README.md) · [비교 테스트](compare_agent.py)

> 방금 그 과정을 교재와 함께 설명해 줘.

학생은 강의 12분 35초를 보고 있습니다. 모델을 두 번만 불러도 앱에는 이미 교재 42쪽이 도착합니다. 실행기를 OpenAI Agents SDK로 바꾸면 학생이 설명까지 받을 수 있을까요?

## 1. 먼저 직접 구현에서 실패를 재현하기

저장소 최상위 폴더에서 시작합니다. [V3](../v3-agent/README.md)의 기본 환경에서 다음 명령을 실행하세요. SDK를 설치하지 않아도 됩니다.

```sh
cd practice/v3-agent
python3 -c 'from v3_agent import run; print(run("방금 그 과정을 교재와 함께 설명해 줘.", limit=2))'
```

출력에서 마지막 `tool_result`의 번호와 마지막 `model_input`의 `result_ids`를 대조하세요. `answer`가 빈 이유를 아래 흐름에서 찾아보세요.

```text
학생 질문과 재생 위치 → 모델 호출 → 최종 문장이라면 앱이 출처를 검사하고 종료
                         ↓ 도구 요청
                앱이 요청 번호·인자·권한 검사 → 거부 시 종료
                         ↓
                자막 #7 또는 교재 #8 실행 → 중지했다면 뒤늦은 결과 폐기
                         ↓
                같은 번호로 결과 기록 → 한도가 끝났다면 여기서 종료
                         ↓
                질문과 요청·결과 이력을 다음 모델 호출로 돌려보내기 ↺
```

[브라우저의 에이전트 반복 실행 실험](https://jimmy-jung.github.io/TutorAtlas/#book/103)에서 **실험하기**를 열고 한도를 1회에서 3회까지 늘려 보세요. 3회에서 ‘자막 없음’, ‘교재 검색 실패’를 각각 선택합니다. ‘모두 있음’으로 되돌린 뒤 ‘중간 취소’를 눌러 보세요. 각 조건에서 학생이 읽을 마지막 문장과 모델 호출 수를 적어 둡니다. 브라우저는 실행 과정을 모의합니다.

## 2. 같은 질문을 두 실행기에 보내기

위의 `practice/v3-agent`에서 이어갑니다. macOS 또는 Linux에서 Python 3.12로 선택 실습 전용 환경을 만드세요. 의존성을 설치할 때 네트워크가 필요합니다. 실습은 로컬 [가상 강의](../datasets/lecture.json)와 [가상 모델](../v3-agent/lecture_tools.py)로 돌고 SDK 추적 전송을 끕니다. 로그인과 API 키가 필요 없습니다.

```sh
cd ../agent-sdk
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m pytest -vs compare_agent.py
```

[비교 테스트](compare_agent.py)는 각 조건에서 직접 구현과 SDK를 한 번씩 실행하고 요청, 도착한 결과, 다음 모델 입력, 종료 이유, 답변과 인용이 모두 같은지 검사합니다. 화면에 출력되는 `v3_agent`와 `sdk_agent`의 기록에서 같은 번호를 따라가세요. 검색 권한이 없을 때와 검색을 중지했을 때는 둘 다 결과 #8이 없습니다. 어느 쪽에서 검색까지 실행됐나요?

## 3. 권한 조건을 직접 바꾸고 검증하기

[비교 테스트](compare_agent.py)의 사례 목록에 아래 행을 추가하세요. 자막을 볼 권한도 없는 학생에게 #7을 요청한 직후 어떤 일이 생길지 먼저 예상하세요.

```python
("자막 권한 없음", 3, "denied"),
```

테스트를 다시 돌려 실패를 확인한 뒤 `observe`에서 이 조건에 한해 `allowed`를 빈 집합으로 바꾸세요. 두 실행에서 모두 첫 요청 후 조회 결과 없이 종료하는지 확인합니다. 다음 명령으로 두 구현에 같은 [V3 검증 사례](../v3-agent/tests/test_agent.py)도 적용하세요.

```sh
python -m pytest -vs compare_agent.py
python -m pytest -q ../v3-agent/tests
V3_PROGRAM=sdk_agent python -m pytest -q ../v3-agent/tests
deactivate
```

선택 비교 파일은 기본 `pytest practice`에서 수집하지 않습니다. 위 명령은 이 폴더에서 실행해야 Python이 `sdk_agent`를 찾습니다.

[결과 해설과 채택 기준](explanation.md) · [SDK 모범 구현](sdk_agent.py) · [직접 구현](../v3-agent/v3_agent.py)

[V4](https://jimmy-jung.github.io/TutorAtlas/#project/4)에서는 도구를 기다리는 동안 진행 상황을 보여 줍니다. 학생이 중지한 뒤 다음 질문을 보냈다면 앞선 질문의 늦은 결과를 화면에서 어떻게 구분할까요?
