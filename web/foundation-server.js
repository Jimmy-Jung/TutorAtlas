// JunyoungJung · 2026-12-15
import {esc} from './html.js'
import {codeBlock} from './code-block.js'
import {lesson} from './retrieval-data.js'

function requests(item){
 if(!item.posts.length)return '<b>앱 → 연결 끊김</b><p>앱이 질문을 보냈지만 POST는 서버에 도착하지 않았다. 연결을 복구한 뒤 대화 목록만 조회한다.</p>'
 const order=item.concurrent?'동시에 전송':item.posts.length>1?'차례로 전송':'한 번 전송'
 return `<b>앱 → V1 서버 · ${order}</b>
  ${item.posts.map(post=>{
   const body=post.question==='{{question}}'?{...post,question:lesson.question}:post
   return `<code>POST /turns　${esc(JSON.stringify(body))}</code>`
  }).join('')}`
}

function feedback(item,state){
 if(!state.revealed)return ''
 const {status,saved}=item.result
 const codes=status.join(' · ')||'응답 없음',count=saved.length+'건'
 const differences=[]
 if(state.response&&state.response!==codes)differences.push('응답')
 if(state.records&&state.records!==count)differences.push('기록 수')
 const comparison=differences.length?'예측과 다른 부분 · '+differences.join(', '):
  state.response&&state.records?'예측과 일치':''
 return `<p>내 예측 · ${esc(state.response||'미선택')} · ${esc(state.records||'미선택')}</p>
  <strong>실행 결과 · ${codes} · ${count}</strong>
  ${comparison?`<p>${comparison}</p>`:''}
  <p>서버 → 앱 · ${status.map(code=>'HTTP '+code).join(' / ')||'POST 응답 없음'}<br>
   GET /turns · ${saved.length?'저장된 시도 번호 '+saved.join(', ')+' (번호순)':'대화 없음'}</p>
  <p>${esc(item.why)}</p>`
}

function predictions(item){
 const codes=item.posts.length<2?['200','409','422','응답 없음']:['200 · 200','200 · 409','200 · 422']
 return `<option value="">선택 안 함</option>${codes.map(code=>`<option>${code}</option>`).join('')}`
}

export function renderCases(cases,state){
 const item=cases[state.caseIndex??0]
 return `<section class="server-lab" aria-label="V1 요청과 대화 기록">
  <h3>이해 확인 · 응답과 기록은 어떻게 달라질까?</h3>
  <p>각 사례는 빈 데이터베이스에서 시작한다. 앱이 받는 응답과 서버에 남는 기록을 따로 예상하고 이유를 설명해 보자.</p>
  <label>요청 사례<select name="scenario">${cases.map(c=>`<option>${esc(c.name)}</option>`).join('')}</select></label>
  <div class="server-posts">${requests(item)}</div>
  <p>200은 성공, 409는 기존 기록과 충돌, 422는 입력 검증 실패를 뜻한다. 요청이 두 개일 때는 위에 적힌 순서로 상태 코드를 읽는다.</p>
  <div class="server-predictions">
   <label>예상 응답<select name="response">${predictions(item)}</select></label>
   <label>예상 기록<select name="records"><option value="">선택 안 함</option><option>0건</option><option>1건</option><option>2건</option></select></label>
   <button class="primary" type="button">예제 결과 확인</button>
  </div>
  <div role="status">${feedback(item,state)}</div>
  <small>V1 완성 서버로 확인한 예제 결과다. 이 화면에서는 서버에 요청을 보내지 않는다.</small>
 </section>`
}

export function renderLesson(topic,state){
 return `${topic.body.split(/\n\n+/).map(text=>`<p>${esc(text)}</p>`).join('')}
 ${renderCases(topic.cases,state)}
 <details class="server-source"${state.sourceOpen?' open':''}>
  <summary>같은 요청을 보내는 Python 코드와 실행 방법</summary>
  <p>저장소 루트에서 Python 3.10 이상으로 가상 환경을 활성화하고 아래 명령을 실행한다. 처음 설치할 때만 인터넷이 필요하다.</p>
  ${codeBlock(`python3 -m pip install -r practice/requirements.txt
python3 practice/foundations/server-turns.py`,'bash')}
  <p>content/foundations/server.json에 있는 사례별로 TestClient가 V1 앱에 직접 요청한다. 요청 미도착은 POST를 생략하고 GET만 실행해 재현한다. status는 각 POST의 상태 코드이고 saved는 GET으로 확인한 시도 번호 목록이다. 웹에서 고른 사례 이름을 출력에서 찾아 두 값을 대조해 보자.</p>
  ${codeBlock(topic.code,'python')}
 </details>`
}

export function bindLesson(root,topic,state){
 const source=root.querySelector('.server-source')
 source.ontoggle=()=>{state.sourceOpen=source.open}
 bindCases(root,topic.cases,state)
}

export function bindCases(root,cases,state){
 const lab=root.querySelector('.server-lab')
 const [scenario,response,records]=lab.querySelectorAll('select')
 const result=lab.querySelector('[role=status]')
 scenario.selectedIndex=state.caseIndex??0
 response.value=state.response||''
 records.value=state.records||''
 function update(revealed){
  Object.assign(state,{response:response.value,records:records.value,revealed})
  result.innerHTML=feedback(cases[scenario.selectedIndex],state)
 }
 scenario.onchange=()=>{
  state.caseIndex=scenario.selectedIndex
  const item=cases[state.caseIndex]
  lab.querySelector('.server-posts').innerHTML=requests(item)
  response.innerHTML=predictions(item)
  records.value=''
  update(false)
 }
 response.onchange=records.onchange=()=>update(false)
 lab.querySelector('button').onclick=()=>update(true)
}
