// JunyoungJung · 2026-12-15
import {esc} from './html.js'

const streams = {
 gap:['단절 뒤 3, 완료', [3, 4]],
 repair:['단절 뒤 3, 완료, 2', [3, 4, 2]],
 cut:['재접속 뒤 2, 3만', [2, 3]],
 stop:['중지 뒤 2, 완료', ['stop', 2, 4]],
 late:['중지 뒤 새 질문과 지연 도착', ['stop', 'new', ['T8', 1], 2]],
 repeat:['단절 뒤 1, 2, 3, 완료', [1, 2, 3, 4]],
}
// 예제 서버가 보관한 사건 목록. 순번은 턴마다 1에서 출발한다.
const history = {
 T7:[{delta:'뿌리는 '}, {delta:'무엇을 '}, {delta:'흡수할까요?'}, {completed:true}],
 T8:[{delta:'잎에서는 '}],
}

function select(field, title, options, value) {
 return `<label>${title} <select data-field="${field}">${Object.entries(options).map(
  ([key, [name]]) => `<option value="${key}"${key === value ? ' selected' : ''}>${name}</option>`
 ).join('')}</select></label>`
}

function streamLab({scenario='repeat'}) {
 let turn = 'T7', stopped = false
 let next = 1, text = '', done = false
 const trace = [], pending = new Set()
 function receive(number, source = turn) {
  const event = history[source][number-1]
  const label = `${source}/${number} · ${event.completed ? '완료' : event.delta}`
  if (source !== turn || stopped) {
   trace.push(label + (stopped ? ' → 중지한 턴 제외' : ' → 이전 턴 제외'))
   return
  }
  if (number < next) {
   trace.push(label + ' → 중복 제외')
   return
  }
  if (number > next) {
   pending.add(number)
   trace.push(label + ' → 보관 · 기다리는 번호 ' + next)
   return
  }
  if (event.completed) done = true
  else text += event.delta
  next++
  trace.push(label + ' → ' + (done ? '종료 확인' : text))
  if (pending.delete(next)) receive(next)
 }
 receive(1)
 const events = streams[scenario][1]
 if (events[0] !== 'stop') trace.push('연결 단절 → T7의 마지막 연속 순번 1로 재접속')
 for (const event of events) {
  if (event === 'stop') {
   stopped = true
   pending.clear()
   trace.push('T7 표시 중지 → 서버에 취소 요청 · 확인 대기')
  } else if (event === 'new') {
   turn = 'T8'
   stopped = false
   text = ''
   next = 1
   done = false
   trace.push('새 질문 T8 → 표시할 첫 번호 1')
  } else if (Array.isArray(event)) receive(event[1], event[0])
  else receive(event, 'T7')
 }
 const status = stopped ? '표시 중지' : done ? '답변 완료' : pending.size ? next + '번 복구 요청' : '완료 대기'
 return `<h3>V4 · 완료가 먼저 도착하면?</h3>
 <p>첫 조각 T7/1 ‘뿌리는 ’까지 그렸다. 이후 도착 순서를 고르기 전에 마지막에 보일 문장과 완료 여부를 예측해 보자. 1~3은 글자 조각, 4는 완료 신호다.</p>
 ${select('scenario','첫 조각 뒤의 사건', streams, scenario)}
 <ol>${trace.map(line => `<li>${esc(line)}</li>`).join('')}</ol>
 <p role="status">${turn} · ${esc(text.trim())} · ${status}</p>
 <p>이 규약은 서버가 같은 턴의 사건을 보관한다고 가정한다. 보관 기간이 지났다면 최종본을 조회하거나 복구할 수 없는 상태를 알린다.</p>`
}

const policies = {
 both:['둘 다 적용', true, true],
 clear:['대기열만 비우기', true, false],
 filter:['늦은 조각만 차단', false, true],
 neither:['둘 다 생략', false, false],
}

function voiceLab({played='4', policy='both'}) {
 const [,clear,filter] = policies[policy]
 const queued = 10 - Number(played)
 const remaining = clear ? 0 : queued
 const late = filter ? 0 : 1
 return `<h3>끼어든 뒤 이전 목소리가 다시 들릴까?</h3>
 <p>T7 음성 10초를 받아 일부를 재생했다. 학생이 끼어들어 재생을 멈추고 T8을 시작한 직후 T7의 다음 1초가 도착한다. 다시 재생할 때 남아 있을 옛 소리의 길이를 먼저 예상해 보자.</p>
 ${select('played','끼어든 위치', {'2':['2초'],'4':['4초'],'8':['8초']}, played)}
 ${select('policy','앱의 처리', policies, policy)}
 <ol>
 <li>멈춘 순간 대기열 · 10 − ${Number(played)} = ${queued}초</li>
 <li>대기열 ${clear ? '비움' : '유지'} → ${remaining}초</li>
 <li>늦은 T7 1초 ${filter ? '제외' : '추가'} → ${remaining} + ${late} = ${remaining + late}초</li>
 </ol>
 <p role="status">이전 음성 재생 대기 ${remaining + late}초 · 대화 기록 경계 ${played * 1000}ms</p>
 <p>앱이 재생을 맡는 경우다. 대화 기록을 자를 위치는 끼어들기까지 재생한 초에 1,000을 곱한 값이다. 남은 소리를 처리하더라도 서버가 생성을 멈췄는지는 따로 확인한다. 이 실험은 스피커 지연을 제외한 모의 계산이다.</p>`
}

export function renderLab(id, state) {
 return id === 141 ? streamLab(state) : id === 145 ? voiceLab(state) : ''
}

export function bindLab(root, id, state) {
 root.onchange = event => {
  const field = event.target.dataset.field
  if (!field) return
  state[field] = event.target.value
  root.innerHTML = renderLab(id, state)
  root.querySelector(`[data-field="${field}"]`).focus({preventScroll:true})
 }
}
