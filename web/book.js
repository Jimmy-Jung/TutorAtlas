// JunyoungJung · 2026-12-14
export {makeBook} from './outline.js?v=7'
import {introArticle as renderIntro,outline,toolPanel,bindBasics} from './reading-ui.js'
import {preface} from './chapters.js?v=7'
import {esc} from './html.js'
import {bookDiagram,hasLab,labTitle,simulator,updateExperiment} from './loop-demo.js?v=2'
import {illustration,bindIllustration} from './figures.js?v=7'
import {forConcept,showFoundations} from './foundations.js?v=7'
import {conceptMap} from './knowledge-map.js?v=8'
import {hasChapterLab} from './workshop.js?v=7'
import {studySession} from './study.js?v=7'
import {setupShelf,closeShelf,openOverlay,resizePanel,trackPanel,showPosition,showProgress} from './shelf.js'
import {icon as I} from './icons.js?v=7'

function basicsMenu(id,title,esc){
 const topics=forConcept(id)
 const row=(path,label)=>`<a href="#${path}" aria-haspopup="dialog">${esc(label)} ${I('chev',16)}</a>`
 return `${topics.length?`<nav class="basics-list" aria-label="기초 주제"><b>기초 주제</b>
   ${topics.map(t=>row('foundations/'+t.id,t.title)).join('')}</nav>`:''}
  <nav class="basics-list" aria-label="지식맵 탐색"><b>지식맵 탐색</b>
   ${row('foundations','기초 지식맵 전체 보기')}
   ${row('map/'+id,title+'의 네 관점 보기')}</nav>`
}

const storageKey='atlasBook1'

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
 historyBook.view={y:session.y,panels:session.panels,figure:session.figure,experiment:session.experiment}
 store()
}

const readCount=book=>`${book.sections.length}절 중 ${read.size}절 읽음`

// 들어가며는 연속 읽기에만 포함하고 개념 ID와 읽음 진도에는 포함하지 않는다.
const [heading,...paragraphs]=preface.split(/\n\n+/)
export const intro={id:'intro',title:heading.slice(2)}
export const resumeBook=book=>book.byId.get(historyBook.last)??intro
export const bookTitle=item=>item===intro?intro.title:item.label+' '+item.concept.title

export function introArticle(first){
 const body=paragraphs.map(text=>{
  if(text.startsWith('> '))return `<blockquote>${esc(text.slice(2))}</blockquote>`
  if(text.startsWith('## '))return `<h2>${esc(text.slice(3))}</h2>`
  return `<p>${esc(text)}</p>`
 }).join('')
 return renderIntro({...intro,caption:'Tutor Atlas · AI 학습 튜터 만들기',html:body,
  next:'#book/'+first.id,nextTitle:bookTitle(first)})
}

export function bookLink(book){
 const item=resumeBook(book)
 return `<a class="guide-resume" href="#book/${item.id}">${I('book',22)}<span><b>교재 ${item===intro?'읽기':'이어서 읽기'}</b>　${bookTitle(item)}</span><small>${readCount(book)}</small>${I('arrow')}</a>`
}

