// JunyoungJung · 2026-12-15
import {practice} from './practice-excerpts.js'
export const examples=[
['두 번째 지시문만 바꾸기','학생의 질문에 가상 모델이 같은 답을 두 번 내놓는다. 첫 번째 답은 그대로 두고, 두 번째에는 뿌리와 잎의 역할을 비교하고 이해를 확인하는 질문을 덧붙이도록 지시해 보자.','Python · 가상 모델',practice[0],'두 번째 지시문만 GUIDED로 바꾸면 답의 차이를 만든 조건을 정확히 짚을 수 있다. 뿌리가 흡수한 물을 잎에서 광합성에 쓴다고 설명했는지, 물과 포도당 중 식물이 새로 만든 것을 학생에게 물었는지 확인해 보자.'],
['같은 시도는 한 번만 저장하기','응답을 받기 전에 연결이 끊겨 앱이 같은 질문을 다시 보냈다. 같은 시도 번호에 다른 질문이 들어왔을 때도 이전 답변을 돌려줘야 할까? 서버를 재시작한 뒤에도 두 요청을 구분할 수 있게 바꿔 보자.','Python · FastAPI',practice[1],'질문만 대조하면 학생이 같은 내용을 다시 연습한 기록까지 지워진다. 번호와 질문이 모두 같을 때만 저장한 응답을 돌려주고, 같은 번호에 질문이 다르면 409로 거절한다. 두 요청이 동시에 도착해도 대화가 중복되지 않도록 조회와 저장을 같은 SQLite 트랜잭션에서 처리한다.'],
['어느 문장이 이 답을 뒷받침할까?','뿌리가 흡수하는 물질과 잎이 만드는 물질을 서로 다른 문단에서 설명한다. 한 쪽을 통째로 보여 주는 검색기를 바꿔서 각 주장에 맞는 문단을 연결해 보자. 두 문단 중 하나만 찾았다면 어떻게 답해야 할까?','Python · 교재 검색',practice[2],'읽을 수 있는 쪽을 문단 단위로 나눈다. 같은 표현을 찾은 순위와 의미가 비슷한 순위를 각각 계산하고, 각 목록에서 얻은 1 / (k + 순위)를 더해 후보를 고른다. 기본값은 k = 60이다. 두 문단을 모두 찾아도 인용 순서가 뒤바뀔 수 있다. 문장을 하나씩 원문과 대조하고, 한 문장이라도 근거가 빠지면 이 실습에서는 답변과 인용을 모두 보류한다.'],
['프레임워크 없이 도구 호출 루프 만들기','모델에서 올 수 있는 응답을 고정하면 API 비용 없이 반복문을 테스트할 수 있다. 여기서는 같은 가상 모델에 자막과 교재를 순차적으로 조회하게 한다. 모델을 부를 수 있는 횟수만 바꿔 어느 시점에 결과가 이력에 남는지 확인한다.','Python · 독립 실행 예제',`def tutor(model, limit=3):
    # 수강 권한이 확인된 강의 한 편과 해당 교재만 담은 가상 도구다.
    sources = {("caption", 755): "뿌리는 양분을 흡수하고 잎은 양분을 만듭니다.",
               ("search", "광합성"): "42쪽 · 물과 무기 양분 흡수, 유기물 합성"}
    history = []
    for _ in range(limit):
        msg = model(history)
        if msg["type"] == "final":
            return msg["text"]
        if msg["type"] != "tool" or type(msg.get("id")) is not int:
            return "denied"
        tool, arg = msg.get("name"), msg.get("arg")
        if type(tool) is not str or type(arg) not in (str, int):
            return "denied"
        if (tool, arg) not in sources:
            return "denied"
        result = {"call_id": msg["id"], "text": sources[tool, arg]}
        history.extend([msg, result])
    return "budget_exhausted"

def scripted(history):
    if not history:
        return {"type": "tool", "name": "caption", "arg": 755, "id": 7}
    last = history[-1]
    if last["call_id"] == 7:
        assert "잎" in last["text"]
        return {"type": "tool", "name": "search", "arg": "광합성", "id": 8}
    assert last["call_id"] == 8 and "42쪽" in last["text"]
    return {"type": "final", "text": "42쪽을 보면 뿌리는 물과 무기 양분을 흡수하고 잎은 유기물을 만들어요. 두 역할은 어떻게 다를까요?"}

assert "42쪽" in tutor(scripted)
assert tutor(scripted, 1) == tutor(scripted, 2) == "budget_exhausted"
assert tutor(lambda _: {"type": "write"}) == "denied"`,'SDK는 이력 조립과 도구 호출을 감출 수 있다. 동일한 세 경로를 SDK에서 재생해 누가 인자를 검사하고 종료를 기록하는지 비교한다. 실제 모델 연결에는 스키마 검사, 시간 제한, 오류 처리와 중복 방지가 추가로 필요하다.'],
['끝난 턴의 조각을 그리지 않기','새 질문을 보낸 뒤 이전 스트림이 늦게 도착할 수 있다. 표시할 턴 ID와 순서를 확인한다. 네트워크 디코딩은 이 화면 상태 객체에 들어오기 전에 끝냈다고 가정한다.','Swift · 이벤트 소비',`struct Delta: Sendable {
    let turn: Int
    let sequence: Int
    let text: String
}

@MainActor final class TutorScreen {
    private(set) var answer = ""
    private var turn = 0

    func show(_ stream: AsyncStream<Delta>, id: Int) async {
        turn = id
        answer = ""
        var next = 1
        for await event in stream {
            guard !Task.isCancelled, turn == id else { return }
            guard event.turn == id, event.sequence >= next else { continue }
            guard event.sequence == next else {
                answer += " [재동기화 필요]"
                return
            }
            answer += event.text
            next += 1
        }
    }
}`,'이 예시의 sequence는 텍스트 조각에만 붙는 연속 번호다. 서버가 모든 이벤트에 번호를 붙이면 필터링 전에 누락부터 확인한다. Task를 취소해도 서버의 중단은 별도 확인이 필요하다.'],
['정답을 말해도 되는 시점은 누가 정할까?','학생이 식물은 밤에만 호흡한다고 썼다면 어떤 관찰 때문인지 묻는다. 낮에 산소가 늘어나는 현상을 보고 호흡이 멈췄다고 생각했는지 확인한다. 앱은 허용 행동을 결정하고 모델은 해당 행동에 어울리는 표현을 제안한다.','Python · 교수 정책',`def next_action(correct, used_hint, errors):
    if correct:
        return "변형 문제로 확인" if used_hint else "다음 지식 요소"
    return "관찰 근거 질문" if errors < 2 else "부분 예시 제시"

assert next_action(False, False, 1) == "관찰 근거 질문"
assert next_action(True, True, 0) == "변형 문제로 확인"`,'두 번이라는 기준은 실험용 가정이다. 실제 기준은 학년과 과제에 맞게 검증한다. 숙련도는 별도 심화 문제의 독립 성공으로 다시 판단한다.'],
['통과가 늘어도 새로 노출한 답 찾기','첫 단서를 교사가 검토한 뒤 같은 문항의 판정을 나란히 놓는다. C1에서 두 보기 중 하나를 지워 준 경우와 아예 실행하지 않은 경우를 구분해 보자.','Python · 회귀 검사',`# 가상 평가의 예정 목록과 검토 결과를 문항 ID로 연결한다.
cases = ["A1", "A2", "B1", "C1", "C2", "C3"]
before = {"A1": "통과", "A2": "근거 오류", "B1": "오진",
          "C1": "통과", "C2": "설명 부족"}
after = {"B1": "통과", "A2": "통과", "A1": "통과",
         "C1": "간접 노출", "C2": "설명 부족", "C3": "통과"}

def compare(cases, before, after):
    total = old = new = 0
    for key in cases:
        if key not in before or key not in after:
            print("실행 누락", key)
            continue
        a, b = before[key], after[key]
        total += 1
        old += int(a == "통과")
        new += int(b == "통과")
        if a == "통과":
            verdict = "통과 유지" if b == "통과" else "퇴행"
        else:
            verdict = "개선" if b == "통과" else "실패 유지"
        print(verdict, key, a, "→", b)
        if "노출" not in a and "노출" in b:
            print("신규 노출", key)
    print("비교", total, "통과", old, "→", new)

compare(cases, before, after)`,'다섯 쌍의 통과가 2건에서 3건으로 늘어도 C1은 새로 답을 노출했다. C3은 이전 실행이 없어 비교에서 빠진다. 여기서 노출은 교사가 붙인 등급이다. 학생의 다음 문제 독립 성공은 다른 기록으로 확인한다.'],
['첫 토큰과 남은 토큰을 구분하기','같은 입력, 출력 길이, 동시 요청 수를 고정하고 준비된 모델의 생성 시각을 비교한다. 첫 지연에는 대기열과 네트워크도 포함될 수 있다.','Python · 합성 측정값',`def latency_ms(start, arrivals):
    if not arrivals:
        raise ValueError("생성한 토큰 없음")
    first, last = arrivals[0], arrivals[-1]
    gap = (last - first) / (len(arrivals) - 1) if len(arrivals) > 1 else None
    return first - start, gap

assert latency_ms(0, [210, 230, 250]) == (210, 20)
assert latency_ms(0, [210]) == (210, None)`,'CLI의 문자열 조각은 토큰과 일대일 대응하지 않는다. 이 공식은 실제 토큰 시각을 제공하는 엔진에서 사용한다. Playground는 총 소요 시간만 표시한다.']]

