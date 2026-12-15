<!-- JunyoungJung · 2026-12-15 -->

# 광합성 수업 튜터 만들기

[실전 프로젝트의 단계별 목표](../docs/adr/0002-tutor-practice.md)를 살펴보거나, 바로 첫 질문을 보내 보세요. 각 단계의 안내는 저장소 최상위 폴더에서 시작합니다.

| 단계 | 직접 해 볼 일 | 먼저 열 파일 |
| --- | --- | --- |
| [V0 첫 번째 튜터](v0-playground/README.md) | 학생 질문을 고정하고 지시문에 따라 답변이 어떻게 달라지는지 확인합니다. | [시작 코드](v0-playground/starter.py) · [테스트](v0-playground/tests/test_playground.py) |
| [V1 튜터 서버](v1-server/README.md) | 질문과 답변을 저장하고 재전송과 충돌을 구분합니다. 교재에서 확인할 주장도 찾습니다. | [시작 코드](v1-server/starter.py) · [테스트](v1-server/tests/test_server.py) |
| [V2 교재를 읽는 튜터](v2-retrieval/README.md) | 문단을 검색하고 각 주장의 출처를 확인합니다. 근거 누락과 잘못된 인용을 구분합니다. | [시작 코드](v2-retrieval/starter.py) · [테스트](v2-retrieval/tests/test_retrieval.py) |
| [V3 도구를 사용하는 튜터](v3-agent/README.md) | 자막으로 검색어를 찾습니다. 도구 결과가 도착한 시점과 모델에 전달된 시점을 비교합니다. | [시작 코드](v3-agent/starter.py) · [테스트](v3-agent/tests/test_agent.py) |
| [V4 실시간 튜터 앱](v4-streaming/README.md) | 웹 화면에 답변을 이어 붙이고 연결 단절과 표시 중지를 구분합니다. | [시작 코드](v4-streaming/starter.py) · [테스트](v4-streaming/tests/test_stream.py) |
| [V5 개인화 튜터](v5-adaptive/README.md) | 이전 시도에 맞춰 질문을 바꾸고, 퀴즈 단서를 검사하며 새 문항의 독립 성공을 확인합니다. | [시작 코드](v5-adaptive/starter.py) · [테스트](v5-adaptive/tests/test_adaptive.py) |
| [V6 평가와 회귀 검사](v6-evaluation/README.md) | V5의 수업 기록을 문항별로 비교해 새 정답 노출, 근거 오류와 누락을 찾습니다. | [시작 코드](v6-evaluation/starter.py) · [테스트](v6-evaluation/tests/test_evaluation.py) |
| [V6 실행 관측과 비용](v6-evaluation/observation/README.md) | 모델과 도구의 지연, 한도 소진과 취소에 따른 비용을 비교합니다. | [시작 코드](v6-evaluation/observation/starter.py) · [테스트](v6-evaluation/observation/tests/test_observation.py) |
| [V7 심화 · 자체 서빙과 양자화](v7-optimization/README.md) | CPU에서 가중치 정밀도를 바꾸고 같은 문항의 근거·정답 노출과 자원 사용을 대조합니다. | [시작 코드](v7-optimization/starter.py) · [테스트](v7-optimization/tests/test_serving.py) |
| [V7 심화 · 미세 조정과 평가](v7-optimization/tuning/README.md) | 첫 단서를 다시 가르치고 새 문항과 기존 회귀 검사를 나눠 채택 여부를 판단합니다. | [시작 코드](v7-optimization/tuning/starter.py) · [테스트](v7-optimization/tuning/tests/test_tuning.py) |

[V0·V1 선택 실습](model-api/README.md)에서 질문과 지시문을 고정하고 가상 모델과 실제 모델의 답변을 비교할 수 있습니다. 실제 API 전송은 로컬에서 직접 선택하며 비용이 들 수 있습니다.

[V1·V2 선택 실습](storage-search/README.md)에서 같은 대화를 SQLite와 PostgreSQL에 저장하고, 교재를 직접 검색한 결과와 Qdrant의 순위·누락을 비교합니다. 추가 도구는 이 실습에서만 설치합니다.

[V3 선택 실습](agent-sdk/README.md)에서 직접 만든 실행기와 OpenAI Agents SDK에 같은 질문을 보냅니다. 호출 한도, 자료 누락, 권한 거부와 취소가 다음 모델 호출에 미치는 영향을 비교합니다.

[V4 심화 · iOS에서 SwiftUI로 연결하기](mobile/swift/README.md)에서는 같은 가상 모델 서버에 한글 질문을 보냅니다. 화면을 떠난 뒤 답변을 이어 받고, 중지한 턴의 조각이 새 문장에 섞이지 않는지 확인합니다.

[V4 심화 · Android에서 Kotlin으로 연결하기](mobile/kotlin/README.md)에서는 화면을 떠났다가 같은 질문의 답변을 이어 받습니다. 표시 중지와 서버 취소 확인도 비교합니다.

[V6 선택 실습](eval-tools/README.md)에서 같은 수업을 Pydantic Evals로 다시 채점하고 OpenTelemetry로 요청별 구간을 재현합니다. 정답을 말하지 않고 드러낸 경우와 측정하지 못한 비용을 확인합니다.

가상 모델은 [광합성 수업의 공통 사례](../content/scenarios/photosynthesis.json)를 사용합니다. 로그인이나 API 키가 필요하지 않습니다. 각 단계에서 직접 실행하고 테스트한 뒤 해설과 모범 구현을 열어 비교해 보세요.

## 핵심 과정 전체를 다시 검사하려면

배포용 시작 코드를 수정하기 전, 저장소 최상위에서 가상 환경을 활성화한 뒤 실행하세요. 첫 설치 후에는 가상 모델과 SQLite만 사용합니다.

```sh
python3 -m pip install -r practice/requirements.txt
python3 practice/check_core.py
```

[연속 실행 검사](check_core.py)는 임시 폴더에서 V0부터 한 과제씩 추가합니다. 먼저 시작 코드의 실패를 재현하고, 같은 파일에 모범 구현을 넣어 모든 검사가 통과하면 그 결과를 다음 과제에서 사용합니다. 원본 파일과 개인 대화는 바꾸지 않습니다. 이미 직접 고친 `starter.py`를 채점할 때는 해당 단계의 안내에 있는 `V숫자_PROGRAM` 명령을 사용하세요.

[세 사례의 재연결과 평가 검사](test_core.py)까지 실행하려면 `python3 -m pytest -q practice/test_core.py`를 사용하세요. 이 명령에는 연속 실행 검사도 포함됩니다. [검증 기록](../docs/review/core-practice.md)에서 단계별 결과와 별도로 실행하는 선택 실습을 볼 수 있습니다.
