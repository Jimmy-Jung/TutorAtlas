# Tutor Atlas

**강의를 듣는 학생의 질문에서 출발해 AI 학습 튜터를 설계하고 구현하는 한국어 웹앱입니다.**

> “식물은 뿌리로 양분을 흡수하는데 왜 잎에서 양분을 만든다고 해?”

학생이 이미 이해한 내용은 무엇일까요? 튜터는 강의 자막과 교재에서 근거를 찾아 두 가지 뜻을 풀어 설명하고, 학생이 새 상황에도 적용할 수 있는지 확인합니다. 복습 퀴즈에서 학생이 단서만 원할 때는 도움의 범위를 달리합니다.

한글 질문이 토큰으로 바뀌는 순간부터 도구 호출, 응답 생성, 학습 효과 평가까지 따라갑니다. 교재와 시뮬레이터는 **AI 계정 없이** 사용할 수 있습니다. 실제 모델의 응답을 비교할 때만 Codex CLI나 Claude Code가 필요합니다.

**[📖 바로 학습하기](https://jimmy-jung.github.io/TutorAtlas/)** · [로컬 실행 방법](#실행-방법) · [광합성 질문으로 근거 찾기 · M2 사용자 검수 안내](docs/m2-review.md) · [첫 실험](#첫-실험) · [사용 가이드](docs/guide.md) · [개념 사전](content/textbook/Handbook.md) · [상세 해설](https://jimmy-jung.github.io/TutorAtlas/#book)

![교재 1.1절에서 ‘광합성은’을 토큰으로 나누고 번호로 바꾸는 과정](docs/book.png)

## 같은 화면으로 다른 주제의 문서 만들기

[Atlas 시작 안내](https://github.com/Jimmy-Jung/Atlas/blob/main/docs/atlas/README.md)를 따라 `atlas init`으로 새 교재를 만드세요. 제목과 기능은 `atlas.yaml`에서, 목차와 본문은 `content/`에서 관리합니다. 기존 TutorAtlas 원고는 그대로 둡니다.

[사진 교재](https://github.com/Jimmy-Jung/Atlas/tree/main/examples/photography) · [API 설계 노트](https://github.com/Jimmy-Jung/Atlas/tree/main/examples/handbook) · [원고와 블록 규격](https://github.com/Jimmy-Jung/Atlas/blob/main/docs/atlas/format.md) · [Codex·Claude 작성 스킬](https://github.com/Jimmy-Jung/Atlas/blob/main/skills/atlas-author/SKILL.md)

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

uv가 [pyproject.toml](pyproject.toml)에 선언된 Python 3.11 이상과 패키지를 준비합니다. 처음 내려받을 때는 인터넷 연결과 Git이 필요합니다. 별도의 프런트엔드 빌드나 Node.js 설치 없이 교재를 읽을 수 있습니다.

## 어디서 시작할까?

| 학습 경로 | 첫 활동 |
| --- | --- |
| [전체 이해](https://jimmy-jung.github.io/TutorAtlas/#map/103) | **요청 흐름**에서 학생 질문부터 자막 조회, 교재 검색, 결과 재전달과 최종 응답까지 따라갑니다. |
| [체계적 학습](https://jimmy-jung.github.io/TutorAtlas/#book/5) | 소프트맥스에서 **기초 설명 · 지수와 로그**를 펼치고 **기초 지식맵에서 이어 보기**로 점수를 바꿔 봅니다. |
| [실전 구현](https://jimmy-jung.github.io/TutorAtlas/#project/1) | V1에서 HTTP 요청과 응답을 열고 같은 질문을 다시 보내면 몇 건이 저장될지 예측합니다. |

[기초 지식맵](https://jimmy-jung.github.io/TutorAtlas/#foundations)에서는 수학, Python, 서버 주제를 바로 열 수 있습니다. 교재의 **학습 도구 → 기초 지식**이나 실전 프로젝트에서 출발했다면 위쪽의 돌아가기 링크로 같은 탭에서 읽던 위치와 실험을 이어 가세요. 정답이나 이수 여부와 관계없이 어느 경로든 열립니다.

## 광합성 질문으로 근거 찾기

교재를 열고 상단 **근거 찾기**를 선택하세요. [V0·V1의 답변 확인](http://127.0.0.1:8765/#evidence/0)에서 벡터 비교와 검색 실험을 거쳐 V2를 직접 구현하고, 처음 보는 질문에서 검색과 인용을 따로 평가합니다. 교재와 같은 버전의 저장소에서 실행하세요. 배포 전에도 로컬에서 진행할 수 있습니다.

[사용자 검수 안내](docs/m2-review.md) · [AI 대체 검수 완료 · 판정 포함](docs/m2-ai-review.md) · [사용자 검수 양식](docs/m2-review-record.md) · [실전 프로젝트](practice/README.md)

## 첫 실험

[24.6절 에이전트 반복 실행](https://jimmy-jung.github.io/TutorAtlas/#book/103)을 열고 그림 아래의 **실험하기**를 누르세요. 이번에는 “방금 그 과정을 교재와 함께 설명해 줘”라는 질문입니다. 재생 위치는 12분 35초입니다. 모델이 먼저 자막을 읽어야 어떤 내용을 교재에서 찾을지 알 수 있습니다.

오른쪽 **학습 도구 → 실험**에서 학습 자료를 **모두 있음**으로 두고 모델 호출 한도를 바꿔 보세요. 각 도구의 결과가 실행기로 돌아간 뒤 모델이 무엇을 할 수 있는지 비교합니다.

| 모델 호출 한도 | 마지막으로 확인할 수 있는 결과 |
| --- | --- |
| 1회 | 자막 조회 결과가 도착합니다. 모델은 이 결과를 아직 읽지 못했습니다. |
| 2회 | 자막에서 광합성이라는 검색어를 얻어 교재 42쪽을 찾습니다. |
| 3회 | 두 자료를 연결해 흡수와 합성을 설명하고 이해를 확인하는 질문을 건넵니다. |

한도를 3회로 두고 **자막 없음**과 **교재 검색 실패**를 비교하세요. 첫 경우에는 학생에게 단서를 묻고, 둘째 경우에는 자막으로 설명할 수 있는 범위와 찾지 못한 자료를 구분합니다. **중간 취소**를 누르면 뒤늦게 도착한 결과를 버립니다. 강의, 교재, 실행 기록은 학습용 가상 자료이며 실제 모델은 호출하지 않습니다.

다음으로 [25.3절 재시도·시간 제한·취소](https://jimmy-jung.github.io/TutorAtlas/#book/113)에서 **학습 도구 → 실험 → 본문 실험으로 이동**을 누르세요. 첫 자막 요청이 실패하고 0.5초를 기다리는 동안 조회 기한이 끝나면 모델 호출 횟수도 달라질까요? 기한을 5초에서 1.5초로 줄이고 실행 기록을 비교하세요.

### 더 살펴보기

| 하고 싶은 일 | 시작할 곳 |
| --- | --- |
| 한글 질문이 토큰과 벡터로 바뀌는 과정을 직접 따라가기 | [입문 수업 12개](https://jimmy-jung.github.io/TutorAtlas/#learn/0) |
| 모델의 원리부터 서비스 운영까지 순서대로 읽기 | [들어가며](https://jimmy-jung.github.io/TutorAtlas/#book/intro) · [교재 11부 42장 197절](https://jimmy-jung.github.io/TutorAtlas/#book/2) |
| 질문이 앱, 검색 도구, 모델을 오가는 순서 보기 | [지식맵](https://jimmy-jung.github.io/TutorAtlas/#map) → **요청 흐름** |
| 지시문 작성부터 응답 평가까지 단계별로 설계하기 | [실전 프로젝트 V0~V7](https://jimmy-jung.github.io/TutorAtlas/#project/0) |

기존 196절의 링크를 유지하고 10부 38장에 [정답 노출 판정](https://jimmy-jung.github.io/TutorAtlas/#book/196)을 추가했습니다. 각 절에서 개념을 설명하고 결과를 예측한 뒤 해설을 펼쳐 보세요. 장과 부의 마지막 절에는 원인 분석, 응용 과제와 다른 과목에 적용하는 예가 있습니다. [부별 검토표](docs/review/README.md)에서 절별 출처와 본문 실험 28개의 위치를 찾을 수 있습니다.

웹에서는 V0~V7의 설계와 예제를 살펴볼 수 있습니다. [로컬 실습](practice/README.md)의 핵심 과정은 V0~V6입니다. V6에서는 [평가와 회귀 검사](practice/v6-evaluation/README.md), [실행 관측과 비용](practice/v6-evaluation/observation/README.md)을 실습합니다. [V7 심화 · 자체 서빙과 양자화](practice/v7-optimization/README.md)에서는 같은 광합성 문항을 로컬 CPU에서 실행하고 정답 노출과 첫 어절 지연, 메모리 사용을 대조합니다. 이어서 [V7 미세 조정과 평가](practice/v7-optimization/tuning/README.md)에서 단서 습관을 바꾸고 처음 보는 퀴즈에서도 도움이 되는지 확인합니다.

V4 서버에 모바일 화면을 연결하려면 [Swift 심화 실습](practice/mobile/swift/README.md)과 [Kotlin 심화 실습](practice/mobile/kotlin/README.md)에서 한글 질문을 보내고 응답 중지와 연결 복구를 확인하세요.

[사용 가이드](docs/guide.md)에서 목차 검색, 메모, 학습 기록과 개념별 실험 방법을 확인할 수 있습니다.

[V0·V1 선택 실습](practice/model-api/README.md)에서는 터미널에서 같은 광합성 질문을 가상 모델과 OpenAI API에 보내 비교할 수 있습니다. 기본값은 가상 모델이며 API 전송에는 비용이 들 수 있습니다.

## Playground

[로컬 앱](#실행-방법)에서 실제 응답을 비교하려면 [Codex CLI](https://github.com/openai/codex) 또는 [Claude Code](https://code.claude.com/docs/en/overview)를 설치하고 터미널에서 로그인하세요. 둘 중 하나만 있어도 됩니다.

| 사용할 CLI | 로그인 명령 | 앱이 확인하는 계정 |
| --- | --- | --- |
| Codex CLI | `codex login` | ChatGPT |
| Claude Code | `claude auth login` | Claude.ai |

서버 실행 후에 CLI를 설치했다면 서버를 다시 시작하세요. [Playground](http://127.0.0.1:8765/#lab)에서 **연결 확인**을 누르면 로그인 상태가 표시됩니다.

1. [실전 프로젝트 V0](http://127.0.0.1:8765/#project/0)에서 **예제로 실습하기**를 누릅니다.
2. 연결된 CLI 하나를 선택하고 **A · 짧은 답변**을 실행한 뒤 **실험 저장**을 누릅니다.
3. 같은 CLI와 질문을 유지한 채 **B · 비교와 확인**을 실행합니다. 두 응답을 나란히 보고 흡수와 합성의 차이를 정확히 짚었는지, 학생이 이해했는지 어떻게 확인하는지 직접 평가합니다.

### 데이터와 사용량

- 서버는 개인 학습용으로 `127.0.0.1:8765`에서 실행됩니다. 로그인한 CLI를 사용하므로 외부에 공개하거나 공유 서버로 운영하지 마세요.
- **실행하기**를 누르면 지시문과 질문이 선택한 CLI를 통해 외부 서비스로 전송됩니다. 두 CLI를 선택하면 각각 한 번씩 요청합니다. 실제 학생 정보, 비밀 키, 사용 권한이 없는 교재는 입력하지 마세요.
- CLI마다 한 번에 한 요청을 처리합니다. 150초가 지나면 로컬 실행 중단을 시도합니다. 중단해도 이미 전송한 요청의 처리나 사용량 차감은 계속될 수 있습니다.
- 진도, 메모, 북마크와 직접 저장한 실험은 브라우저의 `localStorage`에 남습니다. 계정 간 동기화나 별도 암호화는 제공하지 않습니다. 사이트 데이터를 지우면 기록도 사라집니다.

## 기여하기

`main` 브랜치에 푸시하면 [GitHub Actions](.github/workflows/pages.yml)가 교재 원본을 검증하고 [생성기](build_book.py)로 만든 정적 사이트를 GitHub Pages에 배포합니다. Python 서버와 CLI는 로컬에서만 실행됩니다.

교재 197절의 원본은 [content/](content/)에 있습니다. 예를 들어 [벡터 비교 기준](content/textbook/70.md)은 [목차 연결 정보](content/textbook/index.json)에서 ID 70과 장, 선수 지식, 프로젝트, 기초 설명, 공통 질문을 연결합니다. [벡터 기초](content/foundations/vectors.md)는 교재와 개념 사전 양쪽에 표시됩니다. [이해 확인](content/exercises/70.md)과 [심화 출처](content/references/70.md)도 같은 ID로 찾습니다. 내용을 수정한 뒤 로컬 서버를 다시 시작하면 교재와 사전에 함께 반영됩니다. `web/DeepDive.md`는 이관 전 대조용 원고입니다. 생성기와 서버는 이 파일을 읽지 않습니다.

공통 화면, 스타일과 읽기 도구는 [Atlas 0.3.0](https://github.com/Jimmy-Jung/Atlas/releases/tag/v0.3.0)에서 가져옵니다. [pyproject.toml](pyproject.toml)에 릴리스의 Git 커밋을 고정했으므로 Atlas를 따로 복제할 필요가 없습니다. 버전을 바꿀 때는 커밋 값을 갱신하고 `uv lock`과 `uv run atlas check .`을 실행하세요. `uv run atlas dev .`로 정적 화면을 미리 볼 수 있습니다. AI 호출에는 `uv run server.py`를 사용하세요.

정적 미리보기는 저장소 루트에서 `uv run build_book.py --output "$OUTPUT_DIR"`로 생성합니다. `OUTPUT_DIR`에는 원본과 분리한 전용 출력 폴더를 지정합니다. 로컬 서버는 시작할 때 같은 생성기를 실행합니다. TutorAtlas 전용 웹 자산은 [교재 생성기](tutor_atlas/book.py)의 `PUBLIC_ASSETS`에 등록하세요. 부별 실험 모듈과 스타일은 과제 목록에 따라 자동으로 포함됩니다. `uv run python -m unittest discover -s tests`와 `BOOK_SITE="$OUTPUT_DIR" uv run --no-default-groups --with-requirements practice/requirements.txt node --test tests/*.test.mjs`로 원본과 정적 교재를 검사합니다.

V0~V7의 시작 코드와 테스트, 모범 구현은 [실전 프로젝트](practice/README.md)에서 수정하세요. [발췌 목록](tutor_atlas/practice_excerpts.py)에 등록한 파일과 각 단계 README의 시작 코드 테스트 명령을 생성기가 가져옵니다. Python 가상 환경에서 `python3 -m pip install -r practice/requirements.txt` 후 `python3 -m pytest -q practice`로 완성 코드를 검증합니다. Chrome으로 로컬 서버나 정적 미리보기를 연 Playwright CLI 세션에서 `playwright-cli run-code --filename=tests/practice-excerpts.js`를 실행하면 실습 순서와 복사 결과도 확인할 수 있습니다.

기초 원고와 연결은 [분야별 목록과 본문](content/foundations/), 실행 코드는 [기초 예제](practice/foundations/)에서 관리합니다. 생성기는 목록의 `source`와 `example`에 각각 `.md`와 `.py`를 붙여 읽습니다. `concepts`와 `projects`는 연결할 개념 ID와 실습 단계 번호, `prerequisites`는 먼저 살펴볼 기초 주제 ID입니다.

Chrome과 Playwright CLI가 설치되어 있다면 로컬 서버를 실행한 뒤 저장소 루트에서 아래 명령으로 M3 브라우저 검사 5개를 실행하세요. 지식맵 관점 전환, 교재와 실습 복원, 수학·서버·Python 예제를 차례로 확인합니다. 정적 미리보기를 검사할 때는 `open` 뒤의 주소를 미리보기 서버 주소로 바꾸세요.

```sh
(
  set -e
  playwright-cli -s=atlas-m3 open http://127.0.0.1:8765/ --browser=chrome
  trap 'playwright-cli -s=atlas-m3 close' EXIT
  for test in learning-workspace foundation-workspace foundation-math foundation-server python-foundations; do
    playwright-cli -s=atlas-m3 --raw run-code --filename="tests/$test.js"
  done
)
```

교재 오류를 제보할 때는 절 번호와 문제가 된 문장을, 동작 오류에는 실행 환경과 재현 순서를 함께 적어 주세요.

| 변경할 내용 | 관련 파일 |
| --- | --- |
| 사전 정의와 적용 예시, 상세 해설 | [개념 사전](content/textbook/Handbook.md) · [절별 원고](content/textbook/) |
| 이해 확인, 절별 출처와 부별 자료 | [문제와 해설](content/exercises/) · [절별 출처](content/references/) · [부별 자료](content/references/modules.md) |
| 교재 순서와 절별 도입 질문 | [목차와 절 정보](content/textbook/index.json) · [목차 표시](web/outline.js) |
| 절별 흐름 예시와 부별 사례 판단 | [flow-examples.js](web/flow-examples.js) · [part-review.js](web/part-review.js) |
| 수업, 그림과 실험 | [course.js](web/course.js) · [cases.js](web/cases.js) · [figures.js](web/figures.js) · [loop-demo.js](web/loop-demo.js) |
| 로컬 서버와 CLI 연동 | [server.py](server.py) · [providers.py](providers.py) |

사전의 마지막 열에 적은 **개념 ID**는 교재와 사전 링크, 학습 기록이 함께 사용합니다. 사전의 행이나 `index.json`의 목차 순서를 바꿀 때도 기존 ID를 유지하세요. 예를 들어 토큰과 토크나이저는 어디로 옮겨도 `#book/2`와 `#read/2`로 열립니다. 새 개념에는 쓰지 않은 정수 ID를 부여하고 목차와 그림, 흐름 예시에도 같은 ID를 사용하세요. `parts`에서 부와 장의 순서를 정하고 `sections`에서 같은 장에 속한 절의 순서를 정합니다. 각 절의 `intro`와 `question`에는 앞에서 이어지는 설명과 시작 질문을 적습니다.

`uv run --no-default-groups --with-requirements practice/requirements.txt node --test tests/concepts.test.mjs`로 [기존 196개 개념](tests/legacy-concepts.tsv)의 대응과 중복·누락 검사를 실행합니다. 로컬에서 교재를 연 Playwright CLI 세션에서 `playwright-cli run-code --filename=tests/reading-records.js`를 실행하면 별도 브라우저 환경에서 새 절을 넣고 순서를 바꾼 뒤 링크와 학습 기록을 확인합니다.

상세 해설은 절마다 `왜 필요한가`, `시스템 안의 위치`, `동작 원리`, `학습 튜터 사례`, `이해 확인`, `관련 개념`, `심화 학습 자료`로 구성합니다. [본문](content/textbook/2.md)에 `## 왜 필요한가`처럼 번호 없이 적으면 생성기가 고정 ID와 소제목 순서를 이용해 번호를 붙입니다. [이해 확인](content/exercises/2.md)과 [심화 학습 자료](content/references/2.md)는 같은 ID의 파일에서 가져옵니다. **시스템 안의 위치**에 적은 단계 순서에 맞춰 `flow-examples.js`에 아이콘과 짧은 예시를 둡니다. **이해 확인**의 첫 문단은 질문으로, 빈 줄 뒤의 문단은 펼쳐 보는 해설로 표시됩니다. 각 절의 영문 개념 이름은 사전과 같아야 합니다.

### 이해 확인과 장·부 과제

교재와 개념 사전에서 **개념 확인**과 **결과 예측**의 해설을 따로 펼칠 수 있습니다. 각 절의 `content/exercises/ID.md`는 아래처럼 질문과 해설 사이에 빈 줄을 둡니다. 생성기는 결과 예측을 이해 확인의 하위 제목으로 옮겨 기존 절 번호를 유지합니다.

```markdown
벡터의 길이와 방향 중 코사인 유사도가 비교하는 것은 무엇일까?

두 벡터가 모두 영벡터가 아닐 때 두 방향 사이 각도의 코사인을 비교한다.

## 결과 예측

[1, 0]과 [0.8, 0.6]을 비교하다가 두 번째 벡터만 두 배로 늘렸다. 유사도는 어떻게 바뀔까?

내적과 두 길이의 곱이 함께 두 배가 되므로 코사인 유사도는 0.8로 유지된다.
```

각 부의 `content/workshops/part-N.json`에 부 번호 `part`, 전체 장 번호 `chapter`를 담은 장별 과제 목록 `chapters`, 종합 과제 `final`, 실험할 개념 ID 목록 `labs`를 둡니다. 장별 과제와 종합 과제에는 관찰값 `case`, 원인 질문 `diagnose`, 풀이 `reason`, 응용 과제 `apply`, 모범 답 `solution`, 과목을 바꾼 사례 `transfer`를 작성합니다. 과제에서 `{{question}}`, `{{misconception}}`, `{{hint}}`를 쓰면 [광합성 수업의 공통 발화](content/scenarios/photosynthesis.json)에서 뿌리 질문, 호흡에 관한 오개념, 단서 요청을 각각 가져옵니다. 목차에서 장이나 부의 마지막 절을 옮기면 해당 과제도 함께 이동합니다.

실험 화면은 `web/part-N.js`에서 `renderLab(id, state)`로 만들고 `bindLab(root, id, state)`로 조작을 연결합니다. `root`는 해당 절의 `.chapter-lab`입니다. 같은 탭의 교재와 사전에서 실험을 이어 갈 수 있도록 바꾼 조건을 해당 개념의 `state`에 기록하고 결과를 `role="status"` 영역에 표시하세요. 부별 스타일이 필요하면 `web/part-N.css`에서 `.chapter-lab` 안으로 적용 범위를 제한하세요.

`uv run python -m unittest discover -s tests -p test_build_book.py`로 예측 문항이나 부별 과제가 빠졌을 때 생성이 중단되는지 확인합니다. `uv run --no-default-groups --with-requirements practice/requirements.txt node --test tests/concepts.test.mjs tests/part-*.test.mjs`는 개념과 검토표의 대응, 장·부 과제와 실험별 계산 결과를 검사합니다.

Chrome으로 로컬 서버나 정적 미리보기를 연 Playwright CLI 세션에서 `playwright-cli run-code --filename=tests/m4-book.js`를 실행하세요. 113번 절에서 키보드 이동과 좁은 화면의 패널 닫기를 검사한 뒤 기존 196개 ID와 새 절을 목차 순서로 열어 그림, 두 문항의 해설, 42장과 11부의 과제 위치, 조작 결과와 복원을 확인합니다.

## 라이선스

- **코드와 예제 코드**에는 [MIT 라이선스](LICENSE)를 적용합니다.
- **직접 작성한 교재, 문제, 그림과 화면 캡처**에는 [CC BY 4.0](LICENSE-CONTENT)을 적용합니다. 소스 파일 안에 포함된 학습 콘텐츠도 해당합니다. 재사용할 때는 저자와 출처, [라이선스 링크](https://creativecommons.org/licenses/by/4.0/)를 표시하고 수정했다면 변경 사실을 밝혀 주세요.
- 인용하거나 링크한 외부 자료에는 각 원저작자의 이용 조건이 적용됩니다.

© 2026 JunyoungJung
