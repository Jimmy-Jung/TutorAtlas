// JunyoungJung · 2026-12-14
import {manuscript,openingExamples} from './chapters.js'
import {bookDiagram,hasLab,labTitle,simulator,updateExperiment} from './loop-demo.js'
import {illustration,bindIllustration} from './figures.js'
import {studySession} from './study.js'
import {icon as I} from './icons.js'

const storageKey='atlasBook1'

// 절 번호는 목차에서 계산한다. 영구 기록과 내부 링크는 개념 사전 ID를 쓴다.
export function makeBook(concepts){
 const parts=[], sections=[], byId=new Map()
 let part,chapter,number=0
 for(const line of manuscript.trim().split('\n')){
  if(line.startsWith('# ')){
   part={title:line.slice(2),number:parts.length+1,chapters:[]}
   parts.push(part)
   chapter=null
  }else if(line.startsWith('## ')){
   chapter={title:line.slice(3),number:++number,items:[]}
   part.chapters.push(chapter)
  }else{
   const [,key,intro,question]=line.match(/^(\d+) ([^|]+)\|(.+)$/)||[]
   const id=Number(key)
   if(!chapter||!concepts[id]||byId.has(id))throw Error('교재 목차를 확인하세요. '+line)
   const item={id,part,chapter,intro,question,concept:concepts[id],position:sections.length,
    label:chapter.number+'.'+(chapter.items.length+1)}
   chapter.items.push(item)
   sections.push(item)
   byId.set(id,item)
  }
 }
 if(sections.length!==concepts.length)throw Error('교재에 포함되지 않은 개념이 있습니다.')
 return {sections,byId,parts}
}

export const historyBook=JSON.parse(localStorage.getItem(storageKey)||'{}')
const read=new Set(historyBook.read||[])
function store(){
 try{
  historyBook.read=[...read]
  localStorage.setItem(storageKey,JSON.stringify(historyBook))
 }catch{
  const counter=document.querySelector('#book-count')
  if(counter)counter.textContent='진도를 저장할 수 없습니다'
 }
}

export function rememberSection(id,session){
 historyBook.last=id
 historyBook.view={y:session.y,panels:session.panels,figure:session.figure}
 store()
}

export function bookLink(book){
 const item=book.byId.get(historyBook.last)??book.sections[0]
 return `<a class="guide-resume" href="#book/${item.id}">${I('book',22)}<span><b>교재 ${historyBook.last==null?'읽기':'이어서 읽기'}</b>　${item.label} ${item.concept.title}</span><small>${read.size} / ${book.sections.length}절 읽음</small>${I('arrow')}</a>`
}

