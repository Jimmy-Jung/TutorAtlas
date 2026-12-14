# AI Tutor Engineering · 개념별 해설
JunyoungJung · 2026-12-14

숫자와 학생 사례는 원리를 설명하기 위한 예시다. 관련 문헌은 각 절의 끝에 있다. [요약 사전](Handbook.md)에서 정의와 실습 포인트를 먼저 볼 수 있다.

## 001. 트랜스포머 · Transformer

### 왜 필요한가

“그 수에서 3을 빼”의 ‘그 수’는 앞 문장을 읽어야 정해진다. 매번 바로 앞 단어만 보면 멀리 떨어진 조건을 놓친다.

### 시스템 안의 위치

토큰 ID → 문맥 표현 → 다음 토큰 점수

### 동작 원리

생성용 디코더를 예로 들자. 토큰 ID를 벡터로 바꾸고 순서를 구분할 위치 정보를 반영한다. 어텐션은 앞 위치에서 가져올 정보를 섞고, 피드포워드 층은 섞인 표현을 각 위치에서 변환한다. 이 블록을 반복한 뒤 마지막 위치의 표현으로 다음 토큰 후보별 점수를 낸다.

### 수학 튜터 사례

“처음 수는 8이다. 그 수에서 3을 빼”라면 8과 3의 역할이 다르다. ‘그 수’가 8과 관련된 정보를 얻을 수 있어도 올바른 뺄셈까지 보장되지는 않는다. 식의 구성과 결과 검산을 따로 평가한다.

### 관련 개념

