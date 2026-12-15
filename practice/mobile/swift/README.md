<!-- JunyoungJung · 2026-12-15 -->

# iOS 심화 · SwiftUI에서 V4 답변 이어 받기

[실전 프로젝트](../../README.md) · [V4 서버](../../v4-streaming/README.md) · [시작 코드](Sources/Tutor/Starter.swift) · [가상 이벤트 테스트](Tests/TutorTests/TurnTests.swift)

> 방금 그 과정을 교재와 함께 설명해 줘.

학생이 “교재 42쪽을 ”까지만 읽고 강의로 돌아갔습니다. 질문을 다시 보내면 기록이 두 개 생기고, 처음부터 이어 붙이면 같은 글자가 두 번 나옵니다. 이번 실습에서는 서버를 그대로 두고 **어느 턴의 몇 번까지 표시했는지** 앱이 기억하도록 만듭니다. AI 계정이나 API 키는 필요하지 않습니다.

## 1. 첫 조각을 두 번 받아 보기

Mac에서 Swift 6을 지원하는 Xcode와 iOS 17 이상 Simulator를 준비하세요. 저장소 최상위에서 시작합니다.

```sh
cd practice/mobile/swift
swift test -Xswiftc -DSTARTER
```

시작 코드에서는 정상 순서의 한글 테스트가 통과합니다. 중복·누락과 중지 뒤 지연 도착 테스트는 실패해야 합니다. 첫 문장이 “강의에서 어떤 강의에서 어떤 ”으로 늘어나는 이유를 찾아보세요. 이 단계는 서버를 켜지 않아도 됩니다.

## 2. 마지막으로 연속해서 받은 번호 찾기