const $=selector=>document.querySelector(selector)
// 모든 부와 장을 한 목록에 둔다. 절은 현재 장 또는 검색 결과에만 표시한다.
export function bookOutline(book,item,route,sectionLink,query=''){
 const q=query.trim().toLowerCase()
 const number=q.match(/^(\d+)\s*([부장])$/)
 function matchesQuery(s){
  const {part,chapter,concept}=s
  if(number)return (number[2]==='부'?part:chapter).number===Number(number[1])
  return [part.number+'부',part.title,chapter.number+'장',chapter.title,s.label,concept.title,concept.name,labTitle(s.id)||concept.figure?.title].join(' ').toLowerCase().includes(q)
 }
 return book.parts.map(part=>{
  const chapters=part.chapters.map(ch=>{
   const active=ch===item.chapter
   const matches=q?ch.items.filter(matchesQuery):active?ch.items:[]
   if(q&&!matches.length)return ''
   return `<a data-chapter="${ch.number}" class="toc-chapter${active?' current':''}" href="${route(ch.items[0].id)}">
    <small>${ch.number}장</small><span>${ch.title}</span></a>
    ${matches.length?`<div class="toc-sections">${matches.map(s=>sectionLink(s)).join('')}</div>`:''}`
  }).join('')
  if(!chapters)return ''
  return `<div class="toc-part">
   <a class="toc-heading-link${part===item.part?' current':''}" href="${route(part.chapters[0].items[0].id)}">
    <small>${part.number}부</small><span>${part.title}</span></a>${chapters}</div>`
 }).join('')||'<p>일치하는 절이 없습니다.</p>'
}
function checkMark(id){
 return read.has(id)?I('check',15)+'<span class="sr-only">읽음</span>':''
}
function readButton(id){
 return `<button class="btn read-toggle" aria-pressed="${read.has(id)}">${I('check',17)}${read.has(id)?'읽음 표시 취소':'읽음으로 표시'}</button>`
}
// 같은 장에서 절을 바꾸거나 앞 장의 절 목록이 사라져도 장 제목의 위치를 유지한다.
function chapterOffset(chapter){
 const nav=$('#toc-list')
 if(!nav?.clientHeight||$('#toc-query').value.trim())return
 const row=nav.querySelector(`[data-chapter="${chapter.number}"]`)
 if(!row)return
 const offset=row.getBoundingClientRect().top-nav.getBoundingClientRect().top
 if(offset>=0&&offset+row.offsetHeight<=nav.clientHeight)return offset
}
function revealCurrent(){
 const nav=$('#toc-list'),a=nav.querySelector('[aria-current]')
 if(!a)return
 if(!nav.clientHeight)return
 const top=nav.getBoundingClientRect().top
 const y=a.getBoundingClientRect().top-top
 const heading=a.closest('.toc-part').querySelector('.toc-heading-link')
 const start=heading.getBoundingClientRect().top-top
 const end=y+a.offsetHeight
 if(y>=0&&end<=nav.clientHeight)return
 if(end-start<nav.clientHeight*.75)nav.scrollTop+=start-12
 else nav.scrollTop+=y-nav.clientHeight*.38
}
export function closeShelf(){
 document.body.classList.remove('toc-open','tools-open')
 $('#toc-toggle')?.setAttribute('aria-expanded','false')
}
export function setupBook(book,initial,{state,esc,preserve,activate,practice,saveNote,reading}){
 const experiment=s=>hasLab(s.id)||s.concept.figure.interactive
 let item=initial,tab=reading.tool??(experiment(item)?'sim':'words')
 const initialOffset=chapterOffset(item.chapter)
 const shelf=$('#shelf'),bar=$('#bar'),tools=$('#book-tools'),body=document.body
 const icon=(id,key,name)=>`<button id="${id}" class="icon" aria-label="${name}" title="${name}">${I(key,19)}</button>`
 $('#page-controls').innerHTML=`
  <button id="toc-toggle" aria-controls="shelf" aria-expanded="false">${I('book',19)} 목차</button>
  <span class="page-count"></span>
  <button class="icon" data-action="search" aria-label="통합 검색">${I('search',19)}</button>
  <button class="icon" id="type-size" aria-label="큰 글자">가<span>+</span></button>
  ${icon('book-star','save','북마크')}${icon('focus-book','fit','집중 읽기')}${icon('open-tools','blocks','학습 도구 열기')}`
 shelf.innerHTML=`<div class="shelf-title"><b>교재 목차</b>${icon('toc-search','search','목차 검색')}${icon('toc-close','close','목차 닫기')}</div>
  <input hidden type="search" id="toc-query" aria-label="교재 목차 검색" placeholder="부, 장, 절, 용어, 그림 제목 검색">
  <nav id="toc-list" aria-label="교재 목차"></nav>
  <div class="shelf-bottom"><div class="row spread"><b id="book-count"></b><button class="textlink" id="toc-here" hidden>현재 절</button></div>
   <progress id="book-progress" max="${book.sections.length}" aria-label="교재 진도"></progress></div>`
 const input=$('#toc-query'),nav=$('#toc-list')
 const here=$('#toc-here')
 function updateHere(){
  const current=nav.querySelector('[aria-current]')?.getBoundingClientRect()
  const bounds=nav.getBoundingClientRect()
  here.hidden=!nav.clientHeight||!!(current&&current.bottom>bounds.top&&current.top<bounds.bottom)
 }
 nav.onscroll=updateHere
 const resize=new ResizeObserver(updateHere)
 resize.observe(nav)
 const narrow=matchMedia('(max-width:1119px)')
 const mobile=matchMedia('(max-width:900px)')
 narrow.addEventListener('change',closeShelf)
 function layoutChanged(){
  closeShelf()
  if(!mobile.matches)requestAnimationFrame(()=>{if(!input.value.trim())revealCurrent()})
 }
 mobile.addEventListener('change',layoutChanged)
 const route=id=>'#book/'+id
 function sectionLink(s){
  return `<a href="${route(s.id)}" data-section="${s.id}" ${s===item?'aria-current="page"':''}>
   <small>${s.label}</small><span>${s.concept.title}</span><i>${checkMark(s.id)}</i></a>`
 }
 function drawTree(offset){
  nav.innerHTML=bookOutline(book,item,route,sectionLink,input.value)
  if(offset==null)nav.scrollTop=0
  else{
   const chapter=nav.querySelector('.toc-chapter.current')
   nav.scrollTop+=chapter.getBoundingClientRect().top-nav.getBoundingClientRect().top-offset
  }
  if(!input.value.trim())revealCurrent()
  updateHere()
 }
 input.oninput=()=>drawTree()
 $('#toc-search').onclick=()=>{
  input.hidden=!input.hidden
  if(input.hidden){input.value='';drawTree()}
  else input.focus({preventScroll:true})
 }
 here.onclick=()=>{
  input.value=''
  drawTree()
  nav.querySelector('[aria-current]')?.focus({preventScroll:true})
 }
 $('#toc-toggle').onclick=e=>{
  body.classList.add('toc-open')
  e.currentTarget.setAttribute('aria-expanded','true')
  revealCurrent()
  $('#toc-close').focus({preventScroll:true})
 }
 $('#toc-close').onclick=()=>{closeShelf();$('#toc-toggle').focus({preventScroll:true})}
 const size=$('#type-size')
 function applySize(){
  body.classList.toggle('large-type',!!historyBook.large)
  size.setAttribute('aria-pressed',!!historyBook.large)
 }
 applySize()
 size.onclick=()=>preserve(()=>{historyBook.large=!historyBook.large;applySize();store()})
 const focus=$('#focus-book')
 function focusLabel(){
  const on=body.classList.contains('focused')
  focus.setAttribute('aria-pressed',on)
  focus.title=on?'집중 읽기 종료':'집중 읽기'
  focus.setAttribute('aria-label',focus.title)
  focus.innerHTML=I(on?'close':'fit',19)
 }
 focusLabel()
 focus.onclick=()=>preserve(()=>{body.classList.toggle('focused');focusLabel();revealCurrent()})
 function openTools(){
  preserve(()=>{
   body.classList.remove('focused')
   if(narrow.matches)body.classList.add('tools-open')
   else body.classList.add('tools-pinned')
   focusLabel()
  })
 }
 $('#open-tools').onclick=openTools
 function drawTools(){
  const {concept:c,id}=item
  const session=studySession('book/'+id)
  const words=c.peerIDs.map(i=>{
   const s=book.byId.get(i)
   return `<details><summary>${esc(s.concept.title)}</summary><p>${esc(s.concept.def)}</p>
    <a href="#book/${i}" class="textlink">${s.label}절 읽기 ${I('arrow',15)}</a></details>`
  }).join('')
  const heading=`<h3>${esc(c.title)}</h3>`
  const title=`<div class="small-label">${item.label} · ${esc(c.name)}</div>${heading}`
  const panel=tab==='memo'?title+`<textarea aria-label="이 절의 메모" placeholder="읽다가 떠오른 생각을 적어 보세요.">${esc(state.notes[id]||'')}</textarea><p>이 브라우저에 자동 저장됩니다.</p>`:
   tab==='words'?heading+`<b>관련 개념</b>${words}`:
   hasLab(id)?simulator(id,session.settings??[]):
   c.figure.interactive?illustration(id,Number(session.figure??0)):title+`<p>${esc(c.ex)}</p>${practice(c)}`
  tools.innerHTML=`<header class="row spread"><b>학습 도구</b>${icon('close-tools','close','학습 도구 접기')}</header>
   <div class="book-tabs">${[['sim','lab','실험'],['words','book','개념'],['memo','pen','메모']].map(([k,key,t])=>`<button data-tab="${k}" aria-pressed="${tab===k}">${I(key,15)}${t}</button>`).join('')}</div>
   <div class="tool-body">${panel}</div>`
  if(tab==='sim'&&c.figure.interactive&&!hasLab(id)){
   bindIllustration(id,tools,i=>{session.figure=i})
  }
  if(tab==='memo')tools.querySelector('textarea').oninput=e=>saveNote(id,e.target.value)
 }
 tools.onclick=e=>{
  if(e.target.closest('#close-tools')){
   if(body.classList.contains('tools-open'))closeShelf()
   else preserve(()=>body.classList.remove('tools-pinned'))
   $('#open-tools').focus({preventScroll:true})
  }
  const setting=e.target.closest('[data-setting]')
  if(setting){
   const {id}=item
   const session=studySession('book/'+id)
   updateExperiment(id,session.settings??=[],setting)
   return
  }
  const choice=e.target.closest('[data-tab]')
  if(choice){tab=choice.dataset.tab;drawTools();tools.querySelector('.book-tabs [aria-pressed=true]').focus({preventScroll:true})}
 }
 function progress(){
  $('#book-count').textContent=read.size+' / '+book.sections.length+'절 읽음'
  $('#book-progress').value=read.size
 }
 function click(e){
  const toggle=e.target.closest('.read-toggle')
  if(toggle){
   const id=+toggle.closest('article').dataset.bookId
   if(read.has(id))read.delete(id)
   else read.add(id)
   const mark=nav.querySelector(`[data-section="${id}"] i`)
   if(mark)mark.innerHTML=checkMark(id)
   const parent=toggle.parentElement
   toggle.outerHTML=readButton(id)
   parent.firstElementChild.focus({preventScroll:true})
   progress()
   store()
  }
  if(e.target.closest('.book-practice')){
   activate(e.target.closest('article'))
   tab='sim'
   openTools()
   drawTools()
   tools.querySelector('[data-tab=sim]').focus({preventScroll:true})
  }
 }
 document.addEventListener('click',click)
 function show(s){
  const changed=item.chapter!==s.chapter
  item=s
  $('.page-count').textContent=(item.position+1)+' / '+book.sections.length
  const star=$('#book-star')
  star.dataset.action='star:'+item.id
  star.setAttribute('aria-pressed',state.saved.includes(item.id))
  if(!nav.children.length)drawTree(initialOffset)
  else if(changed&&!input.value.trim())drawTree(chapterOffset(item.chapter))
  else if(changed)drawTree()
  else{
   nav.querySelector('[aria-current]')?.removeAttribute('aria-current')
   const a=nav.querySelector(`[data-section="${item.id}"]`)
   if(a){a.setAttribute('aria-current','page');if(!input.value.trim())revealCurrent()}
   updateHere()
  }
  drawTools()
 }
 progress()
 show(item)
 return {show,get tool(){return tab},stop(){
  resize.disconnect()
  narrow.removeEventListener('change',closeShelf)
  mobile.removeEventListener('change',layoutChanged)
  document.removeEventListener('click',click)
  tools.onclick=null
 }}
}