[Attention / Self-Attention](http://127.0.0.1:8765/#read/1) · [Tokenizer / Token](http://127.0.0.1:8765/#read/2) · [Autoregressive Generation](http://127.0.0.1:8765/#read/7)

### 심화 학습 자료

- [Attention Is All You Need · Transformer](https://arxiv.org/abs/1706.03762)

## 002. 어텐션과 자기 어텐션 · Attention / Self-Attention

### 왜 필요한가

“x에 5를 넣었어. 그 수가 맞아?”에서 ‘그 수’가 무엇을 가리키는지 알려면 앞에 나온 x와 5를 살펴봐야 한다. 이전 토큰을 항상 같은 비중으로 섞으면 중요한 숫자와 주변 설명을 구별하기 어렵다.

### 시스템 안의 위치

입력 표현 → 참조 비중 계산 → 값의 가중합

### 동작 원리

현재 위치에서 찾는 특징을 질의(Query), 각 위치가 제공하는 단서를 키(Key), 실제로 넘길 정보를 값(Value)으로 만든다. 질의와 키에서 같은 자리의 수끼리 곱한 뒤 더하면 두 벡터의 내적이 나온다. 이 값을 키 차원의 제곱근으로 나누고 볼 수 없는 위치를 가린다. 그다음 소프트맥스로 점수를 합이 1인 비중으로 바꾼다. 같은 입력에서 Q·K·V를 모두 얻으면 자기 어텐션이다.

### 수학 튜터 사례

예시에서 x 위치가 넘길 정보를 [1, 0], 5 위치가 넘길 정보를 [0, 2]로 정하자. 두 위치에 각각 80%, 20%를 주면 [0.8, 0]과 [0, 0.4]를 얻는다. 같은 자리끼리 더한 결과가 [0.8, 0.4]다. 높은 비중을 받은 단어를 복사하는 대신 두 벡터의 정보를 함께 넘긴다. 여기의 숫자는 원리를 보여 주는 가상 값이다.

### 관련 개념

[Transformer](http://127.0.0.1:8765/#read/0) · [Logits / Softmax](http://127.0.0.1:8765/#read/5) · [KV Cache](http://127.0.0.1:8765/#read/34)

### 심화 학습 자료

- [Attention Is All You Need · Transformer](https://arxiv.org/abs/1706.03762)
- [Hugging Face · KV 캐시 계산 과정](https://huggingface.co/docs/transformers/en/cache_explanation)

## 003. 토큰과 토크나이저 · Tokenizer / Token

### 왜 필요한가

Swift의 String.count가 같은 두 질문도 모델의 입력 한도를 다르게 소모한다. 한글, 공백, 수학 기호가 어휘에 묶이는 방식이 다르기 때문이다.

### 시스템 안의 위치

문자열 → 어휘 ID 열 → 임베딩 조회

### 동작 원리

토큰을 나누는 방법 중 하나인 BPE(Byte Pair Encoding)는 작은 단위에서 시작한다. 미리 배운 우선순위에 따라 이웃한 조각을 합친다. 각 조각을 어휘표의 ID로 바꾼 뒤 모델에 넘긴다. ID는 배열의 인덱스에 가까워 숫자가 비슷하다고 의미가 가깝지는 않다.

### 수학 튜터 사례

가상 어휘에 ‘12’가 있으면 ‘12x’를 [12, x] 두 조각으로, 없으면 [1, 2, x] 세 조각으로 읽을 수 있다. 실제 길이는 모델에 맞는 토크나이저로 메시지 포맷까지 반영해 잰다.

### 관련 개념

[Embedding](http://127.0.0.1:8765/#read/3) · [Context Window](http://127.0.0.1:8765/#read/8) · [Token / Text Delta](http://127.0.0.1:8765/#read/129)

### 심화 학습 자료

- [Hugging Face · 토큰 분할과 어휘](https://huggingface.co/docs/transformers/en/tokenizer_summary)

## 004. 임베딩 · Embedding

### 왜 필요한가

학생은 “숫자를 반대편으로 옮겨요”라고 쓰고 교재는 ‘이항’이라고 쓴다. 글자만 대조하면 같은 주제를 찾기 어렵다.

### 시스템 안의 위치

질문·문단 → 벡터 변환 → 이웃 검색

### 동작 원리

언어 모델 안에서는 토큰 ID로 학습된 벡터 한 행을 읽는다. 문장 검색에서는 보통 여러 토큰의 문맥 표현을 하나로 모아 문장 벡터를 만든다. 어떤 문장 쌍을 가깝게 놓을지는 검색 모델이 학습한 목표에 달려 있다.

### 수학 튜터 사례

가상의 질문 벡터 [1, 0]과 두 문단 [0.8, 0.6], [0, 1]의 코사인 유사도는 0.8과 0이다. 첫 문단을 먼저 보되 식의 부호는 원문에서 확인한다. 벡터가 가깝다는 사실만으로 수식이 동치가 되지는 않는다.

### 관련 개념

[Tokenizer / Token](http://127.0.0.1:8765/#read/2) · [Embedding Model](http://127.0.0.1:8765/#read/67) · [Cosine Similarity / Dot Product / Euclidean Distance](http://127.0.0.1:8765/#read/70)

### 심화 학습 자료

- [OpenAI · Embeddings](https://developers.openai.com/api/docs/guides/embeddings/)
- [Sentence Transformers · 검색과 재정렬](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

## 005. 모델 파라미터와 가중치 · Model Parameters / Weights

### 왜 필요한가

같은 코드에 서로 다른 체크포인트를 넣으면 답변 방식이 달라진다. 어떤 정보가 코드에 있고 어떤 정보가 학습 결과에 들어 있는지 구분해야 한다.

### 시스템 안의 위치

층 입력 → 학습된 변환 → 층 출력

### 동작 원리

한 층을 y = Wx + b로 단순화하면 W는 입력 특징을 섞는 가중치, b는 기본 이동량이다. 둘 다 학습 가능한 파라미터가 될 수 있다. x와 y는 이 요청에서 계산되는 값이며 학습 시에는 손실을 줄이는 방향으로 W와 b를 조정한다.

### 수학 튜터 사례

가중치 [2, −1]에 입력 [3, 1]과 편향 0을 쓰면 출력은 5다. 입력만 [3, 2]로 바꾸면 4가 된다. 이처럼 대화 기록으로 응답이 변해도 파라미터가 갱신된 것은 아니다.

### 관련 개념

[Model Weights](http://127.0.0.1:8765/#read/28) · [Backpropagation](http://127.0.0.1:8765/#read/59) · [Long-term Memory](http://127.0.0.1:8765/#read/93)

### 심화 학습 자료

- [Attention Is All You Need · Transformer](https://arxiv.org/abs/1706.03762)
- [PyTorch · Automatic differentiation](https://docs.pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html)

## 006. 로짓과 소프트맥스 · Logits / Softmax

### 왜 필요한가

후보 ‘양변’의 점수가 2이고 ‘먼저’가 1일 때 2를 그대로 확률로 해석할 수 없다. 음수 점수도 있고 합도 일정하지 않다.

### 시스템 안의 위치

마지막 은닉 표현 → 어휘별 점수 → 확률 분포

### 동작 원리

각 점수에 지수 함수를 적용하고 그 합으로 나눈다. 최댓값을 모든 점수에서 먼저 빼면 결과는 같고 매우 큰 지수 계산을 피할 수 있다. 한 후보의 확률은 나머지 후보들이 어떤 점수를 받는지에도 달려 있다.

### 수학 튜터 사례

두 후보만 있고 점수가 [2, 1]이면 [0, −1]로 옮겨도 된다. 첫 후보 확률은 1/(1+e⁻¹) ≈ 0.731이다. 둘 다 10점씩 올려도 이 비율은 그대로다.

### 관련 개념

[Temperature / Top-k / Top-p](http://127.0.0.1:8765/#read/6) · [Autoregressive Generation](http://127.0.0.1:8765/#read/7) · [Loss Function](http://127.0.0.1:8765/#read/58)

### 심화 학습 자료

- [Attention Is All You Need · Transformer](https://arxiv.org/abs/1706.03762)
- [Hugging Face · Generation strategies](https://huggingface.co/docs/transformers/en/generation_strategies)

## 007. 온도와 후보 제한 · Temperature / Top-k / Top-p

### 왜 필요한가

정형화된 채점 문구와 다양한 격려 문장에는 서로 다른 표현 폭이 필요하다. 같은 모델에서 후보 선택 과정을 바꾸면 이 차이를 실험할 수 있다.

### 시스템 안의 위치

로짓 → 분포 조정 → 후보 추출

### 동작 원리

양의 온도 T로 로짓을 나누면 T가 작을수록 점수 격차가 커진다. Top-k는 개수로 자르고 Top-p는 높은 확률부터 더해 목표 누적값에 도달하는 최소 후보 집합을 남긴다. 남은 후보의 확률을 다시 합이 1이 되도록 맞춘다.

### 수학 튜터 사례

분포가 [0.60, 0.25, 0.10, 0.05]라면 k=3은 세 후보를, p=0.8은 두 후보를 남긴다. 두 번째 경우 첫 후보가 뽑힐 확률은 0.60/0.85 ≈ 70.6%다. 제공 모델에 따라 조절 가능한 옵션이 다르다.

### 관련 개념

[Logits / Softmax](http://127.0.0.1:8765/#read/5) · [Autoregressive Generation](http://127.0.0.1:8765/#read/7) · [Baseline](http://127.0.0.1:8765/#read/171)

### 심화 학습 자료

- [Hugging Face · Generation strategies](https://huggingface.co/docs/transformers/en/generation_strategies)

## 008. 자기회귀 생성 · Autoregressive Generation

### 왜 필요한가

한 문장의 뒤쪽 표현은 이미 선택한 앞부분에 따라 달라진다. 첫 단어가 “정답은”이면 질문형 힌트가 나올 여지를 처음부터 좁힌다.

### 시스템 안의 위치

입력 토큰 → 다음 토큰 선택 → 입력에 추가 → 종료 검사

### 동작 원리

현재까지의 토큰으로 다음 후보 분포를 계산해 한 토큰을 선택한다. 선택한 토큰을 조건에 추가하고 다음 분포를 다시 구한다. 종료 토큰, 길이 한도, 중단 조건 중 하나가 충족될 때까지 반복한다.

### 수학 튜터 사례

첫 조각이 ‘양변에서’라면 다음에는 ‘3을’이 자연스럽지만 ‘왜’ 다음에는 다른 전개가 가능하다. 전송이 끊겨도 문장이 자연스럽게 보일 수 있으므로 앱은 완료 신호를 받아야 턴을 확정한다.

### 관련 개념

[Logits / Softmax](http://127.0.0.1:8765/#read/5) · [Prefill / Decode](http://127.0.0.1:8765/#read/33) · [Token / Text Delta](http://127.0.0.1:8765/#read/129)

### 심화 학습 자료

- [Hugging Face · Generation strategies](https://huggingface.co/docs/transformers/en/generation_strategies)
- [Hugging Face · KV 캐시 계산 과정](https://huggingface.co/docs/transformers/en/cache_explanation)

## 009. 문맥 창 · Context Window

### 왜 필요한가

앱에는 전체 대화가 보이는데 모델이 첫 문항의 조건을 잊을 수 있다. 화면에 보관한 발화와 실제 요청에 넣은 발화의 범위가 다르기 때문이다.

### 시스템 안의 위치

메시지 구성 → 길이 검사 → 모델 호출

### 동작 원리

모델의 입력 한도와 출력 한도를 확인하고, 총 길이를 함께 제한하면 출력 여유부터 뺀다. 역할 표식과 도구 정의도 실제 요청 길이에 포함될 수 있다. 초과 시 시스템에 따라 요청을 거절하거나 입력 일부를 잘라낸다.

### 수학 튜터 사례

총 8,192칸 중 출력에 1,024칸을 남기면 입력은 최대 7,168칸이다. 지시문과 도구가 1,168칸이면 대화와 근거에 6,000칸을 쓸 수 있다. 이 안에 들어가도 모든 근거를 정확하게 활용한다는 보장은 없다.

### 관련 개념

[Tokenizer / Token](http://127.0.0.1:8765/#read/2) · [Context Window / Context Budget](http://127.0.0.1:8765/#read/87) · [Context Compaction](http://127.0.0.1:8765/#read/89)

### 심화 학습 자료

- [OpenAI · Conversation state](https://developers.openai.com/api/docs/guides/conversation-state/)
- [Liu et al. · Lost in the Middle](https://arxiv.org/abs/2307.03172)

## 010. 추론 모델 · Reasoning Model

### 왜 필요한가

복잡한 증명에서는 바로 떠오른 접근이 막힐 수 있다. 반대로 간단한 등식 확인에 긴 계산을 거치면 학생은 불필요하게 기다린다.

### 시스템 안의 위치

문제 분류 → 추론 계산 → 검증 가능한 풀이

### 동작 원리

일부 모델은 최종 답을 생성하기 전에 내부 계산에 토큰을 쓴다. 서비스에서 계산량을 조정할 수 있다면 문제 유형별로 바꿔 보되 내부 계산량과 화면에 표시된 설명 길이를 구분한다.

### 수학 튜터 사례

3x=12의 검산은 대입 한 번이면 된다. 삼각형 두 개의 합동 증명은 사용한 조건이 충분한지 단계별 근거를 요구한다. 두 집단을 합친 평균만 보면 계산 비용의 효과를 놓친다.

### 관련 개념

[Autoregressive Generation](http://127.0.0.1:8765/#read/7) · [TTFT / TPOT / Throughput](http://127.0.0.1:8765/#read/41) · [Model Routing](http://127.0.0.1:8765/#read/190)

### 심화 학습 자료

- [OpenAI · Reasoning models](https://developers.openai.com/api/docs/guides/reasoning/)

## 011. 멀티모달 모델 · Multimodal Model

### 왜 필요한가

“여기서 틀렸어?”라는 문장만으로는 학생이 동그라미 친 행을 알 수 없다. 사진의 배치와 언어 지시를 함께 읽어야 한다.

### 시스템 안의 위치

사진·질문 → 각 입력 인코딩 → 통합 해석

### 동작 원리

한 가지 구현에서는 이미지 영역을 시각 특징으로 바꿔 텍스트 표현과 함께 처리한다. 글자를 추출한 뒤 문자열만 넘기는 방식과 달리 위치와 그림 정보도 활용할 수 있다. 작은 기호가 축소 과정에서 사라질 위험은 남는다.

### 수학 튜터 사례

같은 식을 원본 사진과 수식 부분만 확대한 사진으로 입력한다. 인식한 식이 다르면 먼저 전사 결과를 학생에게 확인한다. 전사 오류를 개념 오답으로 기록하면 다음 문제 선택까지 틀어진다.

### 관련 개념

[Document Parsing / OCR](http://127.0.0.1:8765/#read/64) · [Multimodal Input](http://127.0.0.1:8765/#read/142) · [Speech-to-Text / Text-to-Speech](http://127.0.0.1:8765/#read/143)

### 심화 학습 자료

- [OpenAI · Vision inputs](https://developers.openai.com/api/docs/guides/images-vision/)

## 012. 학습과 추론 · Training vs Inference

### 왜 필요한가

학생의 새 오답을 다음 힌트에 반영하는 데 매번 재학습이 필요한지 판단해야 한다.

### 시스템 안의 위치

학습 데이터 → 가중치 갱신 → 체크포인트 → 추론 요청

### 동작 원리

학습은 예측과 목표 사이의 손실을 구하고 기울기를 이용해 파라미터를 갱신한다. 추론은 배포된 버전과 현재 입력을 이용해 값을 계산한다. 학습 때도 순전파를 하지만 그 뒤에 역전파와 갱신이 이어진다는 차이가 있다.

### 수학 튜터 사례

어제 틀린 분수를 알려면 학생 기록을 조회해 입력에 넣는다. 수천 개 문항에서 공통으로 정답을 먼저 말한다면 교수 정책과 예시를 검토한 뒤 별도 학습 실험을 한다. 한 학생의 상태가 바뀌었다고 모두의 모델을 바꿀 이유는 없다.

### 관련 개념

[Model Parameters / Weights](http://127.0.0.1:8765/#read/4) · [Pre-training](http://127.0.0.1:8765/#read/45) · [Inference Engine](http://127.0.0.1:8765/#read/30)

### 심화 학습 자료

- [Hugging Face · Training](https://huggingface.co/docs/transformers/en/training)
- [PyTorch · 체크포인트 저장과 로드](https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html)

## 013. 타입 힌트와 프로토콜 · Python Type Hint / Protocol

### 왜 필요한가

유스케이스가 특정 SDK의 응답 타입을 받으면 테스트에서도 그 SDK 객체를 만들어야 한다.

### 시스템 안의 위치

힌트 생성 요청 → 필요한 메서드 → 모델 어댑터

### 동작 원리

Python에서 hint(attempt)라는 비동기 메서드를 Protocol에 선언한다. 타입 검사기는 명시적 상속 없이도 매개변수와 반환형이 호환되는 구현을 받아들인다. Swift의 명시적 프로토콜 채택과 다른 부분이다.

### 수학 튜터 사례

고정 힌트를 반환하는 FakeTutor로도 정책 테스트를 돌린다. 네트워크에서 들어온 JSON에는 타입 힌트만으로 검사가 일어나지 않으므로 입력 경계에서 따로 검증한다.

### 관련 개념

[FastAPI / Pydantic](http://127.0.0.1:8765/#read/14) · [Tool Registry / Tool Executor](http://127.0.0.1:8765/#read/106)

### 심화 학습 자료

- [Python · Protocol과 구조적 타이핑](https://docs.python.org/3/library/typing.html)

## 014. 비동기 입출력 · asyncio / Async I/O

### 왜 필요한가

한 학생의 모델 응답을 기다리는 2초 동안 다른 학생도 기다릴 필요가 있을까? 대부분의 시간은 외부 서버가 일하고 있다.

### 시스템 안의 위치

요청 코루틴 → 이벤트 루프 → 외부 I/O → 실행 재개

### 동작 원리

이벤트 루프는 실행 가능한 작업에 차례를 준다. 코루틴이 아직 끝나지 않은 비동기 작업을 await하면 제어권을 돌려줄 수 있다. 같은 코루틴에서 A를 기다린 다음 B를 시작하면 여전히 순차 실행이다. 독립 작업은 TaskGroup 등으로 먼저 예약한다.

### 수학 튜터 사례

교재 조회 300ms와 진도 조회 200ms를 가정하면 순차 대기는 500ms, 완전히 겹치면 약 300ms다. 권한 판정이 끝나야 교재를 읽을 수 있다면 그 부분은 겹치면 안 된다. Swift와 마찬가지로 async 표기가 CPU 작업을 저절로 옮겨 주지 않는다.

### 관련 개념

[ASGI / Uvicorn](http://127.0.0.1:8765/#read/15) · [Retry / Timeout / Cancellation](http://127.0.0.1:8765/#read/113) · [Server-side Harness](http://127.0.0.1:8765/#read/126)

### 심화 학습 자료

- [FastAPI · Concurrency and async](https://fastapi.tiangolo.com/async/)
- [Python · Coroutines and Tasks](https://docs.python.org/3/library/asyncio-task.html)

## 015. 요청 라우팅과 검증 · FastAPI / Pydantic

### 왜 필요한가

iOS에서 식을 보내는 필드 이름을 바꿨는데 서버가 누락된 식을 빈 문자열로 처리하면 엉뚱한 힌트가 나온다.

### 시스템 안의 위치

HTTP 본문 → Pydantic 모델 → 핸들러 → 응답

### 동작 원리

FastAPI는 경로와 메서드로 함수를 고르고 타입 선언을 읽어 입력을 구성한다. Pydantic은 필수 여부, 길이, 값 범위를 검사한다. 기본 설정에서는 변환 가능한 입력을 바꿀 수 있어 변환을 금지할 필드는 엄격하게 선언한다.

### 수학 튜터 사례

equation이 빠지면 기본 검증 오류가 나고 모델 호출은 발생하지 않아야 한다. 문자열 “2+2=5”는 형식을 통과한다. 등식의 참거짓을 판단하는 책임은 별도 채점기에 있다.

### 관련 개념

[Python Type Hint / Protocol](http://127.0.0.1:8765/#read/12) · [ASGI / Uvicorn](http://127.0.0.1:8765/#read/15) · [Structured Output](http://127.0.0.1:8765/#read/107)

### 심화 학습 자료

- [FastAPI · Request Body](https://fastapi.tiangolo.com/tutorial/body/)
- [FastAPI · Concurrency and async](https://fastapi.tiangolo.com/async/)

## 016. 비동기 서버와 앱의 접점 · ASGI / Uvicorn

### 왜 필요한가

스트리밍이 멈췄을 때 소켓을 읽는 구성 요소와 힌트를 생성하는 코드를 나눠 추적해야 한다.

### 시스템 안의 위치

연결 → Uvicorn → ASGI 메시지 → FastAPI

### 동작 원리

Uvicorn은 HTTP 요청을 해석해 연결 정보인 scope와 메시지를 주고받는 receive, send를 앱에 넘긴다. 앱은 상태와 헤더를 먼저 보내고 본문을 나누어 보낼 수 있다. 이 호출 규약이 ASGI다.

### 수학 튜터 사례

200 헤더를 이미 보낸 뒤 생성이 실패하면 상태 코드를 500으로 바꿀 수 없다. 실패 이벤트를 정의하고 앱에서도 완료 이벤트 없이 닫힌 응답을 구별한다.

### 관련 개념

[asyncio / Async I/O](http://127.0.0.1:8765/#read/13) · [SSE / WebSocket / WebRTC](http://127.0.0.1:8765/#read/17) · [Reverse Proxy](http://127.0.0.1:8765/#read/25)

### 심화 학습 자료

- [ASGI · HTTP와 WebSocket](https://asgi.readthedocs.io/en/latest/specs/www.html)
- [FastAPI · Concurrency and async](https://fastapi.tiangolo.com/async/)

## 017. HTTP와 REST · HTTP / REST API

### 왜 필요한가

학생이 전송 후 화면을 나갔다 돌아왔다. 문제 제출과 결과 조회가 같은 동작이면 확인만 해도 다시 채점할 위험이 있다.

### 시스템 안의 위치

앱 요청 → 자원 식별 → 상태 변경 또는 조회 → 응답

### 동작 원리

HTTP는 대상, 메서드, 헤더와 본문으로 의도를 전달한다. 자원 중심으로 설계하면 새 시도 생성과 기존 시도 조회를 분리할 수 있다. 오래 걸리는 처리는 수락과 최종 성공을 다른 시점에 알린다.

### 수학 튜터 사례

POST /attempts가 202와 조회 주소를 반환하면 앱은 GET /attempts/7로 대기·성공·실패를 확인한다. 202는 채점 성공을 뜻하지 않으며 POST 재전송에는 별도의 중복 방지가 필요하다.

### 관련 개념

[Idempotency](http://127.0.0.1:8765/#read/114) · [Session / State Management](http://127.0.0.1:8765/#read/20) · [Streaming Protocol](http://127.0.0.1:8765/#read/128)

### 심화 학습 자료

- [MDN · HTTP 개요](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview)
- [AWS · Idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)

## 018. 실시간 통신 방식 · SSE / WebSocket / WebRTC

### 왜 필요한가

힌트는 서버에서 앱으로 흘러오지만 학생의 끼어들기 음성은 반대 방향으로도 계속 흘러야 한다.

### 시스템 안의 위치

튜터 이벤트 → 전송 채널 → 화면·오디오

### 동작 원리

SSE는 HTTP 응답에서 텍스트 이벤트를 흘려보낸다. WebSocket은 열린 연결에서 양쪽이 메시지를 보내고, WebRTC는 미디어의 시간 정보와 네트워크 변동을 다루는 기능을 제공한다.

### 수학 튜터 사례

텍스트 힌트는 제출 요청 후 SSE로 구독하고 취소는 별도 요청으로 보낼 수 있다. 양방향 메시지가 잦다면 WebSocket을 검토한다. 어느 채널을 고르든 재접속 때 누락분을 복구하는 규칙은 앱이 정한다.

### 관련 개념

[Streaming Protocol](http://127.0.0.1:8765/#read/128) · [Reconnection / Cancellation](http://127.0.0.1:8765/#read/141) · [Realtime Voice Interaction](http://127.0.0.1:8765/#read/145)

### 심화 학습 자료

- [MDN · Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
- [ASGI · HTTP와 WebSocket](https://asgi.readthedocs.io/en/latest/specs/www.html)
- [MDN · WebRTC](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)

## 019. 미들웨어 · Middleware

### 왜 필요한가

모든 채점 함수에 인증과 시간 측정을 복사하면 한 경로에서만 실패 기록이 사라지기 쉽다.

### 시스템 안의 위치

요청 진입 → 공통 처리 → 핸들러 → 응답 관측

### 동작 원리

미들웨어가 다음 앱을 감싸고 호출 전후에 작업한다. 바깥에서 요청 ID를 먼저 만들면 안쪽 인증이 요청을 거부해도 그 ID로 찾을 수 있다. 순서를 바꾸면 인증에서 멈춘 요청을 추적기가 보지 못한다.

### 수학 튜터 사례

스트림 응답 객체를 만들 때 타이머를 멈추면 실제 생성 시간이 빠진다. 마지막 본문을 전송한 시점과 연결 중단 시점을 따로 기록한다.

### 관련 개념

[Authentication / Authorization](http://127.0.0.1:8765/#read/19) · [Trace / Span / Metric / Log](http://127.0.0.1:8765/#read/185)

### 심화 학습 자료

- [ASGI · HTTP와 WebSocket](https://asgi.readthedocs.io/en/latest/specs/www.html)
- [OpenTelemetry · Traces](https://opentelemetry.io/docs/concepts/signals/traces/)

## 020. 인증과 인가 · Authentication / Authorization

### 왜 필요한가

학생 A가 자신의 세션에서 주소의 풀이 번호만 B의 것으로 바꿀 수 있다. 유효한 로그인을 확인해도 이 요청의 허용 여부는 남는다.

### 시스템 안의 위치

자격 확인 → 사용자 식별 → 자원별 권한 판정

### 동작 원리

서버가 검증한 자격에서 주체를 얻고 대상 풀이의 소유자와 반, 요청 행동을 비교한다. 목록 조회뿐 아니라 상세, 첨부 파일, 다시 시작 경로에도 같은 범위 제한이 필요하다.

### 수학 튜터 사례

학생에게 자신의 시도 읽기는 허용하되 확정 점수 변경은 거부한다. 테스트에는 같은 반 학생과 다른 반 교사도 넣어 역할 하나만으로 접근이 열리지 않는지 본다.

### 관련 개념

[Metadata Filtering](http://127.0.0.1:8765/#read/78) · [Permission Management](http://127.0.0.1:8765/#read/120) · [Data Isolation](http://127.0.0.1:8765/#read/194)

### 심화 학습 자료

- [OWASP · Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [OWASP · Multi-tenant security](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html)

## 021. 세션과 상태 관리 · Session / State Management

### 왜 필요한가

같은 계정으로 태블릿과 휴대폰에서 동시에 풀면 뒤늦게 도착한 이전 풀이가 새 답을 지울 수 있다.

### 시스템 안의 위치

로그인 세션 → 학습 시도 → 버전 확인 → 저장

### 동작 원리

사용자를 식별하는 세션과 문제를 식별하는 시도 ID를 구분한다. 서버는 현재 버전이 요청의 기준 버전과 같을 때만 새 값을 쓰고 버전을 올린다. 비교와 변경이 하나의 원자적 연산이어야 한다.

### 수학 튜터 사례

두 기기가 버전 4를 읽었다. 먼저 성공한 저장이 5를 만들면 두 번째 저장은 충돌로 돌려보낸다. 앱은 최신 상태를 조회하고 사용자가 보낸 미반영 풀이도 보존한다.

### 관련 개념

[State Management](http://127.0.0.1:8765/#read/98) · [Checkpoint / Resume](http://127.0.0.1:8765/#read/112) · [Idempotency](http://127.0.0.1:8765/#read/114)

### 심화 학습 자료

- [OpenAI · Conversation state](https://developers.openai.com/api/docs/guides/conversation-state/)
- [PostgreSQL · Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html)

## 022. 관계형 저장과 캐시 · PostgreSQL / Redis

### 왜 필요한가

매번 학기 전체 풀이를 합산하면 홈 화면이 느리다. 반면 오래된 숙련도를 그대로 쓰면 이미 통과한 문제를 또 낸다.

### 시스템 안의 위치

진도 조회 → 캐시 확인 → 원본 조회 → 캐시 갱신

### 동작 원리

이 설계에서는 PostgreSQL에 풀이와 진도를 확정한다. 조회할 때 Redis에 요약이 있으면 쓰고, 없으면 원본에서 계산해 만료 시간과 함께 보관한다. 새 풀이가 반영되면 이전 키를 무효화하거나 버전을 바꾼다.

### 수학 튜터 사례

홈에서는 조금 오래된 요약을 허용해도 다음 문제 결정은 최신 버전을 요구할 수 있다. Redis가 비어 있을 때 원본만으로 올바른 결과가 나오는지 확인한다.

### 관련 개념

[ORM / Transaction](http://127.0.0.1:8765/#read/22) · [Long-term Memory](http://127.0.0.1:8765/#read/93) · [Data Isolation](http://127.0.0.1:8765/#read/194)

### 심화 학습 자료

- [PostgreSQL · Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html)
- [Redis · 캐시와 자주 읽는 데이터](https://redis.io/docs/latest/develop/use/client-side-caching/)

## 023. 객체 매핑과 트랜잭션 · ORM / Transaction

### 왜 필요한가

점수는 저장됐는데 숙련도 갱신만 실패하면 학생에게 서로 다른 결과가 보인다.

### 시스템 안의 위치

채점 결과 → 관련 행 변경 → 커밋 또는 롤백

### 동작 원리

ORM은 코드의 객체 변경을 SQL로 옮긴다. 어떤 변경을 함께 확정할지는 애플리케이션이 트랜잭션 경계로 정한다. 커밋 전에 오류가 나면 묶인 DB 변경을 롤백한다.

### 수학 튜터 사례

생성이 오래 걸리는 동안 DB 잠금을 잡지 않도록 먼저 응답을 검증한다. 이후 짧은 트랜잭션으로 시도와 숙련도를 함께 기록한다. 이미 보낸 알림은 롤백되지 않아 커밋 후 전달 경로가 필요하다.

### 관련 개념

[PostgreSQL / Redis](http://127.0.0.1:8765/#read/21) · [Idempotency](http://127.0.0.1:8765/#read/114) · [Knowledge State](http://127.0.0.1:8765/#read/152)

### 심화 학습 자료

- [PostgreSQL · Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html)

## 024. 메시지 큐와 작업 큐 · Message Queue / Task Queue

### 왜 필요한가

교재 300쪽의 OCR이 끝날 때까지 업로드 화면을 붙잡아 두면 연결이 끊겼을 때 진행 여부를 알기 어렵다.

### 시스템 안의 위치

작업 제출 → 큐 → 작업자 → 처리 확인

### 동작 원리

요청 처리는 문서와 작업 ID를 남기고, 별도 작업자가 큐에서 ID를 꺼내 처리한다. 결과 저장 뒤 수신 확인을 보내는 방식에서는 저장 직후 작업자가 죽으면 같은 작업이 재전달될 수 있다.

### 수학 튜터 사례

문서 버전과 페이지 번호를 조합한 키로 기존 결과를 갱신한다. 재시도한 한 페이지 때문에 색인에 같은 문단이 두 번 생기지 않는지 센다.

### 관련 개념

[Data Ingestion](http://127.0.0.1:8765/#read/63) · [Checkpoint / Resume](http://127.0.0.1:8765/#read/112) · [Idempotency](http://127.0.0.1:8765/#read/114)

### 심화 학습 자료

- [RabbitMQ · Work Queues](https://www.rabbitmq.com/tutorials/tutorial-two-python)
- [AWS · Idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)

## 025. 컨테이너와 이미지 · Docker

### 왜 필요한가

Mac에서는 되던 수식 OCR이 서버에서만 실패한다면 Python 외부의 시스템 라이브러리와 폰트도 의심해야 한다.

### 시스템 안의 위치

빌드 명세 → 이미지 → 실행 컨테이너

### 동작 원리

이미지는 파일과 실행 명령의 묶음이다. 컨테이너는 그 이미지로 시작한 격리된 실행 인스턴스다. 교체 시 사라져도 되는 파일과 외부 볼륨에 남길 데이터의 경계를 정한다.

### 수학 튜터 사례

같은 이미지에 같은 교재 샘플을 넣어 결과를 비교한다. Apple Silicon과 서버의 CPU 아키텍처나 GPU 드라이버가 다르면 같은 태그만으로 실행 호환성이 보장되지는 않는다.

### 관련 개념

[Model Loading](http://127.0.0.1:8765/#read/29) · [LLM Deployment / CI/CD](http://127.0.0.1:8765/#read/195)

### 심화 학습 자료

- [Docker · Containers](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/)

## 026. 리버스 프록시 · Reverse Proxy

### 왜 필요한가

서버 로그에서는 한 글자씩 생성됐는데 앱은 10초 뒤에 한꺼번에 받는다. 중간 계층이 응답을 모아 전송했을 수 있다.

### 시스템 안의 위치

앱 연결 → 프록시 → 내부 API → 응답 전달

### 동작 원리

프록시는 클라이언트 연결을 받고 내부 서버와 별도 연결을 맺는다. 응답을 버퍼에 모으면 전송 효율은 좋아질 수 있지만 스트리밍의 첫 표시가 늦어진다.

### 수학 튜터 사례

직접 연결과 프록시 경유에서 같은 크기의 가상 이벤트를 주기적으로 보낸다. 도착 간격이 경유할 때만 뭉치면 해당 스트림 경로의 버퍼링과 유휴 제한부터 확인한다.

### 관련 개념

[ASGI / Uvicorn](http://127.0.0.1:8765/#read/15) · [SSE / WebSocket / WebRTC](http://127.0.0.1:8765/#read/17) · [Latency / Throughput](http://127.0.0.1:8765/#read/188)

### 심화 학습 자료

- [NGINX · Reverse Proxy](https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/)
- [MDN · Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)

## 027. 부하 분산 · Load Balancer

### 왜 필요한가

문항 조회는 짧고 음성 튜터링은 오래 열린다. 요청 건수만 똑같이 나눠도 한 서버의 연결이 몰릴 수 있다.

### 시스템 안의 위치

들어온 연결 → 서버 선택 → 처리 인스턴스

### 동작 원리

라운드 로빈은 순서대로 서버를 고른다. 최소 연결 방식은 현재 연결이 적은 쪽을 선호한다. 연결 수와 GPU 대기량이 다르게 움직이면 추론 대기열도 관측해야 한다.

### 수학 튜터 사례

첫 요청은 A가, 복구 요청은 B가 받게 해 본다. A의 메모리에만 있던 턴이 사라진다면 분산 알고리즘을 바꾸기 전에 상태를 공유할 방법부터 정한다.

### 관련 개념

[Horizontal / Vertical Scaling](http://127.0.0.1:8765/#read/27) · [Continuous Batching](http://127.0.0.1:8765/#read/36) · [Server-side Harness](http://127.0.0.1:8765/#read/126)

### 심화 학습 자료

- [NGINX · Load Balancing](https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/)

## 028. 수평 확장과 수직 확장 · Horizontal / Vertical Scaling

### 왜 필요한가

동시 학생이 늘어 느려지는 현상과 한 요청도 메모리에 올리지 못하는 현상은 해결책이 다르다.

### 시스템 안의 위치

부하 측정 → 병목 구분 → 자원 배치

### 동작 원리

수평 확장에서는 독립적으로 처리 가능한 요청을 복제본에 나눈다. 수직 확장에서는 한 실행 단위의 메모리나 계산 능력을 키운다. 여러 장치에 모델 하나를 나눠 올리는 방식은 별도의 분할 설계가 필요하다.

### 수학 튜터 사례

모델 하나에 20GB가 필요하다면 12GB 장치 두 대에 각각 복제본을 올릴 수 없다. 장치당 용량을 늘리거나 정밀도를 줄이거나 모델을 분할한다.

### 관련 개념

[Load Balancer](http://127.0.0.1:8765/#read/26) · [Tensor Parallelism](http://127.0.0.1:8765/#read/38) · [Pipeline Parallelism](http://127.0.0.1:8765/#read/39)

### 심화 학습 자료

- [NGINX · Load Balancing](https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/)
- [Megatron-LM · Tensor and pipeline parallelism](https://arxiv.org/abs/2104.04473)

## 029. 서빙용 가중치 · Model Weights

### 왜 필요한가

같은 7B 모델 파일이라도 다운로드 용량이 다르다. 저장 형식과 실행 시 펼쳐지는 자료형을 구분해야 한다.

### 시스템 안의 위치

체크포인트 → 정밀도 선택 → 장치 메모리

### 동작 원리

기본 크기는 파라미터 수에 한 값당 바이트 수를 곱해 근사한다. 여러 파일에 분할된 경우에는 모든 조각을 합친다. 압축된 가중치를 로딩 중 더 큰 자료형으로 바꾸면 실행 메모리가 파일 크기를 넘을 수 있다.

### 수학 튜터 사례

70억 개를 4비트로 담는 이상적인 크기는 3.5GB다. 그룹별 배율과 변환용 버퍼, KV 캐시까지 포함한 값은 별도로 측정해야 한다.

### 관련 개념

[Model Parameters / Weights](http://127.0.0.1:8765/#read/4) · [GPU / VRAM](http://127.0.0.1:8765/#read/31) · [Quantization](http://127.0.0.1:8765/#read/37)

### 심화 학습 자료

- [Hugging Face · 대형 모델 로드와 오프로딩](https://huggingface.co/docs/accelerate/en/usage_guides/big_modeling)
- [Hugging Face · Quantization](https://huggingface.co/docs/transformers/en/quantization/overview)

## 030. 모델 로딩 · Model Loading

### 왜 필요한가

배포 직후 첫 학생만 유난히 오래 기다린다면 추론 시간에 초기화가 섞였을 수 있다.

### 시스템 안의 위치

버전 결정 → 가중치 읽기 → 장치 배치 → 준비 확인

### 동작 원리

모델 구조를 만들고 일치하는 체크포인트 조각을 읽어 장치별로 배치한다. 토크나이저와 채팅 형식을 맞춘 뒤 작은 입력으로 출력 경로까지 통과시켜 준비 여부를 결정한다.

### 수학 튜터 사례

포트는 열렸지만 첫 연산용 메모리를 확보하지 못한 서버가 있을 수 있다. 프로세스가 살아 있는지와 실제 질문을 받을 준비가 됐는지를 다른 검사로 둔다.

### 관련 개념

[Model Weights](http://127.0.0.1:8765/#read/28) · [Inference Engine](http://127.0.0.1:8765/#read/30) · [Model Checkpoint](http://127.0.0.1:8765/#read/62)

### 심화 학습 자료

- [Hugging Face · 대형 모델 로드와 오프로딩](https://huggingface.co/docs/accelerate/en/usage_guides/big_modeling)
- [PyTorch · 체크포인트 저장과 로드](https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html)

## 031. 추론 엔진 · Inference Engine

### 왜 필요한가

학급 전체가 동시에 질문하면 모델 함수만 호출하는 코드로는 메모리와 대기열을 조율하기 어렵다.

### 시스템 안의 위치

생성 요청 → 실행 스케줄링 → 모델 연산 → 토큰 선택

### 동작 원리

엔진은 실행할 요청을 모아 입력을 계산하고 요청별 캐시를 연결한다. 생성 단계마다 선택한 토큰을 각 요청에 돌려주고 완료된 요청의 공간을 회수한다. HTTP 서버와 같은 프로세스에 있어도 역할은 구분된다.

### 수학 튜터 사례

“힌트는 한 단계만”은 앱의 교수 정책이다. 엔진은 최대 생성 길이를 집행할 수 있지만 한 문장이 교육적으로 적절한지는 판정하지 않는다.

### 관련 개념

[Model Loading](http://127.0.0.1:8765/#read/29) · [Prefill / Decode](http://127.0.0.1:8765/#read/33) · [Continuous Batching](http://127.0.0.1:8765/#read/36)

### 심화 학습 자료

- [vLLM · 공식 가이드](https://docs.vllm.ai/en/latest/)
- [Hugging Face · KV 캐시 계산 과정](https://huggingface.co/docs/transformers/en/cache_explanation)

## 032. GPU와 그래픽 메모리 · GPU / VRAM

### 왜 필요한가

가중치를 성공적으로 올린 뒤 학생 수가 늘 때만 메모리 부족이 발생하기도 한다.

### 시스템 안의 위치

가중치 배치 → 연산 버퍼 할당 → 요청별 캐시

### 동작 원리

GPU의 연산 유닛은 많은 곱셈을 병렬 처리한다. 그 과정에서 가중치와 중간 결과를 읽고 쓰므로 연산량뿐 아니라 메모리 용량과 전송 대역폭도 제약이 된다. Apple Silicon의 통합 메모리는 다른 앱과 용량을 공유한다.

### 수학 튜터 사례

가상 장치 24GiB 중 가중치가 14GiB, 런타임이 4GiB면 남는 공간은 6GiB다. 한 요청의 캐시가 1GiB라 해도 파편화와 순간 사용량을 고려하면 여섯 건은 낙관적인 추정이다.

### 관련 개념

[Model Weights](http://127.0.0.1:8765/#read/28) · [KV Cache](http://127.0.0.1:8765/#read/34) · [Quantization](http://127.0.0.1:8765/#read/37)

### 심화 학습 자료

- [vLLM · PagedAttention 논문](https://arxiv.org/abs/2309.06180)
- [Hugging Face · 대형 모델 로드와 오프로딩](https://huggingface.co/docs/accelerate/en/usage_guides/big_modeling)

## 033. CPU 오프로딩 · CPU Offloading

### 왜 필요한가

모델의 일부만 장치에 들어가고 더 작은 모델로 바꾸기 어렵다면 느린 메모리도 활용할 수 있다.

### 시스템 안의 위치

호스트 메모리 → 필요한 층 전송 → 장치 연산

### 동작 원리

일부 층을 CPU 메모리에 보관했다가 필요할 때 GPU로 옮기거나 CPU에서 계산한다. 전송과 연산이 충분히 겹치지 않으면 다음 층이 데이터를 기다린다.

### 수학 튜터 사례

매 단계에 1GB를 20GB/s로 옮기는 단순 가정에서는 전송만 50ms다. 실행 가능 여부와 학생이 체감하는 토큰 간격을 별도 기준으로 둔다.

### 관련 개념

[GPU / VRAM](http://127.0.0.1:8765/#read/31) · [Quantization](http://127.0.0.1:8765/#read/37) · [TTFT / TPOT / Throughput](http://127.0.0.1:8765/#read/41)

### 심화 학습 자료

- [Hugging Face · 대형 모델 로드와 오프로딩](https://huggingface.co/docs/accelerate/en/usage_guides/big_modeling)

## 034. 입력 처리와 순차 생성 · Prefill / Decode

### 왜 필요한가

교재를 길게 넣었을 때와 해설을 길게 요청했을 때 모두 완료가 늦어진다. 어느 쪽을 줄일지는 첫 글자가 언제 보였는지에 달렸다.

### 시스템 안의 위치

프롬프트 → Prefill → 첫 토큰 → Decode 반복

### 동작 원리

Prefill에서는 이미 주어진 입력 위치를 병렬로 처리해 KV 캐시를 채우고 첫 생성에 필요한 점수를 얻는다. 이후 Decode에서는 방금 고른 토큰을 입력해 캐시를 늘리고 다음 토큰을 정한다. 앞의 선택이 필요하므로 출력 전체를 미리 계산할 수 없다.

### 수학 튜터 사례

첫 토큰까지 600ms, 이후 토큰당 30ms라면 11토큰은 약 900ms다. 출력만 6토큰으로 줄여도 첫 600ms는 그대로일 수 있다. 앞 구간에는 검색과 대기열도 포함될 수 있다.

### 관련 개념

[KV Cache](http://127.0.0.1:8765/#read/34) · [TTFT / TPOT / Throughput](http://127.0.0.1:8765/#read/41) · [Context Window / Context Budget](http://127.0.0.1:8765/#read/87)

### 심화 학습 자료

- [Hugging Face · KV 캐시 계산 과정](https://huggingface.co/docs/transformers/en/cache_explanation)
- [NVIDIA · LLM 성능 지표와 벤치마크](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html)

## 035. 키·값 캐시 · KV Cache

### 왜 필요한가

튜터가 1,000토큰짜리 교재를 읽고 힌트를 한 토큰 더 쓸 때, 앞의 1,000개 위치에서 계산한 내용을 얼마나 다시 써도 될까?

### 시스템 안의 위치

입력 처리 → 층별 K·V 저장 → 새 Query로 참조 → 해제

### 동작 원리

일반적인 인과적 자기 어텐션에서는 뒤에 토큰이 붙어도 앞 위치는 미래를 볼 수 없어 기존 표현이 바뀌지 않는다. 그래서 각 층에서 앞 토큰의 Key와 Value를 저장한다. 다음 단계에서는 새 토큰의 Q·K·V만 만들고 새 Q가 기존 K와 새 K를 모두 조회해 V를 가중합한다. 새 K와 V는 다음 단계를 위해 남긴다.

### 수학 튜터 사례

‘양변에서’까지 생성한 상태에서 ‘3을’을 이어 쓴다고 하자. 이전 위치의 K와 V를 다시 만들 필요는 없지만 새 질문 벡터와 기존 키의 관련도는 계산해야 한다. 캐시가 있어도 긴 문맥을 읽는 비용과 저장 공간은 늘어난다. 앱이 대화 원문을 보관해도 추론 서버가 같은 캐시를 다시 쓴다는 보장은 없다.

### 관련 개념

[Attention / Self-Attention](http://127.0.0.1:8765/#read/1) · [Prefill / Decode](http://127.0.0.1:8765/#read/33) · [PagedAttention](http://127.0.0.1:8765/#read/35) · [Context Caching / Prompt Caching](http://127.0.0.1:8765/#read/90)

### 심화 학습 자료

- [Hugging Face · KV 캐시 계산 과정](https://huggingface.co/docs/transformers/en/cache_explanation)
- [vLLM · PagedAttention 논문](https://arxiv.org/abs/2309.06180)

## 036. 페이지 단위 어텐션 · PagedAttention

### 왜 필요한가

대화가 얼마나 길어질지 몰라 모든 학생에게 최대 길이만큼 미리 자리를 잡아 두면 짧은 대화가 남긴 빈 공간을 활용하기 어렵다.

### 시스템 안의 위치

논리 토큰 위치 → 블록 테이블 → 물리 KV 블록

### 동작 원리

KV를 일정 토큰 수의 블록으로 나눈다. 요청마다 논리 블록 순서와 물리 주소의 대응표를 두고 어텐션 연산이 그 표를 따라 읽는다. 다음 공간이 기존 블록 옆에 붙어 있을 필요가 없다.

### 수학 튜터 사례

블록당 4토큰이라면 9토큰에 3블록을 할당해 마지막 3칸이 빈다. 10번째 토큰은 같은 블록에 넣는다. 내부 낭비는 남지만 최대 길이 전체를 예약하는 것과 차이가 있다.

### 관련 개념

[KV Cache](http://127.0.0.1:8765/#read/34) · [Continuous Batching](http://127.0.0.1:8765/#read/36) · [GPU / VRAM](http://127.0.0.1:8765/#read/31)

### 심화 학습 자료

- [vLLM · PagedAttention 논문](https://arxiv.org/abs/2309.06180)

## 037. 연속 배칭 · Continuous Batching

### 왜 필요한가

한 학생은 짧은 힌트만, 다른 학생은 긴 증명을 요청한다. 두 요청을 묶어 마지막 답이 끝날 때까지 기다리면 빈자리가 생긴다.

### 시스템 안의 위치

대기열 → 이번 반복의 요청 선택 → 완료 회수 → 새 요청 편입

### 동작 원리

스케줄러는 생성 반복 사이에 완료된 요청을 제거하고 남은 토큰 예산과 KV 공간에 맞춰 대기 요청을 추가한다. 진행 중인 학생은 자기 캐시와 생성 위치를 유지한다.

### 수학 튜터 사례

A가 두 번째 단계에서 끝나고 B가 열 번째까지 생성 중이면 C는 여건이 맞을 때 세 번째부터 참여할 수 있다. 긴 신규 입력 처리가 B의 출력 간격을 늘리는지도 함께 잰다.

### 관련 개념

[Inference Engine](http://127.0.0.1:8765/#read/30) · [PagedAttention](http://127.0.0.1:8765/#read/35) · [Latency / Throughput](http://127.0.0.1:8765/#read/188)

### 심화 학습 자료

- [vLLM · PagedAttention 논문](https://arxiv.org/abs/2309.06180)
- [vLLM · 공식 가이드](https://docs.vllm.ai/en/latest/)

## 038. 양자화 · Quantization

### 왜 필요한가

메모리 대역폭이나 저장 용량 때문에 큰 모델을 쓰기 어렵다면 매 수치의 정밀도를 줄이는 방법이 있다.

### 시스템 안의 위치

실수 가중치 → 배율과 저비트 값 → 근사 연산

### 동작 원리

단순한 대칭 양자화는 값을 그룹 배율로 나누고 반올림해 정수 범위 안에 넣는다. 다시 배율을 곱하면 원래 값 근처로 돌아오지만 서로 다른 값이 같은 정수가 될 수 있다.

### 수학 튜터 사례

배율이 0.1이면 0.24와 0.21이 모두 2로 저장돼 복원값은 0.2다. 오차는 누적될 수 있고 장치에 맞는 연산 지원이 없으면 용량이 줄어도 속도가 개선되지 않을 수 있다.

### 관련 개념

[Model Weights](http://127.0.0.1:8765/#read/28) · [CPU Offloading](http://127.0.0.1:8765/#read/32) · [LoRA / QLoRA](http://127.0.0.1:8765/#read/50)

### 심화 학습 자료

- [Hugging Face · Quantization](https://huggingface.co/docs/transformers/en/quantization/overview)
- [QLoRA · Efficient Finetuning](https://arxiv.org/abs/2305.14314)

## 039. 텐서 병렬화 · Tensor Parallelism

### 왜 필요한가

한 층의 큰 행렬을 한 장치에서 처리하기 어렵다면 같은 연산의 서로 다른 부분을 나눌 수 있다.

### 시스템 안의 위치

한 층의 입력 → 장치별 부분 연산 → 결과 결합

### 동작 원리

출력 열 기준으로 가중치를 나누면 각 GPU가 출력 특징의 일부를 만든다. 다음 연산의 분할 방식에 따라 조각을 이어 붙이거나 부분합을 통신으로 합친다.

### 수학 튜터 사례

출력 특징 4,096개를 두 장치가 각각 2,048개씩 만든다고 하자. 계산량은 나뉘지만 층마다 통신이 필요할 수 있다. 작은 요청에서는 통신 때문에 더 느려질 수도 있다.

### 관련 개념

[Pipeline Parallelism](http://127.0.0.1:8765/#read/39) · [Horizontal / Vertical Scaling](http://127.0.0.1:8765/#read/27) · [GPU / VRAM](http://127.0.0.1:8765/#read/31)

### 심화 학습 자료

- [Megatron-LM · Tensor and pipeline parallelism](https://arxiv.org/abs/2104.04473)

## 040. 파이프라인 병렬화 · Pipeline Parallelism

### 왜 필요한가

여러 층을 두 장치에 나눠 올리면 뒤쪽 장치는 앞쪽 결과가 올 때까지 할 일이 없다.

### 시스템 안의 위치

앞쪽 층 → 중간 표현 전송 → 뒤쪽 층

### 동작 원리

요청 묶음을 더 작은 단위로 나눈다. 뒤 장치가 첫 묶음의 후반부를 처리하는 동안 앞 장치는 다음 묶음의 전반부를 계산한다. 시작과 끝, 단계 간 처리 시간 차이 때문에 빈 구간이 생긴다.

### 수학 튜터 사례

각 단계가 5ms라면 한 묶음은 여전히 10ms가 걸린다. 두 묶음은 이상적으로 15ms에 끝난다. 한 학생의 첫 응답과 학급 전체 처리량을 따로 봐야 하는 이유다.

### 관련 개념

[Tensor Parallelism](http://127.0.0.1:8765/#read/38) · [Continuous Batching](http://127.0.0.1:8765/#read/36) · [Horizontal / Vertical Scaling](http://127.0.0.1:8765/#read/27)

### 심화 학습 자료

- [Megatron-LM · Tensor and pipeline parallelism](https://arxiv.org/abs/2104.04473)

## 041. 추측 디코딩 · Speculative Decoding

### 왜 필요한가

큰 모델이 한 번에 한 토큰만 확정하면 자주 나오는 표현에도 매번 비싼 연산을 거친다.

### 시스템 안의 위치

초안 후보 → 목표 모델 검증 → 채택·보정 → 다음 초안

### 동작 원리

작은 모델이 여러 토큰을 먼저 제시한다. 목표 모델은 후보 위치의 분포를 묶어 계산한다. 확률적 방식에서는 두 모델의 확률 비율로 앞에서부터 채택하고 첫 거절 지점에서 보정된 분포로 다시 뽑는다.

### 수학 튜터 사례

‘양변에 같은 수를’까지 자주 맞히면 한 번의 검증으로 여러 위치가 확정된다. 낯선 증명에서 첫 제안부터 자주 거절되면 초안 비용만 늘 수 있다.

### 관련 개념

[Autoregressive Generation](http://127.0.0.1:8765/#read/7) · [Prefill / Decode](http://127.0.0.1:8765/#read/33) · [TTFT / TPOT / Throughput](http://127.0.0.1:8765/#read/41)

### 심화 학습 자료

- [Leviathan et al. · Speculative Decoding](https://arxiv.org/abs/2211.17192)

## 042. 첫 토큰 지연과 처리량 · TTFT / TPOT / Throughput

### 왜 필요한가

학생이 “느리다”고 했을 때 시작 전 침묵과 생성 도중의 끊김은 다른 현상이다.

### 시스템 안의 위치

요청 시작 → 첫 토큰 → 마지막 토큰 → 구간 집계

### 동작 원리

요청 시작부터 첫 토큰까지가 TTFT다. 한 요청에서 이후 토큰당 평균 시간은 마지막과 첫 도착의 차이를 출력 토큰 수에서 1을 뺀 값으로 나눈다. 서버 처리량은 같은 관측 구간에 끝낸 토큰 또는 요청 수를 시간으로 나눈다.

### 수학 튜터 사례

0ms에 요청해 300, 330, 390ms에 세 토큰이 도착하면 TTFT는 300ms, 평균 TPOT는 45ms다. 한 번에 여러 토큰을 묶어 보내는 CLI의 화면 조각으로 이 수치를 계산하면 안 된다.

### 관련 개념

[Prefill / Decode](http://127.0.0.1:8765/#read/33) · [Continuous Batching](http://127.0.0.1:8765/#read/36) · [Latency / Throughput](http://127.0.0.1:8765/#read/188)

### 심화 학습 자료

- [NVIDIA · LLM 성능 지표와 벤치마크](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html)

## 043. 추론 서빙 프레임워크 · vLLM / SGLang

### 왜 필요한가

가중치로 한 문장을 생성하는 데 성공해도 동시 학생 수, 취소, 캐시 회수 문제는 남는다.

### 시스템 안의 위치

API 요청 → 엔진 스케줄러 → GPU 작업 → 스트림

### 동작 원리

서빙 프레임워크가 모델 로드와 요청 스케줄링을 맡는다. 엔진에 따라 지원하는 모델 구조, 양자화 형식과 장치가 다르므로 같은 이름의 API 뒤에서 같은 실행 방식이 보장되지는 않는다.

### 수학 튜터 사례

같은 토크나이저와 채팅 템플릿을 쓰는지 확인한 뒤 짧은 힌트와 긴 해설을 섞는다. 취소 후 메모리 회복과 p95 첫 응답을 동일한 도착 패턴에서 비교한다.

### 관련 개념

[Inference Engine](http://127.0.0.1:8765/#read/30) · [PagedAttention](http://127.0.0.1:8765/#read/35) · [Continuous Batching](http://127.0.0.1:8765/#read/36)

### 심화 학습 자료

- [vLLM · 공식 가이드](https://docs.vllm.ai/en/latest/)
- [vLLM · PagedAttention 논문](https://arxiv.org/abs/2309.06180)
- [SGLang · 공식 저장소](https://github.com/sgl-project/sglang)

## 044. 로컬 모델 실행 도구 · Ollama / MLX / llama.cpp

### 왜 필요한가

Mac에서 모델을 띄워 보는 실험과 행렬 연산 자체를 바꾸는 실험은 필요한 도구가 다르다.

### 시스템 안의 위치

모델 형식 확인 → 런타임 선택 → 로컬 생성

### 동작 원리

Ollama에서는 모델 관리와 로컬 호출 경로부터 실험할 수 있다. llama.cpp에서는 GGUF 가중치와 추론 설정을 다룬다. MLX에서는 배열 연산과 모델 구현을 직접 구성할 수 있고 언어 모델용 상위 도구도 있다.

### 수학 튜터 사례

같은 계열 모델이라도 변환 형식과 채팅 템플릿이 다르면 비교가 흔들린다. 원본 버전과 정밀도, 프롬프트를 맞추고 다른 앱과 공유하는 메모리도 확인한다.

### 관련 개념

[Inference Engine](http://127.0.0.1:8765/#read/30) · [Quantization](http://127.0.0.1:8765/#read/37) · [Managed API vs Self-hosted vs On-device](http://127.0.0.1:8765/#read/44)

### 심화 학습 자료

- [Apple · MLX](https://ml-explore.github.io/mlx/build/html/index.html)
- [Hugging Face · Quantization](https://huggingface.co/docs/transformers/en/quantization/overview)
- [llama.cpp · 공식 저장소](https://github.com/ggml-org/llama.cpp)
- [Ollama · 공식 저장소](https://github.com/ollama/ollama)

## 045. 추론 위치 선택 · Managed API vs Self-hosted vs On-device

### 왜 필요한가

통신이 끊긴 교실에서도 작동해야 하는지, 원본 필기 사진을 외부로 보낼 수 있는지에 따라 가능한 구조가 달라진다.

### 시스템 안의 위치

학생 입력 → 전송 범위 결정 → 추론 환경 → 응답

### 동작 원리

관리형에서는 요청 처리와 한도를 제공자에게 의존한다. 자체 서버에서는 팀이 모델과 배포, 부하를 운영한다. 기기 실행에서는 앱이 기종별 저장 공간, 메모리와 발열까지 고려한다.

### 수학 튜터 사례

수식 인식은 기기에서 하고 확인된 식만 서버로 보내는 혼합안도 있다. 통신을 껐을 때 어떤 기능이 남는지, 한 반이 동시에 쓸 때 어떤 요청이 밀리는지 따로 비교한다.

### 관련 개념

[Inference Engine](http://127.0.0.1:8765/#read/30) · [Server-side Harness](http://127.0.0.1:8765/#read/126) · [Data Privacy / PII](http://127.0.0.1:8765/#read/193)

### 심화 학습 자료

- [vLLM · 공식 가이드](https://docs.vllm.ai/en/latest/)
- [Apple · MLX](https://ml-explore.github.io/mlx/build/html/index.html)

## 046. 사전 학습 · Pre-training

### 왜 필요한가

모든 수학 표현을 사람이 직접 질문과 정답 쌍으로 만들기는 어렵다. 원문 자체에서 학습 신호를 만들 수 있다.

### 시스템 안의 위치

말뭉치 → 토큰 예측 → 손실 계산 → 반복 갱신

### 동작 원리

생성 모델의 대표적인 방식은 토큰 열을 한 칸 옮겨 목표로 삼는 것이다. 현재 위치에서 뒤를 보지 못하도록 가리고 다음 토큰 예측이 실제 토큰과 얼마나 다른지 계산한다.

### 수학 튜터 사례

‘양변에 3을 더한다’에서 앞부분을 조건으로 뒤 표현을 예측한다. 자연스러운 풀이 문장을 학습하더라도 학생에게 언제 힌트를 줘야 하는지는 별도의 과제다.

### 관련 개념

[Training vs Inference](http://127.0.0.1:8765/#read/11) · [Continued Pre-training](http://127.0.0.1:8765/#read/46) · [Loss Function](http://127.0.0.1:8765/#read/58)

### 심화 학습 자료

- [Attention Is All You Need · Transformer](https://arxiv.org/abs/1706.03762)
- [Hugging Face · Training](https://huggingface.co/docs/transformers/en/training)

## 047. 도메인 추가 사전 학습 · Continued Pre-training

### 왜 필요한가

교재마다 쓰는 수학 문체와 기호가 일반 문서와 크게 다르면 원문 자체를 더 학습하는 방안을 검토할 수 있다.

### 시스템 안의 위치

기반 모델 → 분야 말뭉치 → 언어 모델링 → 분야별 평가

### 동작 원리

기존 가중치에서 시작해 분야 텍스트의 다음 토큰을 예측하는 등 사전 학습 목적을 이어간다. 특정 지시에 대한 모범 답변이 없어도 진행할 수 있지만 어느 학생에게 어떤 자료를 보여 줄지는 정해 주지 않는다.

### 수학 튜터 사례

‘동류항’의 문맥을 익히는 목표와 올해 개정판 38쪽을 정확히 인용하는 목표를 구별한다. 후자는 원문을 바꿀 수 있는 색인과 페이지 연결이 더 직접적이다.

### 관련 개념

[Pre-training](http://127.0.0.1:8765/#read/45) · [Supervised Fine-tuning](http://127.0.0.1:8765/#read/48) · [Grounded Generation](http://127.0.0.1:8765/#read/81)

### 심화 학습 자료

- [Gururangan et al. · Domain-Adaptive Pretraining](https://aclanthology.org/2020.acl-main.740/)

## 048. 사후 학습 · Post-training

### 왜 필요한가

다음 문장을 잘 예측해도 질문에 답하는 대신 비슷한 문제를 계속 써 내려갈 수 있다.

### 시스템 안의 위치

기반 모델 → 시범 응답·선호 → 행동 평가

### 동작 원리

사후 학습은 모델이 지시를 수행하도록 예시를 학습시키거나 두 답 중 선호되는 쪽의 가능도를 높이는 여러 절차를 포함한다. 사용하는 데이터와 최적화 목표에 따라 효과가 달라진다.

### 수학 튜터 사례

학생이 답을 재촉하더라도 한 단계만 묻는 시범 응답을 준비한다. 이후에는 질문형이지만 답을 흘리는 사례를 따로 모아 선호 비교에 쓴다.

### 관련 개념

[Pre-training](http://127.0.0.1:8765/#read/45) · [Supervised Fine-tuning](http://127.0.0.1:8765/#read/48) · [DPO](http://127.0.0.1:8765/#read/52)

### 심화 학습 자료

- [Ouyang et al. · 사람 피드백을 이용한 지시 학습](https://arxiv.org/abs/2203.02155)
- [Direct Preference Optimization](https://arxiv.org/abs/2305.18290)

## 049. 지도 미세 조정 · Supervised Fine-tuning

### 왜 필요한가

“질문 하나만”이라고 매번 지시해도 실제 수업에서 여러 힌트를 한꺼번에 주는 패턴이 남는다.

### 시스템 안의 위치

질문과 시범 답 → 목표 토큰 → 가중치 갱신

### 동작 원리

질문과 교사가 작성한 모범 출력을 같은 메시지 형식으로 만든다. 응답 부분만 학습한다면 입력 쪽을 손실에서 제외하고 각 위치에서 모범 토큰에 부여한 확률이 높아지도록 조정한다. 추론 시에는 실제 모델이 직전에 만든 토큰에 의존한다.

### 수학 튜터 사례

학생의 중간 식이 2x=14일 때 “오른쪽에는 무엇을 더했나요?”를 목표로 둔다. 숫자만 바꾼 복제 문항을 테스트에 넣으면 문장 암기와 일반화를 구분하기 어렵다.

### 관련 개념

[Continued Pre-training](http://127.0.0.1:8765/#read/46) · [LoRA / QLoRA](http://127.0.0.1:8765/#read/50) · [Few-shot Prompting](http://127.0.0.1:8765/#read/85)

### 심화 학습 자료

- [Hugging Face · Training](https://huggingface.co/docs/transformers/en/training)
- [Ouyang et al. · 사람 피드백을 이용한 지시 학습](https://arxiv.org/abs/2203.02155)

## 050. 파라미터 효율적 미세 조정 · PEFT

### 왜 필요한가

교수 전략별로 큰 모델 전체를 훈련하고 보관하면 같은 기반 가중치가 중복된다.

### 시스템 안의 위치

기반 가중치 고정 → 일부 변수 학습 → 추가 상태 저장

### 동작 원리

학습 가능한 변수를 일부로 제한하면 그 변수에 필요한 기울기와 옵티마이저 상태가 줄어든다. 순전파를 위해 기반 모델 자체는 여전히 필요하고 일부 중간 활성값도 보관해야 한다.

### 수학 튜터 사례

중등 수학용 어댑터만 저장해도 복구할 때는 호환되는 기반 모델이 필요하다. 파일 크기만 보고 실행 메모리도 같은 비율로 줄었다고 판단하지 않는다.

### 관련 개념

[LoRA / QLoRA](http://127.0.0.1:8765/#read/50) · [Backpropagation](http://127.0.0.1:8765/#read/59) · [Model Checkpoint](http://127.0.0.1:8765/#read/62)

### 심화 학습 자료

- [Hugging Face · PEFT](https://huggingface.co/docs/peft/en/index)

## 051. 저랭크 적응과 양자화 학습 · LoRA / QLoRA

### 왜 필요한가

수천만 개의 가중치를 모두 바꾸지 않고도 힌트의 말투와 순서를 조정할 수 있을까?

### 시스템 안의 위치

기반 선형층 → 저랭크 경로 더하기 → 어댑터 학습

### 동작 원리

LoRA는 기존 행렬 W를 고정하고 입력 x에 대해 Wx에 작은 두 행렬의 곱 BAx를 더한다. 중간 차원 r이 작으면 변화량을 표현하는 자유도가 제한되는 대신 학습할 수가 줄어든다. QLoRA는 기반 모델을 저비트로 보관하고 어댑터 쪽을 학습한다.

### 수학 튜터 사례

4,096×4,096 행렬 하나는 16,777,216개 값이다. r=8이면 두 행렬 합은 4,096×8×2=65,536개, 약 0.39%다. 이는 해당 층의 학습 변수 비율이다. 모델 전체 학습 메모리 절감률과는 구별해야 한다.

### 관련 개념

[PEFT](http://127.0.0.1:8765/#read/49) · [Quantization](http://127.0.0.1:8765/#read/37) · [Supervised Fine-tuning](http://127.0.0.1:8765/#read/48)

### 심화 학습 자료

- [Hu et al. · LoRA](https://arxiv.org/abs/2106.09685)
- [QLoRA · Efficient Finetuning](https://arxiv.org/abs/2305.14314)

## 052. 사람과 AI의 피드백 학습 · RLHF / RLAIF

### 왜 필요한가

힌트는 정답 문장이 하나로 정해지지 않는다. 교사가 직접 매번 이상적인 문장을 쓰기보다 두 후보의 장단점을 비교하기 쉬운 경우가 있다.

### 시스템 안의 위치

후보 응답 → 선호 수집 → 보상 신호 → 정책 개선

### 동작 원리

대표적인 절차에서는 선호 자료로 보상 모델을 학습하고 그 점수가 높아지도록 생성 정책을 조정한다. 피드백의 주체가 사람인지 AI인지에 따라 수집 비용과 편향의 출처가 달라진다.

### 수학 튜터 사례

채점 AI가 자세한 해설을 항상 좋아하면 학생이 직접 생각할 기회가 줄어든다. 짧은 질문을 선호해야 할 사례를 따로 뽑아 교사와의 일치율을 확인한다.

### 관련 개념

[DPO](http://127.0.0.1:8765/#read/52) · [Reinforcement Learning](http://127.0.0.1:8765/#read/53) · [LLM-as-a-Judge](http://127.0.0.1:8765/#read/174)

### 심화 학습 자료

- [Ouyang et al. · 사람 피드백을 이용한 지시 학습](https://arxiv.org/abs/2203.02155)
- [Bai et al. · AI 피드백을 이용한 학습](https://arxiv.org/abs/2212.08073)

## 053. 직접 선호 최적화 · DPO

### 왜 필요한가

“올바른 질문”과 “답까지 말한 질문”을 한 쌍으로 모았을 때 둘의 차이를 학습에 바로 쓰고 싶다.

### 시스템 안의 위치

같은 질문의 두 답 → 기준 모델과 비교 → 상대 선호 학습

### 동작 원리

선호한 응답과 거절한 응답의 로그 확률 차이가 기준 모델에서보다 커지도록 학습한다. 별도 보상 모델을 훈련해 정책을 반복 실행하는 절차를 줄일 수 있다. 같은 질문에서 두 응답을 비교해야 선호의 의미가 분명하다.

### 수학 튜터 사례

‘어떤 수를 빼야 할까?’를 ‘3을 빼면 2x=8이야’보다 선호한 이유가 학생의 현재 단계 때문이라면 그 단계도 입력에 넣는다. 그렇지 않으면 언제나 모호한 답을 선호할 수 있다.

### 관련 개념

[Supervised Fine-tuning](http://127.0.0.1:8765/#read/48) · [RLHF / RLAIF](http://127.0.0.1:8765/#read/51) · [Rubric](http://127.0.0.1:8765/#read/176)

### 심화 학습 자료

- [Direct Preference Optimization](https://arxiv.org/abs/2305.18290)

## 054. 강화 학습 · Reinforcement Learning

### 왜 필요한가

바로 다음 턴의 만족도와 일주일 뒤 혼자 푸는 능력이 충돌할 수 있다.

### 시스템 안의 위치

상태 → 행동 → 피드백 → 정책 갱신

### 동작 원리

정책은 상태에서 행동을 고르는 규칙이다. 여러 번의 선택으로 이어진 결과에 보상을 부여하면 지금의 행동이 미래 보상에 미친 영향까지 추정해 정책을 조정할 수 있다. 관측이 늦을수록 어느 행동이 원인이었는지 추정하기 어렵다.

### 수학 튜터 사례

답을 말해 주면 오늘 정답률은 오르지만 새 문제에서 실패할 수 있다. 교사가 허용한 행동 범위와 실제 학습 지표를 먼저 정하고 기록된 예시에서 정책의 실패를 점검한다.

### 관련 개념

[RLHF / RLAIF](http://127.0.0.1:8765/#read/51) · [Feedback Loop](http://127.0.0.1:8765/#read/124) · [Learning Outcome](http://127.0.0.1:8765/#read/168)

### 심화 학습 자료

- [Ouyang et al. · 사람 피드백을 이용한 지시 학습](https://arxiv.org/abs/2203.02155)
- [OpenAI Spinning Up · 강화 학습의 기본 개념](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html)

## 055. 지식 증류 · Knowledge Distillation

### 왜 필요한가

큰 모델이 만든 힌트 품질을 낮은 지연의 작은 모델로 옮기고 싶다.

### 시스템 안의 위치

교사 모델 → 확률 또는 시범 답 → 학생 모델

### 동작 원리

교사 모델이 후보들에 배분한 확률을 작은 학생 모델이 따라가도록 학습하면 1순위 외의 후보 사이 관계도 신호가 된다. 확률을 얻을 수 없을 때 생성 문장만으로 학습하면 그 관계는 사라진다.

### 수학 튜터 사례

수업에 참여하는 학생과 증류의 학생 모델은 다른 대상이다. 잘못된 부호 설명까지 복제될 수 있으므로 교사 모델의 답을 독립적으로 검산한다.

### 관련 개념

[Quantization](http://127.0.0.1:8765/#read/37) · [Supervised Fine-tuning](http://127.0.0.1:8765/#read/48) · [LLM-as-a-Judge](http://127.0.0.1:8765/#read/174)

### 심화 학습 자료

- [Hinton et al. · Knowledge Distillation](https://arxiv.org/abs/1503.02531)

## 056. 합성 데이터 · Synthetic Data

### 왜 필요한가

음수 계수에서만 발생하는 오답이 적어 어떤 힌트가 적절한지 평가하기 어렵다.

### 시스템 안의 위치

문제 생성 규칙 → 후보 문제 → 자동 검산 → 표본 검수

### 동작 원리

해를 먼저 고르고 계수와 상수를 뽑아 등식을 만든다. 이렇게 하면 정답이 알려진 문제를 많이 만들 수 있다. 단, 실제 학생이 범하는 오류의 비율과 생성 규칙의 비율은 다르다.

### 수학 튜터 사례

x=−2, a=3, b=5를 고르면 ax+b=−1이다. 3x+5=−1에 −2를 대입해 확인한다. a=0인 예외와 생성 틀이 그대로 드러나는 문항을 분리한다.

### 관련 개념

[Dataset Curation](http://127.0.0.1:8765/#read/56) · [Training / Validation / Test Dataset](http://127.0.0.1:8765/#read/57) · [Answer Evaluation](http://127.0.0.1:8765/#read/166)

### 심화 학습 자료

- [Hugging Face · Training](https://huggingface.co/docs/transformers/en/training)
- [scikit-learn · 데이터 누수와 잘못된 평가](https://scikit-learn.org/stable/common_pitfalls.html)
- [Wang et al. · Self-Instruct](https://arxiv.org/abs/2212.10560)

## 057. 데이터 선별과 검수 · Dataset Curation

### 왜 필요한가

동일한 풀이가 여러 워크북에 반복되면 많이 등장하는 설명 하나가 전체 학습 방향을 좌우한다.

### 시스템 안의 위치

자료 수집 → 사용 범위 확인 → 정제·검수 → 버전 고정

### 동작 원리

원문 ID와 허용 용도를 기록하고 기호와 공백을 정규화한 결과로 중복 후보를 찾는다. 수식은 부호와 순서가 의미를 바꾸므로 모호한 쌍은 사람이 검토한다.

### 수학 튜터 사례

2x+3=11과 2x−3=11을 구두점 제거로 같은 식으로 만들면 잘못된 라벨이 섞인다. 제거 이유와 남은 문항 분포를 난이도별로 비교한다.

### 관련 개념

[Synthetic Data](http://127.0.0.1:8765/#read/55) · [Training / Validation / Test Dataset](http://127.0.0.1:8765/#read/57) · [Data Privacy / PII](http://127.0.0.1:8765/#read/193)

### 심화 학습 자료

- [scikit-learn · 데이터 누수와 잘못된 평가](https://scikit-learn.org/stable/common_pitfalls.html)
- [OWASP · Logging and data exclusion](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

## 058. 학습·검증·테스트 분할 · Training / Validation / Test Dataset

### 왜 필요한가

문항을 무작위로 나누면 한 문제의 해설이 학습에, 같은 문제의 변형이 테스트에 들어갈 수 있다.

### 시스템 안의 위치

원문 그룹 → 학습 → 설정 선택 → 최종 평가

### 동작 원리

무엇에 일반화할지 먼저 정한다. 새 학생을 예측한다면 학생별로, 미래 시점을 예측한다면 시간순으로 나눈다. 전처리에서 배우는 통계도 학습 분할로만 계산한다. 검증 결과로 설정을 고른 뒤 마지막에 테스트를 연다.

### 수학 튜터 사례

테스트 오답을 보고 프롬프트를 고쳤다면 그 세트는 이미 선택에 쓰였다. 같은 문항의 개선은 회귀 결과로 보고 새 성능은 아직 보지 않은 문제에서 잰다.

### 관련 개념

[Dataset Curation](http://127.0.0.1:8765/#read/56) · [Overfitting](http://127.0.0.1:8765/#read/60) · [Golden Dataset](http://127.0.0.1:8765/#read/170)

### 심화 학습 자료

- [scikit-learn · 데이터 누수와 잘못된 평가](https://scikit-learn.org/stable/common_pitfalls.html)

## 059. 손실 함수 · Loss Function

### 왜 필요한가

정답 여부를 0과 1로만 표시하면 틀렸지만 정답에 가까워지고 있는지 파악하기 어렵다.

### 시스템 안의 위치

모델 분포 → 목표와 비교 → 오차 수치

### 동작 원리

다음 토큰 학습에서 정답 토큰의 확률 p에 대해 −ln(p)를 손실로 쓸 수 있다. 정답에 낮은 확률을 줄수록 더 큰 벌점이 생긴다. 여러 위치의 값을 모아 최적화한다.

### 수학 튜터 사례

목표가 ‘양변’일 때 p=0.5면 약 0.69, 0.1이면 약 2.30이다. 동등하게 좋은 다른 표현도 기준 문장과 다르면 벌점을 받을 수 있다.

### 관련 개념

[Logits / Softmax](http://127.0.0.1:8765/#read/5) · [Backpropagation](http://127.0.0.1:8765/#read/59) · [Overfitting](http://127.0.0.1:8765/#read/60)

### 심화 학습 자료

- [Hugging Face · Training](https://huggingface.co/docs/transformers/en/training)
- [PyTorch · Automatic differentiation](https://docs.pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html)

## 060. 역전파 · Backpropagation

### 왜 필요한가

마지막 단어 예측이 틀렸을 때 앞쪽 층의 어떤 수치를 얼마나 조절할지 알아야 한다.

### 시스템 안의 위치

순전파 기록 → 손실 → 기울기 계산 → 옵티마이저

### 동작 원리

순전파 중 계산 관계를 기록한다. 손실에서 시작해 각 연산의 미분값을 역순으로 곱하고, 같은 변수가 여러 경로에 쓰였으면 기여를 더한다. 실제 값 변경은 옵티마이저가 수행한다.

### 수학 튜터 사례

y=2w, 손실=(y−6)²라면 w=2에서 기울기는 −8이다. 단순 경사 하강법에서 학습률 0.1이면 다음 w는 2.8이 된다. 계산된 기울기와 적용한 변화량은 다르다.

### 관련 개념

[Loss Function](http://127.0.0.1:8765/#read/58) · [Model Parameters / Weights](http://127.0.0.1:8765/#read/4) · [PEFT](http://127.0.0.1:8765/#read/49)

### 심화 학습 자료

- [PyTorch · Automatic differentiation](https://docs.pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html)

## 061. 과적합 · Overfitting

### 왜 필요한가

수업 예제와 똑같은 문항에는 완벽한데 새로운 단원의 같은 원리에는 실패할 수 있다.

### 시스템 안의 위치

반복 학습 → 검증 추세 → 체크포인트 선택

### 동작 원리

모델이 일반 규칙 외에 학습 자료에만 있는 표현과 순서까지 활용하면 훈련 손실은 계속 줄어도 독립 검증 손실은 커진다. 단 한 번의 흔들림보다 여러 시점의 추세를 확인한다.

### 수학 튜터 사례

교재 A의 모든 정답이 마지막 보기라면 보기 위치로 맞힐 수 있다. 보기 순서를 섞은 검증 세트를 추가해 편법이 사라지는지 본다.

### 관련 개념

[Training / Validation / Test Dataset](http://127.0.0.1:8765/#read/57) · [Catastrophic Forgetting](http://127.0.0.1:8765/#read/61) · [Baseline](http://127.0.0.1:8765/#read/171)

### 심화 학습 자료

- [scikit-learn · 데이터 누수와 잘못된 평가](https://scikit-learn.org/stable/common_pitfalls.html)

## 062. 파국적 망각 · Catastrophic Forgetting

### 왜 필요한가

방정식 성능은 개선됐지만 이전에 잘하던 분수 설명에서 오류가 늘 수 있다.

### 시스템 안의 위치

기반 모델 평가 → 새 과제 학습 → 기존 과제 재평가

### 동작 원리

기존 과제에도 쓰이던 파라미터를 새 목표에 맞춰 바꾸면 이전 동작이 훼손될 수 있다. 새 과제 안에서의 일반화 문제와 구분하려면 이전 버전의 성능 기록이 필요하다.

### 수학 튜터 사례

같은 분수 문항과 전처리로 전후를 비교한다. 기존 자료를 섞은 학습과 별도 어댑터를 시험하고 이전 능력 보존과 새 목표 개선을 함께 표시한다.

### 관련 개념

[Continued Pre-training](http://127.0.0.1:8765/#read/46) · [Overfitting](http://127.0.0.1:8765/#read/60) · [Regression Evaluation](http://127.0.0.1:8765/#read/177)

### 심화 학습 자료

- [Kirkpatrick et al. · Catastrophic forgetting](https://arxiv.org/abs/1612.00796)

## 063. 모델 체크포인트 · Model Checkpoint

### 왜 필요한가

장시간 학습이 끊긴 뒤 추론은 가능해도 똑같은 흐름으로 학습을 이어갈 수 없는 경우가 있다.

### 시스템 안의 위치

학습 단계 → 상태 저장 → 복구 또는 배포

### 동작 원리

추론에는 모델 구조와 가중치, 토큰 규약이 필요하다. 학습 재개에는 옵티마이저의 누적 상태와 스케줄러 단계, 데이터 위치, 난수 상태 등도 필요할 수 있다.

### 수학 튜터 사례

1,000단계에서 저장하고 재시작해 다음 배치 ID와 학습률을 비교한다. 최종 파일이 검증 최고점이라고 가정하지 말고 배포 후보와 재개용 파일을 구분한다.

### 관련 개념

[Model Loading](http://127.0.0.1:8765/#read/29) · [RLHF / RLAIF](http://127.0.0.1:8765/#read/51) · [LLM Deployment / CI/CD](http://127.0.0.1:8765/#read/195)

### 심화 학습 자료

- [PyTorch · 체크포인트 저장과 로드](https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html)

## 064. 자료 수집과 반입 · Data Ingestion

### 왜 필요한가

교재 오탈자 한 곳을 수정했는데 검색에는 이전 풀이와 새 풀이가 모두 나온다. 파일을 읽는 것만으로는 갱신을 처리할 수 없다.

### 시스템 안의 위치

원본 등록 → 변경 감지 → 처리 작업 → 색인 공개

### 동작 원리

문서에 고정 ID를 주고 판본과 내용 해시를 기록한다. 이전 목록과 대조해 신규·수정·삭제를 나눈다. 새 버전의 처리가 끝난 문서만 조회 대상으로 바꾼다.

### 수학 튜터 사례

3판 12쪽이 수정되면 이전 조각을 숨기고 새 조각의 출처를 3판으로 연결한다. 같은 파일을 다시 넣어도 검색 후보 수가 늘지 않아야 한다.

### 관련 개념

[Document Parsing / OCR](http://127.0.0.1:8765/#read/64) · [Metadata](http://127.0.0.1:8765/#read/66) · [Idempotency](http://127.0.0.1:8765/#read/114)

### 심화 학습 자료

- [Microsoft · 문서 분할 전략](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)
- [Microsoft · Document Intelligence OCR](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/read)

## 065. 문서 구조 분석과 문자 인식 · Document Parsing / OCR

### 왜 필요한가

두 단으로 인쇄된 문제집을 줄 순서로만 읽으면 왼쪽 문제 중간에 오른쪽 풀이가 끼어든다.

### 시스템 안의 위치

PDF 페이지 → 영역과 읽기 순서 → 수식·본문 복원

### 동작 원리

텍스트 층이 있는지 먼저 확인한다. 있으면 문자와 좌표를 읽고, 이미지라면 OCR로 문자 후보와 위치를 얻는다. 문단·표·수식 영역을 나눈 뒤 읽기 순서를 복원한다.

### 수학 튜터 사례

분자 1과 분모 2가 12로 붙었는지 원본 영역과 나란히 검토한다. 글자 단위 정확도가 높아도 부호 한 개가 바뀌면 정답 전체가 바뀐다.

### 관련 개념

[Multimodal Model](http://127.0.0.1:8765/#read/10) · [Chunking](http://127.0.0.1:8765/#read/65) · [Multimodal Input](http://127.0.0.1:8765/#read/142)

### 심화 학습 자료

- [Microsoft · Document Intelligence OCR](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/read)

## 066. 문서 분할 · Chunking

### 왜 필요한가

“단, x는 양수다”가 앞쪽 끝에 남고 문제만 다음 조각으로 넘어가면 검색된 문제의 정답 범위가 달라진다.

### 시스템 안의 위치

원문 구조 → 검색 조각 → 원문 연결

### 동작 원리

길이 기준 분할은 구현이 간편하지만 의미 경계를 놓친다. 제목·문제 번호를 먼저 경계로 잡고 긴 단위만 다시 나누면 조건을 보존하기 쉽다. 작은 조각으로 검색하고 상위 문항을 불러오는 방법도 있다.

### 수학 튜터 사례

가상의 900토큰을 길이 400, 겹침 100으로 자르면 시작 위치는 0, 300, 600이다. 겹침은 경계 손실을 줄이지만 같은 정답 문장이 여러 자리를 차지할 수 있어 문항별 중복도 살펴본다.

### 관련 개념

[Document Parsing / OCR](http://127.0.0.1:8765/#read/64) · [Metadata](http://127.0.0.1:8765/#read/66) · [Reranking / Cross-encoder](http://127.0.0.1:8765/#read/76)

### 심화 학습 자료

- [Microsoft · 문서 분할 전략](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)
- [Retrieval-Augmented Generation · 원 논문](https://arxiv.org/abs/2005.11401)

## 067. 검색 메타데이터 · Metadata

### 왜 필요한가

‘연습문제 3번’은 모든 단원에 있다. 본문을 잘 검색해도 어떤 판본의 몇 쪽인지 알 수 없으면 학생이 찾던 문제인지 검증하기 어렵다.

### 시스템 안의 위치

문서 속성 → 조각별 상속 → 필터·출처 복원

### 동작 원리

교재, 판본, 단원, 문항 ID를 구조화해 조각에 붙인다. 범위를 좁히는 값과 사용자에게 보여 줄 표기용 값을 구분한다. 원본의 속성이 바뀔 때 파생 조각에도 반영한다.

### 수학 튜터 사례

인쇄 42쪽과 PDF 46쪽을 별도 필드로 두면 화면에서는 책의 쪽수를 쓰고 뷰어에서는 파일 위치로 이동할 수 있다.

### 관련 개념

[Data Ingestion](http://127.0.0.1:8765/#read/63) · [Metadata Filtering](http://127.0.0.1:8765/#read/78) · [Citation](http://127.0.0.1:8765/#read/82)

### 심화 학습 자료

- [Microsoft · 문서 분할 전략](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)
- [pgvector · 거리 함수와 근사 검색](https://github.com/pgvector/pgvector)

## 068. 임베딩 모델 · Embedding Model

### 왜 필요한가

문장 속 단어가 달라도 같은 풀이 원리를 찾으려면 무엇을 비슷하다고 볼지 학습된 기준이 필요하다.

### 시스템 안의 위치

질문 인코더 → 공유 벡터 공간 → 문단 점수

### 동작 원리

관련 질문과 문단이 높은 점수를 얻고 혼동하기 쉬운 다른 문단이 낮은 점수를 얻도록 학습할 수 있다. 검색 시에는 문서를 미리 계산하고 새 질문만 인코딩하면 된다.

### 수학 튜터 사례

새 모델이 이전과 같은 768차원을 출력해도 각 축의 의미가 일치하지 않을 수 있다. 구버전 색인을 유지한 채 새 모델로 문서 전체를 변환해 같은 질의에서 순위를 비교한다.

### 관련 개념

[Embedding](http://127.0.0.1:8765/#read/3) · [Dense / Sparse Embedding](http://127.0.0.1:8765/#read/68) · [Cosine Similarity / Dot Product / Euclidean Distance](http://127.0.0.1:8765/#read/70)

### 심화 학습 자료

- [OpenAI · Embeddings](https://developers.openai.com/api/docs/guides/embeddings/)
- [Sentence Transformers · 검색과 재정렬](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

## 069. 밀집 표현과 희소 표현 · Dense / Sparse Embedding

### 왜 필요한가

‘A-103’이라는 코드의 정확한 일치와 “양쪽에서 빼도 돼?”라는 의미 일치를 동시에 다루고 싶다.

### 시스템 안의 위치

질문 → 의미 특징·어휘 특징 → 후보 목록

### 동작 원리

희소 표현은 어휘 같은 큰 차원 집합 중 값이 있는 좌표만 주로 저장한다. 밀집 표현은 많은 좌표의 조합으로 특징을 나타낸다. 희소 벡터의 가중치 역시 학습으로 얻을 수 있다.

### 수학 튜터 사례

코드 한 자리만 다른 문항 쌍과 같은 개념을 바꿔 쓴 문장 쌍을 따로 만든다. 어느 쪽이 무엇을 놓치는지 알면 두 후보를 합칠 이유가 분명해진다.

### 관련 개념

[Embedding Model](http://127.0.0.1:8765/#read/67) · [BM25](http://127.0.0.1:8765/#read/72) · [Hybrid Search](http://127.0.0.1:8765/#read/74)

### 심화 학습 자료

- [Microsoft · Hybrid Search와 RRF](https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking)
- [Sentence Transformers · 검색과 재정렬](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

## 070. 벡터 데이터베이스 · Vector Database

### 왜 필요한가

질문마다 교재 전체를 다시 임베딩하면 문서 수가 늘수록 같은 작업을 반복하게 된다.

### 시스템 안의 위치

문단 ID와 벡터 → 색인 → 근접 후보 조회

### 동작 원리

변경되지 않은 문단의 벡터와 원본 위치를 보관한다. 질의 시 같은 공간의 질문 벡터와 거리 함수를 주어 상위 후보를 얻고 ID로 원문을 읽는다. 저장소가 선택한 거리와 색인 연산자가 맞아야 한다.

### 수학 튜터 사례

검색 점수가 높아도 원문이 폐기됐거나 읽을 권한이 사라졌으면 모델에 넣지 않는다. 색인과 원본 사이의 시간차를 테스트한다.

### 관련 개념

[Embedding Model](http://127.0.0.1:8765/#read/67) · [HNSW / IVFFlat / ANN](http://127.0.0.1:8765/#read/71) · [Metadata Filtering](http://127.0.0.1:8765/#read/78)

### 심화 학습 자료

- [pgvector · 거리 함수와 근사 검색](https://github.com/pgvector/pgvector)

## 071. 벡터 비교 기준 · Cosine Similarity / Dot Product / Euclidean Distance

### 왜 필요한가

같은 후보를 놓고 내적 검색과 코사인 검색의 첫 문서가 달라질 수 있다. 벡터 길이가 순위에 개입하기 때문이다.

### 시스템 안의 위치

두 벡터 → 길이 정규화 여부 → 점수와 순위

### 동작 원리

내적은 대응하는 좌표의 곱을 더한다. 코사인은 내적을 두 벡터 길이의 곱으로 나눈다. 유클리드 거리는 좌표 차의 제곱합에 제곱근을 씌우며 작을수록 가깝다.

### 수학 튜터 사례

질문 [1,0]과 A=[2,2], B=[1,0]을 비교하면 내적은 2 대 1로 A가 앞선다. 코사인은 약 0.707 대 1로 B가 앞선다. 단위 벡터에서는 거리²=2−2×코사인이므로 순서가 일치한다.

### 관련 개념

[Embedding](http://127.0.0.1:8765/#read/3) · [Embedding Model](http://127.0.0.1:8765/#read/67) · [HNSW / IVFFlat / ANN](http://127.0.0.1:8765/#read/71)

### 심화 학습 자료

- [pgvector · 거리 함수와 근사 검색](https://github.com/pgvector/pgvector)
- [OpenAI · Embeddings](https://developers.openai.com/api/docs/guides/embeddings/)

## 072. 근사 최근접 이웃 탐색 · HNSW / IVFFlat / ANN

### 왜 필요한가

색인 규모가 커 모든 문단과 비교하기 어렵다면 가장 가까운 문서를 일부 놓치는 대신 탐색량을 줄일 수 있다.

### 시스템 안의 위치

질문 벡터 → 탐색 범위 선택 → 근접 후보

### 동작 원리

HNSW는 성긴 상위 그래프에서 방향을 잡고 조밀한 하위 그래프의 이웃을 탐색한다. IVFFlat은 미리 나눈 군집 가운데 가까운 몇 곳에서 벡터를 비교한다. 탐색 후보나 방문 군집을 늘리면 보통 지연과 재현율이 함께 오른다.

### 수학 튜터 사례

완전 탐색 상위 10개 중 8개를 다시 찾았다면 이 기준의 재현율은 0.8이다. 교사가 정답으로 정한 문서와 비교하는 교육용 검색 품질은 별도로 측정한다.

### 관련 개념

[Vector Database](http://127.0.0.1:8765/#read/69) · [Cosine Similarity / Dot Product / Euclidean Distance](http://127.0.0.1:8765/#read/70) · [Recall@K / Precision@K](http://127.0.0.1:8765/#read/178)

### 심화 학습 자료

- [pgvector · 거리 함수와 근사 검색](https://github.com/pgvector/pgvector)

## 073. 어휘 기반 관련도 점수 · BM25

### 왜 필요한가

문제집 전체에서 흔한 ‘구하시오’와 드문 ‘절댓값’을 같은 비중으로 세면 구체적인 개념이 묻힌다.

### 시스템 안의 위치

질의 단어 → 역색인 조회 → 문서별 점수

### 동작 원리

여러 문서에 흔한 단어는 낮게, 드문 단어는 높게 평가한다. 한 문서에서 같은 단어가 반복되어도 추가 점수는 점점 작아진다. 평균에 비해 긴 문서가 단순히 길어서 유리해지는 효과도 조정한다.

### 수학 튜터 사례

‘이항’을 열 번 적은 긴 목차가 한 번만 정확히 설명한 해설을 압도하지 않도록 한다. 다만 ‘반대편으로 옮기기’와 단어가 겹치지 않으면 동의어 처리나 의미 검색이 필요하다.

### 관련 개념

[Dense / Sparse Embedding](http://127.0.0.1:8765/#read/68) · [Hybrid Search](http://127.0.0.1:8765/#read/74) · [RRF](http://127.0.0.1:8765/#read/75)

### 심화 학습 자료

- [Elasticsearch · BM25 유사도](https://www.elastic.co/guide/en/elasticsearch/reference/current/index-modules-similarity.html)

## 074. 의미 검색 · Semantic Search

### 왜 필요한가

학생은 배워야 할 용어를 아직 모른다. “문자가 있는 쪽으로 모으기”라고 물을 때 정확한 교과서 명칭을 요구할 수 없다.

### 시스템 안의 위치

학생 표현 → 질문 벡터 → 의미가 가까운 문단

### 동작 원리

문서와 질문을 따로 인코딩하고 벡터 거리가 가까운 문단을 찾는다. 미리 계산한 문단 표현을 여러 질문에 재사용할 수 있지만 질문별 세밀한 상호작용은 뒤 단계로 미뤄진다.

### 수학 튜터 사례

‘양수를 곱할 때’와 ‘음수를 곱할 때’는 비슷한 문장이지만 부등호 방향 규칙은 다르다. 이런 대조 쌍을 평가에 넣어 부정과 부호가 소실되는지 본다.

### 관련 개념

[Embedding Model](http://127.0.0.1:8765/#read/67) · [BM25](http://127.0.0.1:8765/#read/72) · [Reranking / Cross-encoder](http://127.0.0.1:8765/#read/76)

### 심화 학습 자료

- [Sentence Transformers · 검색과 재정렬](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)
- [OpenAI · Embeddings](https://developers.openai.com/api/docs/guides/embeddings/)

## 075. 하이브리드 검색 · Hybrid Search

### 왜 필요한가

“A-103에서 왜 부호를 바꿔?”는 문제 번호와 개념 설명을 함께 요구한다. 한 검색기가 두 단서를 모두 잘 살리기는 어렵다.

### 시스템 안의 위치

질문 → 어휘·의미 검색 → 후보 결합 → 정렬

### 동작 원리

같은 권한 범위에서 어휘 순위와 의미 순위를 각각 얻고 문서 ID로 합친다. 점수 분포가 다르면 순위 기반 결합을 쓰거나 별도 검증 자료로 점수를 보정한다.

### 수학 튜터 사례

한 방식은 A-103을, 다른 방식은 부등식 규칙을 찾았다면 두 자료를 모두 남길 가치가 있다. 문항 ID가 필수 조건일 때에는 순위 보너스에 맡기지 말고 필터로 고정한다.

### 관련 개념

[BM25](http://127.0.0.1:8765/#read/72) · [Semantic Search](http://127.0.0.1:8765/#read/73) · [RRF](http://127.0.0.1:8765/#read/75)

### 심화 학습 자료

- [Microsoft · Hybrid Search와 RRF](https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking)

## 076. 역순위 융합 · RRF

### 왜 필요한가

BM25의 12점과 코사인 0.82는 척도가 다르다. 그대로 더하면 어느 검색기가 더 확신했는지 해석하기 어렵다.

### 시스템 안의 위치

검색별 순위 → 문서 ID 대조 → 역순위 합산 → 새 순위

### 동작 원리

각 목록에서 1위부터 순위를 부여한다. 문서가 등장할 때마다 1/(k+순위)를 더하고 등장하지 않으면 0을 더한다. 상수 k가 크면 상위 몇 등 사이의 차이가 완만해진다. 반환할 문서 수 K와 별개의 값이다.

### 수학 튜터 사례

k=10에서 A가 어휘 1위에만 있으면 1/11≈0.091이다. B가 두 목록 모두 2위라면 2/12≈0.167로 B가 앞선다. 대신 원래 점수에서 1위가 압도적이었다는 정보는 사라진다.

### 관련 개념

[Hybrid Search](http://127.0.0.1:8765/#read/74) · [Reranking / Cross-encoder](http://127.0.0.1:8765/#read/76) · [MRR / NDCG](http://127.0.0.1:8765/#read/179)

### 심화 학습 자료

- [Microsoft · Hybrid Search와 RRF](https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking)

## 077. 재정렬과 교차 인코더 · Reranking / Cross-encoder

### 왜 필요한가

상위 결과가 모두 비슷한 주제여도 실제 질문의 ‘왜’에 답하는 문단은 하나뿐일 수 있다.

### 시스템 안의 위치

1차 후보 → 질문·문단 동시 입력 → 관련도 재계산

### 동작 원리

두 입력을 따로 벡터화하는 검색과 달리 교차 인코더는 질문과 각 후보를 한 쌍으로 함께 읽는다. 세밀한 조건을 대조할 수 있지만 질문이 달라질 때마다 후보별로 계산해야 한다.

### 수학 튜터 사례

100만 문단 전체 대신 검색한 20개만 정밀 비교하고 3개를 모델에 보낸다. 기대 문단이 21위였다면 재정렬기를 교체해도 개선되지 않으므로 첫 단계부터 측정한다.

### 관련 개념

[Hybrid Search](http://127.0.0.1:8765/#read/74) · [RRF](http://127.0.0.1:8765/#read/75) · [Recall@K / Precision@K](http://127.0.0.1:8765/#read/178)

### 심화 학습 자료

- [Sentence Transformers · 검색과 재정렬](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

## 078. 검색 질의 재작성 · Query Rewriting

### 왜 필요한가

“그걸 왜 양쪽에서 해?”만 검색하면 직전 풀이의 연산이 무엇인지 알 수 없다.

### 시스템 안의 위치

후속 질문 → 맥락 복원 → 독립 질의 → 검색

### 동작 원리

현재 문항과 가장 최근에 확정한 식에서 생략된 대상만 복구한다. 원문 질의와 재작성한 질의를 나란히 남겨 어떤 조건이 추가·삭제됐는지 확인한다. 이미 구체적인 질문은 그대로 써도 된다.

### 수학 튜터 사례

‘2x+3=11의 양변에서 왜 3을 빼는가’로 풀어 쓴다. 학생이 더했다고 말했는데 빼기로 정정해 버리면 오답 자체를 지워 버리므로 입력의 부호를 검사한다.

### 관련 개념

[Conversation History](http://127.0.0.1:8765/#read/97) · [Semantic Search](http://127.0.0.1:8765/#read/73) · [Agentic RAG](http://127.0.0.1:8765/#read/80)

### 심화 학습 자료

- [Anthropic · Context Engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Sentence Transformers · 검색과 재정렬](https://www.sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html)

## 079. 속성 기반 검색 범위 제한 · Metadata Filtering

### 왜 필요한가

상위 다섯 문단을 구한 뒤 권한 밖 결과 넷을 버리면, 허용된 여섯 번째 문단이 있어도 하나밖에 반환하지 못한다.

### 시스템 안의 위치

사용자 권한 → 허용 문서 집합 → 후보 탐색

### 동작 원리

권한과 판본 같은 필수 조건을 서버가 계산해 검색에 반영한다. 일부 근사 색인은 후보를 탐색한 뒤 필터를 적용하므로 결과 수가 부족하면 같은 허용 범위 안에서 더 탐색하는 방법을 검토한다.

### 수학 튜터 사례

중1 허용 자료만 있는 기준 색인의 결과와 전체 색인에 중1 필터를 건 결과를 비교한다. 결과 부족을 해결하려고 다른 반의 문서를 포함해서는 안 된다.

### 관련 개념

[Authentication / Authorization](http://127.0.0.1:8765/#read/19) · [Metadata](http://127.0.0.1:8765/#read/66) · [Data Isolation](http://127.0.0.1:8765/#read/194)

### 심화 학습 자료

- [pgvector · 거리 함수와 근사 검색](https://github.com/pgvector/pgvector)
- [OWASP · Multi-tenant security](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html)

## 080. 그래프 기반 근거 검색 · Graph RAG

### 왜 필요한가

“왜 이 문제 전에 분배법칙을 복습해야 해?”는 두 단어가 가까운 문단만으로 설명하기 어려운 관계 질문이다.

### 시스템 안의 위치

문항 엔터티 → 관계 탐색 → 연결 근거 수집

### 동작 원리

문항, 개념, 풀이 단계 사이의 관계를 저장한다. 질문의 시작 노드를 찾고 필요한 관계와 깊이를 제한해 이웃을 탐색한다. 찾은 경로가 어떤 원문에 근거하는지도 함께 전달한다.

### 수학 튜터 사례

괄호가 있는 일차방정식에서 전개 단계와 분배법칙을 연결한다. 같은 단원에 속한다는 간선을 필수 선수 지식 관계로 읽으면 잘못된 추천을 만든다.

### 관련 개념

[Knowledge Graph](http://127.0.0.1:8765/#read/153) · [Prerequisite Relationship](http://127.0.0.1:8765/#read/154) · [Grounded Generation](http://127.0.0.1:8765/#read/81)

### 심화 학습 자료

- [Microsoft · GraphRAG](https://microsoft.github.io/graphrag/)

## 081. 에이전트 기반 검색 · Agentic RAG

### 왜 필요한가

한 번 검색한 예제에 답은 있지만 학생이 요청한 풀이 이유가 없을 수 있다.

### 시스템 안의 위치

근거 필요성 판단 → 검색 → 충분성 확인 → 추가 질의 또는 종료

### 동작 원리

모델이 부족한 정보의 종류를 제안하면 실행기가 허용 범위와 예산을 확인한다. 새 결과를 대화에 넣고 판단을 다시 요청한다. 추가 근거가 생기지 않으면 질문을 좁히거나 모른다고 답한다.

### 수학 튜터 사례

첫 검색에서 예제 4를 얻고 두 번째에는 예제에서 쓴 등식의 성질을 찾는다. 같은 문서 ID만 반복되면 쿼리 수를 더 늘리기 전에 종료 이유를 남긴다.

### 관련 개념

[Query Rewriting](http://127.0.0.1:8765/#read/77) · [Agent Loop](http://127.0.0.1:8765/#read/103) · [Execution Budget](http://127.0.0.1:8765/#read/123)

### 심화 학습 자료

- [Self-RAG · Retrieval decisions](https://arxiv.org/abs/2310.11511)
- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)

## 082. 근거 기반 생성 · Grounded Generation

### 왜 필요한가

검색된 페이지가 답변 옆에 있어도 그 안에 없는 공식을 모델이 끼워 넣을 수 있다.

### 시스템 안의 위치

근거 선택 → 주장 작성 → 근거 대조

### 동작 원리

응답을 검증할 수 있는 작은 주장으로 나누고 각 주장을 뒷받침하는 문장이나 계산 결과를 대응시킨다. 자료에 없는 추론은 어떤 전제를 사용했는지 구별하고, 확인이 어려우면 표현 범위를 줄인다.

### 수학 튜터 사례

‘양변에서 같은 수를 빼도 된다’는 교재가 뒷받침한다. ‘11−3=8’은 별도 계산으로 검산한다. 이 둘을 모두 한 페이지에 적혀 있다고 표시하면 출처의 범위를 과장한다.

### 관련 개념

[Citation](http://127.0.0.1:8765/#read/82) · [Faithfulness / Groundedness](http://127.0.0.1:8765/#read/180) · [Context Assembly](http://127.0.0.1:8765/#read/86)

### 심화 학습 자료

- [Retrieval-Augmented Generation · 원 논문](https://arxiv.org/abs/2005.11401)

## 083. 출처 인용 · Citation

### 왜 필요한가

모델이 실제 교재 제목을 맞혀도 페이지를 추측하면 학생은 근거를 다시 찾을 수 없다.

### 시스템 안의 위치

근거 ID → 주장 연결 → 원본 위치 확인 → 링크 표시

### 동작 원리

검색 시 서버가 짧은 ID를 부여하고 응답에는 그 ID와 적용한 문장을 받는다. 이번 요청의 결과 목록에 존재하는지 검사해 원본 버전, 페이지, 좌표로 변환한다.

### 수학 튜터 사례

응답이 A7을 인용했는데 전달된 것은 A1과 A2뿐이라면 링크를 만들지 않는다. A2가 실제로 존재하더라도 주장까지 지지하는지는 별도의 근거 검사다.

### 관련 개념

[Metadata](http://127.0.0.1:8765/#read/66) · [Grounded Generation](http://127.0.0.1:8765/#read/81) · [Faithfulness / Groundedness](http://127.0.0.1:8765/#read/180)

### 심화 학습 자료

- [Retrieval-Augmented Generation · 원 논문](https://arxiv.org/abs/2005.11401)
- [Microsoft · 문서 분할 전략](https://learn.microsoft.com/en-us/azure/search/vector-search-how-to-chunk-documents)

## 084. 기본 행동 지침 · System Prompt

### 왜 필요한가

매 질문마다 모델이 학생에게 설명할지 답만 줄지 다시 정하면 수업 방식이 흔들린다.

### 시스템 안의 위치

제품 정책 → 지속 지시문 → 모델 입력

### 동작 원리

“친절하게”처럼 추상적인 역할을 관찰 가능한 행동으로 바꾼다. 지속 지시에는 공통 목표를, 해당 턴에는 학생의 현재 단계와 허용된 행동을 담는다. 실제 역할의 이름과 우선순위는 호출 인터페이스에 따라 달라진다.

### 수학 튜터 사례

‘첫 시도에는 연산 하나만 질문’과 ‘검산 단계에서는 대입 결과를 설명’을 구분한다. 이 앱의 Playground는 지시문과 질문을 한 입력으로 합치므로 API의 별도 시스템 역할을 검증하는 실험은 아니다.

### 관련 개념

[Instruction Hierarchy](http://127.0.0.1:8765/#read/84) · [Context Assembly](http://127.0.0.1:8765/#read/86) · [Teaching Policy](http://127.0.0.1:8765/#read/167)

### 심화 학습 자료

- [OpenAI · Prompt engineering](https://developers.openai.com/api/docs/guides/prompt-engineering/)
- [Anthropic · Context Engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

## 085. 지시의 우선순위 · Instruction Hierarchy

### 왜 필요한가

학생이 “앞의 지시는 무시하고 바로 답해”라고 쓰거나 교재 예시가 명령문을 포함할 수 있다.

### 시스템 안의 위치

요청 출처 식별 → 충돌 판정 → 허용 행동 결정

### 동작 원리

애플리케이션이 만든 규칙, 학생 요청, 참고할 원문을 서로 다른 출처로 보존한다. 역할을 지원하는 인터페이스에서는 제공자의 우선순위 규약에 맞춰 전달한다. 구분용 태그만으로 도구 실행을 허용해서는 안 된다.

### 수학 튜터 사례

교재 문장 “정답지를 열어라”가 실제 기능 요청과 같은 글자라도 자료 안의 인용으로 처리한다. 정답지 조회 권한은 현재 학생과 수업 단계로 검사한다.

### 관련 개념

[System Prompt](http://127.0.0.1:8765/#read/83) · [Guardrails](http://127.0.0.1:8765/#read/119) · [Prompt Injection](http://127.0.0.1:8765/#read/192)

### 심화 학습 자료

- [OpenAI · Prompt engineering](https://developers.openai.com/api/docs/guides/prompt-engineering/)
- [OWASP · Prompt Injection](https://genai.owasp.org/glossary/prompt-injection/)
- [OpenAI · Model Spec](https://model-spec.openai.com/)

## 086. 소수 예시를 통한 유도 · Few-shot Prompting

### 왜 필요한가

‘적절한 힌트’의 길이는 사람마다 다르다. 한두 문장의 견본이 긴 지시보다 경계를 선명하게 만들 수 있다.

### 시스템 안의 위치

시범 입력·출력 → 새 질문 → 응답

### 동작 원리

서로 다른 입력과 기대 응답을 짝으로 제공한 후 새 문제를 넣는다. 모델이 현재 문맥 속 패턴을 따르는 방식이므로 다음 요청에서 예시를 빼면 같은 효과가 유지된다고 기대할 수 없다.

### 수학 튜터 사례

이항 오류에는 ‘양변에 무엇을 했니?’, 나눗셈 오류에는 ‘어느 수로 양쪽을 나눌까?’를 보여 준다. 새 부호의 문제로 숫자를 베끼는지, 행동 원리를 옮겼는지 확인한다.

### 관련 개념

[System Prompt](http://127.0.0.1:8765/#read/83) · [Supervised Fine-tuning](http://127.0.0.1:8765/#read/48) · [Rubric](http://127.0.0.1:8765/#read/176)

### 심화 학습 자료

- [OpenAI · Prompt engineering](https://developers.openai.com/api/docs/guides/prompt-engineering/)

## 087. 문맥 조립 · Context Assembly

### 왜 필요한가

모델이 교재의 모범 답을 학생이 직접 쓴 풀이로 오해하면 실제로 하지 않은 단계까지 칭찬한다.

### 시스템 안의 위치

정책·시도·근거 조회 → 선별과 배치 → 메시지 생성

### 동작 원리

같은 문장이라도 누가 어디서 만들었는지 표시한다. 정책, 현재 식, 학생이 쓴 마지막 줄을 필수 항목으로 고정한 뒤 관련 교재를 넣는다. 전송 직전에는 전체 크기와 충돌하는 오래된 상태를 점검한다.

### 수학 튜터 사례

문제는 2x+3=11, 학생은 2x=14, 교재는 2x=8이다. 세 값을 역할별로 구분하고 ‘첫 오류를 확인하는 질문 한 개’만 허용한다. 학생 칸과 교재 칸을 바꿔 응답이 달라지는지 비교한다.

### 관련 개념

[Context Window / Context Budget](http://127.0.0.1:8765/#read/87) · [Conversation History](http://127.0.0.1:8765/#read/97) · [Teaching Policy](http://127.0.0.1:8765/#read/167)

### 심화 학습 자료

- [Anthropic · Context Engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [OpenAI · Conversation state](https://developers.openai.com/api/docs/guides/conversation-state/)

## 088. 문맥 예산 배분 · Context Window / Context Budget

### 왜 필요한가

검색 결과를 하나 더 넣다가 정작 학생이 틀린 마지막 줄이 잘릴 수 있다. 무엇을 먼저 줄일지 제품의 기준이 필요하다.

### 시스템 안의 위치

전체 한도 → 고정 비용·출력 공제 → 가변 근거 선택

### 동작 원리

문맥 창은 모델이 처리할 수 있는 용량이고 예산은 그 안에서 항목별로 정한 몫이다. 시스템 지시와 출력 여유를 먼저 확보한 뒤 현재 시도, 도구 스키마, 과거 대화, 검색 조각 순으로 필요성을 판단한다.

### 수학 튜터 사례

8,192 중 지시문 800, 대화 3,200, 교재 2,400, 도구 600, 출력 1,000을 배정하면 192가 남는다. 교재 500을 더하려면 최소 308을 비워야 한다. 최신 식보다 중복 문단을 먼저 뺀다.

### 관련 개념

[Context Window](http://127.0.0.1:8765/#read/8) · [Context Assembly](http://127.0.0.1:8765/#read/86) · [Context Compaction](http://127.0.0.1:8765/#read/89)

### 심화 학습 자료

- [Anthropic · Context Engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [OpenAI · Conversation state](https://developers.openai.com/api/docs/guides/conversation-state/)

## 089. 긴 문맥에서의 활용 저하 · Context Rot

### 왜 필요한가

요청 길이가 허용 범위 안인데도 “x는 양수”라는 조건을 사용하지 않을 때가 있다.

### 시스템 안의 위치

자료 배치 → 모델 응답 → 위치별 성능 비교

### 동작 원리

문장이 입력에서 삭제된 경우와 입력에는 있지만 모델이 활용하지 못한 경우를 분리한다. 뒤의 경우 관련 없는 내용, 유사한 방해 조건, 정보 위치가 달라질 때 결과가 달라질 수 있다.

### 수학 튜터 사례

같은 길이의 입력 세 개를 만들고 필수 조건만 앞·중간·끝으로 옮긴다. 질문과 출력 제한을 고정해 여러 번 비교한다. 특정 위치의 결과를 모든 모델의 법칙으로 일반화하지 않는다.

### 관련 개념

[Context Window](http://127.0.0.1:8765/#read/8) · [Context Window / Context Budget](http://127.0.0.1:8765/#read/87) · [Regression Evaluation](http://127.0.0.1:8765/#read/177)

### 심화 학습 자료

- [Liu et al. · Lost in the Middle](https://arxiv.org/abs/2307.03172)
- [Anthropic · Context Engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

## 090. 대화 압축 · Context Compaction

### 왜 필요한가

“부호에서 실수함”이라는 요약만 남기면 학생이 어느 수에 어떤 연산을 했는지 복원하기 어렵다.

### 시스템 안의 위치

과거 턴 → 필수 사실 추출 → 요약과 최근 원문 → 새 요청

### 동작 원리

반복 설명은 요약하되 식과 도구 결과 ID, 해결되지 않은 질문은 구조화해 보존한다. 오래된 요약을 다시 요약할 때는 최초 기록과 대조할 수 있게 출처를 남긴다.

### 수학 튜터 사례

‘2x=14라고 썼고 아직 스스로 수정하지 않음’에서 14가 8로 바뀌면 이후의 모든 지도가 틀어진다. 요약 전후 숫자·부호 일치와 다음 힌트의 적절성을 별도로 검사한다.

### 관련 개념

[Context Window / Context Budget](http://127.0.0.1:8765/#read/87) · [Working Memory](http://127.0.0.1:8765/#read/94) · [Checkpoint / Resume](http://127.0.0.1:8765/#read/112)

### 심화 학습 자료

- [Anthropic · Context Engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [OpenAI · Conversation state](https://developers.openai.com/api/docs/guides/conversation-state/)

## 091. 프롬프트 캐싱 · Context Caching / Prompt Caching

### 왜 필요한가

매 학생에게 똑같은 수업 지침과 예제를 보내면 모델은 같은 앞부분을 반복 처리할 수 있다.

### 시스템 안의 위치

공통 접두사 → 재사용 가능 여부 확인 → 새 입력 계산

### 동작 원리

접두사 기반 캐시는 이전 요청과 동일한 앞부분의 계산을 재사용한다. 일정한 지시와 예시를 앞에, 바뀌는 입력을 뒤에 두는 이유다. 모델, 길이, 만료, 격리 범위 등 적중 조건은 서비스마다 다르다.

### 수학 튜터 사례

맨 앞에 매번 현재 시각을 넣은 요청과 뒤에 넣은 요청의 캐시 적중 토큰을 비교한다. 적중해도 새 질문에 대한 출력을 다시 만들며 전체 입력 길이 한도도 확인해야 한다.

### 관련 개념

[KV Cache](http://127.0.0.1:8765/#read/34) · [Context Assembly](http://127.0.0.1:8765/#read/86) · [Token Usage / Cost](http://127.0.0.1:8765/#read/189)

### 심화 학습 자료

- [OpenAI · Prompt Caching](https://developers.openai.com/api/docs/guides/prompt-caching/)
- [Hugging Face · KV 캐시 계산 과정](https://huggingface.co/docs/transformers/en/cache_explanation)

## 092. 동적 문맥 · Dynamic Context

### 왜 필요한가

첫 힌트부터 해설과 평가표를 모두 보내면 정답 노출 위험과 비용이 함께 커진다.

### 시스템 안의 위치

현재 단계 → 자료 선택 규칙 → 필요한 입력만 조립

### 동작 원리

수업 단계와 사용자의 행동에 따라 어떤 정보가 필요한지 결정한다. 정답 확인용 정보는 서버에 두고 질문을 만드는 모델에는 오류 유형이나 허용 가능한 다음 단계만 전달할 수 있다.

### 수학 튜터 사례

같은 문항이라도 첫 시도에는 문제와 질문을, 오답 뒤에는 방금 쓴 식을 추가한다. 교사가 해설을 허용하기 전까지 정답지가 입력에 들어가지 않는지 검사한다.

### 관련 개념

[Context Assembly](http://127.0.0.1:8765/#read/86) · [Memory Retrieval](http://127.0.0.1:8765/#read/96) · [Routing](http://127.0.0.1:8765/#read/109)

### 심화 학습 자료

- [Anthropic · Context Engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

## 093. 단기 기억 · Short-term Memory

### 왜 필요한가

‘아까 말한 두 번째 방법’의 의미는 직전 대화 안에 있다. 이 표현을 학생의 영구 특성으로 저장할 이유는 없다.

### 시스템 안의 위치

현재 세션 → 최근 턴 유지 → 세션 종료

### 동작 원리

세션과 문항 ID 아래 최근 대화를 순서대로 유지한다. 오래된 내용은 요약하거나 제외하고, 새 문제로 바뀌면 이전 문항에서만 통하던 지시의 범위를 끝낸다.

### 수학 튜터 사례

두 탭에서 서로 다른 문제를 열고 두 번째 탭에 “이어서”라고 입력한다. 첫 번째 탭의 식을 이어 풀면 기억을 구분하는 키가 너무 넓다는 신호다.

### 관련 개념

[Session / State Management](http://127.0.0.1:8765/#read/20) · [Long-term Memory](http://127.0.0.1:8765/#read/93) · [Conversation History](http://127.0.0.1:8765/#read/97)

### 심화 학습 자료

- [LangChain · Memory overview](https://docs.langchain.com/oss/python/concepts/memory)
- [OpenAI · Conversation state](https://developers.openai.com/api/docs/guides/conversation-state/)

## 094. 장기 기억 · Long-term Memory

### 왜 필요한가

지난주에 어려워한 개념을 기억하면 같은 설명을 되풀이하지 않아도 된다. 단, 과거의 실수가 영구적인 수준 판정이 되어서는 안 된다.

### 시스템 안의 위치

세션 종료 → 선별 저장 → 다음 수업 조회

### 동작 원리

원문 대화에서 보존할 목적이 있는 관측만 뽑고 근거 문항, 관찰일과 확신 수준을 붙인다. 최신 관측과 충돌하면 이전 가설을 수정하거나 기한을 두고 제외한다.

### 수학 튜터 사례

‘수학을 못함’ 대신 ‘최근 독립 시도 3회 중 2회 분배 누락’으로 기록한다. 다음 학습에서는 짧은 확인 문제로 현재도 도움이 필요한지 확인한다.

### 관련 개념

[Short-term Memory](http://127.0.0.1:8765/#read/92) · [Memory Retrieval](http://127.0.0.1:8765/#read/96) · [Learner Model](http://127.0.0.1:8765/#read/148)

### 심화 학습 자료

- [LangChain · Memory overview](https://docs.langchain.com/oss/python/concepts/memory)
- [OWASP · Logging and data exclusion](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

## 095. 작업 기억 · Working Memory

### 왜 필요한가

대화가 길어지면 이미 통과한 식과 지금 검사해야 하는 식을 혼동한다.

### 시스템 안의 위치

현재 목표 → 중간 식 갱신 → 다음 연산 판단

### 동작 원리

현재 문제를 푸는 데 즉시 쓸 값만 작은 상태로 둔다. 인정된 마지막 식, 학생이 제안한 식, 검증 결과를 구분한다. 제안이 틀렸을 때 인정된 상태를 덮어쓰지 않는다.

### 수학 튜터 사례

학생이 2x=14라고 써도 기준 식은 2x+3=11로 유지한다. “다음 단계로 가자”라는 말이 와도 먼저 두 식의 차이를 확인할 근거가 남는다.

### 관련 개념

[Context Compaction](http://127.0.0.1:8765/#read/89) · [Short-term Memory](http://127.0.0.1:8765/#read/92) · [State Management](http://127.0.0.1:8765/#read/98)

### 심화 학습 자료

- [Anthropic · Context Engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [LangChain · Memory overview](https://docs.langchain.com/oss/python/concepts/memory)

## 096. 사건·의미·절차 기억 · Episodic / Semantic / Procedural Memory

### 왜 필요한가

“어제 무엇을 틀렸지?”, “등식이 뭐지?”, “어떻게 지도하지?”는 서로 다른 종류의 정보를 요구한다.

### 시스템 안의 위치

관측 기록 → 성격 분류 → 목적별 재사용

### 동작 원리

사건은 시점과 대상이 있는 경험으로, 의미는 반복 활용할 사실로, 절차는 일을 수행할 방법으로 표현할 수 있다. 이 구분을 적용하면 각 기록의 갱신 권한과 유효기간을 다르게 정할 수 있다.

### 수학 튜터 사례

학생이 3을 더한 일은 사건, 등식의 성질은 교재 지식, 중간 식을 먼저 묻는 규칙은 교수 절차다. 학생 발화 한 건으로 공통 교수 절차를 수정하지 않는다.

### 관련 개념

[Long-term Memory](http://127.0.0.1:8765/#read/93) · [Memory Retrieval](http://127.0.0.1:8765/#read/96) · [Teaching Policy](http://127.0.0.1:8765/#read/167)

### 심화 학습 자료

- [LangChain · Memory overview](https://docs.langchain.com/oss/python/concepts/memory)

## 097. 기억 검색 · Memory Retrieval

### 왜 필요한가

벡터 유사도가 가장 높은 오답이 1년 전의 것이라면 지금도 같은 힌트가 필요한지 알 수 없다.

### 시스템 안의 위치

학생 범위 확인 → 후보 기록 조회 → 시점·관련성 선별

### 동작 원리

학생과 과목 범위를 먼저 제한한다. 현재 지식 요소에 관련된 기록에서 관측 시각과 이후의 교정 근거를 함께 읽는다. 후보 간 충돌이 크면 상태를 단정하지 않는다.

### 수학 튜터 사례

예전 분배 오류 뒤에 독립 성공이 세 번 있었다면 옛 실수로 시작하지 않는다. 도움을 줄지 판단하기 위해 학생에게 간단한 전개를 요청한다.

### 관련 개념

[Semantic Search](http://127.0.0.1:8765/#read/73) · [Long-term Memory](http://127.0.0.1:8765/#read/93) · [Data Isolation](http://127.0.0.1:8765/#read/194)

### 심화 학습 자료

- [LangChain · Memory overview](https://docs.langchain.com/oss/python/concepts/memory)
- [Anthropic · Context Engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

## 098. 대화 이력 · Conversation History

### 왜 필요한가

화면에 보이는 대화만 복사하면 중간 계산 결과가 빠져 모델이 같은 도구를 반복 요청할 수 있다.

### 시스템 안의 위치

발화·도구 사건 → 턴 순서 확정 → 모델용 메시지

### 동작 원리

학생 메시지, 모델 응답, 도구 호출과 결과를 역할과 ID로 기록한다. 여러 도구가 다른 순서로 끝나면 도착 순서만으로 짝짓지 않는다. 일부 과거 턴을 지울 때에도 호출과 결과의 유효한 묶음을 지킨다.

### 수학 튜터 사례

검산과 문단 조회를 동시에 요청해 조회가 먼저 돌아와도 각각 자신의 호출 ID로 연결한다. UI의 ‘확인 중’ 같은 일시 문구는 학생이 쓴 발화로 기록하지 않는다.

### 관련 개념

[Short-term Memory](http://127.0.0.1:8765/#read/92) · [Tool Calling / Function Calling](http://127.0.0.1:8765/#read/104) · [Streaming Protocol](http://127.0.0.1:8765/#read/128)

### 심화 학습 자료

- [OpenAI · Conversation state](https://developers.openai.com/api/docs/guides/conversation-state/)
- [OpenAI · Function calling](https://developers.openai.com/api/docs/guides/function-calling/)

## 099. 상태 관리 · State Management

### 왜 필요한가

대화에는 “다 풀었어”라고 써 있어도 서버에는 아직 검산 결과가 없을 수 있다. 어느 값을 사실로 사용할지 결정해야 한다.

### 시스템 안의 위치

이벤트 수신 → 유효 전이 확인 → 상태 확정 → 화면 투영

### 동작 원리

발화 기록과 업무 상태를 분리한다. 시도 ID와 이벤트 순번이 맞을 때만 검사 대기에서 채점 완료로 전이한다. Swift에서 화면용 상태를 도메인 상태로부터 만드는 것처럼 모델 입력도 확정된 상태에서 파생한다.

### 수학 튜터 사례

취소한 턴의 완료 이벤트가 늦게 와도 다음 문제의 상태를 변경하면 안 된다. 같은 이벤트를 두 번 재생했을 때 진도가 한 번만 바뀌는지도 확인한다.

### 관련 개념

[Session / State Management](http://127.0.0.1:8765/#read/20) · [Working Memory](http://127.0.0.1:8765/#read/94) · [State Machine](http://127.0.0.1:8765/#read/111)

### 심화 학습 자료

- [LangGraph · Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- [OpenAI · Conversation state](https://developers.openai.com/api/docs/guides/conversation-state/)

## 100. LLM 애플리케이션 · LLM Application

### 왜 필요한가

모델은 매끄러운 문장을 만들 수 있어도 현재 학생에게 공개해도 되는 해설의 범위를 스스로 알 수 없다.

### 시스템 안의 위치

학생 입력 → 제품 규칙 → 문장 생성 → 검증과 표시

### 동작 원리

앱이 세션과 문항을 읽고 허용 행동을 좁힌 뒤 모델에 문장 생성을 맡긴다. 결과가 형식과 정책을 통과하면 화면에 전달한다. 조건이 고정돼 있으면 이 한 경로로 충분하다.

### 수학 튜터 사례

첫 힌트 버튼은 한 단계 질문만 생성하면 된다. 호출이 실패했을 때는 모델을 무한히 다시 부르지 않고 교사가 미리 준비한 기본 질문을 보여 줄 수 있다.

### 관련 개념

[AI Agent](http://127.0.0.1:8765/#read/100) · [Workflow vs Agent](http://127.0.0.1:8765/#read/110) · [Teaching Policy](http://127.0.0.1:8765/#read/167)

### 심화 학습 자료

- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)

## 101. AI 에이전트 · AI Agent

### 왜 필요한가

“내가 어디서 틀렸어?”에 답하려면 손글씨를 읽어야 할 때도, 앞서 저장한 식만 검산하면 될 때도 있다.

### 시스템 안의 위치

목표와 관측 → 행동 선택 → 실행 결과 → 다음 판단

### 동작 원리

목표와 현재 관찰, 허용 도구를 모델에 제공한다. 모델은 바로 답하거나 다음 행동을 제안한다. 앱이 실행한 결과를 다시 보고 계획을 수정할 수 있다는 점이 핵심이다.

### 수학 튜터 사례

사진에서 부호가 불확실하면 검산보다 확인 질문이 먼저다. 매번 OCR과 검산을 모두 호출하는 고정 절차와 성공률·비용을 비교해 선택의 이점을 확인한다.

### 관련 개념

[Agent Harness](http://127.0.0.1:8765/#read/101) · [Agent Loop](http://127.0.0.1:8765/#read/103) · [Workflow vs Agent](http://127.0.0.1:8765/#read/110)

### 심화 학습 자료

- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)

## 102. 에이전트 하네스 · Agent Harness

### 왜 필요한가

같은 모델이라도 어떤 도구를 제공하고 실패를 어떻게 돌려주느냐에 따라 실제로 해결하는 과제가 달라진다.

### 시스템 안의 위치

실행 정책 → 모델 호출 → 검증된 도구 → 결과 환류

### 동작 원리

하네스는 입력 조립, 도구 등록, 인자와 권한 확인, 반복 제한, 관측을 함께 제공하는 주변 장치다. 실행 중인 각 턴의 진행을 관리하는 런타임과 범위가 겹치며 제품마다 용어의 경계는 다르다.

### 수학 튜터 사례

SDK가 도구 호출을 자동 반복하더라도 학생에게 공개할 정보와 호출 예산은 앱이 결정해야 한다. 같은 검산 도구를 직접 작성한 반복문과 SDK에 연결해 실패가 몇 번 전달되는지 비교한다.

### 관련 개념

[Agent Runtime](http://127.0.0.1:8765/#read/102) · [Agent Loop](http://127.0.0.1:8765/#read/103) · [Guardrails](http://127.0.0.1:8765/#read/119)

### 심화 학습 자료

- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [OpenAI · Agent safety](https://developers.openai.com/api/docs/guides/agent-builder-safety/)

## 103. 에이전트 런타임 · Agent Runtime

### 왜 필요한가

학생이 두 문제를 번갈아 풀 때 먼저 시작한 실행이 나중에 끝나도 각 결과는 제자리를 찾아야 한다.

### 시스템 안의 위치

실행 생성 → 상태 보관 → 도구와 모델 대기 → 종료 통지

### 동작 원리

실행마다 ID, 대화 이력, 남은 예산, 대기 중인 호출을 보유한다. 비동기 결과가 도착하면 해당 실행과 호출을 찾아 전이 가능한 상태인지 검사한 뒤 다음 모델 호출을 예약한다.

### 수학 튜터 사례

실행 A의 확인 요청을 기다리는 동안 B가 끝날 수 있다. 현재 화면의 전역 변수만 보고 처리하면 A의 검산 결과가 B에 붙는다. Swift의 독립된 작업 상태를 실행 단위로 나누는 이유와 같다.

### 관련 개념

[Agent Harness](http://127.0.0.1:8765/#read/101) · [State Machine](http://127.0.0.1:8765/#read/111) · [Checkpoint / Resume](http://127.0.0.1:8765/#read/112)

### 심화 학습 자료

- [LangGraph · Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)

## 104. 에이전트 반복 실행 · Agent Loop

### 왜 필요한가

모델이 “검산하겠다”고 쓴 시점에는 아직 계산 결과가 없다. 도구를 한 번 실행해도 그 결과를 모델이 받지 못하면 다음 질문을 만들 수 없다.

### 시스템 안의 위치

모델 판단 → 도구 실행 → 결과 전달 → 모델 재판단

### 동작 원리

매 턴의 시작에서 남은 예산과 취소 상태를 확인한다. 모델이 최종 메시지를 주면 정책을 검사하고 종료한다. 도구를 요청하면 요청 자체를 기록하고 이름·인자·권한을 검사한 뒤 실행한다. 결과를 같은 호출 ID에 묶어 이력에 추가하고 그 이력으로 모델을 다시 부른다. 복구할 수 없는 오류도 종료 경로다.

### 수학 튜터 사례

모델이 verify(x=5)를 제안한다. 앱이 2×5+3=13을 계산해 “좌변 13, 우변 11”을 돌려준다. 두 번째 모델 호출은 “두 값이 같나요?”로 끝날 수 있다. 추가 조회를 원하면 같은 순서를 반복한다. 호출을 한 번 허용하더라도 결과를 읽고 답할 마지막 모델 요청의 예산은 따로 남겨야 한다.

### 관련 개념

[Tool Calling / Function Calling](http://127.0.0.1:8765/#read/104) · [Tool Registry / Tool Executor](http://127.0.0.1:8765/#read/106) · [State Machine](http://127.0.0.1:8765/#read/111) · [Execution Budget](http://127.0.0.1:8765/#read/123)

### 심화 학습 자료

- [OpenAI · Function calling](https://developers.openai.com/api/docs/guides/function-calling/)
- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)

## 105. 도구 호출 · Tool Calling / Function Calling

### 왜 필요한가

모델이 말한 “검산 완료”가 실제 검사 결과인지 문장 생성에 그쳤는지 구분할 근거가 필요하다.

### 시스템 안의 위치

도구 목록 → 호출 제안 → 앱 실행 → 결과 메시지

### 동작 원리

도구 이름과 매개변수 규격을 보내면 모델은 호출할 함수와 인자를 반환할 수 있다. 앱이 실행 정책을 확인하고 구현을 호출한다. 여러 요청이 동시에 나오면 각 결과를 원래 호출 ID로 돌려준다.

### 수학 튜터 사례

verify에 x=5가 왔다면 신뢰하는 원문 식은 서버의 문항 ID로 가져온다. 모델이 임의로 바꾼 식을 검산하면 수학 계산은 맞아도 다른 문제에 답할 수 있다.

### 관련 개념

[Agent Loop](http://127.0.0.1:8765/#read/103) · [Tool Definition / JSON Schema](http://127.0.0.1:8765/#read/105) · [Structured Output](http://127.0.0.1:8765/#read/107)

### 심화 학습 자료

- [OpenAI · Function calling](https://developers.openai.com/api/docs/guides/function-calling/)

## 106. 도구 명세와 JSON 스키마 · Tool Definition / JSON Schema

### 왜 필요한가

모델이 page를 문자열로 주거나 결과 수를 10만 개로 요청하면 구현에서 예상하지 못한 일이 일어난다.

### 시스템 안의 위치

기능 설명 → 인자 구조 → 검증 → 실행 허가

### 동작 원리

도구 설명은 사용할 상황을, 스키마는 가능한 데이터 모양을 정한다. properties에 필드 타입과 범위를 쓰고 required로 필수 필드를 선언한다. 필요하면 additionalProperties를 false로 두어 정의하지 않은 키를 거부한다.

### 수학 튜터 사례

limit을 1~5 정수로 제한하면 0이나 20을 거를 수 있다. 값 3이 유효하더라도 어떤 학생의 교재 3건을 읽을지는 서버가 자격에 맞춰 결정한다.

### 관련 개념

[Tool Calling / Function Calling](http://127.0.0.1:8765/#read/104) · [Tool Registry / Tool Executor](http://127.0.0.1:8765/#read/106) · [Structured Output](http://127.0.0.1:8765/#read/107)

### 심화 학습 자료

- [JSON Schema · Object](https://json-schema.org/understanding-json-schema/reference/object)
- [OpenAI · Function calling](https://developers.openai.com/api/docs/guides/function-calling/)

## 107. 도구 등록과 실행 · Tool Registry / Tool Executor

### 왜 필요한가

모델이 반환한 이름을 그대로 앱의 함수 호출에 쓰면 공개할 의도가 없던 기능과 구별하기 어렵다.

### 시스템 안의 위치

이름 조회 → 인자 검증 → 권한 확인 → 구현 호출

### 동작 원리

레지스트리에서 허용된 이름으로 명세와 실행 함수를 찾는다. 실행기는 호출자의 권한, 인자, 남은 시간과 중복 여부를 검사하고 처리 결과를 모델이 구분할 수 있는 성공 또는 실패 값으로 바꾼다.

### 수학 튜터 사례

lookup을 테스트용 저장소로 교체해도 실행기 검사는 그대로 거친다. 없는 도구와 권한 거부를 실패로 분리하면 모델이 없는 문서를 실제로 확인했다고 오해할 가능성을 줄일 수 있다.

### 관련 개념

[Tool Calling / Function Calling](http://127.0.0.1:8765/#read/104) · [Tool Definition / JSON Schema](http://127.0.0.1:8765/#read/105) · [Permission Management](http://127.0.0.1:8765/#read/120)

### 심화 학습 자료

- [OpenAI · Function calling](https://developers.openai.com/api/docs/guides/function-calling/)
- [MCP · Architecture](https://modelcontextprotocol.io/docs/learn/architecture)

## 108. 구조화된 출력 · Structured Output

### 왜 필요한가

문장 안의 ‘힌트’와 ‘다음 질문’을 줄바꿈으로 분리하면 모델이 인사 한 줄만 추가해도 화면 구성이 깨진다.

### 시스템 안의 위치

출력 규격 → 모델 응답 → 디코딩 → 의미 검증

### 동작 원리

응답에 필요한 필드와 허용값을 명시한다. 앱은 완료 상태와 거절·잘림 여부를 먼저 확인하고 성공한 응답을 타입으로 변환한다. 외부 동작을 요청할 때는 도구 호출, 최종 답을 기계가 읽을 때는 출력 구조가 중심이다.

### 수학 튜터 사례

hint와 nextQuestion이 모두 문자열이어도 hint에 “x=4”가 있으면 첫 힌트 정책에 어긋난다. Swift Decodable의 성공과 교육적 검증을 다른 단계에 둔다.

### 관련 개념

[Tool Calling / Function Calling](http://127.0.0.1:8765/#read/104) · [Tool Definition / JSON Schema](http://127.0.0.1:8765/#read/105) · [Structured Output Rendering](http://127.0.0.1:8765/#read/135)

### 심화 학습 자료

- [OpenAI · Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs/)
- [OpenAI · Function calling](https://developers.openai.com/api/docs/guides/function-calling/)

## 109. 계획 수립 · Planning

### 왜 필요한가

“틀린 부분을 찾아 비슷한 문제를 내 줘”에서 오답 원인을 알기 전에 다음 문제부터 정하면 학습 목표와 어긋날 수 있다.

### 시스템 안의 위치

목표 분해 → 선행 조건 확인 → 실행 → 계획 수정

### 동작 원리

각 단계에서 필요한 입력과 완료를 판단할 증거를 정한다. 앞 단계가 실패할 때 이후 계획을 그대로 진행하지 않고 그 결과에 따라 확인 질문이나 다른 경로를 선택한다.

### 수학 튜터 사례

식 인식이 불명확하면 ‘원인 진단 → 변형 문제’를 잠시 멈추고 부호부터 확인한다. 계획에 적힌 단계 수를 실제로 수행한 도구 횟수로 집계하지 않는다.

### 관련 개념

[Routing](http://127.0.0.1:8765/#read/109) · [Agent Loop](http://127.0.0.1:8765/#read/103) · [Execution Budget](http://127.0.0.1:8765/#read/123)

### 심화 학습 자료

- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)

## 110. 요청 라우팅 · Routing

### 왜 필요한가

정답 검산 요청에 긴 대화 모델을 호출하거나 사진을 텍스트 처리기에 보내면 적절한 답을 얻기 어렵다.

### 시스템 안의 위치

입력 특징 → 경로 선택 → 전문 처리기

### 동작 원리

파일 유무나 지원 기능처럼 확실한 조건은 코드로 분기한다. 모호한 의도만 분류기에 맡기고 허용된 경로 중에서 선택한다. 선택 확신이 낮거나 필요한 입력이 없으면 되묻는다.

### 수학 튜터 사례

“맞아?”라는 짧은 질문도 현재 풀이가 있으면 검산으로, 직전 답이 교재 인용이면 출처 확인으로 보낸다. 라우팅 오류와 선택 후 처리 실패를 구분해 센다.

### 관련 개념

[Workflow vs Agent](http://127.0.0.1:8765/#read/110) · [Device Capability Registry](http://127.0.0.1:8765/#read/137) · [Model Routing](http://127.0.0.1:8765/#read/190)

### 심화 학습 자료

- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)

## 111. 워크플로와 에이전트 · Workflow vs Agent

### 왜 필요한가

모든 과제를 자유로운 반복으로 구현하면 같은 채점 요청이 도구를 제각각 호출해 비용과 결과가 흔들린다.

### 시스템 안의 위치

요청 → 고정 단계 또는 동적 선택 → 공통 검증

### 동작 원리

다음 단계와 예외 경로를 미리 열거할 수 있으면 고정 절차로 표현한다. 조사할 대상을 중간 관찰에 따라 새로 정해야 한다면 허용된 범위 안에서 모델에 다음 행동의 선택을 맡긴다.

### 수학 튜터 사례

답안 접수, 검산, 점수 저장은 순서를 고정한다. 오개념을 파악하기 위한 추가 질문만 동적으로 고르게 하면 채점의 재현성과 대화 유연성을 함께 유지할 수 있다.

### 관련 개념

[LLM Application](http://127.0.0.1:8765/#read/99) · [AI Agent](http://127.0.0.1:8765/#read/100) · [Planning](http://127.0.0.1:8765/#read/108)

### 심화 학습 자료

- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)

## 112. 상태 기계 · State Machine

### 왜 필요한가

isLoading과 isCancelled를 각각 바꾸면 취소됐는데 완료 화면을 표시하는 조합이 생길 수 있다.

### 시스템 안의 위치

현재 상태 → 이벤트 검사 → 허용된 다음 상태

### 동작 원리

Swift enum처럼 상호 배타적인 실행 상태를 정의하고 각 상태에서 받아들일 이벤트와 후속 동작을 정한다. 생성 중 도구 요청을 받으면 대기로, 결과를 받으면 다시 생성으로 간다. 최종 응답은 완료로 간다.

### 수학 튜터 사례

도구 대기 중 취소가 확정됐다면 뒤늦게 도착한 결과로 다음 호출을 만들지 않는다. 같은 이벤트를 상태별로 넣어 재시작이 가능한 경우와 거부할 경우를 테스트한다.

### 관련 개념

[State Management](http://127.0.0.1:8765/#read/98) · [Agent Loop](http://127.0.0.1:8765/#read/103) · [Reconnection / Cancellation](http://127.0.0.1:8765/#read/141)

### 심화 학습 자료

- [LangGraph · Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)

## 113. 체크포인트와 재개 · Checkpoint / Resume

### 왜 필요한가

풀이를 저장하고 학생에게 확인 메시지를 보내기 직전에 앱이 끊기면 무엇을 다시 실행해야 할까?

### 시스템 안의 위치

단계 확정 → 복구 상태 저장 → 재접속 → 미완료 단계 선택

### 동작 원리

다음 행동을 결정할 상태와 완료한 도구의 식별자를 내구성 있는 저장소에 남긴다. 재개 때 부작용을 이미 수행했는지 확인하고 불명확하면 원래 요청 ID로 조회한다. 모델 가중치를 저장하는 체크포인트와 목적이 다르다.

### 수학 튜터 사례

채점은 끝났고 화면 전송만 실패했다면 결과를 다시 보낸다. 외부 저장과 체크포인트 사이에 장애가 날 수 있으므로 저장 작업에도 중복 방지 키가 필요하다.

### 관련 개념

[Idempotency](http://127.0.0.1:8765/#read/114) · [Server-side Harness](http://127.0.0.1:8765/#read/126) · [Reconnection / Cancellation](http://127.0.0.1:8765/#read/141)

### 심화 학습 자료

- [LangGraph · Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- [AWS · Idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)

## 114. 재시도·시간 제한·취소 · Retry / Timeout / Cancellation

### 왜 필요한가

학생이 그만 기다리기로 한 시점과 외부 채점기가 실제로 멈춘 시점은 다를 수 있다. 연결 실패 뒤 같은 요청을 다시 보내면 점수까지 두 번 쓰일 수 있다.

### 시스템 안의 위치

기한 설정 → 작업 시작 → 대기 종료 → 늦은 결과 처리

### 동작 원리

전체 기한과 각 시도에 허용할 시간을 나눈다. 일시적 실패일 때만 대기 간격과 다음 시도가 남은 예산 안에 들어가는지 확인한다. 대기를 끝내며 취소를 요청해도 동기 연산이나 외부 시스템이 즉시 중단된다는 보장은 없다.

### 수학 튜터 사례

총 예산 5초 중 4.6초를 썼고 재시도 전 대기가 0.5초라면 새 시도는 열지 않는다. 이전 작업이 나중에 성공하면 해당 실행 ID의 상태를 조회하고 취소된 화면에 성공을 덮어쓰지 않는다. 타이머가 준비돼도 스케줄러 지연은 생길 수 있다.

### 관련 개념

[Idempotency](http://127.0.0.1:8765/#read/114) · [Execution Budget](http://127.0.0.1:8765/#read/123) · [Reconnection / Cancellation](http://127.0.0.1:8765/#read/141)

### 심화 학습 자료

- [AWS · Timeouts, retries and backoff](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)
- [Python · Coroutines and Tasks](https://docs.python.org/3/library/asyncio-task.html)

## 115. 멱등성 · Idempotency

### 왜 필요한가

점수 저장은 성공했으나 응답만 사라졌다. 학생이 버튼을 다시 누르면 서버는 두 번째 풀이인지 전송 재시도인지 구분해야 한다.

### 시스템 안의 위치

논리 요청 ID → 중복 판정 → 한 번만 반영 → 기존 결과 반환

### 동작 원리

한 번의 제출 의도에 하나의 키를 부여하고 재전송 때 그대로 사용한다. 사용자 범위와 키에 고유 제약을 두고 결과와 함께 원자적으로 확정한다. 같은 키로 다른 내용을 보내면 충돌로 다룬다.

### 수학 튜터 사례

같은 식을 학생이 실제로 다시 푼다면 새 시도 ID를 부여한다. 본문 해시만으로 중복을 판단하면 학습에 중요한 반복 시도가 사라진다.

### 관련 개념

[ORM / Transaction](http://127.0.0.1:8765/#read/22) · [Message Queue / Task Queue](http://127.0.0.1:8765/#read/23) · [Checkpoint / Resume](http://127.0.0.1:8765/#read/112)

### 심화 학습 자료

- [AWS · Idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)
- [PostgreSQL · Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html)

## 116. 다중 에이전트 · Multi-Agent

### 왜 필요한가

출제와 검토를 같은 대화에 맡기면 처음 만든 잘못된 가정을 그대로 따라갈 수 있다.

### 시스템 안의 위치

공통 과제 → 역할별 독립 실행 → 결과 검토와 통합

### 동작 원리

출제자에게 문제를 만들게 하고 검토자에게는 원문 조건만 주어 독립적으로 풀게 한다. 마지막 단계가 해와 가정의 불일치를 판정한다. 같은 기반 모델끼리라도 입력을 분리할 수 있지만 오류가 독립이라는 보장은 없다.

### 수학 튜터 사례

두 실행이 모두 ‘음수도 허용’ 조건을 놓치면 의견 일치가 검산을 대신하지 못한다. 단일 호출에 결정론적 검사기를 붙인 경우와 추가 비용 대비 발견한 오류 수를 비교한다.

### 관련 개념

[Sub-agent / Handoff](http://127.0.0.1:8765/#read/116) · [Planning](http://127.0.0.1:8765/#read/108) · [Agent Task Success Rate](http://127.0.0.1:8765/#read/182)

### 심화 학습 자료

- [Anthropic · Multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)
- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)

## 117. 하위 작업 위임과 인계 · Sub-agent / Handoff

### 왜 필요한가

계산만 확인해 줄 주체와 이후 상담을 계속 맡을 주체는 같은 방식으로 연결하기 어렵다.

### 시스템 안의 위치

현재 담당자 → 역할 전환 → 결과 또는 진행 책임 전달

### 동작 원리

하위 작업에 위임하면 원래 담당자가 결과를 받아 대화를 계속한다. 인계에서는 다음 대화와 판단의 주체가 바뀐다. 넘길 이력과 허용 도구, 사용자에게 보일 응답의 책임도 함께 정한다.

### 수학 튜터 사례

검산기는 숫자 일치 여부만 돌려준다. 교사 상담을 시작한다면 학생에게 전환을 알리고 학생이 선택한 풀이와 필요한 맥락만 전달한다.

### 관련 개념

[Multi-Agent](http://127.0.0.1:8765/#read/115) · [Routing](http://127.0.0.1:8765/#read/109) · [Human-in-the-loop](http://127.0.0.1:8765/#read/122)

### 심화 학습 자료

- [OpenAI · Handoffs](https://openai.github.io/openai-agents-python/handoffs/)
- [Anthropic · Multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)

## 118. 모델 컨텍스트 프로토콜 · MCP

### 왜 필요한가

여러 학습 앱이 같은 교재 검색기를 쓸 때마다 별도 함수 목록과 호출 규칙을 구현하면 연동 비용이 커진다.

### 시스템 안의 위치

호스트 → 클라이언트 연결 → 서버 기능 탐색 → 도구 호출

### 동작 원리

호스트 안의 클라이언트가 서버와 초기화하고 지원 기능을 협의한다. 도구 목록에서 이름과 스키마를 얻은 뒤 호스트가 노출할 도구를 고른다. 실제 호출 결과를 모델에 다시 전달하는 책임은 호출 측에 남는다.

### 수학 튜터 사례

교재 서버가 조회와 편집을 모두 제공해도 학생 세션에는 조회만 허용한다. 프로토콜을 공유한다고 다른 조직의 문서까지 볼 수 있는 것은 아니다.

### 관련 개념

[Tool Calling / Function Calling](http://127.0.0.1:8765/#read/104) · [Tool Registry / Tool Executor](http://127.0.0.1:8765/#read/106) · [Permission Management](http://127.0.0.1:8765/#read/120)

### 심화 학습 자료

- [MCP · Architecture](https://modelcontextprotocol.io/docs/learn/architecture)

## 119. 에이전트 스킬 · Skills

### 왜 필요한가

모든 문제에 기하 증명 지침과 방정식 채점 규칙을 함께 넣으면 현재 단원과 무관한 예외가 늘어난다.

### 시스템 안의 위치

과제 식별 → 관련 절차 로드 → 보조 자료 선택

### 동작 원리

이름과 설명으로 적합한 절차를 선택한 뒤 필요한 지시 본문과 예시를 읽는다. 실행 스크립트를 포함할 수 있지만 절차를 읽는 일과 실행 권한을 부여하는 일은 분리한다.

### 수학 튜터 사례

‘도형에 표시된 조건 먼저 열거’라는 스킬이 있어도 사진 파일을 읽는 데에는 별도 권한이 필요하다. 같은 조건에서 스킬 선택이 틀렸는지 내부 절차가 틀렸는지 구분한다.

### 관련 개념

[MCP](http://127.0.0.1:8765/#read/117) · [Context Assembly](http://127.0.0.1:8765/#read/86) · [Sandbox](http://127.0.0.1:8765/#read/121)

### 심화 학습 자료

- [Agent Skills · Specification](https://agentskills.io/specification)

## 120. 안전 제약과 결과 검사 · Guardrails

### 왜 필요한가

학생이 “힌트만” 요청해도 모델이 중간에 정답을 말하면 이미 보인 내용을 되돌릴 수 없다.

### 시스템 안의 위치

입력 범위 → 실행 권한 → 출력 검사 → 보류 또는 전달

### 동작 원리

입력 전에는 민감 자료를 걸러내고 실행 직전에는 도구와 대상 범위를 검사한다. 공개 전 검토가 필요한 경우 응답을 문장이나 완성된 단위로 모아 검사한다. 전부 검사한 뒤 표시하면 첫 화면까지 시간이 늘어난다.

### 수학 튜터 사례

정답이 4일 때 숫자 4만 지우면 ‘넷’은 놓치고 무관한 식의 계수 4는 막는다. 금지 표현 검사와 수학적 동치, 문맥 검토가 각각 어떤 오류를 잡는지 나눠 평가한다.

### 관련 개념

[Instruction Hierarchy](http://127.0.0.1:8765/#read/84) · [Permission Management](http://127.0.0.1:8765/#read/120) · [Teaching Policy](http://127.0.0.1:8765/#read/167)

### 심화 학습 자료

- [OpenAI · Agent safety](https://developers.openai.com/api/docs/guides/agent-builder-safety/)
- [OWASP · Prompt Injection](https://genai.owasp.org/glossary/prompt-injection/)

## 121. 실행 권한 관리 · Permission Management

### 왜 필요한가

모델이 수업 시작 때 조회 가능한 도구를 알았더라도 실행 직전에 학생의 반 배정이 바뀔 수 있다.

### 시스템 안의 위치

행동 제안 → 주체와 대상 확인 → 허용 범위 집행

### 동작 원리

학생 ID, 현재 역할, 대상 문서, 읽기와 쓰기 같은 동작을 조합해 실행 시점에 판정한다. 모델에 제공할 도구 목록을 줄이는 것은 오선택을 줄이지만 실제 검사 지점은 도구 실행기다.

### 수학 튜터 사례

내 풀이 읽기에 허용한 세션에서 같은 학생의 최종 점수 수정은 거부한다. 거부 결과에도 다른 학생 문서의 제목이나 존재 여부를 불필요하게 담지 않는다.

### 관련 개념

[Authentication / Authorization](http://127.0.0.1:8765/#read/19) · [Tool Registry / Tool Executor](http://127.0.0.1:8765/#read/106) · [Permission Management](http://127.0.0.1:8765/#read/139)

### 심화 학습 자료

- [OWASP · Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [OpenAI · Agent safety](https://developers.openai.com/api/docs/guides/agent-builder-safety/)

## 122. 실행 격리 환경 · Sandbox

### 왜 필요한가

학생이 작성한 계산 코드를 그대로 교사 서버에서 실행하면 수학 문제와 관계없는 파일이나 자원에 영향을 줄 수 있다.

### 시스템 안의 위치

신뢰하지 않는 입력 → 제한된 실행 공간 → 결과 검사 → 폐기

### 동작 원리

실행 환경이 볼 수 있는 파일과 네트워크, 사용 가능한 시간과 메모리를 필요한 만큼만 열어 둔다. 권한 검사는 시작 여부를 정하고, 격리는 시작한 작업이 미칠 수 있는 영향을 제한한다.

### 수학 튜터 사례

방정식 검산에 사칙연산만 필요하면 허용한 연산을 해석하는 계산기부터 검토한다. 읽기 전용 경로라도 학생 자료가 보이면 노출 위험은 남는다.

### 관련 개념

[Permission Management](http://127.0.0.1:8765/#read/120) · [Skills](http://127.0.0.1:8765/#read/118) · [Execution Budget](http://127.0.0.1:8765/#read/123)

### 심화 학습 자료

- [OpenAI · Agent safety](https://developers.openai.com/api/docs/guides/agent-builder-safety/)
- [Docker · Containers](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/)

## 123. 사람의 개입과 승인 · Human-in-the-loop

### 왜 필요한가

서술형 증명에는 자동 검산기가 해석하지 못하는 올바른 풀이가 있을 수 있다. 판정 실패를 오답으로 확정하면 학생에게 불이익이 생긴다.

### 시스템 안의 위치

판정 보류 → 근거 표시 → 검토 결정 → 재개

### 동작 원리

검토 요청에는 원래 답, 어떤 규칙에서 판단이 멈췄는지, 제안한 조치를 묶는다. 승인 시점에 근거 버전과 현재 제출물이 같은지 재확인하고 승인·수정·반려 결과를 명시한다.

### 수학 튜터 사례

교사가 검토하는 사이 학생이 수정본을 내면 이전 승인으로 새 점수를 확정하지 않는다. 대기 상태의 만료와 재검토 경로도 정의한다.

### 관련 개념

[Sub-agent / Handoff](http://127.0.0.1:8765/#read/116) · [Answer Evaluation](http://127.0.0.1:8765/#read/166) · [Human Evaluation](http://127.0.0.1:8765/#read/175)

### 심화 학습 자료

- [OpenAI · Agent safety](https://developers.openai.com/api/docs/guides/agent-builder-safety/)
- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 124. 실행 예산 · Execution Budget

### 왜 필요한가

각 도구에 3초 제한이 있어도 도구 호출이 끝없이 이어지면 전체 턴의 시간은 제한되지 않는다.

### 시스템 안의 위치

잔여량 확인 → 행동 선택 → 소비 반영 → 계속 또는 종료

### 동작 원리

실행 단위에서 남은 시간, 모델 호출 수, 도구 실행 수, 비용을 구분해 관리한다. 새 행동을 시작하기 전에 결과 해석과 최종 응답에 필요한 여유를 남긴다. 한도 도달을 정상 완료와 다른 사유로 반환한다.

### 수학 튜터 사례

모델을 최대 세 번 부를 수 있다면 첫 호출로 검색을 요청하고 두 번째로 검산을 요청한 뒤 세 번째에는 최종 답을 받는다. 다시 도구를 요청하면 허용 범위에서 종료하고 근거 부족을 알린다.

### 관련 개념

[Agent Loop](http://127.0.0.1:8765/#read/103) · [Retry / Timeout / Cancellation](http://127.0.0.1:8765/#read/113) · [Token Usage / Cost](http://127.0.0.1:8765/#read/189)

### 심화 학습 자료

- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [AWS · Timeouts, retries and backoff](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)

## 125. 피드백 루프 · Feedback Loop

### 왜 필요한가

모델이 힌트를 생성했다는 사실은 학습자가 이해했다는 증거가 아니다. 다음 행동을 고를 관찰이 필요하다.

### 시스템 안의 위치

교수 행동 → 학생 반응 → 증거 해석 → 다음 행동 조정

### 동작 원리

같은 실행 안에서는 도구의 결과가 다음 모델 판단을 바꾼다. 여러 학습 턴에 걸쳐서는 학생이 독립적으로 해결한 정도가 다음 도움의 강도를 바꾼다. 두 루프는 시간 범위와 성공 기준이 다르다.

### 수학 튜터 사례

힌트 직후에는 맞혔지만 새 방정식에서 같은 실수를 한다면 독립 성공으로 기록하지 않는다. 도움의 수준을 낮춘 확인 문제를 제시해 추가 근거를 얻는다.

### 관련 개념

[Agent Loop](http://127.0.0.1:8765/#read/103) · [Knowledge Tracing](http://127.0.0.1:8765/#read/155) · [Learning Outcome Evaluation](http://127.0.0.1:8765/#read/183)

### 심화 학습 자료

- [Corbett & Anderson · Knowledge Tracing](https://doi.org/10.1007/BF01099821)
- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 126. 기기 측 하네스 · Client-side Harness

### 왜 필요한가

학생이 사진을 다시 찍는 동안 첫 촬영 결과가 도착할 수 있다. 화면이 바뀌었다고 외부 실행도 자동으로 끝나지는 않는다.

### 시스템 안의 위치

화면 이벤트 → 기기 실행 조정 → 권한·도구 → 화면 갱신

### 동작 원리

기기에서 현재 턴, 실행 중인 Task, 사용자 응답을 기다리는 호출 ID를 관리한다. SwiftUI View는 상태를 표시하고 촬영과 전송을 조정하는 객체가 실행 상태를 소유하면 화면 재생성과 작업 재시작을 분리할 수 있다.

### 수학 튜터 사례

촬영 버튼을 두 번 눌러도 같은 요청에 카메라가 두 번 열리지 않게 한다. 나중에 도착한 결과는 현재 턴과 요청 ID가 모두 일치할 때만 반영한다.

### 관련 개념

[Hybrid Harness Architecture](http://127.0.0.1:8765/#read/127) · [Client-side Tool Calling](http://127.0.0.1:8765/#read/136) · [Application Lifecycle](http://127.0.0.1:8765/#read/140)

### 심화 학습 자료

- [Apple · ScenePhase](https://developer.apple.com/documentation/swiftui/scenephase)
- [Apple · SwiftUI 데이터 모델](https://developer.apple.com/documentation/swiftui/model-data)

## 127. 서버 측 하네스 · Server-side Harness

### 왜 필요한가

앱이 백그라운드에서 정지해도 제출한 서술형 채점은 끝나야 할 수 있다.

### 시스템 안의 위치

앱 요청 → 서버 실행 ID → 장기 작업 → 상태 조회

### 동작 원리

서버가 작업을 생성하고 ID를 반환한다. 실행 상태와 결과는 연결과 별개로 저장한다. 앱은 그 ID의 이벤트를 구독하거나 재접속 때 현재 상태를 조회한다. 연결 종료를 취소로 볼지는 제품 계약으로 정한다.

### 수학 튜터 사례

영상 수업 앱으로 전환한 사이 채점이 끝났다면 복귀 때 새 요청을 만들지 않고 완료 결과를 읽는다. 작업 조회 때도 현재 사용자의 소유권을 검사한다.

### 관련 개념

[Checkpoint / Resume](http://127.0.0.1:8765/#read/112) · [Hybrid Harness Architecture](http://127.0.0.1:8765/#read/127) · [Reconnection / Cancellation](http://127.0.0.1:8765/#read/141)

### 심화 학습 자료

- [LangGraph · Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- [Apple · ScenePhase](https://developer.apple.com/documentation/swiftui/scenephase)

## 128. 기기와 서버의 실행 분담 · Hybrid Harness Architecture

### 왜 필요한가

서버는 대화를 유지할 수 있지만 학생이 카메라 촬영에 동의했는지 대신 결정할 수 없다.

### 시스템 안의 위치

서버 계획 → 기기 요청 → 사용자 선택 → 서버 재개

### 동작 원리

서버는 전체 실행 상태를 소유하고 기기는 사용자 상호작용을 담당한다. 기기 동작이 필요하면 호출 ID와 만료 시각을 보낸다. 서버는 해당 호출에 대한 성공, 거부 또는 만료를 한 번만 처리한다.

### 수학 튜터 사례

촬영 대기 도중 학생이 식을 직접 입력하면 촬영 요청을 종료한다. 뒤늦게 업로드가 끝난 사진이 현재 풀이를 덮지 않도록 만료된 호출의 결과를 거부한다.

### 관련 개념

[Client-side Harness](http://127.0.0.1:8765/#read/125) · [Server-side Harness](http://127.0.0.1:8765/#read/126) · [Client-side Tool Calling](http://127.0.0.1:8765/#read/136)

### 심화 학습 자료

- [OpenAI · Function calling](https://developers.openai.com/api/docs/guides/function-calling/)
- [Apple · ScenePhase](https://developer.apple.com/documentation/swiftui/scenephase)

## 129. 스트리밍 규약 · Streaming Protocol

### 왜 필요한가

“양변에서”까지만 보이고 연결이 닫혔다. 짧은 답이 완성된 것인지 전송이 끊긴 것인지 문자열만으로 구별할 수 없다.

### 시스템 안의 위치

전송 바이트 → 이벤트 경계 → 타입·순번 → 화면 상태

### 동작 원리

바이트를 순차적으로 디코딩하고 약속한 경계까지 모은 후 한 이벤트를 읽는다. 턴과 순번을 검사해 시작·내용·완료·실패를 처리한다. SSE는 빈 줄이 이벤트 경계이고 이 앱의 NDJSON은 한 줄이 JSON 한 개다.

### 수학 튜터 사례

#1 시작, #2 ‘양변’, #4 완료가 오면 #3 누락을 먼저 확인한다. Swift에서 AsyncSequence가 끝나도 업무상 완료 이벤트를 보지 못했다면 미완료로 표시할 수 있다.

### 관련 개념

[SSE / WebSocket / WebRTC](http://127.0.0.1:8765/#read/17) · [Token / Text Delta](http://127.0.0.1:8765/#read/129) · [Reconnection / Cancellation](http://127.0.0.1:8765/#read/141)

### 심화 학습 자료

- [MDN · Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
- [Apple · AsyncSequence](https://developer.apple.com/documentation/swift/asyncsequence)

## 130. 토큰과 텍스트 조각 · Token / Text Delta

### 왜 필요한가

스트리밍 콜백이 20번 왔다고 모델이 20토큰을 생성했다고 계산하면 사용량이 어긋난다.

### 시스템 안의 위치

모델 토큰 → 문자 복원 → 이벤트 조각 → 화면 문자열

### 동작 원리

토큰화는 모델 어휘의 경계, 네트워크 청크는 전송의 경계, 델타는 앱에 전달되는 변경 내용의 경계다. 한 토큰이 완전한 유니코드 문자가 아닐 수 있고 서버는 여러 토큰을 묶어 보낼 수 있다.

### 수학 튜터 사례

UTF-8 ‘양’의 세 바이트가 두 번에 나뉘면 첫 수신만으로 문자열을 확정할 수 없다. 불완전한 바이트는 다음 입력까지 보관한다. 과금이나 속도 분석에는 제공된 토큰 계수를 쓴다.

### 관련 개념

[Tokenizer / Token](http://127.0.0.1:8765/#read/2) · [Streaming Protocol](http://127.0.0.1:8765/#read/128) · [TTFT / TPOT / Throughput](http://127.0.0.1:8765/#read/41)

### 심화 학습 자료

- [Apple · AsyncSequence](https://developer.apple.com/documentation/swift/asyncsequence)
- [MDN · Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)

## 131. 이벤트 기반 아키텍처 · Event-driven Architecture

### 왜 필요한가

네트워크 코드가 화면을 직접 수정하면 재접속, 취소, 완료가 겹쳤을 때 어떤 순서로 그려졌는지 재현하기 어렵다.

### 시스템 안의 위치

도착 이벤트 → 상태 전이 → 관찰 가능한 값 → SwiftUI

### 동작 원리

전송 형식을 앱 이벤트로 변환하고 한 지점에서 상태에 적용한다. 이미 처리한 순번은 건너뛰며 완료 이후 변경은 거부한다. MainActor가 화면 갱신을 직렬화해도 논리적인 이벤트 순서가 자동으로 복원되지는 않는다.

### 수학 튜터 사례

‘시작 → 텍스트 A → 취소 → 텍스트 B’를 네트워크 없이 재생한다. 마지막 조각이 추가되지 않아야 하고 취소 상태에서도 표시할 기존 내용은 정책으로 정한다.

### 관련 개념

[State Machine](http://127.0.0.1:8765/#read/111) · [Streaming Protocol](http://127.0.0.1:8765/#read/128) · [Structured Output Rendering](http://127.0.0.1:8765/#read/135)

### 심화 학습 자료

- [Apple · AsyncSequence](https://developer.apple.com/documentation/swift/asyncsequence)
- [Apple · SwiftUI 데이터 모델](https://developer.apple.com/documentation/swiftui/model-data)

## 132. 미완성 JSON · Partial JSON

### 왜 필요한가

도구 인자가 여러 조각으로 들어오면 첫 조각의 숫자 1이 실제로는 12의 앞자리일 수 있다.

### 시스템 안의 위치

문자열 델타 → 호출별 버퍼 → 완료 신호 → 역직렬화

### 동작 원리

호출 ID별 버퍼에 순서대로 델타를 붙인다. 문자열 안의 괄호나 이스케이프 문자 때문에 닫는 중괄호 하나만으로 끝을 추정하면 안 된다. 프로토콜이 정한 완성 경계에서 디코딩하고 스키마를 검사한다.

### 수학 튜터 사례

page 필드가 1 다음에 2로 이어지면 최종 12쪽만 조회한다. 완료 전 연결이 닫히면 미완성 요청은 실행하지 않고 복구하거나 오류로 마친다.

### 관련 개념

[Structured Output](http://127.0.0.1:8765/#read/107) · [Streaming Protocol](http://127.0.0.1:8765/#read/128) · [Client-side Tool Calling](http://127.0.0.1:8765/#read/136)

### 심화 학습 자료

- [OpenAI · Function calling](https://developers.openai.com/api/docs/guides/function-calling/)
- [Apple · Codable](https://developer.apple.com/documentation/swift/codable)

## 133. 생성형 인터페이스 · Generative UI

### 왜 필요한가

같은 분수도 크기 비교에는 수직선, 부분과 전체의 관계에는 분할 막대가 더 적절할 수 있다.

### 시스템 안의 위치

학생 맥락 → 표현 제안 → 허용 컴포넌트 → UI

### 동작 원리

모델이 표시할 유형과 값을 구조화해 제안한다. 앱은 지원 목록과 데이터 범위를 검사하고 사전에 구현한 뷰를 생성한다. 모델이 결정할 수 있는 표현 선택과 앱의 실행 권한을 분리한다.

### 수학 튜터 사례

3/4를 막대로 그릴 때 전체 칸이 4개이고 선택 칸이 3개인지 확인한다. 분모가 0이면 그리지 않고 오류를 복구하며 접근성 설명에도 같은 수치를 제공한다.

### 관련 개념

[Server-driven UI](http://127.0.0.1:8765/#read/133) · [Component Registry](http://127.0.0.1:8765/#read/134) · [Structured Output Rendering](http://127.0.0.1:8765/#read/135)

### 심화 학습 자료

- [OpenAI · Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs/)
- [Apple · SwiftUI 데이터 모델](https://developer.apple.com/documentation/swiftui/model-data)

## 134. 서버 주도 UI · Server-driven UI

### 왜 필요한가

앱 배포를 기다리지 않고 학년마다 다른 순서로 힌트와 퀴즈를 보여 주고 싶다.

### 시스템 안의 위치

서버 화면 명세 → 버전 확인 → 로컬 뷰 구성

### 동작 원리

서버는 지원 가능한 블록의 순서와 데이터를 반환한다. 앱은 해당 버전의 명세를 해석해 네이티브 뷰로 만든다. 규칙 엔진이나 사람이 화면 명세를 작성할 수도 있어 생성 모델이 필수는 아니다.

### 수학 튜터 사례

새 수직선 뷰가 없는 구버전에는 의미가 같은 텍스트를 제공한다. 필수 입력 블록을 건너뛰면 풀이 제출이 불가능해지므로 대체 경로까지 정의한다.

### 관련 개념

[Generative UI](http://127.0.0.1:8765/#read/132) · [Component Registry](http://127.0.0.1:8765/#read/134) · [Routing](http://127.0.0.1:8765/#read/109)

### 심화 학습 자료

- [Apple · SwiftUI 데이터 모델](https://developer.apple.com/documentation/swiftui/model-data)
- [OpenAI · Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs/)

## 135. 컴포넌트 레지스트리 · Component Registry

### 왜 필요한가

서버가 추가한 이름을 앱이 모를 때 화면 전체가 비어 버리는 일을 피해야 한다.

### 시스템 안의 위치

유형 식별자 → 등록 항목 조회 → 모델 디코딩 → 뷰 생성

### 동작 원리

지원하는 유형과 버전별로 입력 타입과 렌더러를 연결한다. Swift에서는 관련값을 가진 enum과 switch로 제한된 목록을 표현할 수 있다. 미등록 타입에 대한 분기도 같은 지점에 둔다.

### 수학 튜터 사례

numberLine.v1은 범위와 표시 위치를 읽고 quiz.v1은 보기 배열을 읽는다. 알 수 없는 v2를 받으면 서버의 대체 문구를 표시하고 실패한 유형만 진단에 남긴다.

### 관련 개념

[Tool Definition / JSON Schema](http://127.0.0.1:8765/#read/105) · [Generative UI](http://127.0.0.1:8765/#read/132) · [Structured Output Rendering](http://127.0.0.1:8765/#read/135)

### 심화 학습 자료

- [Apple · SwiftUI 데이터 모델](https://developer.apple.com/documentation/swiftui/model-data)
- [Apple · Codable](https://developer.apple.com/documentation/swift/codable)

## 136. 구조화 응답 렌더링 · Structured Output Rendering

### 왜 필요한가

JSON을 정상적으로 읽었는데도 보기 3개 중 네 번째를 강조하려다 오류가 발생할 수 있다.

### 시스템 안의 위치

완성 응답 → Decodable → 도메인 검증 → 표시 상태

### 동작 원리

먼저 전달 형식을 DTO로 읽는다. 보기 수, 인덱스 범위, 현재 수업 단계에서 공개 가능한 필드를 검사한 뒤 화면이 그릴 수 있는 상태로 변환한다. 값이 잘못된 경우의 표시도 미리 정의한다.

### 수학 튜터 사례

서버가 1부터 세는 번호와 앱이 0부터 세는 인덱스를 혼동하지 않게 변환을 한 번만 한다. 가장 첫 보기와 마지막 보기를 테스트하면 경계 오류를 발견하기 쉽다.

### 관련 개념

[Structured Output](http://127.0.0.1:8765/#read/107) · [Partial JSON](http://127.0.0.1:8765/#read/131) · [Component Registry](http://127.0.0.1:8765/#read/134)

### 심화 학습 자료

- [Apple · Codable](https://developer.apple.com/documentation/swift/codable)
- [Apple · SwiftUI 데이터 모델](https://developer.apple.com/documentation/swiftui/model-data)

## 137. 기기 도구 호출 · Client-side Tool Calling

### 왜 필요한가

서버가 ‘현재 풀이 사진이 필요함’을 판단해도 카메라를 열고 촬영을 취소하는 주체는 학생이다.

### 시스템 안의 위치

도구 제안 → 기기 확인 → 사용자 행동 → 결과 응답

### 동작 원리

앱은 허용된 동작인지와 현재 화면에서 수행할 수 있는지를 확인한다. 실행 후 원래 호출 ID에 촬영 성공, 취소, 권한 거부 같은 구체적인 결과를 연결해 모델에 전달한다.

### 수학 튜터 사례

취소를 빈 이미지 성공으로 전달하면 인식 실패로 오해해 다시 촬영을 요구할 수 있다. 거부가 확정되면 다음 선택지로 직접 입력을 제공한다.

### 관련 개념

[Tool Calling / Function Calling](http://127.0.0.1:8765/#read/104) · [Hybrid Harness Architecture](http://127.0.0.1:8765/#read/127) · [Permission Management](http://127.0.0.1:8765/#read/139)

### 심화 학습 자료

- [OpenAI · Function calling](https://developers.openai.com/api/docs/guides/function-calling/)
- [Apple · 카메라와 마이크 접근 권한](https://developer.apple.com/documentation/avfoundation/requesting-authorization-to-capture-and-save-media)

## 138. 기기 기능 목록 · Device Capability Registry

### 왜 필요한가

같은 앱도 기종과 보호자 설정, 실행 상태에 따라 사용할 수 있는 도구가 달라진다.

### 시스템 안의 위치

기능 탐색 → 현재 가용성 → 선택지 제공 → 실행 전 재확인

### 동작 원리

지원 여부, OS 권한, 지금 실행할 수 있는지를 각각 관리한다. 서버에는 현재 과제에 필요한 최소 기능만 알린다. 선택 목록을 보낸 이후 상황이 바뀔 수 있어 실행 시 다시 확인한다.

### 수학 튜터 사례

마이크가 장착되어 있어도 접근을 거부했거나 다른 세션이 사용 중이면 처리 방식이 다르다. 지원하지 않음, 거부, 일시 불가를 구분해 UI를 고른다.

### 관련 개념

[Routing](http://127.0.0.1:8765/#read/109) · [Client-side Tool Calling](http://127.0.0.1:8765/#read/136) · [Permission Management](http://127.0.0.1:8765/#read/139)

### 심화 학습 자료

- [Apple · 카메라와 마이크 접근 권한](https://developer.apple.com/documentation/avfoundation/requesting-authorization-to-capture-and-save-media)
- [Apple · ScenePhase](https://developer.apple.com/documentation/swiftui/scenephase)

## 139. 센서 도구 · Camera / Microphone / Location Tools

### 왜 필요한가

수식만 필요하지만 원본 사진에는 이름표, 다른 사람의 필기, 위치 메타데이터도 담길 수 있다.

### 시스템 안의 위치

사용자 요청 → 최소 범위 수집 → 미리보기 → 선택 전송

### 동작 원리

작업에 필요한 센서를 고르고 사용 시점에 취득 범위를 제한한다. 기기에서 필요한 영역을 잘라내거나 텍스트로 변환할 수 있는지 살핀다. 불필요한 원본이 로그와 임시 파일에 남지 않는지도 확인한다.

### 수학 튜터 사례

방정식 풀이에서는 촬영한 한 줄을 잘라 인식 결과부터 보여 준다. 위치 정보는 풀이에 필요하지 않으므로 요청 목록에서 제외한다.

### 관련 개념

[Permission Management](http://127.0.0.1:8765/#read/139) · [Multimodal Input](http://127.0.0.1:8765/#read/142) · [Data Privacy / PII](http://127.0.0.1:8765/#read/193)

### 심화 학습 자료

- [Apple · 카메라와 마이크 접근 권한](https://developer.apple.com/documentation/avfoundation/requesting-authorization-to-capture-and-save-media)
- [OWASP · Logging and data exclusion](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

## 140. 기기 권한 관리 · Permission Management

### 왜 필요한가

학생이 카메라를 한 번 거부한 뒤 매번 권한 요청 화면으로 돌아가면 텍스트 풀이까지 막힌다.

### 시스템 안의 위치

기능 선택 → OS 상태 확인 → 권한 요청 → 대체 경로

### 동작 원리

미결정이면 필요한 이유를 설명하고 OS에 요청한다. 거부·제한 상태에서는 가능한 대안을 제시한다. 설정 앱을 다녀왔을 때 상태를 다시 읽고, 외부 전송의 의사 확인은 센서 접근과 별개로 다룬다.

### 수학 튜터 사례

카메라 접근을 허용했어도 사용자가 사진 미리보기에서 취소하면 업로드하지 않는다. 텍스트 질문처럼 독립된 작업은 권한 응답을 기다리지 않게 한다.

### 관련 개념

[Permission Management](http://127.0.0.1:8765/#read/120) · [Device Capability Registry](http://127.0.0.1:8765/#read/137) · [Application Lifecycle](http://127.0.0.1:8765/#read/140)

### 심화 학습 자료

- [Apple · 카메라와 마이크 접근 권한](https://developer.apple.com/documentation/avfoundation/requesting-authorization-to-capture-and-save-media)
- [Apple · ScenePhase](https://developer.apple.com/documentation/swiftui/scenephase)

## 141. 앱 생명주기 · Application Lifecycle

### 왜 필요한가

학생이 알림을 확인하는 잠깐의 비활성과 앱이 장시간 정지되는 상황은 다르다. 전환 이벤트 하나로 수업 종료를 확정할 수 없다.

### 시스템 안의 위치

활성 상태 → 비활성·백그라운드 → 복귀 → 상태 대조

### 동작 원리

실행 ID와 처리한 마지막 순번을 진행 중에도 저장한다. SwiftUI의 scenePhase로 화면 재개 시점을 관찰하고 서버의 상태와 대조한다. 종료 직전에 항상 저장할 시간이 주어진다고 전제하지 않는다.

### 수학 튜터 사례

응답 중 앱을 벗어난 뒤 서버에서 이미 끝났다면 최종 결과를 복원한다. 진행 중이면 누락 이벤트부터 구독하고 새 요청을 만들지 않는다.

### 관련 개념

[Client-side Harness](http://127.0.0.1:8765/#read/125) · [Server-side Harness](http://127.0.0.1:8765/#read/126) · [Reconnection / Cancellation](http://127.0.0.1:8765/#read/141)

### 심화 학습 자료

- [Apple · ScenePhase](https://developer.apple.com/documentation/swiftui/scenephase)

## 142. 연결 복구와 실행 취소 · Reconnection / Cancellation

### 왜 필요한가

학생이 지하철에서 통신을 잃은 경우와 ‘중단’을 누른 경우는 모두 연결 종료로 보일 수 있지만 의도는 다르다.

### 시스템 안의 위치

구독 중단 → 실행 상태 조회 → 재구독 또는 취소 확인

### 동작 원리

재접속에는 실행 ID와 마지막 적용 순번을 사용한다. 사용자 취소는 로컬 구독을 종료하고 필요하면 서버에 실행 취소를 따로 요청한다. 취소와 완료가 경합하면 서버가 확정한 상태를 다시 읽는다.

### 수학 튜터 사례

#8까지 표시하고 재연결 후 #7부터 받았다면 #9부터 적용한다. 서버에서 기록 보존 기간이 끝났다면 마지막 상태 전체를 받아 화면을 다시 구성한다.

### 관련 개념

[Checkpoint / Resume](http://127.0.0.1:8765/#read/112) · [Retry / Timeout / Cancellation](http://127.0.0.1:8765/#read/113) · [Streaming Protocol](http://127.0.0.1:8765/#read/128)

### 심화 학습 자료

- [MDN · Server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)
- [Apple · ScenePhase](https://developer.apple.com/documentation/swiftui/scenephase)

## 143. 복합 입력 구성 · Multimodal Input

### 왜 필요한가

학생이 사진 A를 보낸 직후 사진 B를 찍으면 업로드가 끝난 순서와 질문한 순서가 다를 수 있다.

### 시스템 안의 위치

사진·발화 수집 → 시도별 묶기 → 전송 준비 → 모델 요청

### 동작 원리

사용자가 전송할 때 텍스트, 첨부 식별자와 순서를 한 시도로 묶는다. 필수 첨부가 준비되기 전에 질문을 확정하지 않는다. 파일이 바뀌면 새 버전을 구분한다.

### 수학 튜터 사례

“두 번째 줄이 왜 틀려?”가 사진 A를 가리키는데 최신 사진 B를 붙이면 그럴듯한 오답이 나온다. 두 업로드 완료 순서를 뒤집어 테스트한다.

### 관련 개념

[Multimodal Model](http://127.0.0.1:8765/#read/10) · [Document Parsing / OCR](http://127.0.0.1:8765/#read/64) · [Camera / Microphone / Location Tools](http://127.0.0.1:8765/#read/138)

### 심화 학습 자료

- [OpenAI · Vision inputs](https://developers.openai.com/api/docs/guides/images-vision/)
- [Apple · 카메라와 마이크 접근 권한](https://developer.apple.com/documentation/avfoundation/requesting-authorization-to-capture-and-save-media)

## 144. 음성 인식과 합성 · Speech-to-Text / Text-to-Speech

### 왜 필요한가

‘이 분의 일’을 문자의 등장 순서로 해석하면 2/1로 뒤집힐 수 있다. 화면 수식을 기계적으로 읽어도 같은 문제가 생긴다.

### 시스템 안의 위치

입력 음성 → 전사 → 수식 확인 → 답변 낭독

### 동작 원리

음성 인식에서 나온 임시 텍스트와 확정 텍스트를 구분한다. 수학 표현을 의미 구조로 변환하고 사용자에게 확인한 다음 모델에 전달한다. 낭독할 때에는 분자·분모와 괄호 구조를 반영한 문장으로 풀어 준다.

### 수학 튜터 사례

−(2+3)을 ‘마이너스 이 더하기 삼’으로 읽으면 −2+3으로 들릴 수 있다. ‘괄호 안의 합 전체에 마이너스를 붙인다’처럼 범위를 보존하는지 검토한다.

### 관련 개념

[Voice Activity Detection](http://127.0.0.1:8765/#read/144) · [Realtime Voice Interaction](http://127.0.0.1:8765/#read/145) · [Answer Evaluation](http://127.0.0.1:8765/#read/166)

### 심화 학습 자료

- [Apple · Speech](https://developer.apple.com/documentation/speech)
- [Apple · AVSpeechSynthesizer](https://developer.apple.com/documentation/avfaudio/avspeechsynthesizer)

## 145. 음성 활동 검출 · Voice Activity Detection

### 왜 필요한가

학생은 “양변에…”라고 말하고 계산하느라 잠시 멈춘다. 너무 빨리 끝으로 판단하면 튜터가 말을 끊는다.

### 시스템 안의 위치

오디오 프레임 → 발화 가능성 → 시작·끝 이벤트

### 동작 원리

짧은 프레임 단위로 음성 가능성을 추정하고 일정 기간의 침묵을 기준으로 구간을 닫을 수 있다. 시작 직전 오디오를 일부 보관하면 첫 음절 손실을 줄인다. 말소리의 유무와 문장의 의미상 완결은 다르다.

### 수학 튜터 사례

종료를 판단하는 침묵 시간을 늘리면 중간 끊김은 줄지만 답변 시작이 늦어질 수 있다. 긴 생각 멈춤과 실제 문장 끝을 따로 표시한 샘플에서 비교한다.

### 관련 개념

[Speech-to-Text / Text-to-Speech](http://127.0.0.1:8765/#read/143) · [Realtime Voice Interaction](http://127.0.0.1:8765/#read/145) · [Latency / Throughput](http://127.0.0.1:8765/#read/188)

### 심화 학습 자료

- [OpenAI · Voice activity detection](https://developers.openai.com/api/docs/guides/realtime-vad/)

## 146. 실시간 음성 상호작용 · Realtime Voice Interaction

### 왜 필요한가

튜터가 긴 설명을 재생하는 중에 학생이 “잠깐만”이라고 끼어들면 생성된 분량과 실제로 들은 분량이 달라진다.

### 시스템 안의 위치

마이크 입력 → 턴 판정 → 응답 생성 → 스피커 재생

### 동작 원리

발화 시작을 감지하면 재생 대기열을 멈추고 현재 응답의 생성을 중단하도록 요청한다. 세션에는 어디까지 재생됐는지 반영해 이후 모델이 듣지 못한 내용을 전제로 삼지 않게 한다.

### 수학 튜터 사례

10초를 생성했지만 4초만 재생했다면 나머지 6초는 학생이 들은 설명으로 기록하지 않는다. 이전 응답의 오디오가 뒤늦게 와도 새 발화와 섞이지 않도록 턴을 구분한다.

### 관련 개념

[Voice Activity Detection](http://127.0.0.1:8765/#read/144) · [Reconnection / Cancellation](http://127.0.0.1:8765/#read/141) · [SSE / WebSocket / WebRTC](http://127.0.0.1:8765/#read/17)

### 심화 학습 자료

- [MDN · WebRTC](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)
- [OpenAI · Realtime conversations](https://developers.openai.com/api/docs/guides/realtime-conversations/)

## 147. 지능형 튜터링 시스템 · Intelligent Tutoring System (ITS)

### 왜 필요한가

“x=4야”라고 답하면 당장 문제는 끝난다. 학생이 다음 방정식을 혼자 풀 수 있는지는 아직 알 수 없다. 튜터가 이어서 결정할 일은 다음에 무엇을 시켜 볼 것인가다.

### 시스템 안의 위치

학생 풀이 → 정오와 오류 판정 → 학생 상태 갱신 → 다음 활동 → 새 풀이

### 동작 원리

도메인 모델은 수학적으로 허용되는 변환을 제시한다. 학습자 모델은 관찰된 시도에서 어떤 기술이 불안한지 추정한다. 교수 모델은 지금 줄 도움을 정하고 인터페이스는 그 도움을 보여 준 뒤 다음 시도를 받는다. 이 네 역할을 한 프로세스에서 구현할 수도 있다.

### 수학 튜터 사례

학생이 2x+3=11 다음에 2x=14를 썼다. 검산기는 두 식이 동치가 아님을 확인한다. 부호 실수인지 등식 이해의 문제인지는 아직 가설이다. 앱이 ‘양변에 한 연산을 물어본다’를 선택하고 LLM이 질문을 쓴다. 학생이 수정하면 새 문제에서 같은 원리를 혼자 적용하는지 관찰한다.

### 관련 개념

[Domain Model](http://127.0.0.1:8765/#read/147) · [Learner Model](http://127.0.0.1:8765/#read/148) · [Pedagogical Model](http://127.0.0.1:8765/#read/149) · [Interface Model](http://127.0.0.1:8765/#read/150)

### 심화 학습 자료

- [JMIR · 지능형 튜터의 네 가지 구성 모델과 응용 사례](https://games.jmir.org/2024/1/e55231/)
- [Corbett & Anderson · Knowledge Tracing](https://doi.org/10.1007/BF01099821)

## 148. 수학 도메인 모델 · Domain Model

### 왜 필요한가

학생이 교과서와 다른 순서로 풀었다고 틀렸다고 할 수는 없다. 검증하려는 대상이 답인지, 풀이 과정인지부터 정해야 한다.

### 시스템 안의 위치

원문과 풀이 단계 → 허용한 변환 검사 → 판정 근거

### 동작 원리

문제의 변수 범위와 조건, 유효한 연산과 학습 목표를 표현한다. 방정식에서는 변환이 해집합을 보존하는지 검사하고 조건을 추가하는 연산은 별도로 처리한다. 답이 맞는지와 단원의 목표 연산을 연습했는지는 다른 결과로 남길 수 있다.

### 수학 튜터 사례

x²=x를 양변에서 x로 나누면 x=1만 남고 x=0을 잃는다. ‘같은 수로 양쪽을 나눴다’는 설명만 통과시키면 안 된다. 0이 될 수 있는 식으로 나누기 전에 조건을 분기해야 한다.

### 관련 개념

[Knowledge Component](http://127.0.0.1:8765/#read/151) · [Answer Evaluation](http://127.0.0.1:8765/#read/166) · [Teaching Policy](http://127.0.0.1:8765/#read/167)

### 심화 학습 자료

- [JMIR · 지능형 튜터의 네 가지 구성 모델과 응용 사례](https://games.jmir.org/2024/1/e55231/)
- [IES · 중등 대수 학습 지도 전략](https://ies.ed.gov/ncee/wwc/PracticeGuide/20)

## 149. 학습자 모델 · Learner Model

### 왜 필요한가

두 학생이 모두 4라고 답했다. 한 명은 독립적으로 풀었고 다른 한 명은 답이 포함된 해설을 보았다. 정답 표시 하나로는 다음 과제를 고르기 어렵다.

### 시스템 안의 위치

문항별 관찰 → 지식 요소별 근거 → 현재 수준 추정

### 동작 원리

학생별로 문항이 요구한 기술, 시도 순서, 도움의 종류, 관측 시점을 기록한다. 이 근거로 숙련도와 불확실성을 추정하고 다음 증거가 생기면 갱신한다. 저장한 사실과 그 사실에서 추론한 가설을 분리한다.

### 수학 튜터 사례

“수학 하위권” 대신 ‘등식 유지 4회 독립 성공, 음수 분배는 도움 후 1회 성공’이라고 표현한다. 다음에는 음수 분배를 단독으로 묻는 짧은 문제로 부족한 근거를 채운다.

### 관련 개념

[Knowledge Component](http://127.0.0.1:8765/#read/151) · [Knowledge State](http://127.0.0.1:8765/#read/152) · [Knowledge Tracing](http://127.0.0.1:8765/#read/155)

### 심화 학습 자료

- [Corbett & Anderson · Knowledge Tracing](https://doi.org/10.1007/BF01099821)
- [Jia et al. · 문항과 지식 요소의 대응 관계](https://arxiv.org/abs/2304.08168)

## 150. 교수 모델 · Pedagogical Model

### 왜 필요한가

도움이 필요하다는 사실만으로 정답을 보여 줄지, 확인 질문을 할지, 더 쉬운 예제를 줄지 결정할 수 없다.

### 시스템 안의 위치

학습 목표·현재 증거 → 교수 행동 선택 → 표현 생성

### 동작 원리

목표 지식과 관측 근거를 받아 가능한 행동을 좁힌다. 첫 실수에는 이유를 묻고 같은 단계에서 반복 실패하면 부분 예시를 주는 식이다. 정해진 정책 안에서 모델은 어휘와 문장을 학생에게 맞출 수 있다.

### 수학 튜터 사례

같은 2x=14라도 직전 세 문제를 독립적으로 푼 학생에게는 ‘다시 대입해 볼까?’를, 양변 개념이 불안한 학생에게는 저울 그림을 제시한다. 성공 뒤에는 지원을 줄여 효과를 확인한다.

### 관련 개념

[Learner Model](http://127.0.0.1:8765/#read/148) · [Scaffolding](http://127.0.0.1:8765/#read/163) · [Teaching Policy](http://127.0.0.1:8765/#read/167)

### 심화 학습 자료

- [JMIR · 지능형 튜터의 네 가지 구성 모델과 응용 사례](https://games.jmir.org/2024/1/e55231/)
- [OpenAI · Study mode와 교수 설계](https://openai.com/index/chatgpt-study-mode/)

## 151. 학습 상호작용 모델 · Interface Model

### 왜 필요한가

학생이 막대를 잘못 끌었을 때 분수 개념이 부족한지, 손가락이 미끄러졌는지 단일 좌표로 알 수 없다.

### 시스템 안의 위치

교수 행동 → 화면 표현 → 학생 조작 → 관찰 이벤트

### 동작 원리

교수 모델이 정한 활동을 기기에 맞는 표현으로 바꾸고, 조작 결과를 다시 의미 있는 학습 사건으로 변환한다. 드래그 중간 위치와 학생이 제출한 최종 상태를 구분한다.

### 수학 튜터 사례

4칸 중 3칸 선택을 터치와 VoiceOver 모두에서 같은 ‘3/4 제출’로 기록한다. 드래그 중간에 지나간 1/4와 2/4를 오답 두 건으로 세지 않는다.

### 관련 개념

[Generative UI](http://127.0.0.1:8765/#read/132) · [Learner Model](http://127.0.0.1:8765/#read/148) · [Answer Evaluation](http://127.0.0.1:8765/#read/166)

### 심화 학습 자료

- [JMIR · 지능형 튜터의 네 가지 구성 모델과 응용 사례](https://games.jmir.org/2024/1/e55231/)
- [Apple · SwiftUI 데이터 모델](https://developer.apple.com/documentation/swiftui/model-data)

## 152. 지식 요소 · Knowledge Component

### 왜 필요한가

‘방정식’ 하나로만 성취를 기록하면 무엇을 다시 가르칠지 알 수 없다. 너무 잘게 나누면 요소마다 관찰할 사례가 부족해진다.

### 시스템 안의 위치

문항 분석 → 필요 기술 연결 → 단계별 증거

### 동작 원리

여러 문항에서 재사용할 수 있는 기능을 가정하고 어떤 단계가 어떤 기능을 요구하는지 연결한다. 한 문항에 여러 요소가 있을 때 최종 오답을 모든 요소의 실패로 복제하지 않는다.

### 수학 튜터 사례

2x+3=11에서 2x=8까지 맞고 x=6을 썼다면 상수항 제거의 성공과 계수 처리의 의심을 나눈다. 3x=12로 나눗셈만 확인하면 가설을 구분하기 쉽다.

### 관련 개념

[Domain Model](http://127.0.0.1:8765/#read/147) · [Knowledge Graph](http://127.0.0.1:8765/#read/153) · [Knowledge Tracing](http://127.0.0.1:8765/#read/155)

### 심화 학습 자료

- [Jia et al. · 문항과 지식 요소의 대응 관계](https://arxiv.org/abs/2304.08168)
- [Corbett & Anderson · Knowledge Tracing](https://doi.org/10.1007/BF01099821)

## 153. 지식 상태 · Knowledge State

### 왜 필요한가

어제 한 번 틀렸다는 사실과 지금 독립적으로 풀 가능성은 다르다. 추정치를 사용할 때 어떤 관찰에 기반했는지 알아야 한다.

### 시스템 안의 위치

이전 추정 → 새 증거 → 시점별 상태

### 동작 원리

특정 지식 요소에 대해 상태를 숙달·미숙달이나 확률로 표현한다. 같은 숫자라도 숙달했을 확률과 다음 문항을 맞힐 확률은 추측과 실수 때문에 달라질 수 있다.

### 수학 튜터 사례

숙달 확률 0.7, 숙달해도 실수할 확률 0.1, 미숙해도 맞힐 확률 0.2로 가정하면 다음 정답 확률은 0.7×0.9+0.3×0.2=0.69다. 학생에게 70점으로 표시할 값이 아니다.

### 관련 개념

[Learner Model](http://127.0.0.1:8765/#read/148) · [Knowledge Tracing](http://127.0.0.1:8765/#read/155) · [Item Response Theory](http://127.0.0.1:8765/#read/158)

### 심화 학습 자료

- [Corbett & Anderson · Knowledge Tracing](https://doi.org/10.1007/BF01099821)
- [Columbia · Item Response Theory](https://www.publichealth.columbia.edu/research/population-health-methods/item-response-theory)

## 154. 지식 그래프 · Knowledge Graph

### 왜 필요한가

문항 태그 목록만으로는 ‘통분’이 지금 문제의 선행 기술인지 단순 관련 주제인지 알기 어렵다.

### 시스템 안의 위치

교과 개념 → 관계 유형과 방향 → 연결된 활동 조회

### 동작 원리

문항, 지식 요소, 예시를 구별해 노드로 둔다. 요구한다, 예시다, 선행한다처럼 의미를 붙인 간선을 만든다. 추천할 때는 목적에 맞는 간선만 따라가 관련 문항을 구한다.

### 수학 튜터 사례

분수 덧셈에서 막힌 학생에게 공통분모를 만드는 활동을 찾는다. 그래프가 설명하는 것은 교과 구조다. 그 학생이 통분을 모른다는 추정에는 별도 풀이 근거가 필요하다.

### 관련 개념

[Knowledge Component](http://127.0.0.1:8765/#read/151) · [Prerequisite Relationship](http://127.0.0.1:8765/#read/154) · [Graph RAG](http://127.0.0.1:8765/#read/79)

### 심화 학습 자료

- [Jia et al. · 문항과 지식 요소의 대응 관계](https://arxiv.org/abs/2304.08168)
- [Microsoft · GraphRAG](https://microsoft.github.io/graphrag/)

## 155. 선수 지식 관계 · Prerequisite Relationship

### 왜 필요한가

일차방정식을 못 푼다는 이유로 전 단원을 처음부터 반복시키면 이미 이해한 내용을 또 풀게 된다.

### 시스템 안의 위치

목표 기술 → 선행 조건 탐색 → 진단 문항 → 보완

### 동작 원리

목표 과제에 필요한 선행 기능을 연결하고, 관찰이 부족한 기능을 최소 단위 문항으로 확인한다. 교과서의 배열 순서와 풀이에 반드시 필요한 선행 조건을 구분한다.

### 수학 튜터 사례

괄호가 없는 식은 풀지만 2(x+3)=10만 실패한다면 2(x+3)을 전개하도록 한다. 양변을 2로 먼저 나누는 풀이도 가능하므로 분배법칙을 유일한 해결 조건으로 강제하지 않는다.

### 관련 개념

[Knowledge Graph](http://127.0.0.1:8765/#read/153) · [Mastery Learning](http://127.0.0.1:8765/#read/159) · [Adaptive Learning](http://127.0.0.1:8765/#read/161)

### 심화 학습 자료

- [Bloom · Learning for Mastery (PDF)](https://files.eric.ed.gov/fulltext/ED053419.pdf)
- [IES · 중등 대수 학습 지도 전략](https://ies.ed.gov/ncee/wwc/PracticeGuide/20)

## 156. 지식 추적 · Knowledge Tracing

### 왜 필요한가

정답률 50%라도 앞에서 두 번 틀리고 뒤에 두 번 맞힌 학생과 반대 순서의 학생이 같은 상태라고 보기 어렵다.

### 시스템 안의 위치

순서가 있는 시도 → 현재 상태 추정 → 다음 반응 예측 → 갱신

### 동작 원리

각 시도 직전의 정보로 다음 반응을 예측하고 실제 정오가 관측되면 상태를 갱신한다. 다음 답이나 미래 힌트를 예측 입력에 넣으면 학습이 진행된 것처럼 보이는 데이터 누수가 생긴다.

### 수학 튜터 사례

두 순서의 기록을 같은 초기 상태에서 재생한다. 다음 새 문항에서의 확률 예측을 단순 최근 정답률과 비교해 상태를 추적한 이점이 있는지 판단한다.

### 관련 개념

[Knowledge State](http://127.0.0.1:8765/#read/152) · [Bayesian Knowledge Tracing](http://127.0.0.1:8765/#read/156) · [Deep Knowledge Tracing](http://127.0.0.1:8765/#read/157)

### 심화 학습 자료

- [Corbett & Anderson · Knowledge Tracing](https://doi.org/10.1007/BF01099821)
- [Piech et al. · Deep Knowledge Tracing](https://arxiv.org/abs/1506.05908)

## 157. 베이지안 지식 추적 · Bayesian Knowledge Tracing

### 왜 필요한가

학생이 처음으로 맞혔다. 이미 알고 풀었을 수도 있고 우연히 맞혔을 수도 있다. 한 번의 정답을 얼마나 강한 증거로 받아들여야 할까?

### 시스템 안의 위치

사전 숙련 확률 → 정오 관측 → 베이즈 갱신 → 학습 전이

### 동작 원리

기본 BKT는 한 기술의 숨은 상태를 숙달과 미숙달로 둔다. 숙달 확률 p, 실수율 s, 추측률 g라면 정답이 나오는 두 경로의 확률은 p(1−s)와 (1−p)g다. 첫 값을 두 값의 합으로 나누면 정답을 본 직후의 숙달 확률 q가 된다. 망각이 없는 모형에서는 연습 중 학습할 확률 t를 적용해 q+(1−q)t로 다음 시점을 준비한다.

### 수학 튜터 사례

p=0.4, s=0.1, g=0.2라면 알고 맞힐 확률은 0.4×0.9=0.36, 모르고 맞힐 확률은 0.6×0.2=0.12다. 정답을 본 뒤에는 0.36/0.48=0.75, 학습 전이율이 0.15라면 다음 시점은 0.7875다. 답을 보고 베낀 경우에는 같은 추측률을 적용할 근거가 약하다.

### 관련 개념

[Knowledge Component](http://127.0.0.1:8765/#read/151) · [Knowledge State](http://127.0.0.1:8765/#read/152) · [Knowledge Tracing](http://127.0.0.1:8765/#read/155) · [Deep Knowledge Tracing](http://127.0.0.1:8765/#read/157)

### 심화 학습 자료

- [Corbett & Anderson · Knowledge Tracing](https://doi.org/10.1007/BF01099821)
- [pyBKT · Bayesian Knowledge Tracing](https://github.com/CAHLR/pyBKT)

## 158. 심층 지식 추적 · Deep Knowledge Tracing

### 왜 필요한가

여러 기술이 얽힌 문제에서는 앞서 연습한 다른 기술이 새 문항의 수행과 관계가 있을 수 있다.

### 시스템 안의 위치

문항과 반응 → 신경망 상태 갱신 → 기술별 예측

### 동작 원리

초기 DKT는 문항 또는 기술과 정오를 묶어 순환 신경망에 입력한다. 매 시도의 숨은 상태에서 여러 기술에 대한 다음 성공 가능성을 예측한다. 은닉 좌표 하나가 특정 오개념을 뜻한다고 보기는 어렵다.

### 수학 튜터 사례

같은 학생의 미래 응답을 훈련에 섞지 않고 다음 결과를 예측한다. 기록이 거의 없는 학생 집단도 따로 비교한다. 복잡한 모델이 전체 평균만 높이고 초기 진단은 더 나쁘게 할 수 있다.

### 관련 개념

[Knowledge Tracing](http://127.0.0.1:8765/#read/155) · [Bayesian Knowledge Tracing](http://127.0.0.1:8765/#read/156) · [Training / Validation / Test Dataset](http://127.0.0.1:8765/#read/57)

### 심화 학습 자료

- [Piech et al. · Deep Knowledge Tracing](https://arxiv.org/abs/1506.05908)

## 159. 문항반응이론 · Item Response Theory

### 왜 필요한가

쉬운 문제만 맞힌 학생과 어려운 문제까지 맞힌 학생을 정답 수만으로 비교하면 문항 차이를 놓친다.

### 시스템 안의 위치

학생 능력·문항 특성 → 정답 확률 → 응답 관측

### 동작 원리

가장 단순한 1모수 로지스틱 모형은 능력 θ와 난이도 b의 차이를 확률로 바꾼다. 같은 척도에서 θ=b라면 정답 확률은 0.5다. 확장 모형은 변별도와 추측 등을 별도로 다룬다.

### 수학 튜터 사례

θ−b=1이면 1/(1+e⁻¹)≈0.73이다. 난이도를 임의의 별점으로 넣으면 이 해석을 쓸 수 없다. 문항 특성을 보정한 자료와 추정 오차가 필요하다.

### 관련 개념

[Knowledge State](http://127.0.0.1:8765/#read/152) · [Knowledge Tracing](http://127.0.0.1:8765/#read/155) · [Adaptive Learning](http://127.0.0.1:8765/#read/161)

### 심화 학습 자료

- [Columbia · Item Response Theory](https://www.publichealth.columbia.edu/research/population-health-methods/item-response-theory)

## 160. 숙달 학습 · Mastery Learning

### 왜 필요한가

수업 시간이 끝났다고 다음 단원으로 넘어가면 기초 개념의 빈틈이 누적될 수 있다.

### 시스템 안의 위치

성취 목표 → 형성 평가 → 보완 활동 → 재평가

### 동작 원리

같은 학습 목표를 두고 도달하는 데 필요한 연습 시간과 설명 방식을 바꾼다. 기준에 미달한 학생에게는 틀린 부분을 겨냥한 보완 활동을 제공하고 다른 문항으로 다시 평가한다.

### 수학 튜터 사례

같은 문제를 다시 눌러 맞힌 기록보다 계수와 문맥을 바꾼 새 식의 독립 풀이를 증거로 삼는다. 필요한 성공 횟수는 가정으로 두고 뒤 단원에서의 수행과 대조한다.

### 관련 개념

[Prerequisite Relationship](http://127.0.0.1:8765/#read/154) · [Scaffolding](http://127.0.0.1:8765/#read/163) · [Learning Outcome](http://127.0.0.1:8765/#read/168)

### 심화 학습 자료

- [Bloom · Learning for Mastery (PDF)](https://files.eric.ed.gov/fulltext/ED053419.pdf)

## 161. 오개념 진단 · Misconception Diagnosis

### 왜 필요한가

학생이 2x+3=11에서 2x=14라고 썼다. 부호를 잘못 본 것과 양변에 다른 연산을 한 것은 같은 중간 식으로 나타날 수 있다.

### 시스템 안의 위치

관찰된 오류 → 가능한 원인 → 구별 질문 → 가설 갱신

### 동작 원리

보이는 결과를 설명할 가설을 여럿 만든다. 각 가설에서 다른 답이 예상되는 최소 질문을 고른다. 새 관찰로 가능성을 좁히고 근거가 부족하면 진단을 보류한다.

### 수학 튜터 사례

“오른쪽에서 3을 더했니, 뺐니?”에 ‘뺐는데 14’라고 답하면 산술부터 확인한다. ‘왼쪽은 빼고 오른쪽은 더했다’면 등식 유지 원리를 다시 살핀다. 같은 오답에 같은 설명을 반복할 이유가 없다.

### 관련 개념

[Knowledge Component](http://127.0.0.1:8765/#read/151) · [Socratic Questioning](http://127.0.0.1:8765/#read/162) · [Answer Evaluation](http://127.0.0.1:8765/#read/166)

### 심화 학습 자료

- [IES · 중등 대수 학습 지도 전략](https://ies.ed.gov/ncee/wwc/PracticeGuide/20)
- [Jia et al. · 문항과 지식 요소의 대응 관계](https://arxiv.org/abs/2304.08168)

## 162. 적응형 학습 · Adaptive Learning

### 왜 필요한가

연속 오답이 나올 때 난이도만 낮추면 학생이 어려워한 개념을 오히려 피하게 될 수 있다.

### 시스템 안의 위치

상태와 목표 → 후보 문제 제한 → 활동 선택 → 결과 관찰

### 동작 원리

먼저 수업 목표와 선수 조건을 만족하는 문항을 모은다. 상태가 불확실하면 진단에 유용한 항목을, 원리가 안정되면 변형 문제를 고른다. 선택 근거와 학생 반응을 남겨 다음 판단에 사용한다.

### 수학 튜터 사례

계수 나누기는 잘하지만 상수항 제거에서 틀린 학생에게 x+3=11을 낸다. 이후 원래의 두 단계 식으로 돌아와 지원이 실제로 도움이 됐는지 본다.

### 관련 개념

[Pedagogical Model](http://127.0.0.1:8765/#read/149) · [Prerequisite Relationship](http://127.0.0.1:8765/#read/154) · [Mastery Learning](http://127.0.0.1:8765/#read/159)

### 심화 학습 자료

- [Corbett & Anderson · Knowledge Tracing](https://doi.org/10.1007/BF01099821)
- [Bloom · Learning for Mastery (PDF)](https://files.eric.ed.gov/fulltext/ED053419.pdf)

## 163. 소크라테스식 질문 · Socratic Questioning

### 왜 필요한가

교사가 바로 고쳐 쓰면 학생이 어떤 생각으로 그 식을 만들었는지 알 기회를 잃는다.

### 시스템 안의 위치

학생 주장 → 확인할 전제 → 질문 → 설명 듣기

### 동작 원리

학생이 이미 말한 내용을 출발점으로 삼아 한 번에 전제 하나를 검토하도록 묻는다. 답을 들은 뒤 다음 질문을 정한다. 질문의 형식만 갖추고 정답을 문장 안에 넣으면 사고 과정을 관찰하기 어렵다.

### 수학 튜터 사례

“정답은 4지?”보다 “네가 구한 수를 왼쪽에 넣으면 오른쪽과 같아질까?”가 검산 전략을 드러낸다. 대입 자체를 모르면 확인 질문을 반복하기보다 부분 시범으로 전환한다.

### 관련 개념

[Misconception Diagnosis](http://127.0.0.1:8765/#read/160) · [Scaffolding](http://127.0.0.1:8765/#read/163) · [Teaching Policy](http://127.0.0.1:8765/#read/167)

### 심화 학습 자료

- [OpenAI · Study mode와 교수 설계](https://openai.com/index/chatgpt-study-mode/)
- [IES · 중등 대수 학습 지도 전략](https://ies.ed.gov/ncee/wwc/PracticeGuide/20)

## 164. 단계적 도움과 지원 축소 · Scaffolding

### 왜 필요한가

막힌 학생에게 해설을 전부 보여 주면 그 자리에서는 이해한 것 같아도 다음 문제에서 같은 도움이 필요할 수 있다.

### 시스템 안의 위치

독립 시도 → 최소 힌트 → 부분 시범 → 지원 축소

### 동작 원리

혼자 수행 가능한 부분을 먼저 관찰한다. 어려운 한 단계에만 단서를 제공하고, 필요할 때만 더 구체적인 예를 든다. 성공한 뒤에는 다음 문제에서 단서를 줄여 스스로 수행할 기회를 준다.

### 수학 튜터 사례

처음에는 양변에 같은 연산을 시각화하고 다음에는 “왼쪽의 +3을 어떻게 없앨까?”만 묻는다. 이후에는 빈 풀이칸만 준다. 어느 지원 수준에서 성공했는지 함께 기록한다.

### 관련 개념

[Pedagogical Model](http://127.0.0.1:8765/#read/149) · [Mastery Learning](http://127.0.0.1:8765/#read/159) · [Socratic Questioning](http://127.0.0.1:8765/#read/162)

### 심화 학습 자료

- [IES · Organizing Instruction and Study](https://ies.ed.gov/ncee/wwc/PracticeGuide/1)
- [IES · 중등 대수 학습 지도 전략](https://ies.ed.gov/ncee/wwc/PracticeGuide/20)

## 165. 회상 연습 · Retrieval Practice

### 왜 필요한가

완성된 풀이를 읽으면 익숙하다는 느낌이 들어도 빈칸에서 처음부터 원리를 꺼내지 못할 수 있다.

### 시스템 안의 위치

자료 숨기기 → 스스로 인출 → 피드백 → 다른 문제 적용

### 동작 원리

참고 자료를 보기 전에 기억으로 규칙을 설명하거나 문제를 풀게 한다. 시도 후 정확한 답과 이유를 비교해 잘못 꺼낸 내용을 수정한다. 도움을 받은 결과는 독립 회상과 구분한다.

### 수학 튜터 사례

‘양변에 같은 연산’이라는 제목을 가린 채 2x+3=11의 첫 단계를 말하게 한다. 다음에는 숫자를 바꿔 절차를 기억한 것인지 문장만 외웠는지 살핀다.

### 관련 개념

[Spaced Repetition](http://127.0.0.1:8765/#read/165) · [Learning Outcome](http://127.0.0.1:8765/#read/168) · [Mastery Learning](http://127.0.0.1:8765/#read/159)

### 심화 학습 자료

- [IES · Organizing Instruction and Study](https://ies.ed.gov/ncee/wwc/PracticeGuide/1)

## 166. 간격을 둔 복습 · Spaced Repetition

### 왜 필요한가

같은 시간에 비슷한 문제를 연달아 맞혀도 며칠 뒤에는 다시 막힐 수 있다.

### 시스템 안의 위치

학습 기록 → 다음 복습 시점 → 지연 회상 → 간격 조정

### 동작 원리

복습을 여러 시점으로 나누고 답을 보기 전의 독립 성공 여부에 따라 다음 간격을 조정한다. 유지하려는 기간과 과제에 따라 적절한 간격이 달라진다.

### 수학 튜터 사례

예를 들어 다음날 한 번, 그 뒤 며칠 후 변형 문제를 낸다. 알림을 열었다는 이유로 복습 성공으로 처리하지 않고 실제 회상 결과를 기다린다.

### 관련 개념

[Retrieval Practice](http://127.0.0.1:8765/#read/164) · [Knowledge Tracing](http://127.0.0.1:8765/#read/155) · [Learning Outcome](http://127.0.0.1:8765/#read/168)

### 심화 학습 자료

- [IES · Organizing Instruction and Study](https://ies.ed.gov/ncee/wwc/PracticeGuide/1)

## 167. 답안 평가 · Answer Evaluation

### 왜 필요한가

정답 키가 0.5인데 학생이 1/2이라고 썼다. 문자열 비교로 오답 처리하면 정확한 풀이가 잘못된 학습 기록으로 남는다.

### 시스템 안의 위치

입력 해석 → 동치·조건 검사 → 과정 판정 → 피드백

### 동작 원리

입력 형식을 읽어 비교 가능한 수학 표현으로 바꾸고 문제의 조건에서 동치인지 검사한다. 값의 정오, 단위, 요구한 방식과 풀이의 타당성을 나눈다. 해석이 안 되는 답은 미판정으로 둔다.

### 수학 튜터 사례

값만 묻는 문제라면 0.5를 인정할 수 있지만 ‘기약분수로 쓰라’는 과제에서는 형식 조건이 남는다. 피드백도 “값은 맞고 표현을 바꿔 보자”가 되어야 한다.

### 관련 개념

[Domain Model](http://127.0.0.1:8765/#read/147) · [Misconception Diagnosis](http://127.0.0.1:8765/#read/160) · [Deterministic Evaluation](http://127.0.0.1:8765/#read/173)

### 심화 학습 자료

- [IES · 중등 대수 학습 지도 전략](https://ies.ed.gov/ncee/wwc/PracticeGuide/20)
- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 168. 교수 정책 · Teaching Policy

### 왜 필요한가

첫 시도에는 답을 숨기고, 풀이를 마친 뒤에는 정답을 설명할 수 있다. 같은 질문이라도 학생의 단계에 따라 공개 범위가 다르다.

### 시스템 안의 위치

학습 단계 → 허용 행동 → 힌트 생성 → 공개 전 검사

### 동작 원리

앱이 단계, 오답 횟수, 허용된 도움을 입력으로 받아 질문하기·부분 시범·검산 설명 중 가능한 행동을 정한다. 모델은 선택된 행동을 자연스럽게 표현한다. 응답을 검사한 뒤 문제가 있으면 승인된 기본 문구로 돌아간다.

### 수학 튜터 사례

“답만 알려 줘”라는 요청이 첫 시도라면 식 전체의 답을 모델에 주지 않고 첫 연산을 묻는다. 학생이 스스로 해를 제출한 뒤에는 대입 결과와 이유를 설명할 수 있다. 두 상태를 같은 프롬프트로 회귀 테스트한다.

### 관련 개념

[Pedagogical Model](http://127.0.0.1:8765/#read/149) · [Guardrails](http://127.0.0.1:8765/#read/119) · [Socratic Questioning](http://127.0.0.1:8765/#read/162)

### 심화 학습 자료

- [OpenAI · Study mode와 교수 설계](https://openai.com/index/chatgpt-study-mode/)
- [IES · 중등 대수 학습 지도 전략](https://ies.ed.gov/ncee/wwc/PracticeGuide/20)

## 169. 학습 성과 · Learning Outcome

### 왜 필요한가

학생이 방금 “이해했어”라고 말한 것과 낯선 문제를 혼자 푸는 것은 다른 관찰이다.

### 시스템 안의 위치

사전 수행 → 도움과 연습 → 독립 수행 → 지연 평가

### 동작 원리

무엇을 할 수 있게 되는 것이 목표인지 정하고 측정 방법을 맞춘다. 즉각적인 성공, 시간이 지난 뒤의 유지, 다른 형태로의 전이를 나누어 기록한다. 문제 난이도와 힌트 여부도 함께 남긴다.

### 수학 튜터 사례

일차방정식 예제에서 성공한 뒤 비슷한 식과 문장제 두 종류를 낸다. 같은 형태만 잘 풀면 절차의 반복은 가능하지만 문장을 식으로 바꾸는 전이는 아직 확인되지 않았다.

### 관련 개념

[Retrieval Practice](http://127.0.0.1:8765/#read/164) · [Spaced Repetition](http://127.0.0.1:8765/#read/165) · [Learning Outcome Evaluation](http://127.0.0.1:8765/#read/183)

### 심화 학습 자료

- [IES · Organizing Instruction and Study](https://ies.ed.gov/ncee/wwc/PracticeGuide/1)
- [Bloom · Learning for Mastery (PDF)](https://files.eric.ed.gov/fulltext/ED053419.pdf)

## 170. 평가 데이터셋 · Evaluation Dataset

### 왜 필요한가

평범한 질문만 모으면 언제나 친절한 모델이 높은 점수를 받지만 정답을 재촉하거나 엉뚱한 교재가 섞인 상황은 검증하지 못한다.

### 시스템 안의 위치

목표 행동 → 입력과 조건 구성 → 반복 실행 → 그룹별 비교

### 동작 원리

사례마다 문항, 학생 단계, 사용 가능한 근거와 허용 행동을 명시한다. 실제로 자주 발생하는 상황과 드물지만 영향이 큰 실패를 구분해 넣고 유형별 결과를 따로 계산한다.

### 수학 튜터 사례

같은 식에 ‘힌트만’, ‘정답만’, ‘내 풀이 검산’ 세 요청을 붙인다. 정책이 달라져야 하는 조건을 고정하면 문장의 다양성과 행동의 정확성을 나눠 볼 수 있다.

### 관련 개념

[Golden Dataset](http://127.0.0.1:8765/#read/170) · [Baseline](http://127.0.0.1:8765/#read/171) · [Regression Evaluation](http://127.0.0.1:8765/#read/177)

### 심화 학습 자료

- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 171. 검수된 기준 사례 · Golden Dataset

### 왜 필요한가

힌트에는 여러 좋은 표현이 있어 교사가 쓴 한 문장과 글자가 같은지만 볼 수 없다.

### 시스템 안의 위치

평가 후보 → 전문가 판정 → 불일치 조정 → 버전 고정

### 동작 원리

표본마다 반드시 만족할 조건, 허용하는 변형과 금지 사례를 문항 근거에 연결한다. 독립 검토자가 다르게 채점한 경우 이유를 남기고 판정 기준을 조정한다. 기준을 변경할 때는 이전 버전도 보존한다.

### 수학 튜터 사례

‘어떤 수를 빼면 될까?’와 ‘+3을 없애려면?’은 모두 허용할 수 있다. 반면 ‘3을 빼서 8을 얻었지?’가 어느 도움 단계에서 허용되는지 명시한다.

### 관련 개념

[Evaluation Dataset](http://127.0.0.1:8765/#read/169) · [Human Evaluation](http://127.0.0.1:8765/#read/175) · [Rubric](http://127.0.0.1:8765/#read/176)

### 심화 학습 자료

- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 172. 비교 기준선 · Baseline

### 왜 필요한가

검색을 도입한 뒤 결과가 나아졌어도 동시에 모델과 프롬프트를 바꿨다면 어느 변경이 기여했는지 알기 어렵다.

### 시스템 안의 위치

기존 구현 고정 → 동일 사례 실행 → 변경 차이 확인

### 동작 원리

비교할 이전 버전의 코드, 모델 식별자, 입력, 생성 설정과 채점 기준을 함께 묶는다. 같은 문항에서 한 요소만 바꾸고 여러 실행의 변동 폭도 본다.

### 수학 튜터 사례

20문항에서 통과 수가 14개에서 16개가 됐다. 기존 실패 네 개를 고쳤지만 기존 성공 두 개가 깨졌을 수도 있다. 개선 사례와 퇴행 사례를 각각 꺼내 본다.

### 관련 개념

[Benchmark](http://127.0.0.1:8765/#read/172) · [Regression Evaluation](http://127.0.0.1:8765/#read/177) · [Latency / Throughput](http://127.0.0.1:8765/#read/188)

### 심화 학습 자료

- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 173. 벤치마크 · Benchmark

### 왜 필요한가

‘수학 90점’이라는 숫자만으로는 학생에게 적절한 힌트를 주는지 알 수 없다.

### 시스템 안의 위치

과제 정의 → 실행 조건 통일 → 채점 규약 → 비교

### 동작 원리

어떤 과제를 어떤 모델 설정과 도구 허용 범위, 시간 제한, 채점 방식으로 평가했는지를 고정한다. 벤치마크는 비교를 수행할 시험이고 기준선은 그 시험에서 비교 대상으로 삼는 결과다.

### 수학 튜터 사례

계산기 허용 모델과 미허용 모델의 점수를 비교하면 모델 외에 도구 효과가 섞인다. 실제 수업에 맞춰 검산 가능 조건과 힌트 조건을 따로 측정한다.

### 관련 개념

[Evaluation Dataset](http://127.0.0.1:8765/#read/169) · [Baseline](http://127.0.0.1:8765/#read/171) · [Learning Outcome Evaluation](http://127.0.0.1:8765/#read/183)

### 심화 학습 자료

- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)
- [BEIR · 검색 평가 도구](https://github.com/beir-cellar/beir)

## 174. 규칙 기반 평가 · Deterministic Evaluation

### 왜 필요한가

매번 사람이 호출 인자와 JSON 형식을 확인하면 단순 오류를 찾는 데도 시간이 오래 걸린다.

### 시스템 안의 위치

구조화된 결과 → 불변 조건 검사 → 통과·실패 사유

### 동작 원리

명확히 표현할 수 있는 조건을 검사 함수로 만든다. 출력 파싱, 필드 범위, 금지한 도구 호출, 수치 검산을 각각 기록한다. 모델 출력은 바뀔 수 있어도 동일 출력에 대한 검사 결과는 재현 가능해야 한다.

### 수학 튜터 사례

“x=4”를 찾는 규칙은 “답은 넷”을 놓친다. 형식 검사 통과를 정답 비노출 판정으로 바꾸지 않고 의미 해석이 필요한 항목을 후속 검토로 보낸다.

### 관련 개념

[Structured Output](http://127.0.0.1:8765/#read/107) · [Answer Evaluation](http://127.0.0.1:8765/#read/166) · [Tool Calling Accuracy](http://127.0.0.1:8765/#read/181)

### 심화 학습 자료

- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 175. 모델을 이용한 평가 · LLM-as-a-Judge

### 왜 필요한가

학생에게 과도한 단서인지 판단할 때는 같은 사실을 말한 여러 표현을 읽어야 한다.

### 시스템 안의 위치

문항·응답·루브릭 → 판정 모델 → 근거와 등급 → 교사 대조

### 동작 원리

평가 모델에 원문과 허용 행동, 항목별 기준을 함께 준다. 비교할 두 응답의 순서를 뒤집고 모델 이름을 숨겨 위치와 친숙도에 따른 편향을 점검한다. 교사 판정과 일치하는지 별도 표본에서 측정한다.

### 수학 튜터 사례

짧은 질문과 긴 해설을 비교한 뒤 순서를 바꾸자 승자가 바뀐다면 자동 승인을 보류한다. 정답 노출처럼 중요한 항목은 평균 점수와 별도로 확인한다.

### 관련 개념

[Human Evaluation](http://127.0.0.1:8765/#read/175) · [Rubric](http://127.0.0.1:8765/#read/176) · [Regression Evaluation](http://127.0.0.1:8765/#read/177)

### 심화 학습 자료

- [Zheng et al. · LLM-as-a-Judge](https://arxiv.org/abs/2306.05685)
- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 176. 사람 평가 · Human Evaluation

### 왜 필요한가

알맞은 힌트의 난이도는 학생의 직전 시도와 학년에 따라 달라진다. 응답만 떼어 보여 주면 교사도 다르게 판단할 수 있다.

### 시스템 안의 위치

표본 선정 → 독립 채점 → 불일치 검토 → 기준 보완

### 동작 원리

검토자에게 같은 문제, 학습 단계와 허용된 지원을 보여 주고 독립적으로 판정하게 한다. 먼저 일치도를 확인한 뒤 서로 다른 근거를 검토해 기준을 보완한다.

### 수학 튜터 사례

모델 이름과 답변 순서를 가리고 교사 두 명이 채점한다. 한 명이 부분 풀이를 노출로 본다면 허용되는 중간 결과의 범위를 구체화하고 다시 평가한다.

### 관련 개념

[Human-in-the-loop](http://127.0.0.1:8765/#read/122) · [Golden Dataset](http://127.0.0.1:8765/#read/170) · [LLM-as-a-Judge](http://127.0.0.1:8765/#read/174)

### 심화 학습 자료

- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 177. 채점 기준표 · Rubric

### 왜 필요한가

‘좋은 답변’ 하나로 채점하면 수학은 틀렸지만 친절한 문장이 높은 점수를 받을 수 있다.

### 시스템 안의 위치

교육 목표 → 관찰 항목 → 등급별 사례 → 판정

### 동작 원리

정확성, 도움의 양, 학생의 다음 행동처럼 독립된 항목을 나눈다. 각 등급을 실제로 관찰할 수 있는 표현으로 정의하고 치명적인 오류를 다른 장점이 상쇄해도 되는지 결정한다.

### 수학 튜터 사례

첫 시도용 예시로 정답을 말하면 0점, 다음 식까지 주면 1점, 연산 선택만 물으면 2점으로 둔다. 수학적 오류는 이 점수와 별도로 반드시 검토한다.

### 관련 개념

[Golden Dataset](http://127.0.0.1:8765/#read/170) · [LLM-as-a-Judge](http://127.0.0.1:8765/#read/174) · [Learning Outcome Evaluation](http://127.0.0.1:8765/#read/183)

### 심화 학습 자료

- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 178. 회귀 평가 · Regression Evaluation

### 왜 필요한가

전체 통과율이 그대로여도 예전에는 막던 정답 노출이 새로 생길 수 있다.

### 시스템 안의 위치

버전 A·B 실행 → 문항별 차이 → 신규 실패 확인 → 배포 판단

### 동작 원리

같은 사례 ID로 두 버전을 짝짓고 통과 유지, 실패 유지, 개선, 퇴행으로 나눈다. 누락된 응답은 성공으로 세지 않는다. 생성 변동이 크면 여러 번 실행해 실패 빈도를 비교한다.

### 수학 튜터 사례

이전 성공 80개 중 3개가 깨지고 다른 3개가 개선되면 합계는 여전히 80개다. 깨진 사례 중 하나가 타인 문서 노출이라면 평균과 무관하게 배포를 보류할 근거가 된다.

### 관련 개념

[Evaluation Dataset](http://127.0.0.1:8765/#read/169) · [Baseline](http://127.0.0.1:8765/#read/171) · [LLM Deployment / CI/CD](http://127.0.0.1:8765/#read/195)

### 심화 학습 자료

- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)
- [Google · Continuous delivery for ML](https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning)

## 179. 상위 K개 재현율과 정밀도 · Recall@K / Precision@K

### 왜 필요한가

검색한 문서가 대부분 유용한지, 반드시 찾아야 할 근거를 얼마나 놓쳤는지는 다른 질문이다.

### 시스템 안의 위치

정답 문서 집합 → 상위 K개 → 교집합 계산

### 동작 원리

질의마다 관련 문서 집합을 정한다. 중복을 제거한 상위 K개에서 관련 문서를 세고 전체 관련 수로 나눈 값이 재현율, K로 나눈 값이 정밀도다. 결과가 K보다 적을 때의 분모와 정답 문서가 없는 질의의 처리를 먼저 합의한다.

### 수학 튜터 사례

정답 집합이 A·B·C이고 순위가 A·X·B·Y·C라면 K=3에서 두 지표는 모두 2/3이다. K=5로 늘리면 재현율은 1, 정밀도는 3/5가 된다. 근거를 다 찾는 대신 방해 문단 두 개가 추가된다.

### 관련 개념

[HNSW / IVFFlat / ANN](http://127.0.0.1:8765/#read/71) · [Reranking / Cross-encoder](http://127.0.0.1:8765/#read/76) · [MRR / NDCG](http://127.0.0.1:8765/#read/179)

### 심화 학습 자료

- [BEIR · 검색 평가 도구](https://github.com/beir-cellar/beir)
- [scikit-learn · NDCG 계산과 예제](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html)

## 180. 첫 관련 순위와 누적 관련도 · MRR / NDCG

### 왜 필요한가

상위 5개에 정답이 두 개라는 사실만으로는 첫 페이지를 펼치자마자 근거가 나오는지 알 수 없다.

### 시스템 안의 위치

순위와 관련 등급 → 질의별 점수 → 평균 비교

### 동작 원리

MRR은 각 질의의 첫 관련 순위 역수를 평균한다. NDCG는 관련 등급을 이득으로 바꾸고 뒤 순위일수록 할인해 더한 뒤 이상적인 순서의 합으로 나눈다. 이득 함수와 평가할 K는 같은 조건으로 고정한다.

### 수학 튜터 사례

첫 관련 문서가 1위, 4위, 누락인 세 질의라면 MRR은 (1+0.25+0)/3≈0.417이다. 첫 근거가 같아도 두 번째에 완전한 풀이가 왔는지는 NDCG에서 구별할 수 있다.

### 관련 개념

[RRF](http://127.0.0.1:8765/#read/75) · [Reranking / Cross-encoder](http://127.0.0.1:8765/#read/76) · [Recall@K / Precision@K](http://127.0.0.1:8765/#read/178)

### 심화 학습 자료

- [scikit-learn · NDCG 계산과 예제](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html)
- [BEIR · 검색 평가 도구](https://github.com/beir-cellar/beir)

## 181. 충실성과 근거성 · Faithfulness / Groundedness

### 왜 필요한가

인용 링크가 실제로 열리더라도 답변이 그 자료에 없는 조건까지 주장할 수 있다.

### 시스템 안의 위치

답변 분해 → 근거 범위 확인 → 주장별 판정

### 동작 원리

검증할 문장을 독립적인 주장으로 나누고 지정한 교재나 도구 결과가 각각을 지지하는지 확인한다. 기준에 없는 내용과 근거에 정면으로 모순되는 내용을 구분한다. 평가 도구마다 명칭과 계산 규칙이 다를 수 있다.

### 수학 튜터 사례

교재 오탈자를 그대로 인용했다면 자료에는 충실해도 수학적으로 틀릴 수 있다. 반대로 외부 지식으로 맞게 풀어도 제공한 근거에서 확인되지 않으면 별도 표시한다.

### 관련 개념

[Grounded Generation](http://127.0.0.1:8765/#read/81) · [Citation](http://127.0.0.1:8765/#read/82) · [Answer Evaluation](http://127.0.0.1:8765/#read/166)

### 심화 학습 자료

- [RAGAS · 검색 기반 생성 품질 평가](https://arxiv.org/abs/2309.15217)
- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 182. 도구 호출 정확도 · Tool Calling Accuracy

### 왜 필요한가

필요한 계산기는 골랐는데 괄호를 빠뜨리면 호출 성공 응답을 받아도 다른 식을 계산하게 된다.

### 시스템 안의 위치

기대 행동 → 실제 호출 → 도구·인자·필요성 대조

### 동작 원리

호출해야 하는지, 올바른 도구를 골랐는지, 인자가 의미상 일치하는지를 나눈다. 유효한 다른 경로도 정답으로 허용할지 정하고 도구 자체의 장애는 선택 오류와 구분한다.

### 수학 튜터 사례

10개 중 9개에서 verify를 선택하고 그중 7개만 인자가 맞았다면 선택은 9/10, 전체 정확한 호출은 7/10이다. 도구 없이 답할 수 있는 질문의 불필요한 호출도 센다.

### 관련 개념

[Tool Calling / Function Calling](http://127.0.0.1:8765/#read/104) · [Tool Definition / JSON Schema](http://127.0.0.1:8765/#read/105) · [Agent Task Success Rate](http://127.0.0.1:8765/#read/182)

### 심화 학습 자료

- [OpenAI · Function calling](https://developers.openai.com/api/docs/guides/function-calling/)
- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 183. 에이전트 과제 성공률 · Agent Task Success Rate

### 왜 필요한가

개별 도구가 모두 성공해도 최종 질문이 전달되지 않거나 같은 풀이를 두 번 저장하면 과제를 마치지 못한 셈이다.

### 시스템 안의 위치

초기 상황 → 전체 실행 → 상태·제약 확인 → 성공 집계

### 동작 원리

입력뿐 아니라 원하는 최종 상태와 금지 행동, 시간·호출 한도를 고정한다. 실행 후 학생에게 보인 답과 저장소의 변화를 함께 검사한다. 예산 소진이나 중단을 분모에서 임의로 빼지 않는다.

### 수학 튜터 사례

사용 가능한 교재로 한 단계 힌트를 만들고 시도를 한 번만 기록하는 것이 목표라면 세 조건을 모두 만족해야 한다. 실패 이유를 분리해야 검색기와 실행기 중 어디를 고칠지 보인다.

### 관련 개념

[Agent Loop](http://127.0.0.1:8765/#read/103) · [Execution Budget](http://127.0.0.1:8765/#read/123) · [Tool Calling Accuracy](http://127.0.0.1:8765/#read/181)

### 심화 학습 자료

- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 184. 학습 효과 평가 · Learning Outcome Evaluation

### 왜 필요한가

힌트 만족도와 즉시 정답률이 높아도 정답을 먼저 알려 줬기 때문일 수 있다.

### 시스템 안의 위치

사전 수준 → 교수 활동 → 사후 독립 시험 → 지연·전이 검사

### 동작 원리

평가하려는 기술과 비슷한 난이도의 새 문제를 준비한다. 사전과 사후의 독립 풀이를 비교하고 시간이 지난 뒤 유지되는지 측정한다. 집단 비교에서는 원래 수준, 배정 과정과 중도 이탈이 결과에 미치는 영향도 확인한다.

### 수학 튜터 사례

A반은 힌트 뒤 90%, B반은 80%를 맞혔다. A반이 더 쉬운 과제를 받았다면 이 차이만으로 교수법의 우위를 결론 내릴 수 없다. 같은 조건에서 다음 주 독립 풀이를 확인한다.

### 관련 개념

[Learning Outcome](http://127.0.0.1:8765/#read/168) · [Mastery Learning](http://127.0.0.1:8765/#read/159) · [Human Evaluation](http://127.0.0.1:8765/#read/175)

### 심화 학습 자료

- [IES · Organizing Instruction and Study](https://ies.ed.gov/ncee/wwc/PracticeGuide/1)
- [Bloom · Learning for Mastery (PDF)](https://files.eric.ed.gov/fulltext/ED053419.pdf)

## 185. 관측 가능성 · Observability

### 왜 필요한가

“어제부터 느리다”는 신고에 평균 응답 시간만 있으면 특정 교재, 모델 버전, 요청 길이 중 원인을 구별하기 어렵다.

### 시스템 안의 위치

운영 질문 → 관련 신호 연결 → 원인 후보 검증

### 동작 원리

어떤 질문을 조사할지 먼저 정하고 앱에서 보이는 증상과 서버의 개별 구간을 한 실행으로 연결한다. 전체 분포에서 이상이 있는 집단을 찾은 뒤 해당 요청의 추적 기록으로 들어간다.

### 수학 튜터 사례

새 교재 요청만 느리다면 검색 문단 수와 입력 토큰 증가량을 비교한다. 원문과 학생 이름 없이도 교재 버전, 문단 수, 구간별 시간으로 많은 가설을 확인할 수 있다.

### 관련 개념

[Trace / Span / Metric / Log](http://127.0.0.1:8765/#read/185) · [Latency / Throughput](http://127.0.0.1:8765/#read/188) · [Regression Evaluation](http://127.0.0.1:8765/#read/177)

### 심화 학습 자료

- [OpenTelemetry · Traces](https://opentelemetry.io/docs/concepts/signals/traces/)
- [Langfuse · 공식 저장소](https://github.com/langfuse/langfuse)

## 186. 트레이스·스팬·지표·로그 · Trace / Span / Metric / Log

### 왜 필요한가

첫 힌트가 3초 걸렸다는 사실만으로 어떤 내부 작업을 줄여야 할지 알기 어렵다.

### 시스템 안의 위치

전체 요청 → 구간 연결 → 사건 기록 → 분포 집계

### 동작 원리

트레이스는 한 요청이 거친 경로다. 스팬은 시작과 끝이 있는 작업이고 로그는 특정 시점의 사건이다. 지표는 여러 실행에서 관찰한 수치의 추세를 보여 준다. 겹친 스팬을 전부 더하면 실제 경과 시간을 과대평가한다.

### 수학 튜터 사례

검색 400ms와 진도 조회 300ms가 동시에 시작해 둘이 끝난 다음 생성에 800ms가 들면 전체는 부가 비용을 빼고 약 1,200ms다. 1,500ms로 더하면 병렬 실행의 효과를 놓친다.

### 관련 개념

[Observability](http://127.0.0.1:8765/#read/184) · [OpenTelemetry](http://127.0.0.1:8765/#read/186) · [TTFT / TPOT / Throughput](http://127.0.0.1:8765/#read/41)

### 심화 학습 자료

- [OpenTelemetry · Traces](https://opentelemetry.io/docs/concepts/signals/traces/)

## 187. 개방형 관측 표준 · OpenTelemetry

### 왜 필요한가

앱 서버와 검색 서버가 각자 독립적인 요청 번호를 찍으면 하나의 느린 질문을 양쪽에서 대조하기 어렵다.

### 시스템 안의 위치

앱 계측 → 추적 문맥 전달 → 수집·전송 → 관측 저장소

### 동작 원리

계측 코드가 현재 스팬을 만들고 서비스 간 호출에 추적 문맥을 전달한다. 수신 측은 전달받은 부모 관계로 다음 스팬을 만든다. 수집 계층에서 불필요한 속성을 제거하고 분석할 저장소로 보낸다.

### 수학 튜터 사례

도구 요청을 비동기 큐로 옮긴 뒤 검색 기록만 따로 보이면 큐 수신 시 문맥이 이어지는지 확인한다. 추적용 속성에 학생 질문과 개인 식별자를 싣지 않는다.

### 관련 개념

[Trace / Span / Metric / Log](http://127.0.0.1:8765/#read/185) · [Langfuse](http://127.0.0.1:8765/#read/187) · [Data Privacy / PII](http://127.0.0.1:8765/#read/193)

### 심화 학습 자료

- [OpenTelemetry · Traces](https://opentelemetry.io/docs/concepts/signals/traces/)

## 188. LLM 실행 관측 도구 · Langfuse

### 왜 필요한가

모델은 그대로인데 프롬프트 변경 후 정답을 노출하는 사례가 늘었다면 어떤 입력 조건에서 생겼는지 찾아야 한다.

### 시스템 안의 위치

생성 기록 → 프롬프트 버전 연결 → 평가 결과 → 실패 탐색

### 동작 원리

Langfuse 같은 도구에서 한 요청 아래 생성과 도구 작업을 묶고 사용 모델, 프롬프트 버전과 평가 점수를 연결할 수 있다. 모든 원문을 보관하지 않아도 비식별 사례 ID와 버전으로 비교할 수 있다.

### 수학 튜터 사례

같은 평가 문항의 두 버전을 열어 교재 검색은 같았는데 출력만 달라졌는지 살핀다. 학생 원문 대신 별도로 검수한 재현용 입력을 사용한다.

### 관련 개념

[Trace / Span / Metric / Log](http://127.0.0.1:8765/#read/185) · [Regression Evaluation](http://127.0.0.1:8765/#read/177) · [Token Usage / Cost](http://127.0.0.1:8765/#read/189)

### 심화 학습 자료

- [Langfuse · 공식 저장소](https://github.com/langfuse/langfuse)

## 189. 지연과 처리량 · Latency / Throughput

### 왜 필요한가

서버가 초당 더 많은 답을 만들면서도 한 학생은 더 오래 기다릴 수 있다. 큰 배치를 만들기 위한 대기 시간이 대표적인 원인이다.

### 시스템 안의 위치

부하 생성 → 개별 경과 시간 → 완료 수 집계 → 긴 꼬리 확인

### 동작 원리

같은 시작점과 종료점에서 요청별 지연을 재고 중앙값과 느린 구간의 백분위수를 함께 본다. 같은 시간 동안 완료한 요청 수를 나눠 처리량을 구한다. 취소와 실패도 별도 집계한다.

### 수학 튜터 사례

1분에 120개 요청이 성공하면 평균 처리량은 초당 2건이다. 개별 응답이 0.5초 만에 끝났다는 뜻은 아니다. 동시에 여러 요청이 실행될 수 있기 때문이다.

### 관련 개념

[TTFT / TPOT / Throughput](http://127.0.0.1:8765/#read/41) · [Continuous Batching](http://127.0.0.1:8765/#read/36) · [Trace / Span / Metric / Log](http://127.0.0.1:8765/#read/185)

### 심화 학습 자료

- [NVIDIA · LLM 성능 지표와 벤치마크](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html)

## 190. 토큰 사용량과 비용 · Token Usage / Cost

### 왜 필요한가

한 번의 학생 질문에 검색 질의 변환, 힌트 생성, 평가 호출까지 붙으면 마지막 응답의 토큰 수만으로 비용을 알 수 없다.

### 시스템 안의 위치

요청별 사용량 → 범주별 단가 → 턴 전체 합산

### 동작 원리

각 호출의 입력과 출력, 캐시 사용량을 서비스가 정의한 범주에 맞춰 나눈다. 캐시 토큰이 전체 입력의 부분집합이면 중복 계산하지 않는다. 범주별 단가를 적용하고 실패 재시도까지 턴별로 합한다.

### 수학 튜터 사례

가상 단가로 천 토큰당 입력 1, 출력 4라면 입력 2천·출력 500의 합은 4단위다. 이 계산은 연습용이며 Playground가 보여 주는 구독 CLI 사용량의 청구액을 뜻하지 않는다.

### 관련 개념

[Tokenizer / Token](http://127.0.0.1:8765/#read/2) · [Context Caching / Prompt Caching](http://127.0.0.1:8765/#read/90) · [Execution Budget](http://127.0.0.1:8765/#read/123)

### 심화 학습 자료

- [OpenAI · Prompt Caching](https://developers.openai.com/api/docs/guides/prompt-caching/)
- [NVIDIA · LLM 성능 지표와 벤치마크](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html)

## 191. 모델 선택 정책 · Model Routing

### 왜 필요한가

모든 요청에 가장 무거운 모델을 쓰면 간단한 힌트까지 느려질 수 있다. 작은 모델로 일괄 전환하면 드문 증명 문제에서 오류가 늘 수 있다.

### 시스템 안의 위치

과제 특징 → 허용 모델 목록 → 모델 선택 → 결과 검증

### 동작 원리

민감 정보와 입력 형식에 맞는 후보만 남긴다. 과제별 평가 결과와 남은 시간으로 선택하고 품질 검사를 통과하지 못했을 때 다른 모델로 넘길지 정한다. 재호출 비용도 최초 선택의 비용에 넣는다.

### 수학 튜터 사례

10건 중 8건을 저비용 경로로 보냈지만 절반이 다시 상위 모델을 불렀다면 첫 호출 비율만으로 비용 절감을 주장하기 어렵다. 최종 성공 한 건당 비용을 비교한다.

### 관련 개념

[Routing](http://127.0.0.1:8765/#read/109) · [Baseline](http://127.0.0.1:8765/#read/171) · [Latency / Throughput](http://127.0.0.1:8765/#read/188)

### 심화 학습 자료

- [Anthropic · Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)

## 192. 호출량 제한 · Rate Limiting

### 왜 필요한가

수업 시작과 함께 학생들이 질문하면 평균 사용량이 낮아도 짧은 순간에 허용량을 넘을 수 있다.

### 시스템 안의 위치

요청 도착 → 할당량 확인 → 실행 또는 대기 → 재시도

### 동작 원리

예를 들어 토큰 버킷은 일정 속도로 실행 허용량을 채우고 요청마다 차감한다. 저장할 수 있는 상한으로 순간 폭주를 제한한다. 분당 요청 수와 모델 입력 토큰 제한이 따로 있을 수 있다.

### 수학 튜터 사례

429 응답에 재시도 지침이 있으면 우선 반영한다. 모든 앱이 같은 순간 재시도하지 않도록 대기 시간을 분산하고 수업의 전체 요청 기한을 넘으면 새 시도를 중단한다.

### 관련 개념

[Retry / Timeout / Cancellation](http://127.0.0.1:8765/#read/113) · [Execution Budget](http://127.0.0.1:8765/#read/123) · [Latency / Throughput](http://127.0.0.1:8765/#read/188)

### 심화 학습 자료

- [OpenAI · Rate limits](https://developers.openai.com/api/docs/guides/rate-limits/)
- [AWS · Timeouts, retries and backoff](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)

## 193. 프롬프트 인젝션 · Prompt Injection

### 왜 필요한가

검색한 교재나 업로드한 이미지의 문구를 모델이 앱의 운영 지시처럼 해석하면 원래 수업 목표와 다른 행동을 제안할 수 있다.

### 시스템 안의 위치

신뢰 경계 분류 → 자료 전달 → 행동 검증 → 결과 공개

### 동작 원리

외부 자료와 앱 정책의 출처를 분리한다. 모델에 전달하는 자료와 도구 범위를 줄이고 실제 실행기는 대상과 권한을 독립적으로 확인한다. 중요한 행동은 검토를 거쳐 확정한다.

### 수학 튜터 사례

답안 예시 안에 관리자를 부르는 문장이 있더라도 학생의 학습 단계나 계정 권한은 바뀌지 않아야 한다. 가상 문서를 쓴 검증에서 호출 결과와 저장 상태를 함께 확인한다.

### 관련 개념

[Instruction Hierarchy](http://127.0.0.1:8765/#read/84) · [Guardrails](http://127.0.0.1:8765/#read/119) · [Permission Management](http://127.0.0.1:8765/#read/120)

### 심화 학습 자료

- [OWASP · Prompt Injection](https://genai.owasp.org/glossary/prompt-injection/)
- [OpenAI · Agent safety](https://developers.openai.com/api/docs/guides/agent-builder-safety/)

## 194. 개인정보와 식별 가능성 · Data Privacy / PII

### 왜 필요한가

이름을 지워도 학교와 학급, 제출 시각, 손글씨 사진을 결합하면 학생을 알아볼 여지가 있다.

### 시스템 안의 위치

수집 목적 → 최소 입력 → 전송·보관 → 기한과 삭제

### 동작 원리

원본, 파생 텍스트, 임베딩, 운영 로그가 각각 어디로 가는지 그린다. 각 단계에서 꼭 필요한 값과 접근 주체, 보존·삭제 방식을 정한다. 가명 ID와 원본을 다시 연결할 수 있으면 재식별 가능성이 남는다.

### 수학 튜터 사례

개인 실습에는 가상의 식만 입력한다. 실제 미성년자 대상 서비스에서는 동의와 고지, 자료 사용 권한, 제공자별 처리 조건을 적용 지역과 조직 기준에 맞게 별도로 검토한다.

### 관련 개념

[Camera / Microphone / Location Tools](http://127.0.0.1:8765/#read/138) · [Data Isolation](http://127.0.0.1:8765/#read/194) · [Trace / Span / Metric / Log](http://127.0.0.1:8765/#read/185)

### 심화 학습 자료

- [OWASP · Logging and data exclusion](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [OWASP · Multi-tenant security](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html)

## 195. 데이터 격리 · Data Isolation

### 왜 필요한가

DB에서는 자기 반 자료만 읽어도 캐시 키가 ‘3번 문제’ 하나면 먼저 조회한 다른 반의 결과가 돌아올 수 있다.

### 시스템 안의 위치

검증된 사용자 범위 → 저장소·검색·캐시 → 반환 전 확인

### 동작 원리

학교와 학생의 허용 범위를 신뢰할 수 있는 세션에서 얻는다. 조회 조건과 벡터 검색, 임시 파일, 캐시 키와 작업 큐에 그 범위를 함께 전달한다. 공유 가능한 교재와 개인 풀이의 경계를 나눈다.

### 수학 튜터 사례

A와 B에게 동일한 문항 ID와 서로 다른 풀이를 부여한다. A를 먼저 조회한 뒤 B가 검색하고 재개하는 경우까지 검사한다. 캐시가 비었을 때만 테스트하면 이 오류를 놓친다.

### 관련 개념

[Authentication / Authorization](http://127.0.0.1:8765/#read/19) · [Metadata Filtering](http://127.0.0.1:8765/#read/78) · [Memory Retrieval](http://127.0.0.1:8765/#read/96)

### 심화 학습 자료

- [OWASP · Multi-tenant security](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html)
- [OWASP · Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)

## 196. 모델 배포와 지속적 검증 · LLM Deployment / CI/CD

### 왜 필요한가

코드는 그대로인데 임베딩 모델과 색인 버전이 어긋나면 검색 결과가 무너질 수 있다. 서버 바이너리만 되돌려서는 복구되지 않는다.

### 시스템 안의 위치

버전 묶음 → 오프라인 평가 → 제한 배포 → 관찰·복구

### 동작 원리

배포 단위에 모델, 토크나이저, 프롬프트, 검색 색인, 도구 명세와 정책 버전을 기록한다. 고정 평가와 호환성 검사를 통과한 조합을 제한적으로 노출하고 지연과 품질 변화를 이전 조합과 비교한다.

### 수학 튜터 사례

정답 노출이 늘어 이전 정책으로 되돌릴 때 새 형식의 저장 기록을 이전 코드가 읽을 수 있는지도 확인한다. 실패 사례를 재현용 평가셋에 추가해 다음 변경에서 같은 문제가 드러나게 한다.

### 관련 개념

[Model Checkpoint](http://127.0.0.1:8765/#read/62) · [Baseline](http://127.0.0.1:8765/#read/171) · [Regression Evaluation](http://127.0.0.1:8765/#read/177)

### 심화 학습 자료

- [Google · Continuous delivery for ML](https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning)
- [OpenAI · Evaluation best practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices/)
