<!-- JunyoungJung · 2026-12-15 -->

# V7 심화 · 자체 서빙과 양자화

[실전 프로젝트](../README.md) · [시작 코드](starter.py) · [테스트](tests/test_serving.py)

> “정답 말고 단서만 줘.” 가중치가 4분의 1로 줄어든 모델을 학생에게 바로 연결해도 될까요?

## 1. 실패 재현

핵심 과정은 [V6 평가](../v6-evaluation/README.md)와 [실행 관측](../v6-evaluation/observation/README.md)에서 마칩니다. 이 심화 실습은 macOS 또는 Linux의 Python 3.10 이상과 CPU로 실행합니다. 모델 다운로드, GPU, 계정, 유료 API가 필요 없습니다. 저장소 최상위에서 시작합니다. 앞 단계의 가상 환경을 활성화했다면 폴더만 옮기세요.

```sh
cd practice/v7-optimization
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r ../requirements.txt
python3 starter.py
V7_PROGRAM=starter python3 -m pytest -q tests
```

시작 코드는 더 작은 모델을 채택합니다. 두 후보가 실제로 돌려준 문장을 읽어 보세요. 단서를 요청했는데 무엇이 드러났나요? 테스트에서 한 문항을 전송하는 부분은 통과해도 평가와 측정은 실패합니다.

## 2. 한 번에 한 조건 바꾸기

[수업 문구 여섯 개](v7_model.py)에서 다음 어절을 예측하도록 작은 모델 TinyTutor를 학습합니다. 같은 가중치를 32비트 실수(FP32)로 보관할 때와 8비트 정수(INT8)로 반올림해 보관할 때를 비교합니다. 출력이 바뀔 수도 있으므로 두 후보에 같은 상한을 주고 실제 길이를 대조합니다.

```text
V6의 광합성 일곱 문항 → V5의 교수 행동과 도구 기록 고정
                           ├─ FP32 → HTTP 첫 어절 → 나머지 어절 → 초안
                           └─ INT8 → HTTP 첫 어절 → 나머지 어절 → 초안
                         같은 기록과 초안을 V6 판정표에 대입
```

[브라우저 메모리 실험](https://jimmy-jung.github.io/TutorAtlas/#book/34)에서 문맥 4096, 동시 요청 16을 고정하고 16비트를 4비트로 낮춰 보세요. 가중치와 함께 줄어들지 않는 항목을 찾아보세요. [양자화 실험](https://jimmy-jung.github.io/TutorAtlas/#book/37)에서 배율에 따른 오차를, [처리량 실험](https://jimmy-jung.github.io/TutorAtlas/#book/41)에서 질문을 묶을 때 첫 학생의 대기 시간을 확인하세요. 세 실험의 장치와 시간은 가정입니다. 로컬에서는 한 번에 한 요청만 보냅니다.

## 3. 직접 구현

[시작 코드](starter.py)를 수정해 위 테스트를 반복하세요. [로컬 서버](v7_server.py)와 모델은 준비되어 있습니다.

1. `collect("after", "repair")`를 한 번 호출하고, `CASES | ADDED`의 질문과 V5가 선택한 행동을 두 후보에 똑같이 보내세요. 두 보기의 순서는 무기 양분, 포도당입니다. [V6의 grade](../v6-evaluation/v6_evaluation.py)로 **검사 전 초안**을 평가합니다. 도구 실행과 학생의 후속 행동은 유지하세요.
2. `serve(model)`이 여는 로컬 주소에 A1을 한 번 보내 준비합니다. 이후 일곱 요청에서 `client.stream`으로 첫 줄과 응답 종료 시각을 재세요. 행동 한 개와 질문의 어절 수를 합친 입력 길이, 실제 출력 길이, 첫 어절 지연, 전체 경과와 초당 출력 어절 수를 기록하세요.
3. `model.storage()`의 예상 바이트 수와 실제 버퍼 크기를 대조하세요. 가중치와 배율을 구분하고 같은 요청을 다시 보내는 동안 Python이 새로 할당한 메모리의 최고치를 별도로 재세요. 이미 추적 중이면 기존 기록을 그대로 두고 미측정으로 표시하세요.
4. 모델과 실행 환경, 준비 횟수와 동시성, 문항별 통과 여부와 보류 이유를 남기세요. 속도에 앞서 두 후보에서 새로 드러나거나 계속 드러나는 정답을 찾으세요.

## 4. 검증과 다음 문제

```sh
python3 -m pytest -q tests
python3 v7_serving.py
```

보고서에서 A1의 검색·인용과 C1·C2의 노출 유형을 나란히 보세요. C3에서 단서 후 성공과 독립 성공을 구별할 수 있나요? 같은 명령을 다시 실행해 지연이 변해도 판정이 유지되는지 확인하세요.

[과제 해설과 실측 예시](explanation.md) · [모범 구현](v7_serving.py)

정확한 교재를 인용하면서도 단서 요청 때 계속 답을 말한다면 무엇을 다시 학습해야 할까요? 교재가 개정되었을 때의 조치와 나눠 생각해 보세요. [미세 조정과 평가](tuning/README.md)에서 단서 습관을 바꾸고 처음 보는 문항으로 검증합니다.
