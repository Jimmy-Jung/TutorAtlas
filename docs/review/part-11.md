<!-- JunyoungJung · 2026-12-15 -->

# 11부 서비스 운영 검토

이슈 #26에서 다룬 40~42장의 기존 개념 ID를 사용했다. 입문은 하나의 기록이나 수치로 설명할 수 있고, 응용은 여러 기록과 조건을 대조해야 한다. 선수 지식 번호는 [목차 원본](../../content/textbook/index.json)의 ID다. 188은 V7 동시 부하 실험으로 이어지고 나머지는 V6 검증과 연결된다.

| ID | 절 | 정확성 및 출처 | 난이도·선수 지식 | 광합성 사례와 보완 결과 |
|---|---|---|---|---|
| 184 | 관측 가능성 | [OpenTelemetry 개요](https://opentelemetry.io/docs/concepts/observability-primer/)의 외부 신호로 시스템을 이해하는 관점과 [Google SRE](https://sre.google/sre-book/service-level-objectives/)의 긴 지연 분포를 대조했다. | 입문 · 99의 앱 구성에서 화면과 서버의 시계 구분으로 연결 | 뿌리 질문의 첫 수신과 표시 차이는 300ms다. 빠른 집단과 느린 집단의 재시도율은 모두 20%다. |
| 185 | 트레이스·스팬·지표·로그 | [Traces](https://opentelemetry.io/docs/concepts/signals/traces/) 예제의 부모 번호와 시작·종료, 개별 사건을 확인했다. 부모 스팬과 자식 스팬의 합을 경과 시간으로 쓰지 않는다. | 응용 · 184, 시간축과 동시 실행 | 기존 다섯 칸 그림의 500ms와 별도로 교재와 자막을 기다리는 실험을 붙였다. 검색이 빨라지면 자막이 다음 단계를 늦춘다. |
| 186 | 개방형 관측 표준 | [Context propagation](https://opentelemetry.io/docs/concepts/context-propagation/)에서 송신 측이 문맥을 넣고 수신 측이 꺼내 같은 추적에 새 자식을 만든다. | 응용 · 185의 스팬과 부모, HTTP 머리말 | 42쪽 검색의 첫 시도 3과 재시도 4를 비교한다. A와 숫자는 그림의 약칭이며 문맥이 빠지면 흐름이 갈라질 수 있다. |
| 187 | LLM 실행 관측 도구 | Langfuse의 [단계별 관측](https://github.com/langfuse/langfuse-docs/blob/main/content/docs/observability/data-model.mdx), [생성과 프롬프트 연결](https://github.com/langfuse/langfuse-docs/blob/main/content/docs/prompt-management/features/link-to-traces.mdx), [점수를 붙일 대상](https://github.com/langfuse/langfuse-docs/blob/main/content/docs/evaluation/core-concepts.mdx)을 구분했다. | 응용 · 185, 실패 비율과 표본 수 | ‘포도당’과 V6의 ‘광합성’은 서로 다른 퀴즈의 답이다. 노출 4/100과 2/20을 비교하면 건수와 비율이 반대로 움직인다. |
| 188 | 지연과 처리량 | [NVIDIA 지표](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html)에서 첫 토큰 대기, 전체 시간과 초당 요청 수를 구분했다. [백분위수](https://sre.google/sre-book/service-level-objectives/)의 역할에 맞춰 올림 순번 방식을 예제에 명시했다. | 응용 · 41, 185의 개별 지연과 기초 통계 | 20개 질문에서 19번째가 2초다. 이 한 건을 줄여도 4초 기다린 학생은 남는다. |
| 189 | 토큰 사용량과 비용 | [OpenAI 재사용량](https://developers.openai.com/api/docs/guides/prompt-caching/)은 입력 세부 항목이다. [Langfuse 비용 계산](https://github.com/langfuse/langfuse-docs/blob/main/content/docs/observability/features/token-and-cost-tracking.mdx)은 받은 비용과 단가로 계산한 비용을 나눈다. | 응용 · 2의 토큰, 185의 호출 구간 | 흡수와 합성 설명의 일반 입력에서 재사용분을 뺐다. 첫 호출 기록이 없으면 전체 비용을 보류한다. |
| 190 | 모델 선택 정책 | [Anthropic의 Routing](https://www.anthropic.com/engineering/building-effective-agents)은 과제를 분류해 서로 다른 모델로 보낸다. 재호출 한도와 가격은 교재의 가정이다. | 응용 · 44의 처리 위치, 189의 호출별 비용 | 밤에만 호흡한다는 짧은 말에도 관찰 근거를 묻는지 검사한다. 재호출 4건이면 26원, 6건이면 32원이다. |
| 191 | 호출량 제한 | [AWS API Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-request-throttling.html)의 버킷 용량과 충전 속도, [OpenAI 한도](https://developers.openai.com/api/docs/guides/rate-limits/)의 요청 수와 토큰 수, 일시적인 429의 재시도 안내를 대조했다. | 입문 · 16의 HTTP 상태와 189의 토큰 단위 | 강의 요약 세 건 중 두 건을 허용해도 대기 순서와 실제 동시 실행 수는 별도다. 매초 한 장은 가상 규칙이다. |
| 192 | 프롬프트 인젝션 | [OWASP](https://genai.owasp.org/glossary/prompt-injection/)는 외부 문서를 통한 간접 지시를 설명한다. [인가 지침](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)에 따라 요청별 허용 여부를 확인한다. | 입문 · 84와 119의 지시 우선순위와 결과 검사 | 설명의 근거로 쓸 교재에 섞인 전송 지시를 분리한다. 제안 1건과 실제 전송 0건을 독립 판정한다. |
| 193 | 개인정보와 식별 가능성 | [OWASP Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)의 제외 대상, 직간접 식별자와 백업 보관 기간을 확인했다. 지역별 법적 의무는 다루지 않는다. | 입문 · 19의 신원·권한에서 기록 열람 범위로 연결 | 호흡 오개념의 되묻기 비교에는 가상 사례와 정책 버전, 판정값을 쓴다. 원본 삭제 뒤 색인과 캐시도 추적한다. |
| 194 | 데이터 격리 | [OWASP Multi-Tenant Security](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html)는 조직에 따라 값이나 권한이 바뀌는 캐시 키에 조직 범위를 포함한다. [객체별 인가](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)는 별도로 검사한다. | 응용 · 19, 193의 자료 귀속과 검색 범위 | 42쪽의 노트를 두 학교 7번 학생이 읽을 때 캐시 충돌, 모델 입력 차단, 수강 자격 만료를 나눴다. |
| 195 | 모델 배포와 지속적 검증 | [Google SRE 제한 배포](https://sre.google/workbook/canarying-releases/)의 대조군 비교와 복구, [OpenAI 평가 지침](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)의 변경별 평가와 사례 추가를 확인했다. | 응용 · 177의 기존 통과 사례와 184의 관측 신호 | 제한 배포 50/1,000과 고정 사례의 새 누락 2/10을 구분했다. 검색 구성 복원과 이미 공개한 설명의 정정을 따로 검토한다. |

## 과제 풀이와 실행 확인

- 40장 검색 400ms와 자막 300ms가 겹치면 400 + 200 + 800 = 1,400ms다. 검색 실행을 100ms로 줄이면 병렬 1,300ms, 순차 1,500ms가 된다.
- 41장 재사용을 포함한 마지막 호출은 4.75원이다. 실패 호출까지 5.85원과 출력을 늘린 단일 호출 5.95원을 비교한다. 직접 입력 모드에서 전체 2,000, 재사용 200, 출력 250을 넣으면 가상 단가로 3.4원이다.
- 42장 학교를 뺀 키에선 다른 학교 노트를 검출한다. 입력 검사를 생략하면 격리가 깨진다. 올바른 노트를 얻어도 수강 자격이 만료되면 전달을 멈춘다.
- 종합 과제에서 근거 누락과 정답 노출은 회귀 두 건이다. 확대 중단과 검증 조합 복원 후 근거·힌트·격리를 재검사한다. 앞선 실패 호출이 차지한 시간과 사용량은 제공되지 않았다.

[실험 테스트](../../tests/part-11.test.mjs) 5개를 실행했다. 생성한 로컬 교재에서 [브라우저 검사](../../tests/m4-book.js)의 순회 범위를 11부로 제한했다. Chrome 1360 × 860에서 12절의 그림·흐름과 교재·사전 해설, 장 과제 3개와 종합 과제, 실험 3개의 조건 복원을 확인했다. 320 × 760에서 위의 실험 조건을 바꿔 결과와 실험 영역의 가로 넘침 여부를 확인했다. 시간과 요금, 학생 자료는 가상 예시이며 실서비스 지연, 청구, 격리나 배포 복구를 시험한 결과로 사용할 수 없다.