const $=selector=>document.querySelector(selector)
// 모든 부와 장을 한 목록에 둔다. 절은 현재 장 또는 검색 결과에만 표시한다.
export function bookOutline(book,item,route,sectionLink,query=''){
 const opening=intro.title.includes(query.trim().normalize('NFC'))
  ?`<a class="toc-intro" href="${route(intro.id)}" ${item===intro?'aria-current="page"':''}>${esc(intro.title)}</a>`:''
 return outline({parts:book.parts,activePart:item.part?.number,activeChapter:item.chapter?.number,
  query,opening,href:s=>route(s.id),link:sectionLink,
  matches(s,q){
   const {part,chapter,concept}=s
   return [part.number+'부',part.title,chapter.number+'장',chapter.title,s.label,concept.title,concept.name,
    labTitle(s.id)||concept.figure?.title].join(' ').normalize('NFC').toLowerCase().includes(q)
  }
 })
}
function checkMark(id){
 return read.has(id)?I('check',15)+'<span class="sr-only">읽음</span>':''
}
function readButton(id){
 return `<button class="btn read-toggle" aria-pressed="${read.has(id)}">${I('check',17)}${read.has(id)?'읽음 표시 취소':'읽음으로 표시'}</button>`
}
// 같은 장에서 절을 바꾸거나 앞 장의 절 목록이 사라져도 장 제목의 위치를 유지한다.
function chapterOffset(chapter){
 const nav=$('#toc-list'),input=$('#toc-query')
 if(!chapter||!nav?.clientHeight||!input||input.value.trim())return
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
 const heading=a.closest('.toc-part')?.querySelector('.toc-heading-link')??a
 const start=heading.getBoundingClientRect().top-top
 const end=y+a.offsetHeight
 if(y>=0&&end<=nav.clientHeight)return
 if(end-start<nav.clientHeight*.75)nav.scrollTop+=start-12
 else nav.scrollTop+=y-nav.clientHeight*.38
}
export function setupBook(book,initial,{state,esc,preserve,activate,practice,saveNote,reading}){
 const experiment=s=>hasChapterLab(s.id)||hasLab(s.id)||s.concept.figure.interactive
 let item=initial,tab=reading.tool??(experiment(item===intro?book.sections[0]:item)?'sim':'words')
 const initialOffset=chapterOffset(item.chapter)
 const bar=$('#bar'),tools=$('#book-tools'),body=document.body
 const icon=(id,key,name)=>`<button id="${id}" class="icon" aria-label="${name}" title="${name}">${I(key,19)}</button>`
 $('#page-controls').innerHTML=`
  <button class="icon" data-action="search" aria-label="통합 검색">${I('search',19)}</button>
  <button class="icon" id="type-size" aria-label="큰 글자">가<span>+</span></button>
  ${icon('book-star','save','북마크')}${icon('focus-book','fit','집중 읽기')}${icon('open-tools','blocks','학습 도구 열기')}`
 const open=$('#open-tools')
 trackPanel(tools,open)
 const nav=setupShelf({
  label:'교재',reveal:revealCurrent,
  search:icon('toc-search','search','목차 검색'),
  query:'<input hidden type="search" id="toc-query" aria-label="교재 목차 검색" placeholder="부, 장, 절, 용어, 그림 제목 검색">',
  footer:`<div class="row spread"><b id="book-count"></b><button class="textlink" id="toc-here" hidden>현재 절</button></div>
   <progress id="book-progress" max="${book.sections.length}" aria-label="교재 진도"></progress>`
 })
 const input=$('#toc-query')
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
 const resizeTools=()=>resizePanel(tools,open,narrow.matches)
 narrow.addEventListener('change',resizeTools)
 function layoutChanged(){
  if(!mobile.matches)requestAnimationFrame(()=>{if(input.isConnected&&!input.value.trim())revealCurrent()})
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
 let toolsTrigger=open
 function openTools(trigger=open){
  toolsTrigger=trigger
  preserve(()=>{
   body.classList.remove('focused')
   if(narrow.matches)openOverlay(tools,open,trigger)
   else{
    body.classList.add('tools-pinned')
    open.setAttribute('aria-expanded','true')
   }
   focusLabel()
  })
  $('#close-tools').focus({preventScroll:true})
 }
 open.onclick=()=>openTools()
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
  const panel=tab==='memo'?title+`<textarea aria-label="이 절의 메모" placeholder="읽다가 떠오른 생각을 적어 보세요."></textarea><p>이 브라우저에 자동 저장됩니다.</p>`:
   tab==='basics'?heading+basicsMenu(id,c.title,esc):
   tab==='words'?heading+`<b>관련 개념</b>${words}<a href="#map/${id}" class="textlink">이 개념의 네 관점 보기</a>`:
   hasLab(id)?simulator(id,session.settings??[]):
   c.figure.interactive?illustration(id,Number(session.figure??0)):title+`<p>${esc(c.ex)}</p>${practice(c)}`
  const jump=tab==='sim'&&hasChapterLab(id)
   ?`<p><button class="btn" data-jump-lab>${I('lab',16)} 본문 실험으로 이동 ${I('arrow',15)}</button></p>`:''
  tools.innerHTML=toolPanel([
   ['sim','lab','실험'],['basics','book','기초 지식'],['words','blocks','관련 개념'],['memo','pen','메모']
  ],tab,jump+panel)
  if(tab==='sim'&&c.figure.interactive&&!hasLab(id)){
   bindIllustration(id,tools,i=>{session.figure=i})
  }
  if(tab==='memo'){
   const editor=tools.querySelector('textarea')
   editor.value=state.notes[id]||''
   editor.oninput=e=>saveNote(id,e.target.value)
  }
  if(tab==='basics')bindBasics(tools,(content,link)=>{
   const [route,id]=link.hash.slice(1).split('/')
   if(route==='map')conceptMap(content,book,{concept:Number(id)},esc)
   else showFoundations(content,id,null,book,esc)
  })
 }
 tools.onclick=e=>{
  if(e.target.closest('[data-jump-lab]')){
   const lab=$(`[data-book-id="${item.id}"] .chapter-lab`)
   closeShelf()
   lab.tabIndex=-1
   lab.focus({preventScroll:true})
   window.scrollBy({top:lab.getBoundingClientRect().top-bar.offsetHeight-12,behavior:'instant'})
   return
  }
  if(e.target.closest('#close-tools')){
   if(body.classList.contains('tools-open'))closeShelf()
   else{
    preserve(()=>body.classList.remove('tools-pinned'))
    open.setAttribute('aria-expanded','false')
    ;(toolsTrigger.isConnected?toolsTrigger:open).focus({preventScroll:true})
   }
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
  showProgress('#book-count',read.size,readCount(book))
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
  const practiceButton=e.target.closest('.book-practice')
  if(practiceButton){
   activate(e.target.closest('article'))
   tab='sim'
   openTools(practiceButton)
   drawTools()
   tools.querySelector('[data-tab=sim]').focus({preventScroll:true})
  }
 }
 document.addEventListener('click',click)
 function show(s){
  const changed=item.chapter!==s.chapter
  item=s
  showPosition(item.label??'',item===intro?intro.title:item.concept.title)
  const star=$('#book-star')
  star.hidden=open.hidden=item===intro
  if(item===intro){
   body.classList.remove('tools-pinned')
   open.setAttribute('aria-expanded','false')
   tools.replaceChildren()
  }else{
   star.dataset.action='star:'+item.id
   star.setAttribute('aria-pressed',state.saved.includes(item.id))
   drawTools()
  }
  if(!nav.children.length)drawTree(initialOffset)
  else if(changed&&!input.value.trim())drawTree(chapterOffset(item.chapter))
  else if(changed)drawTree()
  else{
   nav.querySelector('[aria-current]')?.removeAttribute('aria-current')
   const a=nav.querySelector(`[data-section="${item.id}"]`)
   if(a){a.setAttribute('aria-current','page');if(!input.value.trim())revealCurrent()}
   updateHere()
  }
 }
 progress()
 show(item)
 function editMemo(){
  tab='memo'
  drawTools()
  openTools()
  const editor=tools.querySelector('textarea')
  editor.focus({preventScroll:true})
  editor.setSelectionRange(editor.value.length,editor.value.length)
 }
 return {show,editMemo,get tool(){return tab},stop(){
  $('.book-basics')?.close()
  resize.disconnect()
  narrow.removeEventListener('change',resizeTools)
  mobile.removeEventListener('change',layoutChanged)
  document.removeEventListener('click',click)
  tools.onclick=null
 }}
}

export function bookArticle(book,id,body){
 const item=book.byId.get(id), c=item.concept
 const {part,chapter,label}=item
 const custom=hasLab(id)
 const introduction=body.why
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
  <h2>학습 튜터에 적용하기</h2>${body.application}
  <p class="book-apply"><b>직접 해 보기</b>　${c.ex}</p>
  ${body.summary}${body.snippets}${body.workshop}
  <details class="extra" data-panel="references"><summary>참고 자료와 실습</summary>
    ${body.sources}
    <div class="row wrap top"><a class="btn" href="#read/${id}">개념 사전에서 보기 ${I('arrow',15)}</a>${body.extras}</div>
  </details>
  <div class="book-mark">${readButton(id)}</div>
  ${item===book.sections.at(-1)?'<footer><h2>교재의 마지막 절입니다</h2><a class="primary" href="#mine">학습 현황 보기</a></footer>':''}
 </article>`
}
