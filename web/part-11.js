// JunyoungJung · 2026-12-15
import {esc} from './html.js'

function select(field, label, choices, value) {
 return `<label>${label} <select data-field="${field}">${choices.map(([key,name]) =>
  `<option value="${key}"${key===value?' selected':''}>${name}</option>`).join('')}</select></label>`
}

// 모든 행을 같은 1,700ms 축에 그려 조건을 바꿔도 길이를 비교할 수 있다.
function timeline({search='300', order='parallel', queue='200'}) {
 const searchEnd = 100 + Number(search)
 const toolStart = order==='serial' ? searchEnd : 0
 const toolEnd = toolStart + 300
 const ready = Math.max(searchEnd, toolEnd)
 const start = ready + Number(queue)
 const overlap = searchEnd + 300 - ready
 const rows = [
  ['검색 대기', 0, 100], ['교재 검색', 100, searchEnd],
  ['도구 대기', toolStart, toolStart+100], ['자막 조회', toolStart+100, toolEnd],
  ['모델 대기', ready, start], ['모델 생성', start, start+800],
 ]
 return `<h3>V6 · 검색을 200ms 줄이면 답도 그만큼 빨라질까?</h3>
 <p>뿌리와 잎을 비교하려면 교재 42쪽과 강의 자막이 모두 필요하다. 두 작업 중 어느 쪽이 늦게 끝날지 먼저 예상해 보자. 대기까지 포함한 호출 시간을 비교한다.</p>
 ${select('search','교재 검색 실행',[['300','300ms'],['100','100ms']],search)}
 ${select('order','자막 도구 호출',[['parallel','검색과 동시에'],['serial','검색이 끝난 뒤']],order)}
 ${select('queue','모델 대기',[['200','200ms'],['0','없음']],queue)}
 <p>가상 기록 · 왼쪽 0ms부터 오른쪽 1700ms까지</p>
 ${rows.map(([label,from,to],i)=>`<div>${label} · ${from}~${to}ms
 <svg viewBox="0 0 1700 45" width="100%" aria-hidden="true">
 <rect width="1700" height="45" fill="#dce4ef"/>
 <rect x="${from}" width="${to-from}" height="45" fill="${i%2?'#1563ab':'#b06715'}"/>
 </svg></div>`).join('')}
 <p>자료 준비는 두 종료 시각 ${searchEnd}ms와 ${toolEnd}ms 중 늦은 ${ready}ms다. 두 호출에서 겹친 시간은 ${searchEnd} + 300 − ${ready} = ${overlap}ms다.</p>
 <p>자료 준비 ${ready} + 모델 대기 ${Number(queue)} + 생성 800 = ${start+800}ms</p>
 <p role="status">겹친 시간 ${overlap}ms · 생성 시작 ${start}ms · 완료 ${start + 800}ms</p>
 <p>모델이 마지막 토큰을 만들 때까지를 쟀다. 앱에 글자가 보이는 시점은 전송과 화면 표시를 따로 재야 한다. 검색 결과가 있어야 자막을 고를 수 있다면 순차 호출만 가능하다.</p>`
}

export function renderLab(id, state) {
 if (id===185) return timeline(state)
 if (id===189) return cost(state)
 return id===194 ? isolation(state) : ''
}

export function bindLab(root, id, state) {
 root.oninput = ({target}) => {
  if (target.type!=="number") return
  state[target.dataset.field] = target.value
  root.querySelector("[data-total]").innerHTML = costResult(state)
 }
 root.onchange = ({target}) => {
  const field = target.dataset.field
  if (!field || target.type==="number") return
  state[field] = target.value
  root.innerHTML = renderLab(id,state)
  root.querySelector(`[data-field="${field}"]`)?.focus({preventScroll:true})
 }
}

function costResult({source='example', input='', reuse='', output='', cached='0', retry='none'}) {
 const manual = source==='manual'
 if (manual && [input,reuse,output].some(v=>v==='' || !Number.isInteger(+v) || +v<0 || +v>1e9)) {
  return '<p role="status">세 항목 모두 0부터 10억까지의 정수로 입력하자. 기록이 없으면 빈칸으로 둔다.</p>'
 }
 const [all,used,out] = manual ? [+input,+reuse,+output] : [2000,+cached,500]
 if (used>all) return '<p role="status">재사용분이 전체 입력보다 많다. 항목의 의미를 확인하자.</p>'
 const normal = all - used
 const units = normal + used*0.5 + out*6
 const missing = !manual && retry==='missing'
 const extra = !manual && retry==='reported' ? 500 + 100*6 : 0
 const total = (units + extra) / 1000
 const status = manual ? `직접 입력 · 가상 단가 환산 ${total}원 · 실제 청구액 미확인`
  : missing ? `가상 사용량 · 확인분 ${total}원 · 전체 비용 미확인` : `가상 사용량 · 합계 ${total}원`
 return `<p>일반 입력 ${all} − ${used} = ${normal}토큰</p>
 <p>(${normal} × 1 + ${used} × 0.5 + ${out} × 6) ÷ 1000 = ${units/1000}원</p>
 ${extra ? '<p>실패한 호출도 과금 · (500 × 1 + 100 × 6) ÷ 1000 = 1.1원 추가</p>' : ''}
 ${missing ? '<p>첫 시도에도 요금이 붙었는지 확인할 사용량 보고서가 없다.</p>' : ''}
 <p role="status">${status}</p>`
}

