// JunyoungJung · 2026-12-15
import {curriculum} from './curriculum.js'
import {topics} from './foundation-data.js'
import {modules,versions} from './data.js?v=3'

const views=['전체 구조','요청 흐름','선수 지식','구현 흐름']
export function conceptMap(root,book,session,esc,draw){
 const selected=()=>book.byId.get(session.concept).concept
 root.innerHTML=`<div class="map-choice">
  <select aria-label="탐색할 개념">${book.sections.map(({id,label,concept:c})=>
   `<option value="${id}">${label} · ${esc(c.title)} · ${esc(c.name)}</option>`).join('')}</select>
  <a class="textlink" href="#book/${session.concept}">선택한 절 읽기</a></div>
  <div class="map-switch" role="group" aria-label="지식맵 관점">
   ${views.map(label=>`<button>${label}</button>`).join('')}</div>
  <section class="map-context"></section>`
 const select=root.querySelector('select'),context=root.querySelector('section')
 const buttons=[...root.querySelectorAll('button')]
 select.value=session.concept
 select.onchange=()=>{
  session.concept=Number(select.value)
  root.querySelector('a').href='#book/'+session.concept
  session.step=0
  refresh()
 }
 buttons.forEach((button,i)=>button.onclick=()=>{session.perspective=i;refresh()})
 function refresh(){
  const c=selected(),perspective=session.perspective??0
  const project=curriculum[c.id]?.project??modules[c.m][4]
  const prerequisite=curriculum[c.id]?.prerequisites??[]
  const connections=ids=>ids.map(id=>`<a class="chip" href="#book/${id}">${esc(book.byId.get(id).concept.title)}</a>`).join('')
  const related=connections(c.peerIDs.filter(id=>!prerequisite.includes(id)))
  const foundations=topics.filter(t=>t.concepts.includes(c.id))
  const previous=foundations.map(t=>`<a class="chip" href="#foundations/${t.id}">${esc(t.title)}</a>`).join('')
  const inModel=c.m===0||c.m===3
  const role=inModel?`<b>모델 내부 · ${esc(c.title)}</b><p>${esc(c.def)} ${project===0?'V0의 가상 모델은 응답만 흉내 내므로 이 연산을 실행하지 않습니다.':''}</p>`:
   `<b>직접 구현할 때 · ${esc(c.title)}</b><p>${esc(c.ex)}</p><b>모델 내부</b><p>실제 모델은 전달받은 문맥에서 다음 토큰을 예측합니다. 도구 실행과 결과 검사는 앱이 맡습니다.</p>`
  const content=[
   `<b>${modules[c.m][0]} · ${esc(c.title)}</b><p>${esc(c.def)}</p>`,
   `<b>${esc(c.title)}</b><p>${c.route.map(esc).join(' → ')}</p>`,
   `<b>${esc(c.title)} 이해에 도움이 되는 배경</b>
    <div class="row wrap">${previous}${connections(prerequisite)}</div>
    ${!previous&&!prerequisite.length?'<p>이 절에서 바로 시작하거나 관련 개념을 함께 읽어 보세요.</p>':''}
    <a href="#foundations" class="textlink">기초 지식맵 전체 보기</a>`,
   `${role}<b>V${project} · 직접 구현</b><p>${esc(versions[project][2]).replaceAll('&gt;',' → ')}</p>
    <a class="primary" href="#project/${project}">V${project} 실전 프로젝트</a>`
  ]
  context.setAttribute('aria-label',views[perspective])
  context.innerHTML=content[perspective]+(related?`<div class="row wrap"><small>관련 개념</small>${related}</div>`:'')
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',i===perspective))
  draw()
 }
 refresh()
}
