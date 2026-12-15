<!-- JunyoungJung · 2026-12-15 -->

# 2부 백엔드 엔지니어링 검토

[이슈 #17](https://github.com/Jimmy-Jung/TutorAtlas/issues/17)의 5~7장 16절을 목차 순서로 검토했다. 학생 발화는 [광합성 수업](../../content/scenarios/photosynthesis.json), 교재 문단은 [식물의 하루 12~13쪽](../../practice/datasets/photosynthesis.json)을 기준으로 삼았다. V1의 상태 코드와 동작 순서는 [완성 서버](../../practice/v1-server/v1_server.py)와 [가상 모델](../../practice/v1-server/v1_tutor.py)을 대조했다. 다인용 권한 정책과 시간표의 수치는 설계 연습용이다.

| ID | 절 | 정확성 및 출처 | 난이도·선수 지식 | 광합성 사례와 보완 결과 |
|---|---|---|---|---|
| 16 | 5장 HTTP와 REST | [RFC 9110 §9.2.2, §9.3, §15.3](https://www.rfc-editor.org/rfc/rfc9110.txt)의 메서드와 성공 응답 의미, [AWS의 동일 요청 ID와 다른 의도](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)를 대조했다. | 입문. 요청 대상·메서드·상태 코드와 멱등성을 차례로 소개했다. | 그림의 201과 질문 번호 42, V1의 200과 앱이 정한 시도 1을 분리했다. 첫 응답만 잃었을 때 조회 두 번 모두 한 건이다. |
| 12 | 5장 타입 힌트와 프로토콜 | [Python typing의 Protocol과 구조적 하위 타입](https://docs.python.org/3/library/typing.html)은 명시적인 상속 없이 메서드가 맞는지 검사할 수 있다. 타입 표기는 실행 중 검증을 강제하지 않는다. | 기초. 함수와 반환값에서 시작해 어댑터, str과 사전의 차이를 풀었다. | 그림의 비동기 설명 메서드와 V1의 동기 tutor를 구별했다. 빈 문자열은 반환형이 맞아도 포도당 설명 검사에서 걸린다. |
| 14 | 5장 요청 라우팅과 검증 | [FastAPI의 본문 읽기·변환·검증](https://fastapi.tiangolo.com/tutorial/body/)과 [Pydantic의 엄격한 필드](https://docs.pydantic.dev/latest/concepts/strict_mode/)를 대조했다. 엄격함과 추가 항목 거부는 V1의 선택이다. | 기초 응용. 12·16번에서 익힌 입력형과 본문을 연결하고 정수 범위를 풀이했다. | 호흡에 대한 오개념은 유효한 발화다. 문자열 번호와 불필요한 answer는 422로 거절하며 공백 제거 뒤 내용을 비교한다. |
| 13 | 5장 비동기 입출력 | [asyncio의 협력적 실행과 TaskGroup](https://docs.python.org/3/library/asyncio-task.html), [FastAPI의 일반 def 실행 방식](https://fastapi.tiangolo.com/async/)을 확인했다. TaskGroup은 Python 3.11부터 제공한다. | 계산. 12번의 비동기 호출을 바탕으로 밀리초, 더하기, 늦은 종료 시각을 사용한다. | 교재 300 ms와 이력 200 ms 뒤 설명 100 ms를 더하면 독립일 때 400 ms, 순차일 때 600 ms다. 두 질문이 쓰기 차례를 공유하는 실험도 넣었다. |
| 15 | 5장 비동기 서버와 앱의 접점 | [ASGI의 요청·응답 이벤트](https://asgi.readthedocs.io/en/latest/specs/www.html)에서 more_body의 의미를, [Uvicorn의 예외 처리](https://uvicorn.dev/server-behavior/)에서 시작 후 상태 변경의 한계를 확인했다. | 구조 이해. 13·14번의 코루틴과 본문 검증 사이에 서버와 앱이 교환하는 정보를 넣었다. | 뿌리 질문이 조각으로 도착할 때 본문이 끝나기 전의 누락 판단을 피한다. 이미 앱에 전달된 200과 설명 완료를 구별했다. |
| 17 | 5장 실시간 통신 방식 | [MDN의 SSE id와 재연결](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events), [ASGI의 WebSocket 송수신](https://asgi.readthedocs.io/en/latest/specs/www.html), [WebRTC의 음성·영상](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)을 대조했다. | 비교. 16번 요청·응답에서 메시지 방향과 재생 시점으로 확장했다. | 뿌리 단서 1·3·2의 중복 제거와 보류는 앱의 규칙이다. V1은 완성된 대화만 돌려준다. |
| 18 | 6장 미들웨어 | [FastAPI의 요청과 응답 순서](https://fastapi.tiangolo.com/tutorial/middleware/)와 [ASGI의 응답 본문](https://asgi.readthedocs.io/en/latest/specs/www.html)을 따라 시작 및 마지막 전달을 구별했다. | 기초 계산. 14번의 핸들러 바깥에서 시각끼리 뺀다. | 뿌리와 잎 질문의 15·215·915 ms를 구별했다. 같은 시도 번호의 두 요청에 관찰용 번호는 따로 붙인다. |
| 19 | 6장 인증과 인가 | [OWASP의 요청별 권한 확인](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)과 [RFC 9110 §15.5](https://www.rfc-editor.org/rfc/rfc9110.txt)를 확인했다. 형식 확인을 앞에 둔 순서와 거부 코드는 실험 정책이다. | 정책 판단. 16번의 자원을 개인 대화로 구체화했다. | 같은 반 B가 A의 광합성 질문을 다시 보내도 원래 설명을 받지 못한다. 로그인 없는 경우와 권한 없는 경우를 나눴다. V1에는 둘 다 없다. |
| 20 | 6장 세션과 상태 관리 | [OWASP의 세션 정의](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)와 [PostgreSQL Read Committed의 변경 조건 재검사](https://www.postgresql.org/docs/current/transaction-iso.html)를 대조했다. | 응용. 16번의 시도 번호에 편집 상태와 수정 버전을 추가했다. | 밤에만 호흡한다는 초안을 고칠 때 4에서 5로 바뀐 행에 이전 조건이 더는 맞지 않는다. V1은 같은 번호의 수정 요청을 충돌로 처리한다. |
| 21 | 6장 관계형 저장과 캐시 | [Redis의 Cache-aside](https://redis.io/docs/latest/develop/use-cases/cache-aside/)가 설명하는 원본 조회와 만료 전 오래된 값의 가능성을 적용했다. 기존 주소가 가리키던 클라이언트 측 캐시와 구별했다. | 기초 계산. 20번의 버전과 분수의 비율만 쓴다. | 네 번 중 두 번 맞힌 캐시가 50%일 때 다음 정답이면 60%, 오답이면 40%다. 힌트 여부에 따른 집계 기준도 키에 반영한다. |
| 22 | 6장 객체 매핑과 트랜잭션 | [SQLAlchemy Session](https://docs.sqlalchemy.org/en/20/orm/session_basics.html)의 객체 변경과 [PostgreSQL의 원자적 처리](https://www.postgresql.org/docs/current/tutorial-transactions.html), [SQLite §2.1~2.2](https://www.sqlite.org/lang_transaction.html)의 단일 쓰기·IMMEDIATE 경합을 구별했다. | 심화. 21번의 원본 기록에 두 쓰기를 묶는 이유를 설명한다. | 점수만 먼저 확정하면 롤백 뒤에도 남는다. V1의 조회·가상 모델 호출·저장은 한 쓰기 구간이다. 별도 번호도 기다리며 [대기 한도](https://docs.python.org/3/library/sqlite3.html)를 넘기면 실패할 수 있다. |
| 23 | 7장 메시지 큐와 작업 큐 | [RabbitMQ의 수동 확인과 재전달](https://www.rabbitmq.com/tutorials/tutorial-two-python)에서 ACK 전에 연결이 닫히면 작업이 다시 배정되는 조건을 확인했다. | 응용. 13번 대기에서 작업 제출과 완료 확인을 분리한다. | 12쪽 두 문단을 세 번 쓰면 단순 추가는 여섯 건, 동일 키 갱신은 두 건이다. 분할 규칙이 바뀔 때 남는 옛 문단까지 짚었다. |
| 24 | 7장 컨테이너와 이미지 | [Docker의 개별 쓰기 계층과 제거](https://docs.docker.com/engine/storage/), [태그와 다이제스트](https://docs.docker.com/build/building/best-practices/)를 확인했다. | 구조 이해. 15번의 서버 실행을 둘로 늘리고 이미지와 실행 시 데이터를 비교한다. | ‘무기질’ 판독 차이를 조사할 때 태그 외에 이미지 내용과 모델을 고정한다. 외부 저장소를 쓰지 않은 A를 제거하면 다시 만든 A와 B에서 모두 0건이다. |
| 25 | 7장 리버스 프록시 | [NGINX의 응답 버퍼링과 proxy_read_timeout](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)은 전체 전송과 연속한 두 읽기 사이의 시간을 구별한다. | 구간 계산. 16·15번의 요청과 응답 경로에 중간 전달자를 더했다. | ‘뿌리’의 첫 수신 시각 차이는 210 ms다. 같은 입력으로 설정을 바꾸기 전에는 버퍼링을 원인으로 단정할 수 없다. |
| 26 | 7장 부하 분산 | [NGINX의 최소 연결 정책](https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/)이 가중치를 고려하므로 같은 가중치와 정상 상태를 전제했다. | 선택 문제. 25번 프록시에서 현재 활성 연결 수를 비교한다. | A에 저장한 뿌리 질문을 B로 재전송하는 사례로 기록 공유를 설명했다. A가 7개에서 1개로 줄면 B의 2개보다 적다. |
| 27 | 7장 수평 확장과 수직 확장 | [Azure의 확장 유형과 병목 판단](https://learn.microsoft.com/en-us/azure/architecture/best-practices/auto-scaling)과 [Megatron-LM의 모델 병렬화](https://arxiv.org/abs/2104.04473)를 구분했다. | 처리량 계산. 26번의 인스턴스 수에 한 대의 처리량을 곱하고 공통 한도와 비교한다. | 수업 뒤 초당 8건이 올 때 계산 한도 10건과 저장 한도 6건이면 초당 2건이 밀린다. 저장 한도를 9건으로 올리면 새 적체는 0건이다. |

## 장별 풀이와 실행 근거

- 5장에서는 [서버 기초 사례](../../practice/foundations/server-turns.py)를 실행했다. 질문 누락은 422, 미도착은 POST 생략으로 재현해 둘 다 빈 목록을 확인했다. 실제 연결을 끊어 유실시킨 실험은 아니다.
- 6장은 [실험 검사](../../tests/part-2.test.mjs)에서 입력 오류와 로그인 정보 누락이 겹칠 때 422, 로그인 정보가 없을 때 401, 타인 대화 제출 시 403을 확인했다. 소유자의 재전송·충돌·새 번호는 200과 한 건, 409와 한 건, 200과 두 건이다. 다인용 정책은 브라우저에 한정된다.
- 7장 그림의 외부 호출이 400 ms와 100 ms라면 독립 실행의 B는 100 ms, A의 쓰기 차례를 기다린 B는 500 ms에 끝난다. 이 수치는 가정에서 계산한 값이다.
- V1 환경을 활성화하고 저장소 루트에서 `python3 practice/v1-server/slow_turns.py`를 실행한다. [실험 스크립트](../../practice/v1-server/slow_turns.py)는 매번 임시 DB를 만들고 첫 모델 호출이 시작된 뒤 두 번째 요청을 보낸다. 첫 호출에만 0 ms와 200 ms의 모의 대기를 준다. 한 실행에서 두 번째 응답까지 새 번호는 5.2 → 263.7 ms, 공백을 붙인 재전송은 3.3 → 254.0 ms, 다른 내용의 충돌은 3.4 → 207.5 ms였다. 시간은 로컬 TestClient 관찰값이다. 저장소 루트에서 `python3 -m pytest -q practice`를 실행하면 [지연 실험 테스트](../../practice/v1-server/test_slow_turns.py)가 응답 코드·본문과 GET 기록을 대조한다. 경과 시간으로 통과 여부를 판단하지 않는다.
- 종합 과제는 로컬 Uvicorn에 HTTP로 요청했다. 첫 질문, 앞뒤 공백 추가, 내용 변경, 새 번호의 질문 누락, 새 번호와 호흡 발화 순으로 200·200·409·422·200을 받았다. 초기 대비 기록 수는 1·1·1·1·2건이었다. 같은 파일로 재시작한 뒤 두 응답을 포함한 목록이 같았다. 둘째 답변은 가상 모델의 지원 범위 안내였다.

## 확인 범위

V1 pytest 11건과 Node의 개념·서버 기초·2부 실험 검사를 실행했다. [교재 브라우저 검사](../../tests/m4-book.js)의 검토 대상을 2부로 좁혀 로컬 생성본을 Chrome으로 열었다. 16절의 그림, 개념 확인과 결과 예측의 교재·사전 해설, 세 장과 한 부의 과제 위치, 두 실험의 상태 복원을 확인했다. 너비 320px에서 두 실험의 조건을 바꾸고 결과와 실험 영역의 가로 넘침 여부를 확인했다. 실기기, 공개 배포, 실제 외부 모델, 다인용 서버나 운영 인프라의 성능은 측정하지 않았다.
