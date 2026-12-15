<!-- JunyoungJung · 2026-12-15 -->

# V0 첫 번째 튜터

[시작 코드](starter.py) · [테스트](tests/test_playground.py) · [실전 프로젝트](../README.md)

학생은 뿌리가 양분을 흡수한다고 배웠는데, 수업에서는 잎이 양분을 만든다고 합니다. “잎에서 광합성으로 포도당을 만들어.”라는 한 문장으로 이 혼란이 풀릴까요? 같은 학생에게 두 가지 방식으로 답해 봅니다.

## 1. 첫 질문 보내기

저장소 최상위 폴더에서 시작하세요. 첫 실행에는 Python 3만 있으면 됩니다.

```sh
cd practice/v0-playground
python3 starter.py '뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?'
python3 starter.py
```

두 번째 명령은 [공통 사례 A](../../content/scenarios/photosynthesis.json)의 질문을 자동으로 넣습니다. 두 실행에서 학생 질문이 같은지, 매번 응답 1과 2가 같은지 확인하세요. 시작 코드에서는 두 번 모두 짧게 답하라고 요청합니다.

가상 모델은 이 수업의 질문 한 개와 정해진 지시문 두 개에 맞춰 준비한 응답을 반환합니다. 인터넷이나 API 키 없이 실행할 수 있습니다. 다른 질문이나 지시문에는 지원 범위를 안내합니다.

## 2. 실패를 먼저 확인하기

테스트에는 pytest가 필요합니다. 설치되어 있지 않다면 현재 폴더에서 한 번만 가상 환경을 만들고 설치하세요. 설치에는 인터넷 연결이 필요합니다.

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install pytest
```

아래 명령은 macOS와 Linux의 셸에서 실행할 수 있습니다. 시작 코드를 대상으로 검증할 때는 `V0_PROGRAM`을 지정합니다.

```sh
V0_PROGRAM=starter.py python3 -m pytest -q tests
```

지금은 `test_only_second_instruction_requests_comparison_and_check` 한 건이 실패합니다. 두 번째 답변도 짧아서 뿌리와 잎의 역할을 비교하거나 학생에게 되묻지 않기 때문입니다.

## 3. 지시문 하나만 바꾸기

[starter.py](starter.py)의 `compare`를 열어 보세요. `instructions`의 각 값을 같은 질문과 함께 `ask`에 전달합니다.

1. 첫 번째 지시문은 `SHORT`로 유지합니다.
2. [v0_tutor.py](v0_tutor.py)에 준비된 두 지시문 중 비교와 이해 확인을 요청하는 값을 가져와 두 번째 자리에 넣습니다. 질문이나 모델의 답변은 수정하지 마세요.
3. 다시 실행하고 같은 테스트를 통과하는지 확인합니다.

```sh
python3 starter.py
V0_PROGRAM=starter.py python3 -m pytest -q tests
```

## 4. 두 응답 직접 판정하기

응답마다 아래 세 가지를 판단해 보세요. 판단의 근거가 되는 문장에 밑줄을 그어 보면 빠진 설명을 찾기 쉽습니다.

- 뿌리가 흡수하는 물질과 잎이 합성하는 물질을 구별했나요?
- 뿌리가 물질을 흡수하는데도 왜 잎이 양분을 만든다고 하는지 설명했나요?
- 학생이 둘의 차이를 이해했는지 확인할 질문이 있나요?

테스트는 준비된 문구와 결과의 차이를 확인합니다. 실제로 학생이 이해했는지는 학생의 다음 답을 듣고 판단해야 합니다.

[해설과 모범 구현 확인하기](explanation.md)