function cost(state) {
 const {source='example',cached='0',retry='none'} = state
 const count = (field,title) => `<label>${title} <input type="number" inputmode="numeric" min="0" step="1" max="1000000000" data-field="${field}" value="${esc(state[field]??'')}"></label>`
 const controls = source==='manual' ?
  `<p>실측한 사용량이 있으면 한 호출의 토큰 수만 옮겨 적자. 입력 총량에 재사용분이 포함된 보고서에만 적용한다. 이 화면에서 모델을 호출하거나 사용량을 측정하지 않는다.</p>
  ${count('input','전체 입력')}${count('reuse','입력 중 재사용')}${count('output','출력')}` :
  `<p>뿌리와 잎을 설명한 마지막 호출에 입력 2000토큰, 출력 500토큰을 썼다고 가정한다.</p>
  ${select('cached','입력 중 재사용',[['0','없음'],['500','500토큰']],cached)}
  ${select('retry','성공 전 첫 시도',[['none','한 번에 성공'],['reported','실패 · 사용량 확인'],['missing','실패 · 기록 누락']],retry)}`
 return `<h3>V6 · 짧은 답 한 번에 얼마가 들었을까?</h3>
 <p>1000토큰당 일반 입력 1원, 재사용 입력 0.5원, 출력 6원으로 가정한다. 입력 중 500토큰을 재사용하면 얼마나 절약할지 예상해 보자.</p>
 ${select('source','사용량 출처',[['example','가상 예제'],['manual','기록 직접 입력']],source)}
 ${controls}<div data-total>${costResult(state)}</div>
 <p>실제 비용을 확인하려면 호출 당시의 모델별 요금과 별도 도구 비용, 할인 조건을 확인해 청구 내역과 대조한다.</p>`
}

function isolation({scope='school', check='verify', access='active'}) {
 const key = school => (scope==='school' ? school+'/' : '')+'7/42'
 const cache = new Map([[key('A'), 'A']])
 const hit = cache.get(key('B'))
 const owner = hit ?? 'B'
 const blocked = check==='verify' && owner!=='B'
 const released = !blocked && access==='active'
 const status = blocked ? 'A의 노트 차단 · 캐시 범위 오류'
  : owner==='A' ? 'A의 노트가 모델 입력에 포함 · 격리 실패'
  : !released ? '권한 만료 · 결과 전달 중단' : 'B의 노트만 사용 · 격리 통과'
 return `<h3>V6 · 같은 번호로 42쪽을 열면 누구의 노트가 보일까?</h3>
 <p>가상 학교 A와 B의 7번 학생이 차례로 광합성 단원을 연다. A의 노트를 임시 저장한 뒤 B가 질문한다. 어느 단계에서 잘못된 자료를 발견할 수 있을지 예측해 보자.</p>
 ${select('scope','개인 노트 캐시 키',[['school','학교·학생 번호·쪽'],['number','학생 번호·쪽']],scope)}
 ${select('check','모델 입력 전 소유자 확인',[['verify','확인'],['skip','생략']],check)}
 ${select('access','생성 도중 B의 수강 자격',[['active','유지'],['revoked','만료']],access)}
 <ol>
 <li>A 저장 · ${key('A')}</li>
 <li>B 조회 · ${key('B')} → ${hit?'캐시에서 A의 노트 발견':'일치 항목 없음 → B의 노트 조회'}</li>
 <li>모델 입력 · ${blocked?'소유자가 달라 생성 중단':owner+'의 노트 포함'}</li>
 <li>화면 전달 · ${blocked?'생성 결과 없음':released?'B에게 결과 전달':'현재 권한 재검사에서 중단'}</li>
 </ol>
 <p role="status">${status}</p>
 <p>판본과 학급을 고정한 가상 실험이다. 실제로는 확인된 계정과 자료별 권한을 검색 단계부터 적용한다. 마지막에 표시를 막아도 이미 모델로 보낸 자료는 회수할 수 없다.</p>`
}