export function bookArticle(book,id,body){
 const item=book.byId.get(id), c=item.concept
 const {part,chapter,label}=item
 const custom=hasLab(id)
 const introduction=openingExamples[id]?`<p>${openingExamples[id]}</p>`:body.why
 const definition=`<p class="book-definition"><b>${c.title}</b>　${c.def}</p>`
 return `<article class="reading textbook" data-book-id="${id}">
  <div class="book-part"><b>${part.number}부</b> ${part.title} ${I('chev',14)} ${chapter.number}장　${chapter.title}</div>
  <h1><span>${label}</span> ${c.title} <small>${c.name}</small></h1>
  <p class="opening">${item.intro} ${item.question}</p>
  ${custom?'':introduction+definition}
  ${custom?bookDiagram(id):illustration(id)}
  ${custom||c.figure.interactive?`<button class="book-practice" aria-controls="book-tools">${I('lab',16)} 실험하기 ${I('arrow',15)}</button>`:''}
  ${custom?definition+introduction:''}
  <h2>${id===103?'반복은 언제 끝날까?':'동작 원리'}</h2>${body.how}
  <div class="word-list"><b>${I('book',16)} 용어 풀이</b>${body.words}</div>
  <h2>수학 튜터에서 살펴보기</h2>${body.math}
  <p class="book-apply"><b>직접 해 보기</b>　${c.ex}</p>
  <details class="pathway"><summary>시스템 안의 위치 보기</summary>${body.flow}</details>
  ${body.drill}${body.snippets}
  <details class="extra"><summary>참고 자료와 실습</summary>
    ${openingExamples[id]?`<h3>다른 관점에서 보기</h3>${body.why}`:''}${body.sources}
    <div class="row wrap top"><a class="btn" href="#read/${id}">개념 사전에서 보기 ${I('arrow',15)}</a>${body.extras}</div>
  </details>
  <div class="book-mark">${readButton(id)}</div>
  ${item===book.sections.at(-1)?'<footer><h2>교재의 마지막 절입니다</h2><a class="primary" href="#mine">학습 현황 보기</a></footer>':''}
 </article>`
}
