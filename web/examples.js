// JunyoungJung · 2026-12-14
import {prompts,question} from './course.js'
export const examples=[
['문제를 그대로 두고 한 가지 조건만 바꾸기','V0에서는 모델의 품질과 프롬프트의 효과가 섞이기 쉽다. 먼저 같은 CLI를 두 번 사용한다. Playground에서 A로 실행한 뒤 결과를 저장하고, B로 바꿔 같은 질문을 실행한다.','실험 조건',`A  ${prompts[0]}
B  ${prompts[1]}

공통 질문  ${question}
관찰  정답을 노출했는가? · 한 단계인가? · 양변의 관계가 맞는가?`,'입력을 바꾸지 않고 한 번 더 실행해 변동성을 확인한다. 두 CLI는 고유 지시문이 달라서 기반 모델만의 차이를 보여주지는 않는다.'],
['Swift의 protocol을 Python에서 생각하기','요청 검증과 힌트 생성 책임을 나눈다. Python의 구조적 타입에서는 Demo가 Tutor를 상속하지 않아도 메서드 모양이 맞으면 타입 검사에 사용할 수 있다.','Python · FastAPI',`from typing import Protocol
from fastapi import FastAPI
from pydantic import BaseModel, Field

class Attempt(BaseModel):
    equation: str = Field(min_length=1, max_length=120)

class Tutor(Protocol):
    async def hint(self, attempt: Attempt) -> str: ...

class Demo:
    async def hint(self, attempt: Attempt) -> str:
        return f"{attempt.equation}의 양변에 어떤 연산을 해볼까?"

app = FastAPI()
tutor: Tutor = Demo()  # 실제 모델 대신 입력 경로를 먼저 검사한다.

@app.post("/attempts")
async def create(attempt: Attempt):
    return {"hint": await tutor.hint(attempt)}`,'이 예시는 입력 계약에 집중한다. 실제 저장 전에는 인증 주체, 문항 권한과 중복 요청을 별도로 검사해야 한다.'],
['정답 문단은 어디에서 사라졌을까?','순위만 있는 두 검색기를 연결해 본다. 어휘 검색은 문항 번호를, 벡터 검색은 의미가 비슷한 질문을 잘 찾을 수 있다. 서로 다른 점수 단위를 섞지 않도록 순위를 쓴다.','Python · RRF',`def fuse(rankings, allowed, k=60):
    scores = {}
    for documents in rankings:
        visible = [d for d in dict.fromkeys(documents) if d in allowed]
        for rank, doc in enumerate(visible, 1):
            scores[doc] = scores.get(doc, 0) + 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)

result = fuse([["A", "B"], ["C", "B"]], {"A", "B"})
assert result == ["B", "A"]  # 두 검색기에 공통으로 등장한 근거`,'이 실습은 순위 결합만 다룬다. 실제 검색기에서도 읽기 권한을 먼저 적용하고, 모델로 보낼 때 다시 확인한다.'],
['프레임워크 없이 도구 호출 루프 만들기','모델에서 올 수 있는 응답을 고정하면 API 비용 없이 반복문을 테스트할 수 있다. 여기서는 검산 한 번 뒤 최종 질문이 오는 경우와 호출이 끝없이 반복되는 경우를 비교한다.','Python · 독립 실행 예제',`def tutor(model, limit=2):
    history = []
    for _ in range(limit + 1):
        msg = model(history)
        if msg["type"] == "final":
            return msg["text"]
        if len(history) == limit:
            return "budget_exhausted"
        if msg["type"] != "verify" or type(msg["x"]) is not int:
            return "denied"
        # 모델의 문자열을 실행하지 않고 등록한 연산만 계산한다.
        lhs = 2 * msg["x"] + 3
        history.append({"call_id": msg["id"], "left": lhs, "right": 11})
    raise AssertionError("종료 조건 누락")

def scripted(history):
    if not history:
        return {"type": "verify", "id": 1, "x": 5}
    assert history[-1]["left"] == 13
    return {"type": "final", "text": "양변이 서로 같나요?"}

assert tutor(scripted) == "양변이 서로 같나요?"
assert tutor(lambda _: scripted([])) == "budget_exhausted"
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
['정답을 말해도 되는 시점은 누가 정할까?','학생이 x = 7이라고만 썼다면 원인은 아직 알 수 없다. 중간 식을 요청해 반대 부호로 이항했는지 확인한다. 앱은 허용 행동을 결정하고 모델은 해당 행동에 어울리는 표현을 제안한다.','Python · 교수 정책',`def next_action(correct, used_hint, errors):
    if correct:
        return "변형 문제로 확인" if used_hint else "다음 지식 요소"
    return "중간 식 질문" if errors < 2 else "부분 예시 제시"

assert next_action(False, False, 1) == "중간 식 질문"
assert next_action(True, True, 0) == "변형 문제로 확인"`,'두 번이라는 기준은 실험용 가정이다. 실제 기준은 학년과 과제에 맞게 검증한다. 숙련도는 별도 심화 문제의 독립 성공으로 다시 판단한다.'],
['좋은 문장과 좋은 학습 효과를 분리하기','힌트를 읽자마자 맞히는 비율과 다음 날 도움 없이 맞히는 비율을 나눠 비교한다. 같은 지식 요소에 대한 동형 문항으로 평가하고 도움을 요청한 사례를 별도 표기한다.','Python · 회귀 검사',`def regressions(baseline, candidate):
    # True는 교사가 힌트 정책을 통과시킨 사례다.
    return [key for key, ok in baseline.items()
            if ok and not candidate.get(key, False)]

before = {"eq-01": True, "eq-02": True}
after = {"eq-01": True, "eq-02": False}
assert regressions(before, after) == ["eq-02"]`,'새 결과가 누락된 경우도 표시한다. 단순 키워드 규칙이 놓치는 간접 노출과 수학적 오류는 교사 검토로 분류한다.'],
['첫 토큰과 남은 토큰을 구분하기','같은 입력, 출력 길이, 동시 요청 수를 고정하고 준비된 모델의 생성 시각을 비교한다. 첫 지연에는 대기열과 네트워크도 포함될 수 있다.','Python · 합성 측정값',`def latency_ms(start, arrivals):
    if not arrivals:
        raise ValueError("생성한 토큰 없음")
    first, last = arrivals[0], arrivals[-1]
    gap = (last - first) / (len(arrivals) - 1) if len(arrivals) > 1 else None
    return first - start, gap

assert latency_ms(0, [210, 230, 250]) == (210, 20)
assert latency_ms(0, [210]) == (210, None)`,'CLI의 문자열 조각은 토큰과 일대일 대응하지 않는다. 이 공식은 실제 토큰 시각을 제공하는 엔진에서 사용한다. Playground는 총 소요 시간만 표시한다.']]

