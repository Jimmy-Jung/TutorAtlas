<!-- JunyoungJung · 2026-12-15 -->

# V6 실행 관측과 비용

[실전 프로젝트](../../README.md) · [시작 코드](starter.py) · [테스트](tests/test_observation.py)

> 방금 그 과정을 교재와 함께 설명해 줘.

## 1. 답이 늦었다면 어느 구간을 줄일까?

저장소 최상위 폴더에서 시작합니다. Python 3.10 이상과 macOS 또는 Linux 셸을 사용합니다. 앞 단계에서 설치한 환경을 활성화했다면 환경 생성과 설치는 건너뜁니다. 계정과 API 키는 필요 없습니다.

```sh
cd practice/v6-evaluation/observation
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r ../../requirements.txt
python3 - <<'PY'
from starter import observe
turn, trace = observe("방금 그 과정을 교재와 함께 설명해 줘.")
print(turn["answer"], trace)
PY
```

답은 42쪽을 인용합니다. 그런데 관측 기록의 `spans`가 비어 있습니다. 자막 조회와 검색 중 무엇이 오래 걸렸는지, 설명을 만들기 전에 몇 번 호출했는지 구별할 수 없습니다.

## 2. 한 요청의 경로 그리기

V4에서는 답이 화면에 보이는 순서, V5에서는 학생에게 어떤 도움을 줄지 다뤘습니다. 이번에는 [V3 실행기](../../v3-agent/v3_agent.py)가 가상 모델과 도구를 부르는 동안 앱에서 관찰할 수 있는 사건을 모읍니다. V4의 화면 표시나 V5의 학습 효과는 이번 측정에 포함하지 않습니다.

```text
요청 번호 하나
 ├─ 모델 1 → 자막 #7 → 결과를 모델에 전달
 ├─ 모델 2 → 검색 #8 → 결과를 모델에 전달
 └─ 모델 3 → 설명을 처음 받음 → 다음 조각들 → 종료
      중간에 멈추면 마지막으로 실행한 구간과 종료 사유까지만 남김
```

[185번 실험](https://jimmy-jung.github.io/TutorAtlas/#book/185)에서 검색 실행을 300ms에서 100ms로 바꾸세요. 검색어와 자막 위치를 모두 알고 있어 두 호출을 함께 시작할 수 있습니다. 두 시간이 겹칠 때 마지막 자료가 도착하는 시각은 얼마나 앞당겨질까요? 반대로 ‘방금 그 과정’의 검색어를 알아내려면 먼저 자막을 읽어야 합니다.

[189번 실험](https://jimmy-jung.github.io/TutorAtlas/#book/189)에서는 재사용 입력을 ‘없음’으로 두고 첫 시도를 ‘실패 · 기록 누락’으로 바꾸세요. 남은 한 건만으로 전체 비용을 확정할 수 있을까요?

## 3. 시작 코드에서 직접 구현하기

```sh
V6_PROGRAM=starter python3 -m pytest -q tests
```

[테스트](tests/test_observation.py)를 하나씩 읽고 [시작 코드](starter.py)를 수정하세요. 가상 시간과 토큰 수는 반복 실험을 위해 아래처럼 고정합니다.

1. `observe`는 응답과 관측 기록을 따로 반환합니다. V3의 `on_event`로 모델 호출 순번과 도구 요청 번호를 구별하고, 같은 요청 번호 아래 각 구간의 시작과 끝을 기록합니다. 질문, 답, 검색어, 인증 정보를 관측 기록에 넣지 마세요.
2. 도구 제안은 50ms, 자막은 300ms, 검색은 대기 100ms에 `search_ms`를 더합니다. 마지막 설명은 대기 포함 1,000ms입니다. 이 호출의 시작에서 300·500·900ms 뒤에 세 조각을 받는다고 가정합니다. 요청 시작부터 첫 출력까지, 이후 조각 사이 간격, 총 경과를 구하세요. `plan`은 185번의 독립적인 두 자료 조회와 마지막 설명만 계산합니다.
3. 가상 보고서에는 도구를 제안한 호출마다 입력 500·출력 100토큰, 설명에는 입력 2,000·출력 500토큰이 적혀 있습니다. 1,000토큰당 입력 1원, 출력 6원으로 환산합니다. 모델 호출 한도를 줄이거나 `cancel_at`번째 모델 호출 도중 취소해 보세요. 취소한 호출의 보고서는 없습니다.
4. `measured=True`에서는 로컬 실행기의 실제 경과 시간을 재세요. 이때 동기 실행기는 답 전체를 한 번에 반환하며 토큰 사용량을 보고하지 않습니다.

## 4. 검증하고 다음 문제 찾기

수정한 시작 코드로 위 검사를 반복한 뒤 완성 코드에서 같은 질문을 비교하세요.

```sh
python3 -m pytest -q tests
python3 - <<'PY'
from v6_observation import observe, plan
for options in ({}, {"search_ms": 100}, {"limit": 2}, {"cancel_at": 2}, {"measured": True}):
    turn, trace = observe("방금 그 과정을 교재와 함께 설명해 줘.", **options)
    print(options, trace)
for delay in (300, 100):
    print(plan(search_ms=delay))
PY
```

어떤 호출의 비용이 가장 크고 어떤 구간을 줄이면 첫 출력이 앞당겨질까요? 관측 도구를 도입한다면 구간과 종료 사유, 누락된 사용량 중 어떤 항목을 직접 기록해야 할지도 생각해 보세요.

[과제 해설](explanation.md) · [모범 구현](v6_observation.py)
