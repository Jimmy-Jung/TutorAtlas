<!-- JunyoungJung · 2026-12-15 -->

# Android에서 광합성 질문 하나를 끝까지 받기

[실전 프로젝트](../../README.md) · [V4 웹 실습](../../v4-streaming/README.md) · [시작 코드](src/starter/java/Arrival.kt) · [가상 이벤트 테스트](src/test/java/TurnTest.kt)

> 방금 그 과정을 교재와 함께 설명해 줘.

강의 12분 35초에 질문을 보냅니다. 첫 조각 ‘교재 42쪽을 ’을 읽다가 홈으로 나갔다가 돌아오면 어떻게 될까요? 이미 받은 조각을 두 번 붙이거나 빠진 부분을 건너뛰면 화면의 문장과 서버가 보관한 답이 달라집니다. 이 실습에서는 V4의 Python 서버를 그대로 두고 Android에서 어느 조각을 받을지 구현합니다.

## 1. 시작 앱에서 실패 재현하기

Android Studio에서 이 폴더를 열거나 저장소 최상위에서 아래 명령을 실행하세요. JDK 17 또는 21, Android SDK 36, Platform Tools의 `adb`와 Android Emulator(API 26 이상)가 필요합니다. 첫 Gradle 동기화에는 인터넷 연결이 필요합니다.

```sh
cd practice/mobile/kotlin
./gradlew testStarterDebugUnitTest --tests '*TurnTest'
```

시작 코드는 정상 순서의 한글 응답을 처리합니다. 중복·누락과 중지 후 늦게 온 사건을 다루는 두 테스트는 실패합니다. 입력이 ‘물과 ’, ‘물과 ’, ‘로’라면 화면의 어느 부분까지 믿을 수 있을까요?

## 2. 화면과 서버가 기억할 값

```text
서버 순번    1 자막 → 2 검색 → 3 첫 조각 → 4 두 번째 → … → 13 완료
화면                         3까지 표시 ─┐
홈으로 이동                              │ 구독 종료
복귀                                     └─ 같은 턴 /events?after=3 → 4부터
표시 중지 선택 시                           같은 턴 /cancel?seq=3 → 취소 확인
```

