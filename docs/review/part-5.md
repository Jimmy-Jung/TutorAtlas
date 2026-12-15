<!-- JunyoungJung · 2026-12-15 -->

# 5부 지식 검색 검토

목차 순서로 기존 ID와 그림, 본문, 관련 개념, 선수 지식과 V2 연결을 대조했다. 기술 원문은 해당 방식의 근거다. 교재 판본, 가상 점수, 수업별 허용 범위는 학습용 설정이다. [가상 교재](../../practice/datasets/photosynthesis.json)와 [V2 구현](../../practice/v2-retrieval/v2_retrieval.py), [평가 요청](../../practice/v2-retrieval/lesson.py)에서 확인할 수 있는 동작을 따로 구분했다.

| ID | 절 | 정확성 및 출처 | 난이도·선수 지식 | 광합성 사례와 보완 결과 |
|---|---|---|---|---|
| 63 | 자료 수집과 반입 | [Microsoft · 색인 갱신과 교체](https://learn.microsoft.com/en-us/azure/search/search-howto-reindex) 변경분 추가·삭제와 새 색인의 병행 검증 후 전환을 확인했다. | 입문. 파일 식별자와 해시의 차이를 먼저 설명했다. | 제3판의 42쪽과 V2 제2판의 12쪽을 분리하고 미반입을 추적한다. |
| 64 | 문서 구조 분석과 문자 인식 | [Microsoft · 문서 레이아웃 분석](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/layout) 문단 위치, 표, 제목 역할을 확인했다. Read의 단어 신뢰도는 제목과 본문의 올바른 연결까지 보장하지 않는다. | 입문. 스캔과 선택 가능한 글을 구별한다. | 두 단을 가로질러 잎에 흡수를 붙인 오류와 부정어 누락을 따로 확인한다. |
| 65 | 문서 분할 | [Microsoft · 문서 분할 전략](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents) 고정 길이에서의 겹침과 문서 구조별 분할을 구분한다. | 기초. 첫 위치를 0으로 세고 끝은 포함하지 않는다. | 수온과 관찰을 함께 담는 조각을 계산하고 V2의 빈 줄 분할과 비교한다. |
| 66 | 검색 메타데이터 | [Microsoft · 상위 문서와 조각의 연결](https://learn.microsoft.com/en-us/azure/search/search-how-to-define-index-projections) 조각 키, 상위 문서 키와 공통 속성 반복을 확인했다. | 기초. 표시 쪽수와 파일 위치를 구별한다. | 12-2만 쓸 때 판본 충돌을 재현하고 실제 주어를 확인한다. |
| 78 | 속성 기반 검색 범위 제한 | [Microsoft · 벡터 검색의 필터 적용 시점](https://learn.microsoft.com/en-us/azure/search/vector-search-filters) 상위 후보를 추린 뒤 제한할 때 생기는 누락을 확인했다. OWASP의 서버 측 범위 확인 원칙도 대조했다. | 응용. 수업별 열람 권한과 문서 속성이 필요하다. | 제3판 점수가 더 높아도 수업이 허용한 제2판만 읽는다. V2는 읽을 수 있는 쪽을 미리 나눈다. |
| 77 | 검색 질의 재작성 | [Elgohary 외 · 대화 속 질문 다시 쓰기](https://aclanthology.org/D19-1605/) 이력 없이 읽어도 원질문과 같은 답을 갖는 질의가 목표다. | 입문. 대명사와 앞선 발화의 관계부터 살핀다. | 물과 포도당 중 학생이 가리킨 대상을 확인한다. 낮의 호흡을 물은 질문에서 부정을 보존한다. |
| 72 | 어휘 기반 관련도 점수 | [Elastic · BM25 계산과 매개변수](https://www.elastic.co/blog/practical-bm25-part-2-the-bm25-algorithm-and-its-variables) 단어가 등장한 문서 수, 문서 안의 빈도 포화와 길이 보정을 대조했다. | 계산. 빈도와 문서 수를 나누고 평균 길이부터 대입한다. | ‘광합성’의 빈도 항만 실험한다. V2의 중복 없는 등록 어휘 수와 구별한다. |
| 67 | 임베딩 모델 | [Karpukhin 외 · 질문과 문단의 이중 인코더](https://arxiv.org/abs/2004.04906) 질문·문단 표현을 따로 학습하는 구조를 확인했다. | 기초. 임베딩에서 벡터 한 칸을 먼저 다룬다. | V2의 명시적 다섯 묶음과 학습 벡터의 차이를 짚고 ‘숨’의 축을 찾는다. |
| 68 | 밀집 표현과 희소 표현 | [Formal 외 · SPLADE 희소 검색](https://arxiv.org/abs/2107.05720) 학습한 어휘 가중치에도 희소성을 적용하는 사례다. | 기초. 좌표와 값의 쌍을 어휘표에 대응한다. | 실험 번호를 지우면 똑같아지는 두 문장을 비교한다. |
| 70 | 벡터 비교 기준 | [Google · 임베딩의 유사도와 정규화](https://developers.google.com/machine-learning/clustering/dnn-clustering/supervised-similarity) 단위 벡터의 거리 제곱이 2 − 2 cos(θ)인 전개를 확인했다. | 계산. 성분별 곱, 합 기호와 길이부터 각도까지 연결한다. | 뿌리 벡터 길이만 바꾼 순위 역전과 영벡터 처리의 차이를 설명한다. |
| 69 | 벡터 데이터베이스 | [pgvector · 거리 함수와 근사 검색](https://github.com/pgvector/pgvector) 벡터와 다른 필드의 저장, 코사인 거리와 유사도 변환을 확인했다. | 기초. 내적과 코사인 뒤에 정렬 방향을 살핀다. | 잎과 뿌리의 거리 0.09, 0.27을 유사도 0.91, 0.73과 대조한다. |
| 71 | 근사 최근접 이웃 탐색 | [pgvector · 거리 함수와 근사 검색](https://github.com/pgvector/pgvector) HNSW의 여러 층과 IVFFlat의 목록 선택, 탐색량과 재현율 관계를 확인했다. | 응용. 완전 탐색 상위 목록을 기준으로 비율을 구한다. | 열 개 중 여덟 개가 같아도 두 필수 근거를 모두 놓칠 수 있다. |
| 73 | 의미 검색 | [Sentence Transformers · 검색과 재정렬](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html) 질문과 문단의 벡터를 따로 구하고 가까운 후보를 찾는 과정을 검토했다. | 계산. 제곱근, 내적과 코사인을 작은 수로 복습한다. | 12-1과 12-2는 같은 0.8165지만 각기 다른 주장에 필요하다. 운반 문단은 2/3이다. |
| 74 | 하이브리드 검색 | [Microsoft · Hybrid Search와 RRF](https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking) 본문 검색과 벡터 검색의 서로 다른 척도와 결과 결합을 확인했다. | 응용. 어휘 일치와 의미 유사도를 먼저 구분한다. | 13-1의 의미 검색만 성공한 ‘숨’ 질문과 후보가 늘어도 무관한 경우를 비교한다. |
| 75 | 역순위 융합 | [Microsoft · Hybrid Search와 RRF](https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking) 각 목록의 1/(순위 + k)를 합산하며 검색 개수와 상수가 독립적이다. | 계산. 1부터 센 순위와 미등장 점수 0을 명시했다. | 실제 두 근거의 순위와 가상 A·B가 역전하는 실험을 분리했다. |
| 76 | 재정렬과 교차 인코더 | [Sentence Transformers · 검색과 재정렬](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html) 교차 인코더가 1차 후보와 질문의 쌍에 점수를 매긴다. | 응용. 정렬 전후에 포함된 항목부터 대조한다. | 기존 그림의 C 제외와 V2의 한 건짜리 missing을 비교한다. V2에 교차 인코더는 없다. |
| 79 | 그래프 기반 근거 검색 | [Microsoft · GraphRAG](https://microsoft.github.io/graphrag/) TextUnits에서 대상과 관계를 뽑고 집단을 구성하는 설명을 확인했다. | 심화. 노드, 간선과 방향을 선수 개념 예로 소개한다. | 교사가 만든 흡수·합성 경로에서 판본을 확인한다. 수동 경로 탐색만으로 GraphRAG 전체를 설명하지 않는다. |
| 80 | 에이전트 기반 검색 | [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) 도구 결과에 따른 다음 행동과 반복 한도를 검토했다. Self-RAG는 필요할 때 조회하도록 학습하는 별도 접근이다. | 심화. 모델 요청과 도구 실행을 구분한다. | 두 검색에 세 번의 모델 호출이 필요한 조건과 근거 부족 시 종료를 구분한다. |
| 81 | 근거 기반 생성 | [Gao 외 · ALCE 인용 평가](https://aclanthology.org/2023.emnlp-main.398/) 내용의 정확성과 인용 품질을 별도 기준으로 다루는 근거를 확인했다. | 응용. 검색한 문단과 모델 입력을 구분한다. | ‘밤’과 ‘밤에만’의 차이, 자막에 없는 교재 설명의 귀속을 대조한다. |
| 82 | 출처 인용 | [Gao 외 · ALCE 인용 평가](https://aclanthology.org/2023.emnlp-main.398/) 주장과 근거 문단의 연결을 평가한다. ID 일치는 V2 고정 답변에만 적용하는 간이 검사다. | 응용. 출처 위치와 의미의 일치를 분리한다. | 12-1과 12-2를 바꿔 붙이는 오류를 근거가 모자라 인용을 보류하는 경우와 구별한다. |

## 직접 따라간 풀이와 확인 범위

- **17장**. 허용된 두 쪽을 빈 줄에서 나눠 네 문단을 얻는다. 제2판 12-2의 합성 문장과 허용하지 않은 쪽의 404를 V2에서 확인했다. 겹침 0·100·200일 때 900토큰을 나눈 총량은 900·1,100·1,500이다. 390~409를 온전히 담는 조각은 겹침 0에서만 없다.
- **18장**. 문단 길이를 두 배로 바꾸면 내적은 0.8에서 1.6으로 늘고 코사인은 0.8이다. BM25의 예시 빈도 항은 평균 길이에서 1·2·3회일 때 각각 1, 1.375, 약 1.571이다. ‘언제 숨을 쉬어?’는 의미 목록의 13-1만 찾으며 준비된 평가는 없다.
- **19장**. 두 목록 4위인 B와 한 목록 1위인 A를 비교하면 상수 1·2·60에서 A 우세·동점·B 우세다. B가 두 목록 2위이면 세 경우 모두 B가 앞선다. V2의 normal, missing, wrong은 각각 검색·인용 성공, 12-2 누락과 인용 보류, 검색 성공과 인용 오류다.
- **부 종합**. 포도당 이동을 묻는 [응용 질문](../../practice/datasets/review.json)에서 두 문단은 어휘와 의미 순위가 교차해 1/61 + 1/62로 동점이다. V2의 /review에서 B에는 ID순 첫 후보 12-2만 남는다. A는 12-2와 13-2를 찾고 인용을 뒤집는다. 정상 응답은 합성에 12-2, 운반에 13-2를 연결한다.
- [새 실험 검사](../../tests/part-5.test.mjs)는 분할 범위와 빈도 항, 판본·반입·분할·검색·전달·인용 단계의 결과를 확인한다. [기존 순위 검사](../../tests/retrieval.test.mjs)와 [V2 기본](../../practice/v2-retrieval/tests/test_retrieval.py)·[응용 검사](../../practice/v2-retrieval/review/)를 함께 사용했다. OCR 엔진, 벡터 DB, 학습된 재정렬기를 구동하거나 학생의 학습 효과를 측정한 결과는 포함하지 않는다.
- 로컬 생성본을 Chrome에서 열어 [벡터](../../tests/vector-experiment.js)와 [순위 결합](../../tests/retrieval-experiment.js)을 조작했다. 재정렬에서 C를 제외하면 비교 질문은 인용을 보류하고, 질문을 뿌리의 모양으로 바꾸면 B를 인용했다. 폭 320 CSS 픽셀에서 새 실험 세 개의 조건 변경, 가로 넘침 여부와 사전·교재 이동 후 조건 복원을 확인했다. 실제 휴대전화에서 측정한 결과는 아니다.
