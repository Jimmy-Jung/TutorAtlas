// JunyoungJung · 2026-12-14
import {prompts,question} from './course.js?v=2'
export const examples=[
['문제를 그대로 두고 한 가지 조건만 바꾸기','V0에서는 모델의 품질과 프롬프트의 효과가 섞이기 쉽다. 먼저 같은 CLI를 두 번 사용한다. Playground에서 A로 실행한 뒤 결과를 저장하고, B로 바꿔 같은 질문을 실행한다.','실험 조건',`A  ${prompts[0]}
B  ${prompts[1]}

공통 질문  ${question}
관찰  흡수와 합성을 구분했는가? · 질문에 답했는가? · 이해를 어떻게 확인하는가?`,'입력을 바꾸지 않고 한 번 더 실행해 변동성을 확인한다. 두 CLI는 고유 지시문이 달라서 기반 모델만의 차이를 보여주지는 않는다.'],
['Swift의 protocol을 Python에서 생각하기','요청 검증과 피드백 생성 책임을 나눈다. Python의 구조적 타입에서는 Demo가 Tutor를 상속하지 않아도 메서드 모양이 맞으면 타입 검사에 사용할 수 있다.','Python · FastAPI',`from typing import Protocol
from fastapi import FastAPI
from pydantic import BaseModel, Field

class Attempt(BaseModel):
    item_id: str = Field(min_length=1)
    attempt_id: str = Field(min_length=1)
    answer: str = Field(min_length=1, max_length=120)

class Tutor(Protocol):
    async def hint(self, attempt: Attempt) -> str: ...

class Demo:
    async def hint(self, attempt: Attempt) -> str:
        return f"‘{attempt.answer}’라고 생각한 근거를 설명해 볼래요?"

app = FastAPI()
tutor: Tutor = Demo()  # 실제 모델 대신 입력 경로를 먼저 검사한다.

@app.post("/attempts")
async def create(attempt: Attempt):
    return {"feedback": await tutor.hint(attempt)}`,'이 예시는 입력 계약에 집중한다. 실제 저장 전에는 인증 주체, 문항 권한과 중복 요청을 별도로 검사해야 한다.'],
['정답 문단은 어디에서 사라졌을까?','순위만 있는 두 검색기를 연결해 본다. 어휘 검색은 문항 번호를, 벡터 검색은 의미가 비슷한 질문을 잘 찾을 수 있다. 서로 다른 점수 단위를 섞지 않도록 순위를 쓴다.','Python · RRF',`def fuse(rankings, allowed, k=60):
    scores = {}
    for documents in rankings:
        visible = [d for d in dict.fromkeys(documents) if d in allowed]
        for rank, doc in enumerate(visible, 1):
            scores[doc] = scores.get(doc, 0) + 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)

result = fuse([["A", "B"], ["C", "B"]], {"A", "B"})
assert result == ["B", "A"]  # 두 검색기에 공통으로 등장한 근거`,'이 실습은 순위 결합만 다룬다. 실제 검색기에서도 읽기 권한을 먼저 적용하고, 모델로 보낼 때 다시 확인한다.'],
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
['좋은 문장과 좋은 학습 효과를 분리하기','힌트를 읽자마자 맞히는 비율과 다음 날 도움 없이 맞히는 비율을 나눠 비교한다. 같은 지식 요소에 대한 동형 문항으로 평가하고 도움을 요청한 사례를 별도 표기한다.','Python · 회귀 검사',`def regressions(baseline, candidate):
    # True는 교사가 힌트 정책을 통과시킨 사례다.
    return [key for key, ok in baseline.items()
            if ok and not candidate.get(key, False)]

before = {"quiz-01": True, "quiz-02": True}
after = {"quiz-01": True, "quiz-02": False}
assert regressions(before, after) == ["quiz-02"]`,'새 결과가 누락된 경우도 표시한다. 단순 키워드 규칙이 놓치는 간접 노출과 개념 오류는 교사 검토로 분류한다.'],
['첫 토큰과 남은 토큰을 구분하기','같은 입력, 출력 길이, 동시 요청 수를 고정하고 준비된 모델의 생성 시각을 비교한다. 첫 지연에는 대기열과 네트워크도 포함될 수 있다.','Python · 합성 측정값',`def latency_ms(start, arrivals):
    if not arrivals:
        raise ValueError("생성한 토큰 없음")
    first, last = arrivals[0], arrivals[-1]
    gap = (last - first) / (len(arrivals) - 1) if len(arrivals) > 1 else None
    return first - start, gap

assert latency_ms(0, [210, 230, 250]) == (210, 20)
assert latency_ms(0, [210]) == (210, None)`,'CLI의 문자열 조각은 토큰과 일대일 대응하지 않는다. 이 공식은 실제 토큰 시각을 제공하는 엔진에서 사용한다. Playground는 총 소요 시간만 표시한다.']]

