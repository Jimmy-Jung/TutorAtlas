<!-- JunyoungJung · 2026-12-15 -->

# 9부 검토 기록 · 관찰한 답에서 다음 도움까지

[이슈 #24](https://github.com/Jimmy-Jung/TutorAtlas/issues/24)의 33~36장을 [교재 목차](../../content/textbook/index.json)의 순서로 읽었다. ID는 사전과 학습 기록의 식별자다. 각 절의 선수 연결과 V5 지정을 확인하고 기존 그림의 질문·수치·흐름과 새 본문을 대조했다. [실습 교재 제2판](../../practice/datasets/photosynthesis.json) 12쪽은 흡수와 합성, 13쪽은 낮과 밤의 호흡 근거다. 산소량 계산은 같은 시간에 두 과정만 고려한 가상 사례다.

| ID | 절 | 정확성 및 출처 | 난이도·선수 지식 | 광합성 사례와 보완 결과 |
|---|---|---|---|---|
| 146 | 지능형 튜터링 시스템 | [JMIR의 Adaptive Adjustments](https://pmc.ncbi.nlm.nih.gov/articles/PMC11653422/)에서 도메인·학습자·교수·상호작용 모델의 책임 확인 | 입문, 선수 없음 | ‘밤에만’에서 낮을 제외한 부분만 재검토하고 다음 발화를 다시 입력받는다. |
| 147 | 학습 도메인 모델 | [JMIR](https://pmc.ncbi.nlm.nih.gov/articles/PMC11653422/)의 도메인 정보·의존 관계와 과제에 연결한 능력 정의를 대조 | 입문, 146의 네 역할 | ‘밤에도’는 낮 미언급, ‘밤에만’은 낮 배제다. 시간과 증가 이유의 채점 기준을 분리했다. |
| 148 | 학습자 모델 | [JMIR](https://pmc.ncbi.nlm.nih.gov/articles/PMC11653422/)의 수행에서 잠재 역량을 추론하는 설명과 [BKT §2.1](https://www.cs.cmu.edu/~ggordon/yudelson-koedinger-gordon-individualized-bayesian-knowledge-tracing.pdf)의 상태 구분 | 입문, 146과 비율 | 비교표 전후 두 제출에서 전체 1/2, 독립 첫 시도 0/1을 구한다. 분모 0은 미관찰이다. |
| 149 | 교수 모델 | [JMIR](https://pmc.ncbi.nlm.nih.gov/articles/PMC11653422/)의 교수 전략과 [van de Pol 외](https://link.springer.com/article/10.1007/s10648-010-9127-6)의 학생 반응에 따른 조절 | 입문, 146·148 | 최근 독립 성공과 반복 혼동에 질문과 부분 시범을 달리 배정했다. 두 번은 수업의 예시 기준이다. |
| 150 | 학습 상호작용 모델 | [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)의 끌기 없이 같은 기능 수행과 [JMIR](https://pmc.ncbi.nlm.nih.gov/articles/PMC11653422/)의 상호작용 역할 | 입문, 146과 선택·제출 구분 | 단일 선택 화면이 낮과 밤을 동시에 표현할 수 없는 결함을 찾는다. 전송 재시도 처리는 구현 예시다. |
| 151 | 지식 요소 | [Jia 외](https://arxiv.org/pdf/2304.08168)의 문항별 필요 기술과 다중 기술 대응을 검토 | 기초, 147. 두 칸의 0과 1부터 소개 | 축 읽기와 산소 변화 방향을 나눠 복합 문항 하나로 두 기술을 모두 실패 처리하지 않게 했다. |
| 153 | 지식 그래프 | [W3C RDF §1.1](https://www.w3.org/TR/rdf11-concepts/)의 주어·술어·목적어와 방향 있는 간선 | 기초, 151의 대응표 | ‘요구한다’로 연습 문항을, ‘설명한다’로 영상을 찾는다. 관계 이름은 이 교재의 설계다. |
| 154 | 선수 지식 관계 | [Bloom의 Operating Procedures](https://files.eric.ed.gov/fulltext/ED053419.pdf)에서 이후 단원에 필요한 앞 단원의 형성 평가를 확인 | 기초, 153의 방향 | 눈금 차이 읽기, 뺄셈, 과정 연결을 차례로 확인한다. 특정 활동의 의존을 모든 수업으로 넓히지 않는다. |
| 152 | 지식 상태 | [BKT 식 1b·1e](https://www.cs.cmu.edu/~ggordon/yudelson-koedinger-gordon-individualized-bayesian-knowledge-tracing.pdf)의 조건부 관측과 정답 예측 비교 | 중급, 148·151 및 확률과 조건부 확률 | 가상 100회에서 정답 69/100과 정답 중 숙달 63/69의 분모를 비교했다. |
| 155 | 지식 추적 | [Piech 외 §3.2~3.3](https://arxiv.org/pdf/1506.05908)의 다음 문항 예측 시점과 [BKT §2.1](https://www.cs.cmu.edu/~ggordon/yudelson-koedinger-gordon-individualized-bayesian-knowledge-tracing.pdf)의 순차 갱신 | 중급, 152와 평균 | 표를 본 시점을 보존하고 예측 0.6의 두 건 평균 제곱 오차 0.26을 손으로 계산했다. 이 비교 지표는 연습용이다. |
| 156 | 베이지안 지식 추적 | [Yudelson 외 식 1a~1e](https://www.cs.cmu.edu/~ggordon/yudelson-koedinger-gordon-individualized-bayesian-knowledge-tracing.pdf)의 두 관측 분기, 전이, 정답 예측을 대조 | 중급, 155와 조건부 확률. 기호 p·s·g·q·t·r 설명 | 산소 방향 독립 정답과 힌트 후 정답을 같은 출발점에서 비교한다. 조건별 g는 고정 모수 기본형을 바꾼 가정이다. |
| 157 | 심층 지식 추적 | [Piech 외 §3.2~3.3](https://arxiv.org/pdf/1506.05908)의 문항·정오 쌍과 다음 문항에 해당하는 출력만 선택하는 손실 | 심화, 155·0. 원핫과 은닉 상태 설명 | 두 유형을 네 입력 칸에 대응시켰다. 원 논문의 문항을 기술별로 묶은 예시임을 밝혔다. |
| 158 | 문항반응이론 | [Rasch Measurement Transactions 23권 1호 1184쪽 식 1](https://www.rasch.org/rmt/rmt231.pdf)의 분자와 분모를 exp(θ − b)로 나누면 본문 식이다. [Columbia](https://www.publichealth.columbia.edu/research/population-health-methods/item-response-theory)의 변별도 제약도 확인 | 중급, 148에 지수·로그 보충 | 능력을 고정한 채 문장과 복잡한 그래프의 난이도를 바꾼다. 난이도 상승과 망각을 구별한다. |
| 166 | 답안 평가 | [APJEE 진단 검사 초록](https://ejournal.usm.my/apjee/article/view/apjee_vol36-no-1-2021_9)의 1단계 개념, 2단계 추론 구별 | 입문, 147의 기준 | ‘밤에만’에서 시간 오류와 미제시 이유를 구별했다. 잘린 음성은 보류한다. |
| 160 | 오개념 진단 | [SAPS 진단 문항](https://www.saps.org.uk/growth-hub/misconceptions-in-biology/)의 밝을 때와 어두울 때의 호흡 근거 및 [APJEE](https://ejournal.usm.my/apjee/article/view/apjee_vol36-no-1-2021_9)의 이유 확인 | 기초, 166과 뺄셈 | 관찰 시간과 호흡 시간 혼동, 총량 해석 오류를 나란히 놓았다. 8 − 3과 9 − 4가 같아 소비량은 결정되지 않는다. |
| 167 | 교수 정책 | [JMIR](https://pmc.ncbi.nlm.nih.gov/articles/PMC11653422/)의 오류별 피드백과 [van de Pol 외](https://link.springer.com/article/10.1007/s10648-010-9127-6)의 도움 조절을 대조 | 중급, 149·166 | 이전 기록 세 종류와 요청 두 종류를 조합했다. 질문형으로 결론을 공개하는 경우도 검사한다. |
| 162 | 소크라테스식 질문 | [IES 권고 7](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf)의 근거를 설명하는 질문과 [SAPS](https://www.saps.org.uk/growth-hub/misconceptions-in-biology/)의 진단 질문 | 입문, 149 | 물통의 유입·유출 비유를 산소량에 대응시키되 호흡 시점은 교재에서 확인한다. |
| 163 | 단계적 도움과 지원 축소 | [van de Pol 외](https://link.springer.com/article/10.1007/s10648-010-9127-6)가 설명한 반응에 따른 조절·지원 축소·책임 이양 | 기초, 149 | 두 화살표 시범에서 수치만 주는 단계로 옮긴다. 계산과 방향 중 실패한 부분의 도움만 되돌린다. |
| 161 | 적응형 학습 | [JMIR](https://pmc.ncbi.nlm.nih.gov/articles/PMC11653422/)의 내용·순서·표현·난이도 조절과 [Bloom](https://files.eric.ed.gov/fulltext/ED053419.pdf)의 보충 활동 | 기초, 148·149 | 총량을 근거로 든 학생과 이유 미제시 학생에게 다른 진단 후 같은 새 온실 자료를 준다. |
| 159 | 숙달 학습 | [Bloom](https://files.eric.ed.gov/fulltext/ED053419.pdf)의 단원별 형성 평가와 보완 방법. 통과 비율은 수업에서 정한 가정이다. | 기초, 152·155 | 독립 정답 4/5에 필수 설명까지 요구하는 경우를 나눴다. 관찰 정답률과 숙달 확률의 혼동을 막는다. |
| 164 | 회상 연습 | [IES 권고 5b](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf)의 능동 인출과 [Butler의 실험 1a (PDF)](https://sites.wustl.edu/mdl1/files/2026/06/Butler-2010-Repeated-testing-produces-superior-transfer-of-learning-relative-to-repeated-studying.pdf)의 반복 검사 | 입문, 149 | 자막을 먼저 봤다면 스스로 회상했다고 확정하지 않는다. 시간과 이유 중 무엇을 가릴지 구분했다. |
| 165 | 간격을 둔 복습 | [IES 권고 1](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf)의 지연 복습 원칙을 확인했다. 연구에서 1·3·7일 규칙을 도출하지 않았다. | 기초, 149와 날짜 차 | 미응답과 오답을 나눠 6일째 실제 회상에 7일을 더한다. 알림에 정답이 보였다면 노출 날짜를 따로 센다. |
| 168 | 학습 성과 | [Butler의 실험 1a와 1b·2·3 (PDF)](https://sites.wustl.edu/mdl1/files/2026/06/Butler-2010-Repeated-testing-produces-superior-transfer-of-learning-relative-to-repeated-studying.pdf)에서 지연 뒤 동일 질문과 새로운 추론 질문을 구별 | 중급, 152·166과 기초 통계 | 가상 20명 중 9명에서 13명으로 순증 4명, 신규 성공 6명과 역방향 2명을 구별했다. |

## 과제 풀이와 실험 확인

- 33장에서는 복수 선택이 불가능한 조건을 먼저 찾았다. 수정 뒤에도 비교표를 연 상태면 새로 묻는다. 34장에서는 [1, 0]의 성공과 [0, 1]의 오류로 자료 2를 골랐다. 8 − 3과 9 − 4가 모두 +5인 이유를 원래 그래프에 연결했다.
- 35장은 처음 숙달 40%, 실수율 10%, 전이율 15%에서 시작한다. 관측 직후 숙달 → 전이 후 숙달 → 다음 독립 정답 확률 순으로 독립 정답은 75% → 78.75% → 75.125%, 힌트 후 정답은 50% → 57.5% → 60.25%, 독립 오답은 약 7.69% → 21.54% → 35.08%다. 화면에서는 마지막 수치를 소수 둘째 자리까지 반올림한다. 라쉬 실험은 난이도에서 능력을 뺀 값이 −1, 0, 1일 때 73.11%, 50%, 26.89%다.
- 36장과 9부 종합은 같은 오답을 두고 독립 성공 이력이 있으면 동시 가능성을 묻고, 표로만 성공했다면 표를 가리고, 반복 혼동이면 두 화살표를 그리게 했다. 단서만 원하면 결론을 남겨 두고 설명 요청 뒤 계산을 공개한다. 마지막 +4는 6 − 2와 7 − 3 모두 가능하므로 학생이 이유를 말했는지 확인한다.
- [공개 출력 테스트](../../tests/part-9.test.mjs) 7건과 로컬 생성본의 Chrome 검사를 수행했다. 1360×860에서 9부 23절의 목차·그림·두 해설·사전 이동, 4장과 부 종합 과제 펼침, 세 실험 상태 복원을 확인했다. 320×790에서는 세 실험의 조건 8가지를 조작해 계산 코드 펼침, 결과와 실험 영역 가로 넘침을 확인했다. 실제 기기, 배포본, 실제 학생의 학습 효과와 V5 서버 구현은 이 검토 범위에 포함하지 않았다.
