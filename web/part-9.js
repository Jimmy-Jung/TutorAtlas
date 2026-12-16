// JunyoungJung · 2026-12-15
import {codeBlock} from './code-block.js'

const percent = new Intl.NumberFormat('ko-KR', {style: 'percent', minimumFractionDigits: 2})

function updateMastery({answer}) {
  const p = 0.4, s = 0.1, t = 0.15
  // 단서의 강도에 따라 이번 시도의 추측 정답률만 달리 둔다.
  const g = answer === 'strong' ? 0.9 : answer === 'hint' ? 0.6 : 0.2
  const wrong = answer === 'wrong'
  const known = p * (wrong ? s : 1 - s)
  const unknown = (1 - p) * (wrong ? 1 - g : g)
  // 관측으로 좁힌 경우 중 숙달한 몫을 구한 뒤 전이를 반영한다.
  const q = known / (known + unknown)
  const next = q + (1 - q) * t
  // 다음 독립 문항에서는 원래의 추측 정답률을 쓴다.
  const correct = next * (1 - s) + (1 - next) * 0.2
  return {s, g, t, wrong, known, unknown, q, next, correct}
}

function trace(state) {
  const {s, g, t, wrong, known, unknown, q, next, correct} = updateMastery(state)
  return `<p>이번에 ${wrong ? '틀릴' : '맞힐'} 두 경로를 합친다. 숙달 0.4 × ${wrong ? s : 1 - s} = ${known.toFixed(2)}, 미숙달 0.6 × ${wrong ? 1 - g : g} = ${unknown.toFixed(2)}.</p>
    <p>① 관측 직후 숙달 q = ${known.toFixed(2)} ÷ ${(known + unknown).toFixed(2)} ≈ ${percent.format(q)}</p>
    <meter min="0" max="1" value="${q}" aria-label="관측 직후 숙달"></meter>
    <p>② 전이 후 숙달 r = q + (1 − q) × ${t} ≈ ${percent.format(next)}</p>
    <meter min="0" max="1" value="${next}" aria-label="전이 후 숙달"></meter>
    <p>③ 다음 독립 정답 확률 = r × 0.9 + (1 − r) × 0.2 ≈ ${percent.format(correct)}</p>
    <meter min="0" max="1" value="${correct}" aria-label="다음 독립 정답 확률"></meter>`
}

const levels = [['0', '0'], ['-1', '−1'], ['1', '1']]

function predictItem({ability = '0', difficulty = '0'}) {
  // 선택한 문자열을 숫자로 바꾼 뒤 난이도에서 능력을 뺀다.
  const difference = Number(difficulty) - Number(ability)
  const exponent = Math.exp(difference)
  const chance = 1 / (1 + exponent)
  return {difference, exponent, chance}
}

function item(state) {
  const {difference, exponent, chance} = predictItem(state)
  return `<p>① b − θ = ${difference} → exp(${difference}) ≈ ${exponent.toFixed(3)}</p>
    <p>② 정답 확률 ≈ 1 ÷ (1 + ${exponent.toFixed(3)}) ≈ ${percent.format(chance)}</p>
    <meter min="0" max="1" value="${chance}" aria-label="문항 정답 확률"></meter>`
}

function feedback({history, request}) {
  let evidence, question, review
  if (history === 'repeat') {
    evidence = '두 번 모두 산소 총량만 보고 결론을 냈다. 두 과정의 방향을 구분하는지 확인한다.'
    question = '산소를 만드는 쪽과 쓰는 쪽을 화살표로 각각 그려 볼래?'
    review = '방향을 함께 짚은 후 다음 날 빈 그림에서 두 과정을 혼자 표시하게 한다.'
  } else if (history === 'hint') {
    evidence = '비교표를 본 뒤 맞힌 기록만 있다. 표가 없어도 설명할 수 있는지 아직 모른다.'
    question = '표를 덮고 산소량 그래프의 세로축이 무엇을 나타내는지 말해 볼래?'
    review = '오늘 수업 끝에 수치를 바꾼 그래프를 주고 도움 없이 해석하게 한다.'
  } else {
    evidence = '이전 세 번은 혼자 구별했다. 이번에는 표현을 줄여 말했을 가능성도 있다.'
    question = '두 과정이 함께 일어나는 경우도 지금 본 그래프와 맞을까?'
    review = '스스로 설명하면 사흘 뒤 새 온실 자료에서 다시 묻는다. 막히면 지금 방향부터 짚는다.'
  }
  const explanation = request === 'explain'
    ? '낮에도 호흡해요. 광합성으로 산소가 8만큼 생기고 호흡으로 3만큼 쓰이면 전체 변화는 8 − 3 = 5예요. ' : ''
  return `<p>① 판단 근거 · ${evidence}</p><p>② 튜터 · “${explanation}${question}”</p>
    <p>③ 복습 · ${review}</p>`
}

