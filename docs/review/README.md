<!-- JunyoungJung · 2026-12-15 -->

# 교재 검토표와 본문 실험

[교재](https://jimmy-jung.github.io/TutorAtlas/#book/2) 11부 42장 197절의 검토 기록입니다. 각 부의 표에서 개념 ID로 절을 찾으면 어떤 원문을 대조했는지, 먼저 알아둘 내용은 무엇인지, 광합성 사례를 어떻게 보완했는지 확인할 수 있습니다. 장별 풀이와 대표 실험의 기대 결과도 각 문서에 있습니다.

아래 실험 링크는 해당 절의 첫 화면을 엽니다. **학습 도구 → 실험 → 본문 실험으로 이동**을 누르세요. 아직 배포되지 않은 변경은 [로컬 앱](../../README.md#실행-방법)에서 같은 `#book/ID`로 열 수 있습니다.

| 부별 검토표 | 장 | 절 수 | 개념 ID | 본문 실험을 여는 절 |
|---|---|---:|---|---|
| [1부 LLM의 동작 원리](part-1.md) | 1~4 | 12 | 0~11 | [어텐션과 자기 어텐션](https://jimmy-jung.github.io/TutorAtlas/#book/1) · [온도와 후보 제한](https://jimmy-jung.github.io/TutorAtlas/#book/6) · [자기회귀 생성](https://jimmy-jung.github.io/TutorAtlas/#book/7) |
| [2부 백엔드 엔지니어링](part-2.md) | 5~7 | 16 | 12~27 | [비동기 입출력](https://jimmy-jung.github.io/TutorAtlas/#book/13) · [인증과 인가](https://jimmy-jung.github.io/TutorAtlas/#book/19) |
| [3부 모델 서빙](part-3.md) | 8~11 | 17 | 28~44 | [키·값 캐시](https://jimmy-jung.github.io/TutorAtlas/#book/34) · [양자화](https://jimmy-jung.github.io/TutorAtlas/#book/37) · [첫 토큰 지연과 처리량](https://jimmy-jung.github.io/TutorAtlas/#book/41) |
| [4부 모델 학습](part-4.md) | 12~16 | 18 | 45~62 | [역전파](https://jimmy-jung.github.io/TutorAtlas/#book/59) · [지도 미세 조정](https://jimmy-jung.github.io/TutorAtlas/#book/48) · [과적합](https://jimmy-jung.github.io/TutorAtlas/#book/60) |
| [5부 지식 검색](part-5.md) | 17~19 | 20 | 63~82 | [문서 분할](https://jimmy-jung.github.io/TutorAtlas/#book/65) · [어휘 기반 관련도 점수](https://jimmy-jung.github.io/TutorAtlas/#book/72) · [출처 인용](https://jimmy-jung.github.io/TutorAtlas/#book/82) |
| [6부 문맥 설계](part-6.md) | 20~22 | 16 | 83~98 | [문맥 예산 배분](https://jimmy-jung.github.io/TutorAtlas/#book/87) · [대화 압축](https://jimmy-jung.github.io/TutorAtlas/#book/89) |
| [7부 에이전트 실행](part-7.md) | 23~27 | 26 | 99~124 | [재시도·시간 제한·취소](https://jimmy-jung.github.io/TutorAtlas/#book/113) |
| [8부 AI 프론트엔드](part-8.md) | 28~32 | 21 | 125~145 | [연결 복구와 실행 취소](https://jimmy-jung.github.io/TutorAtlas/#book/141) · [실시간 음성 상호작용](https://jimmy-jung.github.io/TutorAtlas/#book/145) |
| [9부 지능형 튜터링](part-9.md) | 33~36 | 23 | 146~168 | [베이지안 지식 추적](https://jimmy-jung.github.io/TutorAtlas/#book/156) · [문항반응이론](https://jimmy-jung.github.io/TutorAtlas/#book/158) · [교수 정책](https://jimmy-jung.github.io/TutorAtlas/#book/167) |
| [10부 평가 엔지니어링](part-10.md) | 37~39 | 16 | 169~183, 196 | [정답 노출 판정](https://jimmy-jung.github.io/TutorAtlas/#book/196) · [회귀 평가](https://jimmy-jung.github.io/TutorAtlas/#book/177) · [첫 관련 순위와 누적 관련도](https://jimmy-jung.github.io/TutorAtlas/#book/179) |
| [11부 서비스 운영](part-11.md) | 40~42 | 12 | 184~195 | [트레이스·스팬·지표·로그](https://jimmy-jung.github.io/TutorAtlas/#book/185) · [토큰 사용량과 비용](https://jimmy-jung.github.io/TutorAtlas/#book/189) · [데이터 격리](https://jimmy-jung.github.io/TutorAtlas/#book/194) |

## 새 절과 기존 학습 기록

[개편 전 196개 개념](../../tests/legacy-concepts.tsv)의 ID는 0~195입니다. 화면에 보이는 절 번호는 목차 순서에서 계산하고 링크와 학습 기록에는 ID를 씁니다. 새 개념 ID 196은 10부 38장 ‘판정하는 사람과 도구’의 네 번째 절입니다. [사람 평가](https://jimmy-jung.github.io/TutorAtlas/#book/175)에서 평가자가 엇갈린 이유를 살펴보고, [정답 노출 판정](https://jimmy-jung.github.io/TutorAtlas/#book/196)에서 단서가 학생의 선택을 대신했는지 확인한 뒤 [회귀 평가](https://jimmy-jung.github.io/TutorAtlas/#book/177)에서 이전 결과와 비교합니다.

## 검증 범위와 한계

- [생성기 검사](../../tests/test_build_book.py)는 절별 설명과 예측 문항, 과제 파일과 실험 연결이 빠진 경우를 검사합니다. [교재 검사](../../tests/concepts.test.mjs)는 기존 ID 대응, 부별 검토표의 누락과 중복, 42장과 11부의 과제, 본문 실험 28개의 위치를 대조합니다. 기존 그림과 시뮬레이터는 이 28개에 포함하지 않습니다.
- [브라우저 검사](../../tests/m4-book.js)는 목차에서 교재와 사전을 열어 그림과 해설, 실험 조건 변경과 복원, 장·부 과제 위치를 확인합니다. [실행 방법](../../README.md#이해-확인과-장부-과제)에 따라 검증할 수 있습니다.
- 표에 적은 출처는 각 절에서 대조한 주장과 계산의 근거입니다. 광합성 사례의 시간, 점수, 학생 반응은 학습용 가정입니다. 자동 검사로 출처의 해석, 독자가 체감하는 난이도나 실제 학습 효과를 판정할 수 없습니다. 외부 문서와 링크는 갱신될 수 있습니다.
- 이 검토는 [구현 명세](../implementation-spec.md)의 M4 교재 범위입니다. 웹의 V3~V7 예제와 연결되는 연속 로컬 실습의 완성 및 검증은 M5~M6 범위입니다.
