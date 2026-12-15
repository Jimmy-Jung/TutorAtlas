<!-- JunyoungJung · 2026-12-15 -->

# 문법과 자료구조로 학생 질문 고르기

학생이 광합성 수업 중 질문을 세 개 남겼다. 튜터가 이미 답한 질문을 다시 꺼내지 않으려면 질문 문장과 답변 여부를 한 쌍으로 기억해야 한다. 먼저 질문 한 건을 어떻게 읽는지 살펴보자.

중괄호로 감싼 사전(dict)은 이름표인 키로 값을 찾는다. text에는 문장, answered에는 답이 있으면 True, 없으면 False를 넣는다. 대괄호로 감싼 리스트(list)는 이런 사전들을 순서대로 담는다. questions[0]은 첫 번째 사전이고 questions[0]["text"]는 그 안의 문장이다.

for는 리스트에서 한 건씩 꺼내 question이라는 이름을 붙인다. if는 조건이 참일 때만 안쪽 코드를 실행하고 not은 참과 거짓을 뒤집는다. for와 if 끝의 콜론 다음에는 코드를 한 단계 더 들여쓴다. 여기서 print는 두 단계 안쪽에 있으므로 질문을 꺼낼 때마다 조건을 확인한 뒤에만 문장을 출력한다. 실전 프로젝트 V0의 compare에서도 for로 지시문을 하나씩 꺼내 같은 질문에 적용한다.

Swift의 Array와 Kotlin의 List처럼 Python의 list도 첫 위치가 0이다. Swift의 Dictionary, Kotlin의 Map과 마찬가지로 dict는 키로 조회한다. 다만 없는 키를 대괄호로 읽으면 Swift와 Kotlin에서 흔히 보는 nil이나 null 대신 Python에서는 KeyError가 발생한다. question.get("answered")로 읽으면 키가 없을 때 None을 받는다. 답변 여부를 모르는 질문과 아직 답하지 않은 질문을 따로 처리하고 싶다면 None과 False를 구분하자.
