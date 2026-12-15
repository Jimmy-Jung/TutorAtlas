// JunyoungJung · 2026-12-14
import {icon as I} from './icons.js?v=7'

export const tabs=[
 {title:'학습',icon:'book',pages:[['book','교재 읽기'],['evidence','근거 찾기'],['learn','입문 수업'],['project','실전 프로젝트']]},
 {title:'탐색',icon:'map',pages:[['map','지식맵'],['foundations','기초 지식맵'],['concept','개념 사전'],['arch','아키텍처'],['issue','문제 해결'],['refs','참고 자료']]},
 {title:'실습',icon:'lab',pages:[['lab','Playground'],['sim','시뮬레이터']]},
 {title:'기록',icon:'save',pages:[['mine','나의 학습'],['runs','실험 기록']]}
]

const rail=document.querySelector('#workspace-rail')
const sections=document.querySelector('#workspace-pages')
const lastRoute=new Map()
let evidenceRoute='evidence/0'
const groupFor=page=>tabs.find(tab=>tab.pages.some(([id])=>id===page))
const category=page=>page==='read'?'concept':page

// 탭 전환 직전의 실제 주소를 기억한다. 스크롤로 바뀐 교재 절도 여기에 포함된다.
export function rememberTab(key){
 const page=key.split('/')[0]
 lastRoute.set(groupFor(category(page)),key)
}
export function navigation(page,key){
 if(page==='evidence')evidenceRoute=key
 const current=category(page)
 const group=groupFor(current)
 if(!rail.children.length){
  rail.innerHTML=`<img width="34" height="34" src="mark.svg" alt="Tutor Atlas">
   ${tabs.map(tab=>`<a>${I(tab.icon,21)}<span>${tab.title}</span></a>`).join('')}
   <button class="icon" data-action="help" aria-label="사용 방법" title="사용 방법">${I('help',20)}</button>`
 }
 rail.querySelectorAll('a').forEach((a,i)=>{
  const tab=tabs[i]
  a.href='#'+(tab===group?key:lastRoute.get(tab)??tab.pages[0][0])
  if(tab===group)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 })
 sections.setAttribute('aria-label',group.title+' 메뉴')
 sections.innerHTML=group.pages.map(([id,title])=>`<a href="#${id==='evidence'?evidenceRoute:id}" ${id===current?'aria-current="page"':''}>${title}</a>`).join('')
 const selected=sections.querySelector('[aria-current]')
 if(sections.scrollWidth>sections.clientWidth)sections.scrollLeft=selected.offsetLeft-(sections.clientWidth-selected.offsetWidth)/2
 document.body.dataset.page=page
 if(page!=='book')document.title=selected.textContent+' · Tutor Atlas'
}

