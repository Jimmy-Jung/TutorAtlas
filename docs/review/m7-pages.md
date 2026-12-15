<!-- JunyoungJung · 2026-12-15 -->

# M7 공개 교재 배포와 복구

[배포 검증 #45](https://github.com/Jimmy-Jung/TutorAtlas/issues/45)에서 배포한 커밋과 [Pages 실행](../../.github/workflows/pages.yml), 공개 주소, 검증 환경과 결과를 함께 기록한다. [교재와 지식맵](m7-book.md), [세 학습 경로와 기기](m7-paths.md)의 검증 범위도 참고한다.

## 배포 전

[개편 전 공개본](https://github.com/Jimmy-Jung/TutorAtlas/actions/runs/49232778774)은 `bc216be3`이다. 이 판본과 비교하면 `book.css`, `guide.css`, `workspace.css`의 내용이 바뀌었어도 기존 브라우저가 같은 주소에서 예전 스타일을 가져올 수 있었다. 이제 [생성기](../../build_book.py)가 출력 파일 이름과 내용으로 판본을 정한다. 진입 화면과 모듈, 스타일, Markdown 요청에 같은 판본을 붙인다. 본문만 수정해도 자산 주소가 함께 바뀐다. 독자가 저장한 링크와 학습 기록의 ID는 그대로 둔다.

Python 3.12 가상 환경과 Node.js 22, Chrome, Playwright CLI 0.1.22가 설치된 환경에서 저장소 루트를 기준으로 실행한다. `BOOK_SITE`는 원본과 분리한 빈 출력 폴더의 절대 경로로 지정하고 환경 변수로 내보낸다. 이 검사가 통과한 커밋과 마지막 정상 배포 실행 번호를 기록해 둔다.

```sh
git rev-parse HEAD
gh run list --workflow pages.yml --branch main --status success --limit 1 --json databaseId,headSha
python3 -m pip install -r practice/requirements.txt
python3 -m pytest -q practice
python3 -m unittest discover -s tests
python3 build_book.py --output "${BOOK_SITE:?}"
BOOK_SITE="$BOOK_SITE" node --test tests/*.test.mjs
BOOK_SITE="$BOOK_SITE" python3 tests/check_knowledge_map.py
```

[지식맵 검사](../../tests/check_knowledge_map.py)는 정적 출력 폴더만 임시 포트로 제공하고 Chrome에서 [네 관점과 연결](../../tests/knowledge-map.js)을 검사한 뒤 서버와 브라우저를 닫는다. 오류가 나면 Pages 업로드 전에 작업이 실패한다. 로그에서 주소와 개념 ID, 관점, 문제가 된 링크를 확인한다.

로컬 앱은 요청마다 캐시를 쓰지 않도록 응답한다. 아래 비교는 로컬 앱의 HTTP 응답과 정적 교재에서 JS·CSS·HTML의 버전 매개변수만 빼고 대조한다. Markdown은 바이트 그대로 비교한다.

```sh
python3 - <<'PY'
import os, re
from pathlib import Path
from fastapi.testclient import TestClient
from server import app, ORIGIN
files = sorted(Path(os.environ["BOOK_SITE"]).iterdir())
with TestClient(app, base_url=ORIGIN) as client:
    for file in files:
        local = client.get("/" + file.name)
        local.raise_for_status()
        def content(data):
            if file.suffix not in {".html", ".js", ".css"}:
                return data
            return re.sub(rb"\?v=[0-9a-f]+(?=['\"])", b"", data)
        assert content(file.read_bytes()) == content(local.content), file.name
print(len(files), "files match")
PY
```

정적 출력 폴더만 HTTP로 제공하고 아래 브라우저 검사를 먼저 실행한다. 별도 터미널에서 다음 명령으로 미리보기 서버를 연다.

```sh
python3 -c 'import sys, uvicorn; from starlette.staticfiles import StaticFiles; uvicorn.run(StaticFiles(directory=sys.argv[1], html=True), host="127.0.0.1", port=9045)' "${BOOK_SITE:?}"
```

미리보기 주소는 `http://127.0.0.1:9045/`다. Python 서버와 실제 모델 호출은 공개 교재에 포함하지 않는다.

## 배포 후

1. 승인한 커밋이 main에 올라가면 `gh run list --workflow pages.yml --branch main --commit "$(git rev-parse HEAD)"`로 실행 번호를 찾고 `gh run watch "$RUN_ID" --exit-status`로 완료를 확인한다. `gh run view "$RUN_ID" --json headSha,conclusion,url`에서 검증한 커밋과 일치하는지 확인한다.
2. [공개 주소](https://jimmy-jung.github.io/TutorAtlas/)에서 가져온 진입 화면과 실제 판본 주소의 파일을 같은 커밋에서 생성한 파일과 대조한다. 첫 화면이 이전 판본이면 캐시 갱신 뒤 같은 주소로 다시 확인한다. 임의의 쿼리를 덧붙여 통과 처리하지 않는다.

```sh
set -eo pipefail
base=https://jimmy-jung.github.io/TutorAtlas/
curl --fail --show-error --silent --location --max-time 30 "$base" | cmp - "$BOOK_SITE/index.html"
edition=$(sed -n 's/.*src="app.js?v=\([a-f0-9]*\)".*/\1/p' "$BOOK_SITE/index.html")
test -n "$edition"
for file in "$BOOK_SITE"/*.js "$BOOK_SITE"/*.css "$BOOK_SITE"/*.md
do
  curl --fail --show-error --silent --location --max-time 30 "$base${file##*/}?v=$edition" | cmp - "$file"
done
```

3. 별도 Chrome 세션에서 정적 교재를 연다. 아래 `base`는 로컬 검사 때 정적 미리보기 주소로 바꾼다. [학습 경로 검사](../../tests/learning-paths.js)는 세 화면 폭에서 지식맵, 벡터 그림 조작, 프로젝트와 교재 복귀를 확인한다. [학습 기록 검사](../../tests/reading-records.js)는 개편 전 기록을 별도 브라우저 환경에 넣어 `#book/3`과 `#read/3`의 임베딩과 진도·위치·북마크·메모를 살핀다.

```sh
playwright-cli -s=atlas45 open "$base" --browser=chrome
for test in pages learning-paths reading-records practice-excerpts
do
  playwright-cli -s=atlas45 --raw run-code --filename="tests/$test.js"
done
playwright-cli -s=atlas45 close
```

4. [정적 요청 검사](../../tests/pages.js)에서 모든 JS·CSS·Markdown 요청이 같은 판본인지, AI 로그인 없이 로컬 실습 안내가 표시되는지 확인한다. [실습 예제 검사](../../tests/practice-excerpts.js)로 복사한 코드와 화면을 비교한다. V4의 Swift·Kotlin, V7의 서빙·미세 조정 안내는 링크가 가리키는 GitHub 문서도 직접 열어 404와 다른 판본을 구분한다. [근거 찾기](../../tests/evidence-path.js)까지 비교할 때만 [V2 완성 서버](../../practice/v2-retrieval/README.md)를 로컬 8002 포트에 따로 실행한다.

## 이전 판본 복구

- 생성·검사 단계가 실패하면 공개 주소가 마지막 정상본을 유지하는지 확인하고 실패한 검사부터 수정한다.
- 배포 이후 빈 화면, 자산 불일치, 기존 링크나 기록 손상이 확인되면 실패한 실행과 URL을 기록하고 후속 배포를 멈춘다. 독자의 브라우저 저장소를 초기화하지 않는다.
- 마지막 정상 실행의 SHA와 빌드 방식을 확인한 뒤 복구 승인을 받아 해당 실행 전체를 `gh run rerun "$GOOD_RUN_ID"`로 다시 빌드·배포하고 `gh run watch "$GOOD_RUN_ID" --exit-status`로 확인한다. 재실행이 불가능하면 문제를 일으킨 변경을 되돌리는 새 커밋을 검토하고 같은 배포 절차를 따른다. 공유 브랜치의 이력은 유지한다.
- 정상본의 진입 화면, 본문, 그림, 예제와 기존 링크·기록을 다시 확인하고 복구한 SHA와 실행 주소를 이슈에 남긴다. `bc216be3`은 당시의 `web/`을 그대로 올린 판본이다. 복구 시 해당 커밋의 파일과 비교하고, 개편판 전용 기능과 새 판본 주소 검사는 수정판을 다시 배포할 때 진행한다.
