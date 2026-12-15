<!-- JunyoungJung · 2026-12-15 -->

# 8부 AI 프론트엔드 검토

ID는 교재의 고정 식별자다. 목차 순서대로 그림의 단계와 본문, 관련 개념, 선수 지식, V4 연결을 대조했다. 아래에서 ‘입문’은 예시만 따라갈 수 있는 수준, ‘응용’은 앞에서 본 상태나 식별자를 조합하는 수준이다. 각 절의 자료 목록은 [원문 출처 폴더](../../content/references)에 있다.

서비스 문서의 사건 이름과 교재의 모의 사건을 구분했다. 예를 들어 SSE는 자동으로 빠진 조각을 채우지 않는다. T7의 연속 순번과 보관 기간, 취소 시점, 퀴즈 버전 규칙은 독자가 결과를 예측하도록 수업에서 정한 조건이다.

| ID | 절 | 정확성 및 출처 | 난이도·선수 지식 | 광합성 사례와 보완 결과 |
|---|---|---|---|---|
| 125 | 기기 측 하네스 | [SwiftUI 모델](https://developer.apple.com/documentation/swiftui/model-data)은 데이터가 바뀌면 관련 화면을 갱신한다. 화면 갱신과 재생 시작을 분리했다. | 입문 · 101의 실행 관리에서 턴과 재생 ID 구분으로 이동 | 뿌리 질문을 다시 들을 때 첫 재생의 종료 통지로 다음 재생을 지우지 않는다. |
| 126 | 서버 측 하네스 | [HTTP 202](https://www.rfc-editor.org/rfc/rfc9110.html#name-202-accepted)는 접수 뒤 처리 결과를 보장하지 않는다. [LangGraph](https://docs.langchain.com/oss/python/langgraph/persistence)는 스레드별 상태 저장의 한 사례다. | 응용 · 101, 제출 키와 실행 ID | 퀴즈 재전송과 수정 제출을 나눴다. 접수 상태와 완료 상태를 따로 조회한다. |
| 127 | 기기와 서버의 실행 분담 | [함수 호출](https://developers.openai.com/api/docs/guides/function-calling/)에서 결과가 특정 호출을 가리킨다. 만료와 한 번만 반영하는 동작은 앱과 서버의 약속이다. | 응용 · 125, 126의 소유 상태 | 잎 사진 요청 (7, 2)를 닫고 (7, 3)을 기다린다. 확인과 변경을 나누면 두 번 채택될 수 있다. |
| 130 | 이벤트 기반 아키텍처 | [이벤트 생산자와 소비자](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/event-driven), [Swift 동시성](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency/)의 메인 액터와 대기 지점을 대조했다. | 응용 · 13의 비동기 처리와 대기 후 상태 검사 | ‘뿌리는’ 표시와 시도 집계의 완료 조건을 분리했다. 17, 17, 18은 두 시도다. |
| 128 | 스트리밍 규약 | [NDJSON 3절](https://github.com/ndjson/ndjson-spec)은 줄 끝, [SSE](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)는 빈 줄에 주목한다. [Responses](https://developers.openai.com/api/docs/guides/streaming-responses/)의 글 추가와 성공 사건을 구별했다. | 응용 · 17, 130을 읽은 뒤 전송과 사건을 나눈다. | 뿌리 설명 뒤 연결이 끝나도 성공을 추론하지 않는다. 시작까지 세는 예와 V4의 번호 차이를 밝혔다. |
| 129 | 토큰과 텍스트 조각 | [tiktoken](https://github.com/openai/tiktoken/blob/main/tiktoken/core.py)의 토큰별 바이트와 [TextDecoder](https://encoding.spec.whatwg.org/#interface-textdecoder)의 분할 입력 처리를 확인했다. | 입문 · 7, 128에서 UTF-8 음절 계산으로 연결 | ‘광합성’ 9바이트 중 5바이트를 받으면 한 음절과 미완성 2바이트가 남는다. 가상 토큰 수와 분리했다. |
| 131 | 미완성 JSON | [함수 인자 스트리밍](https://developers.openai.com/api/docs/guides/function-calling/)의 item_id, 인자 완료와 결과의 call_id가 맡는 일이 다르다. | 응용 · 107, 128과 버퍼·역직렬화 | 광합성 교재 4쪽을 성급히 열지 않는다. 42로 완성돼도 40쪽짜리 교재라면 이동을 보류한다. |
| 132 | 생성형 인터페이스 | [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs/)의 UI 생성 예와 내용 오류 가능성을 함께 읽었다. | 입문 · 107의 형식 제약, 컴포넌트 | 단서 요청에서 본문 외 그림 설명으로도 정답이 노출될 수 있어 공개 범위를 넓혀 점검했다. |
| 133 | 서버 주도 UI | [Adaptive Cards](https://learn.microsoft.com/en-us/adaptive-cards/rendering-cards/implement-a-renderer)는 순서대로 렌더링하며 미지원 상위 버전에 대체 문구를 쓴다. | 응용 · 132의 화면 제안과 서버 규칙 비교 | 기공 위치를 짚는 문항은 그림을 빼면 풀 수 없다. 필수 자료를 갖춘 문항으로 바꾼다. |
| 134 | 컴포넌트 레지스트리 | [카드 렌더러](https://learn.microsoft.com/en-us/adaptive-cards/rendering-cards/implement-a-renderer)의 미지 유형 처리와 [Codable](https://developer.apple.com/documentation/swift/codable)의 변환 역할을 대조했다. | 응용 · 133, 조회 키와 블록 ID 구분 | 같은 형식의 광합성 비교표 두 개가 선택을 덮어쓰지 않게 각 블록을 구분했다. |
| 135 | 구조화 응답 렌더링 | [Codable](https://developer.apple.com/documentation/swift/codable)은 외부 표현의 변환을 지원한다. 보기의 중복과 해설 참조 검사는 교재에서 추가한 규칙이다. | 응용 · 107, 134와 배열 위치 | 보기 A가 두 번째로 이동해도 선택을 유지한다. A가 둘이거나 C가 누락되면 강조를 보류한다. |
| 136 | 기기 도구 호출 | [도구 호출 절차](https://developers.openai.com/api/docs/guides/function-calling/)에서 실행은 앱이 맡고 결과를 호출과 연결한다. | 입문 · 104, 125에서 기기 선택으로 확장 | 잎 사진 접수 여부가 모호하면 조회한다. 촬영 취소 뒤 글로 설명할 길을 유지한다. |
| 137 | 기기 기능 목록 | [AVCaptureSession 중단 사유](https://developer.apple.com/documentation/avfoundation/avcapturesession/interruptionreason)에는 다른 클라이언트의 장치 사용도 있다. | 입문 · 106, 136과 실행 직전 재확인 | 광합성 노트 촬영을 못 할 때 장치 부재, 권한 거부, 일시 점유의 대안을 분리했다. |
| 139 | 기기 권한 관리 | [Android 권한 요청](https://developer.android.com/training/permissions/requesting)은 거부 시 다른 기능을 계속 쓰게 하는 방법을 설명한다. | 입문 · 120의 권한과 활동별 시작 의사 | 호흡 오개념은 글로 물어볼 수 있다. 늦은 허용 응답으로 다른 활동의 녹음을 시작하지 않는다. |
| 138 | 센서 도구 | [Apple 접근 허용](https://developer.apple.com/documentation/avfoundation/requesting-authorization-to-capture-and-save-media)과 [OWASP 로그 제외 항목](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)을 구분했다. | 응용 · 137, 139와 파일 부가 정보 | 이름을 가린 잎 그림에서 실제 전송본과 오류 기록을 따로 살핀다. 화살표 끝과 범례는 남긴다. |
| 142 | 복합 입력 구성 | [이미지 입력](https://developers.openai.com/api/docs/guides/images-vision/)은 한 요청의 복수 이미지를 지원한다. 표시 좌표 변환은 이 예에서 정의한 기하 계산이다. | 응용 · 10과 첨부 버전, 가로·세로 좌표 | 뿌리 사진의 (60, 20)을 두 배 확대 전으로 돌리고 잘라낸 거리를 더해 (130, 50)을 얻었다. |
| 140 | 앱 생명주기 | [ScenePhase](https://developer.apple.com/documentation/swiftui/scenephase)는 장면의 동작 상태다. 서버 실행 여부는 따로 조회한다. | 응용 · 20의 상태 저장 | 광합성 설명 1번만 남았는데 순번 3을 저장하면 2와 3이 사라진다. 복원할 글과 번호를 짝지었다. |
| 141 | 연결 복구와 실행 취소 | [SSE 재접속](https://html.spec.whatwg.org/multipage/server-sent-events.html)의 마지막 ID, [Swift Task](https://developer.apple.com/documentation/swift/task)의 협력적 취소, [Flow 수집](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow/)의 종료를 대조했다. | 응용 · 128, 113과 연속 순번 | 뿌리 힌트에서 3과 완료를 보관한 뒤 2가 오면 모두 반영한다. 직접 중지하면 2가 와도 버린다. |
| 143 | 음성 인식과 합성 | [isFinal](https://developer.apple.com/documentation/speech/sfspeechrecognitionresult/isfinal)은 전사 확정, [합성기](https://developer.apple.com/documentation/avfaudio/avspeechsynthesizer)는 발화 대기열과 낭독을 담당한다. | 입문 · 142에서 전사 구간으로 확장 | 같은 구간의 ‘기온’을 ‘기공’으로 교체한다. 확정 후에도 학생이 말한 용어와 다를 수 있다. |
| 144 | 음성 활동 검출 | [Realtime VAD](https://developers.openai.com/api/docs/guides/realtime-vad/)의 silence_duration_ms는 발화 종료를 위한 침묵 시간이다. | 응용 · 143과 밀리초 단위 | 광합성 설명 도중 200ms를 쉬면 100ms 단위 두 구간과 세 구간 규칙에서 발화 수가 달라진다. |
| 145 | 실시간 음성 상호작용 | [Realtime 끼어들기와 잘라내기](https://developers.openai.com/api/docs/guides/realtime-conversations/)에서 WebSocket과 WebRTC의 대기열 관리 주체가 다르다. | 응용 · 128, 144와 재생 위치 | 무기 양분을 되묻는 4초 지점에서 대기 중인 6초와 늦은 1초를 따로 제거한다. |

## 장별 풀이와 검증 범위

- 28장에서는 대기 중인 촬영 3, 닫힌 2, 다시 온 3을 손으로 대입했다. 설명 시작 누계는 1, 1, 1이다.
- 29장에서 1, 3, 완료는 2를 기다린다. 뒤늦은 2가 오면 한 문장으로 완성되고 1, 2, 3만 오면 완료를 기다린다.
- 30장에서는 B, A 순으로 바꿔도 A를 강조한다. 같은 버전에서 C를 강조할 수 없다.
- 31장에서 가로 100 + 60 ÷ 2 = 130, 세로 40 + 20 ÷ 2 = 50이다. 파일을 교체하면 표시를 다시 받는다.
- 32장은 8초 지점을 택하면 대기열만 비울 때 1초, 늦은 음성만 걸러낼 때 2초, 둘 다 적용할 때 0초다. 둘 다 생략하면 3초다.
- 종합 과제에서 T8/1, T7/2, T8/1, T8/2를 차례로 대조하면 다음 번호는 2, 2, 2, 3이다. T7 음성은 남지 않는다.

[입문 수업](../../web/course.js)의 T7 예시와 [V4 Swift 예제](../../web/examples.js)를 읽고 연결 복구 실험에 보관과 완료 처리를 더했다. Swift 예제는 누락을 발견하면 재동기화 안내 후 종료한다. Kotlin 공식 예제는 값을 수집하는 위치를 보여 준다. 둘의 수신 지점에 같은 입력을 넣은 결과는 손으로 추적했다. 실제 모바일 연결, 서버 취소, 센서·음성 장치 동작은 검증 범위 밖이다.

생성한 교재에서 두 문항과 해설, 출처를 절별로 대조했다. [실험 테스트](../../tests/part-8.test.mjs)로 분기별 표시 결과를 검사했다. 로컬 Chrome의 320 × 780 화면에서 141의 여섯 선택지와 145의 네 처리 방식을 바꾸고, 실험 영역의 가로 넘침이 없고 141로 돌아오면 누락 상태가 유지되는 것을 확인했다.

1360 × 860에서는 [전체 교재 검사](../../tests/m4-book.js)의 순회 대상을 8부로 한정해 실행했다. 21절의 그림·처리 흐름과 교재·사전의 두 풀이 일치, 장 과제 5개와 종합 과제 1개의 위치와 펼침 상태 복원, 두 실험의 교재·사전 간 결과 유지를 확인했다.