[141번 그림과 브라우저 실험](https://jimmy-jung.github.io/TutorAtlas/#book/141)에서 1번 다음에 3번이 먼저 도착하도록 해 보세요. 3번을 지금 붙이면 2번은 어디에 들어갈까요? [V4 웹 실습](../../v4-streaming/README.md)의 ‘두 번째 조각 누락’ 실험과 비교합니다.

```text
같은 질문을 한 번 등록 → 1 자막 조회 → 2 교재 검색 → 3 “교재 42쪽을 ”
                                               ├─ 강의 보기 → 복귀 → after=3
                                               ├─ 5번이 먼저 도착 → after=3
                                               │                  ↓
                                               │        4 → 5 → … → 13 완료 확인
                                               └─ 표시 중지 → cancel?seq=3 → 새 질문
```

[Starter.swift](Sources/Tutor/Starter.swift)의 판단을 수정합니다. 다른 턴이거나 표시를 멈췄을 때, 이미 받은 순번일 때, 중간이 비었을 때, 다음 순번일 때 각각 `.ignore`, `.reconnect`, `.display` 중 하나를 선택하세요. [Turn.swift](Sources/Tutor/Turn.swift)가 표시할 사건을 받아 진행·답변·완료로 나눕니다. 같은 테스트 명령으로 다시 확인합니다.

## 3. Mac에서 V4 서버 실행하기

새 터미널의 저장소 최상위에서 실행합니다. Python 3.10 이상이 필요합니다. [V4 가상 환경](../../v4-streaming/README.md)이 이미 있다면 만들기와 설치를 건너뛰세요.

```sh
cd practice/v4-streaming
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r ../requirements.txt
python3 -c 'import uvicorn, v4_stream; uvicorn.run(v4_stream.create_app(delay=0.65), host="127.0.0.1", port=18040)'
```

서버를 켜 둔 채 [웹 화면](http://127.0.0.1:18040/)에서 같은 질문을 보내 보세요. 조작할 시간을 주려고 사건 사이의 대기를 0.65초로 설정했습니다. 질문과 답변은 서버를 실행한 폴더의 `.tutor-atlas/v4.db`에 남습니다. 가상 수업 자료만 사용하세요.

## 4. SwiftUI 화면과 서버 기록 대조하기

첫 터미널의 `practice/mobile/swift`에서 실행합니다.

```sh
open SwiftTutor.xcodeproj
```

Xcode에서 **SwiftTutor → iPhone Simulator**를 고른 뒤 ⌘R로 실행합니다. 이 앱은 Mac의 서버에 접속하는 Simulator용 실습입니다. 실기기의 127.0.0.1은 기기 자신을 가리킵니다. 기본 앱은 완성 코드를 사용합니다. 수정한 시작 코드로 실행하려면 SwiftTutor 앱 타깃의 Build Settings → Active Compilation Conditions → Debug에 기존 값을 유지하고 `STARTER`를 추가하세요. 완성본으로 돌아갈 때 추가한 항목을 제거합니다.

| 실험 | 화면에서 할 일 | [서버 기록](http://127.0.0.1:18040/turns)과 비교할 값 |
|---|---|---|
| 화면 복귀 | 기본 질문을 보내고 첫 조각이 나오면 오른쪽 위 책을 누릅니다. 자막을 읽고 ‘튜터로 돌아가기’를 누릅니다. | 턴 번호가 같은 채로 13번까지 수신합니다. ‘답변 완료’와 교재 42쪽이 표시되고 `answer`와 `delivery.text`가 일치합니다. |
| 연결 끊김 | 교재 질문을 보내고 ‘연결 끊기 실험’을 누른 뒤 ‘이어서 받기’를 누릅니다. | 앱이 구독을 끊은 동안 서버는 `streaming`입니다. 서버 터미널의 두 번째 GET에서 `after`가 끊기 직전 화면의 순번과 같은지 봅니다. |
| 중지 후 새 질문 | 교재 질문의 첫 조각 뒤 ‘표시 중지’를 누릅니다. ‘서버 취소 확인’이 뜨면 ‘안녕’을 선택하고 전송합니다. | 이전 턴은 `cancelled`이며 읽은 부분만 전달 기록에 남습니다. 새 턴은 “강의에서 어떤 과정이 궁금한가요?”로 끝나고 출처가 없습니다. |
| 취소 응답 실패 | 첫 조각에서 연결을 끊고 서버를 Ctrl+C로 종료한 다음 표시를 중지합니다. 같은 폴더에서 서버를 다시 켜고 ‘취소 다시 요청’을 누릅니다. | ‘서버 취소 미확인’ 동안은 새 질문을 보낼 수 없습니다. 같은 순번으로 취소를 확인한 뒤 전송할 수 있습니다. |

앱은 한 번에 한 턴을 보여 줍니다. 앱을 완전히 종료하거나 서버의 저장 파일을 바꾼 뒤 복구하는 기능은 다루지 않습니다.

## 5. 자동으로 다시 확인하기

```sh
swift test
V4_LIVE=1 swift test
```

첫 명령은 완성본에 가상 이벤트를 넣습니다. 두 번째 명령은 [실제 HTTP 테스트](Tests/TutorTests/ServerTests.swift)를 추가해 같은 V4 서버에서 복귀와 전송 직후·첫 조각 뒤 중지를 검증합니다. Xcode의 ⌘U로 [화면 테스트](UITests/TutorScreenTests.swift)를 실행하면 Simulator에서 강의 이동, 연결 끊기, 취소와 새 질문까지 자동으로 조작합니다. 서버는 실행해 두세요. 종료할 때는 서버 터미널에서 Ctrl+C를 누릅니다.

### 실행 기록 · 2026-12-15

| 환경 | 확인한 결과 |
|---|---|
| macOS · Swift 6.4.2 · 가상 이벤트 | 정상 한글, 중복·누락, 중지 후 이전 턴 지연 도착 3건을 확인했습니다. 시작 코드는 뒤의 두 건에서 실패하고 완성 코드는 세 건을 통과했습니다. |
| macOS · Swift 6.4.2 · V4 HTTP | 첫 조각 뒤 3번에서 복구했습니다. 전송 직후 0번에서 중지한 경우와 첫 조각 뒤 3번에서 중지한 경우 모두 서버 취소를 확인한 뒤 새 질문에 답했습니다. |
| iPhone 17 Simulator · iOS 27.2 · Xcode 27.2 · V4 HTTP | 강의 복귀 뒤 `after=5`, 구독을 끊고 다시 연결한 뒤 `after=7`로 같은 턴을 완성했습니다. 13번의 한글 답변과 교재 42쪽, 별도 질문의 3번 취소, ‘안녕’의 4번 완료를 화면과 서버 기록에서 대조했습니다. |

시뮬레이터에서는 앱의 ‘연결 끊기 실험’으로 실제 구독을 닫았습니다. 무선망 장애, 서버를 내린 뒤 취소 재시도, 실기기는 이 실행에서 검증하지 않았습니다.

[해설과 웹·Swift 비교](explanation.md) · [모범 처리](Sources/Tutor/Recovery.swift) · [화면](App/SwiftTutorApp.swift) · [구독과 재시도](Sources/Tutor/TutorSession.swift)

학생이 일부만 읽고 멈춘 답변도 다음 힌트에 반영해야 할까요? [V5 개인화 튜터](../../v5-adaptive/README.md)에서 확인합니다.
