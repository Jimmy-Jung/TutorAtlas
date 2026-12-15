// JunyoungJung · 2026-12-15
function escapeText(value) {
 return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function comparison(topic, choice) {
 if (!choice) return '예제의 출력 순서를 코드와 비교해 보자.'
 return Number(choice) === topic.correct
  ? '예측과 일치한다.'
  : '예측과 다르다. 출력과 맞는 선택지는 ‘' + topic.choices[topic.correct] + '’이다.'
}

export function renderLesson(topic, state) {
 const body = topic.body.split('\n\n').map(paragraph => `<p>${escapeText(paragraph)}</p>`).join('')
 const options = topic.choices.map((answer, index) =>
  `<option value="${index}" ${state.choice === String(index) ? 'selected' : ''}>${escapeText(answer)}</option>`
 ).join('')
 return `<div class="python-lesson">
  ${body}
  <section aria-label="Python 예제">
   <h3>코드를 읽고 결과 예측하기</h3>
   <pre><code>${escapeText(topic.code.trimEnd())}</code></pre>
   <p>${escapeText(topic.question)}</p>
   <label>내 예측
    <select ${state.revealed ? 'disabled' : ''}><option value="">선택하지 않고 확인하기</option>${options}</select>
   </label>
   <button type="button" class="btn" aria-expanded="${!!state.revealed}">${state.revealed ? '다시 예측하기' : '실행 결과 보기'}</button>
   <div role="status" ${state.revealed ? '' : 'hidden'}>
    <strong>${escapeText(comparison(topic, state.choice))}</strong>
    <pre>${escapeText(topic.output)}</pre>
    <p>${escapeText(topic.explanation)}</p>
   </div>
   <h3>내 컴퓨터에서 실행하기</h3>
   <p>웹에서는 미리 확인한 출력을 볼 수 있다. Python 3.10 이상을 설치했다면 저장소 최상위 폴더에서 다음 명령을 실행하자. 명령에 적힌 파일을 수정한 뒤 다시 실행하면 바뀐 결과도 볼 수 있다. 별도 패키지나 API 키는 필요 없다.</p>
   <pre><code>python3 practice/foundations/${escapeText(topic.example)}.py</code></pre>
  </section>
 </div>`
}

export function bindLesson(root, topic, state) {
 const lab = root.querySelector('.python-lesson')
 const select = lab.querySelector('select')
 const button = lab.querySelector('button')
 const result = lab.querySelector('[role="status"]')
 select.onchange = () => { state.choice = select.value }
 button.onclick = () => {
  state.revealed = !state.revealed
  if (!state.revealed) state.choice = select.value = ''
  select.disabled = state.revealed
  result.querySelector('strong').textContent = comparison(topic, state.choice)
  result.hidden = !state.revealed
  button.textContent = state.revealed ? '다시 예측하기' : '실행 결과 보기'
  button.setAttribute('aria-expanded', String(state.revealed))
 }
}
