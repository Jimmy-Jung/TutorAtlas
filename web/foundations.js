// JunyoungJung · 2026-12-15
import {topics} from './foundation-data.js?v=7'
import {lessons} from './foundation-renderers.js'
import {studySession} from './study.js?v=7'

const domains={math:'수학',python:'Python',server:'서버'}
export const foundationEntries=[
 {title:'기초 지식맵',path:'foundations',label:'전체 보기'},
 ...topics.map(t=>({title:t.title,path:'foundations/'+t.id,label:'기초 지식 · '+domains[t.domain]}))
]
const byId=new Map(topics.map(t=>[t.id,t]))
const routes={book:'읽던 교재로',read:'개념 사전으로',project:'실전 프로젝트로',evidence:'근거 찾기로',map:'지식맵으로',learn:'입문 수업으로'}
export const forConcept=id=>topics.filter(t=>t.concepts.includes(id))
export function foundationLinks(list,esc){
 return list.map(t=>`<a class="chip" href="#foundations/${t.id}">${esc(t.title)}</a>`).join('')
}
export function showFoundations(main,id,origin,book,esc){
 const topic=byId.get(id)
 const from=routes[origin?.split('/')[0]]
 const back=from?`<a href="#${origin}" class="textlink return-study">${from} 돌아가기</a>`:''
 const grouped=Object.entries(domains).map(([domain,label])=>{
  const items=topics.filter(t=>t.domain===domain)
  return items.length?`<section><h2>${label}</h2>
   ${items.map(t=>`<a href="#foundations/${t.id}" ${t===topic?'aria-current="page"':''}>${esc(t.title)}</a>`).join('')}</section>`:''
 }).join('')
 const navigation=`<nav class="foundation-index" aria-label="기초 주제">${grouped}</nav>`
 main.innerHTML=`<div class="foundation-page">
  <div class="row wrap spread">${back}<a href="#foundations" class="textlink">기초 지식맵</a></div></div>`
 const page=main.firstElementChild
 if(!topic){
  page.innerHTML=`${back}<h1>기초 지식맵</h1><p>궁금한 주제에서 바로 시작하세요. 각 설명에서 앞서 쓰인 원리와 그 원리를 활용하는 교재 절, 실전 프로젝트로 이동할 수 있습니다.</p>${navigation}`
  return
 }
 const lesson=lessons[topic.domain]
 const state=studySession('foundations/'+topic.id).lesson??={}
 const previous=topic.prerequisites.map(key=>byId.get(key))
 const next=topics.filter(t=>t.prerequisites.includes(topic.id))
 const group=(label,items)=>items.length?`<div class="row wrap"><b>${label}</b>${foundationLinks(items,esc)}</div>`:''
 page.insertAdjacentHTML('beforeend',`<article aria-label="${esc(topic.title)}">
  <h1>${esc(topic.title)}</h1>
  ${group('선수 지식',previous)}
  <div class="foundation-lesson">${lesson.renderLesson(topic,state)}</div>
  <footer>${group('이어서 살펴보기',next)}
   <div class="row wrap"><b>관련 교재</b>${topic.concepts.map(i=>`<a class="chip" href="#book/${i}">${esc(book.byId.get(i).concept.title)}</a>`).join('')}</div>
   <div class="row wrap"><b>실전 프로젝트</b>${topic.projects.map(i=>`<a class="btn" href="#project/${i}">V${i} 실습</a>`).join('')}</div>
  </footer>
 </article>${navigation}`)
 lesson.bindLesson(page.querySelector('.foundation-lesson'),topic,state)
}

export function projectFoundations(projects,esc){
 const relevant=topics.filter(t=>t.projects.some(p=>projects.includes(p)))
 if(!relevant.length)return ''
 return `<nav class="foundation-path" aria-label="실습의 기초 지식">
  <a href="#foundations" class="textlink">기초 지식맵</a>
  <div class="row wrap">${foundationLinks(relevant,esc)}</div>
 </nav>`
}