진행 표시도 순번을 하나 씁니다. 마지막으로 **연속해서 받은** 번호를 기억하세요. [141번 브라우저 실험](https://jimmy-jung.github.io/TutorAtlas/#book/141)에서 1번 다음에 3번이 먼저 오도록 바꿔 보고 2번을 찾으려면 어떤 번호를 서버에 보내야 하는지 예측하세요.

## 3. 가상 모델 서버와 Android 연결하기

첫 번째 터미널에서 저장소 최상위로 이동한 뒤 [V4](../../v4-streaming/README.md)의 완성 서버를 실행합니다. 기존 실습 가상 환경이 있으면 활성화만 하세요. Python 3.10 이상을 사용합니다.

```sh
cd practice/v4-streaming
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r ../requirements.txt
python3 -m uvicorn v4_stream:create_app --factory --host 127.0.0.1 --port 8004
```

[웹 화면](http://127.0.0.1:8004)에서 같은 질문으로 ‘두 번째 조각 누락’을 실험하세요. 다음은 에뮬레이터 한 대를 켜고 두 번째 터미널에서 실행합니다. `ANDROID_SERIAL`은 첫 명령에 나온 에뮬레이터 이름으로 바꾸세요.

```sh
cd practice/mobile/kotlin
adb devices
export ANDROID_SERIAL=emulator-5554
adb reverse tcp:8004 tcp:8004
./gradlew assembleStarterDebug
adb -s "$ANDROID_SERIAL" install -r build/outputs/apk/starter/debug/*-starter-debug.apk
adb -s "$ANDROID_SERIAL" shell am start -n org.tutoratlas.lesson.starter/org.tutoratlas.lesson.MainActivity
```

앱은 기기 자신의 `127.0.0.1:8004`에 접속합니다. `adb reverse`가 이 포트를 컴퓨터의 서버에 연결합니다. 여러 기기가 보이면 선택한 에뮬레이터에만 명령을 보내세요. 컴퓨터 포트가 18041이라면 서버 실행 시 `--port 18041`과 `adb reverse tcp:8004 tcp:18041`을 함께 씁니다. 앱에서 HTTP를 허용한 호스트는 127.0.0.1뿐입니다. 가상 수업 자료로 실습하며 API 키가 필요 없습니다.

## 4. 사건 처리 규칙 구현하기

[시작 코드](src/starter/java/Arrival.kt)의 `arrival`에서 다음 세 결과 중 하나를 돌려주세요. [Turn](src/main/java/Turn.kt)이 채택한 사건만 화면에 반영합니다.

| 결과 | 원하는 행동 |
| --- | --- |
| `APPEND` | 현재 수신 중인 턴에서 바로 다음에 올 한 사건만 반영합니다. |
| `IGNORE` | 이미 받은 사건, 중지하거나 완료한 턴의 사건, 다른 턴의 사건을 버립니다. |
| `REPLAY` | 중간 번호가 비면 구독을 다시 시작합니다. 화면에 표시한 마지막 번호를 지킵니다. |

1단계의 테스트를 다시 실행하세요. 앱에서도 바뀐 동작을 보려면 3단계의 조립·설치·실행 명령을 다시 실행합니다. Android Studio에서는 Build Variants의 `starterDebug`를 선택해 실행할 수도 있습니다.

## 5. 실제 연결과 화면 검증하기

[서버 연동 테스트](src/test/java/ServerTest.kt)는 주소를 지정할 때만 컴퓨터에서 실제 V4에 질문을 보냅니다. 테스트 기록이 [서버 이력](http://127.0.0.1:8004/turns)에 추가됩니다. 서버 주소를 생략하면 가상 이벤트 3건만 검사하고 연동 검사 3건은 건너뜁니다.

연동 검사에서는 첫 조각 뒤 재연결, 전송 직후 중지, 첫 조각 뒤 중지와 새 질문을 확인합니다. 마지막 검사에서는 이전 턴의 3번 조각을 V4에서 미리 받아 두었다가 새 턴의 2번 직후에 넣습니다. 지연 도착 시점은 테스트가 정합니다. 시작 코드가 다른 턴의 조각을 그대로 붙이면 이 검사도 실패합니다.

```sh
V4_URL=http://127.0.0.1:8004 ./gradlew testStarterDebugUnitTest
```

| 에뮬레이터 조작 | 화면과 `GET /turns`에서 대조할 내용 |
| --- | --- |
| 예시 질문 보내기 | 한글이 순서대로 늘어나고 ‘답변 완료’와 교재 42쪽이 표시됩니다. 같은 턴의 `answer`와 `delivery.text`가 일치합니다. |
| 수신 중 홈으로 나간 뒤 최근 앱에서 복귀 | 턴 번호가 유지됩니다. 중간에 서버가 보관한 답변은 그대로이며 이어 받은 뒤 한 문장도 반복되지 않습니다. |
| ‘연결 끊기’ → ‘같은 질문 이어 받기’ | 중지 요청 없이 표시한 순번 뒤에서 복구합니다. |
| ‘표시 중지’ → 서버 취소 확인 → ‘안녕’ 선택 → 질문 보내기 | 이전 이력의 `delivery.state`는 `cancelled`이고 화면에 보였던 부분만 기록됩니다. 새 턴에는 이전 조각이 없습니다. |
| 연결을 끊고 포트 연결을 해제한 뒤 표시 중지 | ‘서버 취소 미확인’일 때 포트를 다시 연결하고 ‘취소 다시 요청’을 누릅니다. 중지된 턴의 답변 수신은 재개하지 않습니다. |

실습이 끝나면 `adb -s "$ANDROID_SERIAL" reverse --remove tcp:8004`로 포트 연결을 풀고 서버 터미널에서 Ctrl+C를 누르세요.

## 6. 답을 비교하고 다음 문제 찾기

[해설과 완성 앱 실행](explanation.md)을 열어 코드를 비교하세요. [V5](../../v5-adaptive/README.md)의 힌트를 받은 학생이 중간에 중지했다면 선생님은 어디까지 보여 준 것으로 판단해야 할까요?
