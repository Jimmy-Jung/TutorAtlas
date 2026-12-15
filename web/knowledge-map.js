// JunyoungJung · 2026-12-15
import {curriculum} from './curriculum.js?v=7'
import {topics} from './foundation-data.js?v=7'
import {modules,versions} from './data.js?v=8'
import {sampleFor} from './reading.js?v=8'

const views=['전체 구조','요청 흐름','선수 지식','구현 흐름']
// 실습에서 손으로 작성하는 범위와 외부 모델·실행 환경이 맡는 범위를 구별한다.
function implementation(c,project,esc){
 const {id,m}=c
 let owner='앱으로 확장할 때'
 if(m===0)owner=id===2?'모델 입력 처리':id===6?'출력 선택 설정':'모델 내부'
 else if(m===2||id===188)owner='서빙 엔진과 실행 환경'
 else if(m===3)owner=[55,56,57].includes(id)?'학습 준비':'모델 학습과 최적화'
 else if(id===21)owner='PostgreSQL과 Redis는 확장 단계에서 사용'
 else if(id===22)owner='트랜잭션은 직접 구현하고 ORM은 확장 단계에서 사용'
 else if([14,16,20,65,67,70,73,74,75,81,82,83].includes(id))owner='직접 구현'
 // V4의 전송 예제는 연결 복구까지 다룬다. 앱 생명주기(140)는 모바일 확장 사례다.
 else if(project>=3&&project<=6&&sampleFor(id)===project&&id!==140)owner='직접 구현'
 else if([24,25,26,27,184,186,187,191,195].includes(id))owner='서버 운영과 배포'
 const scope=[
  '학생 질문을 고정하고 지시문을 바꿔 두 응답을 비교합니다. V0의 가상 모델은 정해진 응답을 돌려주므로 실제 모델 내부 연산을 실행하지 않습니다.',
  '요청을 검증하고 SQLite에서 직접 트랜잭션을 시작합니다. 같은 시도 번호로 저장된 응답이 있는지 확인한 뒤 새 질문과 응답만 저장합니다.',
  '교재를 문단으로 나누고 간단한 임베딩과 어휘·의미 순위를 계산합니다. 두 목록을 합쳐 근거를 고르고 인용을 검사합니다.'
 ][project]??versions[project][4].split('|').join(' · ')
 return `<b>${owner} · ${esc(c.title)}</b><p>${esc(c.def)}</p>
  <b>V${project} · 직접 구현${project>2?'과 비교 과제':''}</b><p>${esc(scope)}</p>
  <a class="primary" href="#project/${project}">V${project} 실전 프로젝트</a>`
}
export function conceptMap(root,book,session,esc,draw,choose){
 const selected=()=>book.byId.get(session.concept).concept
 const choice=choose?`<div class="map-choice">
  <select aria-label="탐색할 개념">${book.sections.map(({id,label,concept:c})=>
   `<option value="${id}">${label} · ${esc(c.title)} · ${esc(c.name)}</option>`).join('')}</select>
  <a class="textlink" href="#book/${session.concept}">선택한 절 읽기</a></div>`:`<h2>${esc(selected().title)}의 네 관점</h2>`
 root.innerHTML=choice+`<div class="map-switch" role="group" aria-label="지식맵 관점">
   ${views.map(label=>`<button>${label}</button>`).join('')}</div>
  <section class="map-context"></section>`
 const select=root.querySelector('select'),context=root.querySelector('section')
 const buttons=[...root.querySelectorAll('button')]
 if(select){
  select.value=session.concept
  select.onchange=()=>{
   session.concept=Number(select.value)
   root.querySelector('a').href='#book/'+session.concept
   choose(session.concept)
   session.step=0
   refresh()
  }
 }
 buttons.forEach((button,i)=>button.onclick=()=>{session.perspective=i;refresh()})
 function refresh(){
  const c=selected(),perspective=session.perspective??0
  const project=curriculum[c.id]?.project??modules[c.m][4]
  const prerequisite=curriculum[c.id]?.prerequisites??[]
  const connections=ids=>ids.map(id=>`<a class="chip" href="#book/${id}">${esc(book.byId.get(id).concept.title)}</a>`).join('')
  const related=connections(c.peerIDs.filter(id=>perspective!==2||!prerequisite.includes(id)))
  const foundations=topics.filter(t=>t.concepts.includes(c.id))
  const previous=foundations.map(t=>`<a class="chip" href="#foundations/${t.id}">${esc(t.title)}</a>`).join('')
  const content=[
   `<b>${modules[c.m][0]} · ${esc(c.title)}</b><p>${esc(c.def)}</p>`,
   `<b>${esc(c.title)}</b><p>${c.route.map(esc).join(' → ')}</p>`,
   `<b>${esc(c.title)} 이해에 도움이 되는 배경</b>
    <div class="row wrap">${previous}${connections(prerequisite)}</div>
    ${!previous&&!prerequisite.length?'<p>이 절에서 바로 시작하거나 관련 개념을 함께 읽어 보세요.</p>':''}
    <a href="#foundations" class="textlink">기초 지식맵 전체 보기</a>`,
   implementation(c,project,esc)
  ]
  context.setAttribute('aria-label',views[perspective])
  context.innerHTML=content[perspective]+(related?`<div class="row wrap"><small>관련 개념</small>${related}</div>`:'')
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',i===perspective))
  draw?.()
 }
 refresh()
}
