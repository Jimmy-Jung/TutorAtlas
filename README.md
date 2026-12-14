# Tutor Atlas

**중학교 수학 문제 하나로 AI 튜터의 작동 원리를 배우는 한국어 웹앱입니다.**

> 학생이 “2x + 3 = 11이야. 바로 답만 알려줄래?”라고 묻습니다.
> 튜터가 정답을 알려 주는 대신 학생 스스로 다음 단계를 찾게 하려면 어떻게 해야 할까요?

모델이 수식을 토큰으로 나누는 과정부터 교재 검색, 검산 도구 호출, 힌트 생성과 평가까지 따라갑니다. **교재와 시뮬레이터는 AI 계정 없이** 사용할 수 있습니다. 실제 모델의 응답을 비교할 때만 Codex CLI나 Claude Code가 필요합니다.

**[📖 바로 학습하기](https://jimmy-jung.github.io/TutorAtlas/)** · [로컬 실행 방법](#실행-방법) · [첫 실험](#첫-실험) · [사용 가이드](docs/guide.md) · [개념 사전](web/Handbook.md) · [상세 해설](web/DeepDive.md)

![교재 1.1절에서 2x+3을 토큰으로 나누고 번호로 바꾸는 과정](docs/book.png)

## 실행 방법

**[온라인에서 열기](https://jimmy-jung.github.io/TutorAtlas/)** · 설치 없이 교재, 입문 수업, 지식맵과 시뮬레이터를 이용하세요. 온라인 Playground에서는 예제 지시문을 비교하고 작성한 프롬프트를 복사할 수 있습니다. 진도와 메모는 현재 브라우저에 저장되며 로컬 앱과 동기화되지 않습니다.

### 로컬에서 AI 응답까지 비교하기

저장소를 복제하거나 ZIP으로 내려받아 압축을 푼 뒤, `server.py`가 있는 폴더에서 실행하세요. 아래 절차는 macOS에서 확인했습니다.

1. [uv](https://docs.astral.sh/uv/getting-started/installation/)를 설치합니다. Homebrew를 사용한다면 `brew install uv`로 설치할 수 있습니다.
2. 터미널에서 다음 명령을 실행합니다.

   ```sh
   uv run server.py
   ```

3. 브라우저에서 [http://127.0.0.1:8765/](http://127.0.0.1:8765/)를 엽니다. 종료하려면 터미널에서 `Ctrl+C`를 누릅니다.

macOS에서는 uv 설치 후 Finder에서 [Start.command](Start.command)를 두 번 클릭해도 됩니다. 같은 주소에서 Tutor Atlas가 실행 중이면 기존 화면을 엽니다.

uv가 [server.py](server.py)에 선언된 Python 3.11 이상과 패키지를 준비합니다. 처음 내려받을 때는 인터넷 연결이 필요합니다. 별도의 프런트엔드 빌드나 Node.js 설치 없이 교재를 읽을 수 있습니다.

## 첫 실험

[24.6절 에이전트 반복 실행](https://jimmy-jung.github.io/TutorAtlas/#book/103)을 열고 그림 아래의 **실험하기**를 누르세요. 학생이 제출한 `x = 5`를 검산하면 `2 × 5 + 3 = 13`이므로 양변이 다릅니다.

본문 그림에서 검산 결과가 실행기로 돌아가는 경로를 따라가 보세요. 오른쪽 **학습 도구 → 실험**에서 **모델 호출 한도**를 바꾸면 실행 과정과 결과를 바로 비교할 수 있습니다.

| 모델 호출 한도 | 검산 후 일어나는 일 |
| --- | --- |
| 1회 | 모델을 다시 호출할 수 없어 검산 결과만 남기고 종료합니다. |
| 2회 | 검산 결과를 모델에 돌려주고 “5를 넣었을 때 양쪽 값이 같은가요?”라는 힌트를 받습니다. |

**중간 취소**를 선택하면 뒤늦게 도착한 검산 결과를 버리고 실행을 끝냅니다. 이 실험에는 가상 데이터를 사용하며 실제 모델은 호출하지 않습니다.

### 더 살펴보기

| 하고 싶은 일 | 시작할 곳 |
| --- | --- |
| 수식 하나가 토큰과 벡터로 바뀌는 과정을 직접 따라가기 | [입문 수업 12개](https://jimmy-jung.github.io/TutorAtlas/#learn/0) |
| 모델의 원리부터 서비스 운영까지 순서대로 읽기 | [교재 11부 42장 196절](https://jimmy-jung.github.io/TutorAtlas/#book/2) |
| 질문이 앱, 검색 도구, 모델을 오가는 순서 보기 | [지식맵](https://jimmy-jung.github.io/TutorAtlas/#map) → **요청 흐름 보기** |
| 지시문 작성부터 응답 평가까지 단계별로 설계하기 | [실전 프로젝트 V0~V7](https://jimmy-jung.github.io/TutorAtlas/#project/0) |

[사용 가이드](docs/guide.md)에서 목차 검색, 메모, 학습 기록과 개념별 실험 방법을 확인할 수 있습니다.

## Playground

[로컬 앱](#실행-방법)에서 실제 응답을 비교하려면 [Codex CLI](https://github.com/openai/codex) 또는 [Claude Code](https://code.claude.com/docs/en/overview)를 설치하고 터미널에서 로그인하세요. 둘 중 하나만 있어도 됩니다.

| 사용할 CLI | 로그인 명령 | 앱이 확인하는 계정 |
| --- | --- | --- |
| Codex CLI | `codex login` | ChatGPT |
| Claude Code | `claude auth login` | Claude.ai |

서버 실행 후에 CLI를 설치했다면 서버를 다시 시작하세요. [Playground](http://127.0.0.1:8765/#lab)에서 **연결 확인**을 누르면 로그인 상태가 표시됩니다.

1. [실전 프로젝트 V0](http://127.0.0.1:8765/#project/0)에서 **예제로 실습하기**를 누릅니다.
2. 연결된 CLI 하나를 선택하고 **A · 풀이 설명**을 실행한 뒤 **실험 저장**을 누릅니다.
3. 같은 CLI와 질문을 유지한 채 **B · 첫 연산만 질문**을 실행합니다. 두 응답을 나란히 보고 정답을 공개했는지, 첫 연산만 유도했는지 직접 평가합니다.

### 데이터와 사용량

- 서버는 개인 학습용으로 `127.0.0.1:8765`에서 실행됩니다. 로그인한 CLI를 사용하므로 외부에 공개하거나 공유 서버로 운영하지 마세요.
- **실행하기**를 누르면 지시문과 질문이 선택한 CLI를 통해 외부 서비스로 전송됩니다. 두 CLI를 선택하면 각각 한 번씩 요청합니다. 실제 학생 정보, 비밀 키, 사용 권한이 없는 교재는 입력하지 마세요.
- CLI마다 한 번에 한 요청을 처리합니다. 150초가 지나면 로컬 실행 중단을 시도합니다. 중단해도 이미 전송한 요청의 처리나 사용량 차감은 계속될 수 있습니다.
- 진도, 메모, 북마크와 직접 저장한 실험은 브라우저의 `localStorage`에 남습니다. 계정 간 동기화나 별도 암호화는 제공하지 않습니다. 사이트 데이터를 지우면 기록도 사라집니다.

## 기여하기

`main` 브랜치에 푸시하면 [GitHub Actions](.github/workflows/pages.yml)가 `web/`의 정적 파일을 GitHub Pages에 배포합니다. Python 서버와 CLI는 로컬에서만 실행됩니다.

교재 오류를 제보할 때는 절 번호와 문제가 된 문장을, 동작 오류에는 실행 환경과 재현 순서를 함께 적어 주세요.

| 변경할 내용 | 관련 파일 |
| --- | --- |
| 개념 정의, 상세 해설, 출처 | [Handbook.md](web/Handbook.md) · [DeepDive.md](web/DeepDive.md) · [references.md](web/references.md) |
| 교재 순서와 절별 도입 질문 | [chapters.js](web/chapters.js) · [book.js](web/book.js) |
| 수업, 그림과 실험 | [course.js](web/course.js) · [cases.js](web/cases.js) · [figures.js](web/figures.js) |
| 로컬 서버와 CLI 연동 | [server.py](server.py) · [providers.py](providers.py) |

개념 ID는 학습 기록과 링크에 쓰입니다. 기존 사전 항목의 순서를 유지하고, 교재 순서만 바꿀 때는 `chapters.js`를 수정하세요. 예를 들어 교재 1.1절은 사전의 세 번째 항목이므로 URL은 `#book/2`입니다.

## 라이선스

- **코드와 예제 코드**에는 [MIT 라이선스](LICENSE)를 적용합니다.
- **직접 작성한 교재, 문제, 그림과 화면 캡처**에는 [CC BY 4.0](LICENSE-CONTENT)을 적용합니다. 소스 파일 안에 포함된 학습 콘텐츠도 해당합니다. 재사용할 때는 저자와 출처, [라이선스 링크](https://creativecommons.org/licenses/by/4.0/)를 표시하고 수정했다면 변경 사실을 밝혀 주세요.
- 인용하거나 링크한 외부 자료에는 각 원저작자의 이용 조건이 적용됩니다.

© 2026 JunyoungJung