const labs = {
  167: {
    title: 'V5 · 같은 오답 뒤의 한마디',
    prediction: '“식물은 밤에만 호흡해요.” 직전 세 번을 혼자 맞힌 경우와 표를 보고 맞힌 경우에 어떤 단서를 줄까?',
    description: '낮에 산소량이 늘어난 그래프를 본 뒤의 발화다. 이전 기록만 바꿔 질문과 복습을 비교하고, 이번에는 도움 요청만 바꿔 보자.',
    controls: [
      ['history', '이전 기록', [['alone', '독립 정답 세 번'], ['hint', '힌트 후 정답만'], ['repeat', '같은 혼동 두 번']]],
      ['request', '도움 요청', [['clue', '단서만'], ['explain', '풀이 설명']]]
    ],
    calculate: feedback,
    limit: '연습 답안을 제출한 뒤에 적용하는 예시 규칙이다. 복습 시점은 임시로 정한 값이다. 새 답변을 받고 가설과 일정을 조정한다.'
  },
  158: {
    title: '난이도와 능력을 같은 폭으로 옮기면?',
    prediction: '능력을 그대로 두고 문항만 한 단계 어렵게 바꿔 보자. 이후 능력까지 한 단계 올리면 어느 값으로 돌아올까?',
    description: '산소량 변화를 읽는 문항을 가정한다. 같은 척도의 가상 값으로 라쉬 모형의 예측을 비교한다.',
    controls: [['ability', '능력 θ', levels], ['difficulty', '난이도 b', levels]],
    calculate: item, code: predictItem,
    limit: '개념을 설명할 수 있는 학생도 어려운 그래프를 틀릴 수 있다. 문항이 추가로 요구하는 독해 기술을 먼저 살핀다.'
  },
  156: {
    title: '한 번 맞힌 뒤 다음에도 맞힐까?',
    prediction: '광합성과 호흡의 산소 변화 방향을 맞혔다. 힌트로도 쉽게 맞힐 수 있었다면 다음 독립 정답 확률은 어떻게 달라질까?',
    description: '앞 그림처럼 처음 숙달 40%, 실수율 10%, 학습 전이율 15%로 둔다. 미숙달 상태에서 맞힐 확률만 이번 도움에 따라 바꾼다.',
    controls: [['answer', '이번 시도', [['alone', '독립 정답'], ['hint', '힌트 후 정답'], ['strong', '강한 힌트 후 정답'], ['wrong', '독립 오답']]]],
    calculate: trace, code: updateMastery,
    limit: '가상 비교다. 기본 BKT의 고정 추측률을 이번 조건에 한해 바꿨다. 실제로 힌트가 학습을 얼마나 돕는지는 새 문항에서 따로 확인한다.'
  }
}

export function renderLab(id, state) {
  const lab = labs[id]
  const controls = lab.controls.map(([name, label, items]) =>
    `<label>${label} <select name="${name}">${items.map(([value, text]) =>
      `<option value="${value}"${state[name] === value ? ' selected' : ''}>${text}</option>`
    ).join('')}</select></label>`
  ).join(' ')
  const code = lab.code ? `<details data-panel="lab-code">
    <summary>이 계산에 쓰인 JavaScript 보기</summary>
    ${codeBlock(lab.code.toString(),'javascript')}</details>` : ''
  return `<h3>${lab.title}</h3><p>예측해 보기 · ${lab.prediction}</p>
    <p>${lab.description}</p>${controls}
    <div role="status">${lab.calculate(state)}</div><p>${lab.limit}</p>${code}`
}

export function bindLab(root, id, state) {
  for (const select of root.querySelectorAll('select')) {
    select.onchange = () => {
      state[select.name] = select.value
      root.querySelector('[role="status"]').innerHTML = labs[id].calculate(state)
    }
  }
}
