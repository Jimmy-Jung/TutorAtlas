<!-- JunyoungJung · 2026-12-15 -->

# 6부 문맥 설계 검토

[이슈 #21](https://github.com/Jimmy-Jung/TutorAtlas/issues/21)의 20~22장 16절을 교재 순서대로 대조했다. ID는 사전의 고정 번호다. 선수 지식과 실습은 [목차](../../content/textbook/index.json)를 따랐다. 83·85는 V0, 나머지는 V2에서 출발한다. 86·87·89·91·97에서는 V3의 다음 호출에 무엇을 넣는지도 다룬다.

[공통 질문](../../content/scenarios/photosynthesis.json)과 [V2 자료](../../practice/datasets/photosynthesis.json)는 『식물의 하루』 제2판 12쪽의 두 문단을 쓴다. [V3 모의 실행](../../web/loop-demo.js)의 #7은 12분 35초 자막, #8은 42쪽을 반환한다. 3판이라는 표기는 [97절의 가상 수업](../../content/textbook/97.md)에서 정한 설정이다. #8이 판본까지 반환한다고 가정하지 않는다. [그림 원본](../../web/cases.js)의 83~98번 사례와 [단계별 설명](../../web/flow-examples.js)을 유지했다.

| ID | 절 | 정확성 및 출처 | 난이도·선수 지식 | 광합성 사례와 보완 결과 |
|---|---|---|---|---|
| 83 | 기본 행동 지침 | [OpenAI의 지시와 역할](https://developers.openai.com/api/docs/guides/prompt-engineering/)에서 호출별 instructions와 역할 우선순위를 확인했다. | 입문 · 자기회귀 생성(7)에서 호출별 조건으로 넘어간다. | 강의 설명과 첫 단서에 다른 기준을 적고 앱의 전후 검사를 짚었다. |
| 84 | 지시의 우선순위 | [Model Spec의 인용·도구 규칙](https://model-spec.openai.com/2026-10-29.html#ignore_untrusted_data)은 별도 위임이 없을 때 자료 속 지시에 권한이 없다고 명시한다. | 입문 · 지침(83)에 전달 주체와 역할을 추가했다. | 학생의 단서 요청과 교재 속 공개 명령을 분리한다. 번역 대상은 보존한다. |
| 85 | 소수 예시를 통한 유도 | [Few-shot learning](https://developers.openai.com/api/docs/guides/prompt-engineering/)은 입력·출력 예시로 패턴을 보여 준다. 가중치 변경과 구별했다. | 초급 · 지침(83)과 시범 쌍을 읽고 두 평가 조건을 겹쳐 센다. | 줄기 시범을 뿌리에 적용한다. 적합한 단서 8건 중 노출 2건을 빼면 통과 6건이다. |
| 86 | 문맥 조립 | [Anthropic의 문맥 구성](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)은 지시·도구·예시·기록을 함께 선별한다. | 초급 · 문맥 창(8)과 지침(83)을 문단 번호와 연결했다. | 12-1과 12-2를 모두 검색했어도 후자가 조립에서 사라지면 합성 인용을 보류한다. |
| 87 | 문맥 예산 배분 | [OpenAI의 문맥 한도](https://developers.openai.com/api/docs/guides/conversation-state/)에서 입력·출력·추론의 범위를 확인했다. 한도 8192와 항목 비용은 가정이다. | 중급 · 문맥 창(8), 조립(86)에서 시작해 두 상한 중 작은 값을 적용한다. | 자막 500을 추가하면 308 초과다. 반복 대화 400을 덜면 92가 남는다. 실험은 포함 항목과 실제 배열 순서를 구분한다. |
| 88 | 긴 문맥에서의 활용 저하 | [Liu 외 논문 초록](https://arxiv.org/abs/2307.03172)은 자료 위치에 따른 수행 차이를 보고한다. 그림의 비율은 논문의 측정값과 분리했다. | 중급 · 예산(87), 비율과 퍼센트포인트의 차이를 풀었다. | 12-2를 옮기며 합성 설명의 정확성과 인용을 따로 검사한다. 45/50과 32/50의 차이는 26%포인트다. |
| 89 | 대화 압축 | [Anthropic의 대화 요약 사례](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)는 미해결 사항을 남기고 중복 자료를 줄인다. 세 항목 검사는 수업용 기준이다. | 초급 · 예산(87)을 배운 뒤 같은 질문을 전후 기록에 적용한다. | 12분 35초, 단서 요청, 독립 성공 미확인을 각각 비교한다. 요청만 했을 때와 실제로 도움을 받은 때를 나눈다. |
| 91 | 동적 문맥 | [필요한 시점의 조회](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)는 현재 필요한 자료를 실행 중에 가져오는 방식이다. | 초급 · 조립(86)에서 각 호출이 읽을 수 있는 범위를 나눈다. | 재생 위치 → 자막 → 교재 순으로 자료가 늘고 복습 첫 단서에는 정답 설명을 뺀다. |
| 90 | 프롬프트 캐싱 | [인과적 어텐션과 KV](https://huggingface.co/docs/transformers/en/cache_explanation) 및 [접두사 적중 조건](https://developers.openai.com/api/docs/guides/prompt-caching/)을 대조했다. 일치가 적중을 보장하지 않는다. | 중급 · KV 캐시(34)와 조립(86)을 공통 구간 길이로 계산한다. | 800 + 400 + 1200은 2400이다. 판본 첫 토큰이 다르면 1200, 시범 첫 토큰이 다르면 800까지만 후보가 된다. |
| 97 | 대화 이력 | [Function calling](https://developers.openai.com/api/docs/guides/function-calling/)의 call_id는 결과를 요청에 연결한다. | 초급 · 세션(20)에서 턴과 모델 호출을 구별한다. | #7·#8은 조회 번호다. 12-2는 문단 위치다. 한도 2회에서는 교재 결과까지만 도착한다. |
| 92 | 단기 기억 | [LangChain의 단기 기억](https://docs.langchain.com/oss/python/concepts/memory)은 대화 흐름별 상태로 이력과 검색 문서를 관리한다. | 입문 · 이력(97)을 최근 두 턴으로 줄여 본다. | 질문을 보낸 시각은 12분 35초로 고정한다. 이후 재생 시각은 다음 질문에 쓴다. |
| 94 | 작업 기억 | [Anthropic의 별도 메모](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)를 참고했다. 작업 기억은 이 교재의 현재 과제용 분류다. | 초급 · 단기 기억(92)에서 목표, 제안, 검증 결과를 분리했다. | 12-2 조회가 끝나도 학생의 이해 여부는 미확인이다. |
| 93 | 장기 기억 | [대화 범위를 넘는 저장](https://docs.langchain.com/oss/python/concepts/memory)과 [OWASP의 로그 제외 대상](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)을 구별했다. 보관 기간은 예시에서 정하지 않는다. | 초급 · 저장(21), 단기 기억(92)과 연결하고 관찰과 해석을 나눴다. | 밤에만 호흡한다는 과거 답과 도움 뒤 수정을 함께 기록한다. |
| 95 | 사건·의미·절차 기억 | [LangChain의 세 기억 유형](https://docs.langchain.com/oss/python/concepts/memory)은 경험, 사실, 행동 방식으로 나눈다. 절차는 코드나 지침에도 담긴다. | 입문 · 장기 기억(93)을 어떤 질문에 답하는지로 분류한다. | 어제 발화, 제2판 13쪽의 호흡 설명, 관찰부터 묻는 절차를 따로 갱신한다. |
| 96 | 기억 검색 | [LangChain의 기억 저장과 검색](https://docs.langchain.com/oss/python/concepts/memory)은 범위를 정해 기록을 찾는다. 도움 여부를 따지는 순서는 수업에서 정한다. | 중급 · 의미 검색(73), 장기 기억(93)에 허용 범위와 관찰 시점을 더했다. | 네 후보에서 다른 학생과 운반 문제를 빼고 오답과 도움 후 정답을 읽는다. 독립 성공은 0건이다. |
| 98 | 상태 관리 | [LangGraph의 상태 저장](https://docs.langchain.com/oss/python/langgraph/persistence)과 [AWS의 재시도 설계](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)를 대조했다. 제출 ID와 갱신을 함께 확정하고 같은 ID의 내용 충돌을 검사한다. | 중급 · 세션(20)과 이력(97)에서 멱등성을 설명했다. | 단서 요청과 제공을 분리한다. 시도 3건 뒤 A, A, B 접수 결과는 4, 4, 5건이다. |

## 과제와 실험을 따라간 결과

- 20장에서는 예시 대사만 교체해도 두 입력 모두 정답 공개가 허용되지 않는다. 단서 요청을 지키면서 대사를 번역할 수 있는지 확인한다.
- 21장 V2에서 입력 상한 3000은 12-1까지만 허용한다. 5000에서는 두 문단 2400과 지시·질문 1200, 반복 대화 400으로 4000이다. 남은 입력 공간은 1000이다.
- 22장에서는 A의 중복 알림을 받아도 독립 성공이 0건이다. 새 시도 B의 도움 없는 정답으로 1건이 된다.
- 종합 과제의 V3 입력은 1200 + 600 + 500 + 2400 = 4700이다. 상한 5000까지 300이 남아 두 대화 모두 제외한다. 요약에서 위치만 맞고 요청이 사라지며 독립 성공이 뒤바뀌면 보존·누락·왜곡이 각각 1개다.
- [실험 테스트](../../tests/part-6.test.mjs)로 두 판본의 인용, 예산별 입력·출력과 호출 쌍 순서, 요약 세 항목을 확인한다. 장별 응용과 절별 예측은 제시된 수치와 사건 순서로 풀이를 대조했다. 실제 모델의 토큰 수와 답변 품질, 학생 학습 효과는 측정 대상에서 제외했다.
