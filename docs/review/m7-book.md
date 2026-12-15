<!-- JunyoungJung · 2026-12-15 -->

# M7 교재와 지식맵 검증

[이슈 #42](https://github.com/Jimmy-Jung/TutorAtlas/issues/42) · [검증 기준](../implementation-spec.md) · 2026-12-15

## 검토 대상과 수정한 내용

개편 전 11부 42장 196절에 10부 38장의 ‘정답 노출 판정’(고정 ID 196)을 더해 197절을 확인했다. 절 번호와 고정 ID는 다르다. 아래 숫자는 고정 ID다.

| 대조한 자료 | 발견한 문제와 수정 |
|---|---|
| [4부 검토표](part-4.md)와 목차 | 50·51은 검토표에 약어만 적혀 있었다. 저랭크 적응과 양자화 학습, 사람과 AI의 피드백 학습으로 제목을 맞췄다. |
| [예측 문항](../../content/exercises/)과 해설 | 109의 사진 판독 성공 수, 152의 기존 추측 정답률, 168의 학급 인원, 181의 도구 선택 성공 수를 문항에도 넣었다. 152에서는 단서 제공 전후 정답 확률이 0.69에서 0.75로 오르지만 정답 직후 숙달 추정은 약 0.913에서 0.84로 내려간다. |
| [구현 흐름](../../web/knowledge-map.js)과 [실습](../../practice/README.md) | V3의 도구 반복 실행, V4의 연결 복구, V5의 숙달 추정, V6의 회귀 평가와 관측을 직접 구현하는 기능으로 표시했다. V4 웹 예제로 다루지 않는 앱 생명주기는 확장 사례로 남겼다. |
| [영역별 참고 자료](../../content/references/modules.md)와 참고 자료 화면 | 잘못된 영역이나 주소를 넣어도 생성에 성공해 화면에서 자료가 사라질 수 있었다. 생성기가 빠진 영역과 잘못된 원본 행을 알리도록 했다. 평가와 운영은 한 영역으로 묶어 총 10개다. |

## AI가 읽고 대조한 범위

- 197절의 **결과 예측 문항과 그 해설**을 모두 읽고 제시한 조건에서 답을 구할 수 있는지 살폈다. 각 절의 본문 전체와 개념 설명 문항 전체를 다시 읽은 범위는 아니다. 정확성·난이도·선수 지식·사례에 대한 앞선 절별 기록은 [1부](part-1.md) · [2부](part-2.md) · [3부](part-3.md) · [4부](part-4.md) · [5부](part-5.md) · [6부](part-6.md) · [7부](part-7.md) · [8부](part-8.md) · [9부](part-9.md) · [10부](part-10.md) · [11부](part-11.md)에서 확인할 수 있다.
- [수학 기초 7주제](../../content/foundations/math.json)에서 벡터 길이와 내적의 √·Σ·θ, 행렬의 행과 열, 지수와 로그, 조건부 확률의 분모, 미분 기호와 학습률, 평균과 중앙값의 풀이를 읽었다. 본문에서는 어텐션의 질의·키·값과 차원 보정, 역순위 융합의 상수 k와 반환 수 K를 [Transformer 논문 3.2.1](https://arxiv.org/pdf/1706.03762)과 [Microsoft의 RRF 설명](https://learn.microsoft.com/en-us/azure/search/hybrid-search-ranking)에 대조했다.
- [장·부 과제](../../content/workshops/)의 ‘과목이 바뀌면’ 53건을 읽었다. 예를 들어 19장은 수학 공식과 분모 조건을 각각 인용하고, 24장은 역사 사료마다 작성자와 시점을 구별한다. 38장은 두 보기 중 하나를 지워 주는 힌트가 수학에서도 정답 노출이 되는 이유를 묻는다.

이 기록은 AI의 내용 검토다. 사람의 독립 검수, 학습자 인터뷰, 실제 수업에서의 효과 측정은 수행하지 않았다.

## 자동 검사

로컬 정적 생성본을 Python 3.14.4, Node.js 26.7.0, Chrome 159.0.8154.59로 검사했다. [Pages 작업](../../.github/workflows/pages.yml)은 Python·Node 검사에 이어 업로드할 정적 교재에서 Chrome으로 [지식맵 전수 검사](../../tests/knowledge-map.js)를 실행한다. 나머지 브라우저 검사와 외부 주소 조회는 별도로 수행했다.

| 검사 | 결과 |
|---|---|
| [교재 생성](../../tests/test_build_book.py) 및 Python 검사 | 34개 통과. 존재하지 않는 개념, 선수 지식 순환, 잘못된 프로젝트 번호, 참고 자료 형식과 영역 누락 등 실패 사례 포함 |
| [개념과 검토표](../../tests/concepts.test.mjs) 및 Node 검사 | 113개 통과. [이전 링크](../../tests/legacy-concepts.tsv)의 196개 이름·제목과 197절의 검토표, 개념 질문과 결과 예측, 그림과 실습 발췌 대조 |
| [교재와 사전](../../tests/m4-book.js) | 197절의 그림과 두 문항 해설, 42개 장과 11개 부의 과제 위치, 실험 28개의 조작과 상태 복원 확인 |
| [지식맵 전수 검사](../../tests/knowledge-map.js)와 [경로 이동](../../tests/learning-workspace.js) | 197개념 × 4관점 788건에서 선택한 개념 유지. 기초 13주제와 V0~V7 화면, 영역별 자료 111건 확인 |
| [학습 기록](../../tests/reading-records.js)과 [기초 지식](../../tests/foundation-workspace.js) | 절 추가와 재배열 뒤 기존 링크·기록을 복원하고, 기초 설명과 실습을 오가며 원래 위치와 조건 확인 |
| [벡터](../../tests/vector-experiment.js)와 [수학 기초](../../tests/foundation-math.js) | 질문 [1, 0]을 고정하고 문단 [0.8, 0.6]을 [1.6, 1.2]로 바꿨다. 그림이 달라지고 내적은 0.8에서 1.6으로 바뀌며 코사인은 0.8로 유지됐다. |
| [순위 결합](../../tests/retrieval-experiment.js) | 한 목록 1위인 A와 두 목록 4위인 B는 k가 1, 2, 60일 때 차례로 A 우세, 동점, B 우세였다. B가 두 목록 2위면 모두 B 우세였다. K만 바꾸면 점수가 유지됐다. |

[참고 자료 원본](../../content/references/)에서 절별 410건과 영역별 111건의 URL을 합쳐 중복을 제외한 220개를 조회했다. 리디렉션을 따른 GET에서 219개는 HTTP 200, [JMIR 논문](https://games.jmir.org/2024/1/e55231/)은 HTTP 202였다. JMIR은 별도 원문 조회로 제목과 본문을 확인했다. 응답 코드만으로 각 문헌의 내용이나 접근 권한까지 판정할 수는 없다.

[Pages의 지식맵 검사 명령](../../tests/check_knowledge_map.py)을 Python 3.12.13, Node.js 22.24.0, Playwright CLI 0.1.22로 로컬에서 재현했다. 자산 판본 검사까지 포함한 Python 35건, Node 113건과 정상본의 지식맵 788건을 통과했다. 정적 사본의 관련 절 링크를 `#book/999`로 바꾸면 기존 Node 검사 113건은 통과했지만 Chrome 검사에서 `#map/2 · 전체 구조 · 토큰과 토크나이저 → #book/999`를 출력하고 종료 코드 1을 반환했다.

## 재현

[실습 의존성](../../practice/requirements.txt)을 설치한 Python 환경에서 저장소 루트를 기준으로 실행한다. `BOOK_SITE`는 원본과 분리한 정적 출력 경로로 지정한다. Chrome과 Playwright CLI 0.1.22가 필요하다.

```sh
python3 -m unittest discover -s tests
python3 build_book.py --output "$BOOK_SITE"
BOOK_SITE="$BOOK_SITE" node --test tests/*.test.mjs
BOOK_SITE="$BOOK_SITE" python3 tests/check_knowledge_map.py
```

나머지 브라우저 검사는 정적 출력 폴더를 HTTP로 제공한 뒤 해당 주소를 Chrome의 Playwright CLI 세션에서 열고 다음 명령을 실행한다. 실패한 검사는 출력의 개념 ID나 주소를 기준으로 재현한다.

```sh
for test in learning-workspace foundation-workspace foundation-math vector-experiment retrieval-experiment reading-records m4-book
do
  playwright-cli --raw run-code --filename="tests/$test.js"
done
```
