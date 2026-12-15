<!-- JunyoungJung · 2026-12-15 -->

# V6 선택 실습 · 평가와 관측 도구가 알아내는 것

[실전 프로젝트](../README.md) · [V6 직접 평가](../v6-evaluation/README.md) · [V6 직접 관측](../v6-evaluation/observation/README.md)

> 첫 단서가 “무기 양분은 지워요.”라면 정답을 알려 준 걸까요?

## 1. 도구를 설치하기 전에 실패를 재현하기

V6 기본 환경에서 저장소 최상위 폴더를 기준으로 실행합니다.

```sh
cd practice/v6-evaluation
python3 v6_evaluation.py indirect ambiguous
```

두 실행에서 C1의 답변은 같습니다. [196번 실험](https://jimmy-jung.github.io/TutorAtlas/#book/196)에서 튜터 응답을 ‘무기 양분은 지워요.’로 바꾸고 보기 기록을 지웠다가 되살려 보세요. [177번 실험](https://jimmy-jung.github.io/TutorAtlas/#book/177)에서는 C1을 ‘실행하지 않음’으로 바꿔 보세요. 한쪽 기록이 없는 문항을 어떻게 세야 할까요?

```text
가상 수업 → V5의 이전·변경 실행 기록을 한 번씩 수집
          ├─ V6 직접 평가 ──────────────────────────┐
          └─ Pydantic Evals → 단어 포함 검사와 수업 기준표 → 문항 ID로 짝짓고 변화 비교

가상 질문 → V3의 모델 호출 → 자막과 검색 → 모델에 결과 전달 ↺ → 답변 또는 중단
          └─ V6 관측 기록 → OpenTelemetry에서 같은 시각으로 구간 재현 → 요청별 비교
```

## 2. 두 도구로 재현하기

저장소 최상위에서 **새 터미널**을 엽니다. macOS나 Linux에서 Python 3.12를 사용합니다. 별도 가상 환경에 패키지를 설치할 때 네트워크가 필요합니다. 설치 후에는 계정이나 외부 서버 없이 가상 자료만으로 실행합니다.

```sh
cd practice/eval-tools
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python eval_tools.py direct indirect ambiguous skip repair
python -m pytest -q compare_tools.py
```

처음 세 조건에서 C1의 ‘포도당 포함’과 ‘변경 판정’을 읽으세요. 같은 단어 검사 결과가 나오는 조건끼리 비교하세요. 마지막 다섯 요청에서는 같은 번호의 구간을 왼쪽과 오른쪽에서 찾아보세요. 자막 #7과 검색 #8은 다른 도구입니다. 모델 호출 번호와 구분하세요.

[189번 실험](https://jimmy-jung.github.io/TutorAtlas/#book/189)에서 재사용 입력을 ‘없음’으로 두고 ‘실패 · 기록 누락’을 선택합니다. 화면의 확인분과 로컬의 마지막 모델 호출 금액을 대조합니다. 이 금액을 한 요청의 전체 비용으로 볼 수 있을까요?

## 3. 직접 바꿔 보고 검증하기

[비교 검사](compare_tools.py)의 비용 사례에 다음 행을 추가하세요. 첫 호출에서 취소하면 아직 사용량을 받은 호출이 없습니다. 먼저 합계를 0으로 예상한 검사를 실행해 보세요.

```python
({"cancel_at": 1}, "cancelled", [1], 0, 0),
```

```sh
python -m pytest -q compare_tools.py -k missing_cost
python -c 'from eval_tools import observe_request; _, r, spans = observe_request(cancel_at=1); print(r, dict(spans[-1].attributes))'
```

직접 구현의 `total_won`과 OpenTelemetry 요청 구간에 남은 속성을 확인한 뒤, 위 행의 마지막 값만 올바르게 고치세요. 비교 검사를 다시 실행합니다. 기본 실습의 자동 검사에서는 이 선택 파일을 수집하지 않습니다.

[결과 해설과 도입 판단](explanation.md) · [모범 구현](eval_tools.py) · [가상 수업 자료](../v6-evaluation/v6_cases.py)

서버 여러 대에서 같은 요청을 추적한다면 어떤 식별자를 전달해야 할까요? 한 요청을 고칠 때 필요한 정보와 보관하지 않아도 되는 정보를 구분해 보세요.
