// JunyoungJung · 2026-12-14
import {esc} from './html.js'
import {codeBlock} from './code-block.js'
import {showFoundations,foundationEntries,forConcept,projectFoundations} from './foundations.js?v=7'
import {conceptMap} from './knowledge-map.js?v=8'
import {firstTutorLab,bindFirstTutorLab} from './first-tutor.js?v=8'
import {showEvidence} from './evidence.js?v=8'
import {retrievalExperiment,bindRetrievalExperiment} from './retrieval-lab.js'
import {vectorExperiment,bindVectorExperiment} from './vector-lab.js'
import {curriculum} from './curriculum.js?v=7'
import {navigation,rememberTab} from './navigation.js?v=7'
import {closeShelf,resizePanel} from './shelf.js'
import {scrollReader} from './scroll-reader.js'
import {makeBook,historyBook,bookLink,bookArticle,setupBook,rememberSection,intro,introArticle,bookTitle,resumeBook} from './book.js?v=7'
import {lectureRun} from './loop-demo.js?v=2'
import {course,prompts} from './course.js?v=8'
import {showCourse,continueLink,resume} from './guide.js?v=8'
import {studySession,captureReading,restoreReading} from './study.js?v=7'
import {flowExamples} from './flow-examples.js?v=7'
import {addLab,hasChapterLab,workshopFor} from './workshop.js?v=7'
import {addPartReview} from './part-review.js?v=7'
import {illustration,bindIllustration,figureIndex} from './figures.js?v=7'
import {modules as M,versions as V,steps,diagrams,issues} from './data.js?v=8'
import {loadConcepts,simulatorFor,sampleFor,sampleLinkFor} from './reading.js?v=8'
import {examples,observation,tuning} from './examples.js?v=8'
import {icon as I} from './icons.js?v=7'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
// 원고 형식이 달라진 개정판은 이전 정적 캐시와 구별한다.
const edition=new URL(import.meta.url).search
const [md,refs,details]=await Promise.all(['Handbook.md','references.md','DeepDive.md'].map(s=>fetch(s+edition).then(r=>r.text())))
const C=loadConcepts(md,details)
const book=makeBook(C)
const readingOrder=[intro,...book.sections]
const conceptFor=id=>book.byId.get(id)?.concept
for(const c of C){
 c.figure=figureIndex(c.id)
 c.search+=' '+c.figure.search
}
const R=[...refs.matchAll(/(\d+) \[(.+?)\]\((https:.+?)\)/g)].map(([,n,t,u])=>[+n-1,t,u])
const local=JSON.parse(localStorage.getItem('atlas1')||'{}')
const state={saved:[],notes:{},progress:{},tasks:{},runs:[],...local}
// 수업 단계를 바꿀 때 개념 메모나 저장한 실험을 다시 쓰지 않는다.
const guideProgress=JSON.parse(localStorage.getItem('atlasCourse1')||'{}')
function saveCourse(){
 try{localStorage.setItem('atlasCourse1',JSON.stringify(guideProgress))}
 catch{toast('수업 진도를 저장할 수 없습니다. 브라우저 저장 공간을 확인하세요.')}
}
function persist(){try{localStorage.setItem('atlas1',JSON.stringify(state));return true}catch{toast('브라우저 저장 공간이 부족합니다. 이전 실험을 정리하세요.')}}
let timer
function toast(s){$('#toast').textContent=s;$('#toast').className='show';clearTimeout(timer);timer=setTimeout(()=>$('#toast').className='',2600)}
const link=(hash,label,style='')=>`<a class="${style}" href="#${hash}">${label}</a>`
const btn=(action,label,style='',title='')=>`<button type="button" data-action="${action}" class="${style}" ${title?'aria-label="'+title+'" title="'+title+'"':''}>${label}</button>`
let page,arg,auth={},session='',step=-1,view='map',zoom=1,filter={q:'',p:'',m:'',v:'',s:''},lastModule='',currentSim=0
const D=$('#dialog'), main=$('#main')
const section=(title,sub)=>sub?`<h1>${title}</h1><p class="lead">${sub}</p>`:`<h1 class="section-title">${title}</h1>`
const tag=t=>`<span class="tag">${t}</span>`
const flow=str=>`<div class="flow">${str.split('>').map(x=>`<b>${x}</b>`).join(I('arrow',16))}</div>`
const groupIcon=i=>`<span class="tile" style="--tone:${M[i][3]}">${I(M[i][2],22)}</span>`
const pill=c=>link('read/'+c.id,c.name,'chip')
const glossary=i=>link('concept/'+i,'개념 사전 '+I('arrow',15),'btn')
const related=i=>R.filter(r=>r[0]===Math.min(i,9)).map(([,t,u])=>`<a class="source" href="${u}" target="_blank" rel="noopener noreferrer">${t} ${I('external',14)}</a>`).join('')
// FastAPI 서버가 허용하는 주소에서만 CLI 상태를 조회하고 질문을 전송한다.
const localCLI=location.origin==='http://127.0.0.1:8765'
const localGuide='<a class="textlink" href="https://github.com/Jimmy-Jung/TutorAtlas#playground" target="_blank" rel="noopener noreferrer">로컬 실습 방법 ↗</a>'
const status=k=>`<span class="dot ${auth[k]===true?'green':auth[k]===false?'off':''}"></span> ${k==='codex'?'Codex':'Claude'}`
async function connect(){
 if(!localCLI)return
 try{let r=await (await fetch('/api/status')).json();auth=r.connected;session=r.session}catch{auth={codex:false,claude:false}}
 showStatus()
}
function showStatus(){
 for(const k of ['codex','claude'])if($('#st'+k))$('#st'+k).innerHTML=status(k)
}
function workspaceHeader(){
 navigation(page,currentKey)
 $('#page-controls').innerHTML=btn('search',I('search',19),'icon','통합 검색')+btn('help',I('help',19),'icon mobile-help','사용 방법')
}
function modal(html,wide=false){
 D.className=wide?'wide':''
 D.innerHTML=btn('close',I('close',21),'icon x','닫기')+html
 if(!D.open)D.showModal()
 D.scrollTop=0
}
function search(){
 modal('<h2>통합 검색</h2><input id="q" aria-label="검색어" placeholder="예: 임베딩, Embedding, 벡터의 길이와 방향" autocomplete="off"><div id="results"></div>')
 const normalize=text=>text.normalize('NFC').toLowerCase()
 const entries=[]
 function add(titles,terms,destinations){
  entries.push({
   titles:titles.map(normalize),
   text:normalize([...titles,...terms].join(' ')),
   links:destinations.map(([path,label])=>link(path,tag(esc(label))+' '+esc(titles.join(' · ')),'result')).join('')
  })
 }
 for(const t of foundationEntries)add([t.title],[t.label],[[t.path,t.label]])
 course.forEach((c,i)=>add([c.name],[c.title,c.goal,c.scene],[['learn/'+i,'입문 수업']]))
 issues.forEach((r,i)=>add([r[0]],r,[['issue/'+i,'문제 해결']]))
 V.forEach((r,i)=>add(['V'+i+' '+r[0]],r,[['project/'+i,'실전 프로젝트']]))
 diagrams.forEach((r,i)=>add([r[0]],r,[['arch/'+i,'구조']]))
 add([intro.title],['교재 서문'],[['book/'+intro.id,'교재']])
 for(const {concept:c,label,chapter,question} of book.sections){
  add([c.title,c.name],[c.search,M[c.m][0],state.notes[c.id],chapter.title,label,question],
   [['book/'+c.id,'교재 '+label],['read/'+c.id,'개념 사전']])
 }
 const run=()=>{
  const q=normalize($('#q').value.trim())
  const rank=entry=>entry.titles.includes(q)?2:entry.titles.some(t=>t.includes(q))?1:0
  const hits=entries.filter(entry=>entry.text.includes(q)).sort((a,b)=>rank(b)-rank(a))
  $('#results').innerHTML=hits.slice(0,80).map(entry=>entry.links).join('')||'<p role="status">검색 결과가 없습니다. 검색어를 짧게 바꿔 보세요.</p>'
 }
 $('#q').oninput=run;$('#q').focus();run()
}
// 개념 사전과 동일한 영역 번호와 순서를 사용한다.
const folders = M.map((module,index)=>({
 index, module, concepts:C.filter(c=>c.m===index)
}))
const treeState={expanded:new Set(),query:'',selected:null}
const serial=(n,length=3)=>String(n+1).padStart(length,'0')
const treeKey=text=>text.normalize('NFC').toLowerCase().replace(/[\s·/.-]+/g,'')

function showFolders(canvas){
 canvas.className='directory'
 canvas.innerHTML=`<div class="directory-top">
  <div class="directory-name">${I('book',21)}<h2>개념 사전</h2><small id="totals" aria-live="polite"></small></div>
  <label class="directory-search">${I('search',17)}<input id="tree-search" type="search" aria-label="폴더 또는 개념 검색" placeholder="폴더 또는 개념 검색" value="${esc(treeState.query)}"></label>
  <div class="directory-actions"><button type="button" id="open-all">${I('plus',15)}전체 펼치기</button><button type="button" id="close-all">${I('minus',15)}전체 접기</button></div>
 </div><nav class="directory-tree" aria-label="개념 사전 폴더 구조"></nav>`
 const input=$('#tree-search'), tree=$('.directory-tree')
 const leaves=folder=>folder.concepts.map(c=>{
   const wasRead=treeState.selected===c.id
   const icon=state.progress[c.id]==='이해 완료'?'check':state.saved.includes(c.id)?'save':'file'
   return `<li><a href="#read/${c.id}" data-leaf="${c.id}" class="concept-file${wasRead?' recent':''}">
    ${I(icon,16)}<small>${serial(c.id)}</small>
    <span><b>${esc(c.name)}</b><span>${esc(c.title)}</span></span>${tag(c.p)}${I('chev',14)}
   </a></li>`
 }).join('')
 function display(){
   const q=treeKey(input.value)
   const visible=folders.map(f=>{
     const whole=!q||treeKey(f.module[0]+' '+f.module[1]).includes(q)
     const concepts=whole?f.concepts:f.concepts.filter(c=>treeKey(c.name+' '+c.title).includes(q)||serial(c.id)===q)
     return {...f,concepts}
   }).filter(f=>f.concepts.length)
   const count=visible.reduce((n,f)=>n+f.concepts.length,0)
   $('#totals').textContent=`${visible.length}개 폴더 · ${count}개 개념`
   tree.innerHTML=visible.map(f=>{
     const {index,module:m,concepts}=f
     return `<details class="folder" data-folder="${index}" style="--folder:${m[3]}" ${q||treeState.expanded.has(index)?'open':''}>
       <summary>${I('chev',16)}${I('folder',20)}<small>${serial(index,2)}</small>
       <b>${m[0]}</b><span>${m[1]}</span><em>${concepts.length}개</em></summary>
       <p class="folder-description">${esc(m[5])} ${btn('module:'+index,'영역 자세히 보기','textlink')}</p>
       <ul>${leaves(f)}</ul>
     </details>`
   }).join('')||`<div class="directory-empty">일치하는 폴더나 개념이 없습니다. <button type="button" class="textlink">검색 초기화</button></div>`
   const reset=tree.querySelector('.directory-empty button')
   if(reset)reset.onclick=()=>{input.value='';input.oninput();input.focus()}
   for(const el of tree.querySelectorAll('.folder')){
     el.ontoggle=()=>{
       if(!el.isConnected||q)return
       const id=Number(el.dataset.folder)
       if(el.open)treeState.expanded.add(id)
       else treeState.expanded.delete(id)
     }
   }
   $('#open-all').disabled=$('#close-all').disabled=!count
 }
 function revealStart(){
   if(canvas.getBoundingClientRect().top<0)canvas.scrollIntoView({block:'start'})
 }
 input.oninput=()=>{treeState.query=input.value;display();revealStart()}
 $('#open-all').onclick=()=>tree.querySelectorAll('details').forEach(el=>el.open=true)
 $('#close-all').onclick=()=>{
   tree.querySelectorAll('details').forEach(el=>el.open=false)
   revealStart()
 }
 tree.onclick=e=>{
   const leaf=e.target.closest('[data-leaf]')
   if(leaf&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){
     treeState.selected=Number(leaf.dataset.leaf)
     if(!treeKey(input.value))treeState.expanded=new Set([...tree.querySelectorAll('details[open]')].map(el=>Number(el.dataset.folder)))
   }
 }
 display()
}


history.scrollRestoration='manual'
let activeSession, currentKey, referenceFrom
function glossaryPreview(id){
 const c=conceptFor(id)
 modal(`<h2>${esc(c.title)}</h2><p class="purple">${esc(c.name)}</p><p>${esc(c.def)}</p><div class="callout">${esc(c.why)}</div><div class="row wrap">${btn('close','읽던 곳으로','primary')}${link('read/'+id,'개념 자세히 보기 '+I('arrow',15),'btn')}</div>`)
}
function learn(){
 showCourse({main,index:arg,record:guideProgress,save:saveCourse,conceptFor,glossary:glossaryPreview,projectCode:lesson})
}
// 교재의 본문 위치는 탭을 닫았다 돌아와도 이어 읽을 수 있게 보관한다.
let bookTimer,pager,workspace,evidenceStart,foundationOrigin
function textbook(){
 const start=arg===intro.id?intro:book.byId.get(arg)
 document.title=bookTitle(start)+' · Tutor Atlas'
 workspace=setupBook(book,start,{
  state,esc,reading:activeSession,preserve:fn=>pager.preserve(fn),activate:article=>pager.activate(article),
  saveNote(id,text){state.notes[id]=text;persist()},
  practice(c){
   const sim=simulatorFor(c.id),sample=sampleFor(c.id)
   return sim>=0?link('sim/'+sim,simNames[sim]+' 실험 열기','btn'):
    link('project/'+(sample>=0?sample:M[c.m][4]),'실전 프로젝트 열기','btn')
  }
 })
 pager=scrollReader({
  root:main,sections:readingOrder,start:readingOrder.indexOf(start),offset:activeSession.y,
  top:()=>$('#bar').offsetHeight,
  create:item=>item===intro?introArticle(book.sections[0]):reader(item.id),
  leave(node,item){
   const session=studySession('book/'+item.id)
   captureReading(node,session,session.y??0)
  },
  change(item){
   if(location.hash!=='#'+currentKey)return
   arg=item.id
   currentKey='book/'+arg
   activeSession=studySession(currentKey)
   history.replaceState(null,'','#'+currentKey)
   $('#workspace-rail [aria-current]').href=location.hash
   document.title=bookTitle(item)+' · Tutor Atlas'
   workspace.show(item)
   scheduleBookSave()
  }
 })
}
function saveBookView(){
 clearTimeout(bookTimer)
 if(!pager)return
 activeSession.tool=workspace.tool
 captureReading(main.querySelector('[data-book-id="'+arg+'"]'),activeSession,pager.offset())
 if(arg!==intro.id)rememberSection(arg,activeSession)
}
function scheduleBookSave(){
 if(page!=='book')return
 clearTimeout(bookTimer)
 bookTimer=setTimeout(saveBookView,160)
}
window.addEventListener('scroll',scheduleBookSave,{passive:true})
window.addEventListener('pagehide',saveBookView)
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveBookView()})
main.addEventListener('toggle',scheduleBookSave,true)
main.addEventListener('input',scheduleBookSave)
main.addEventListener('click',scheduleBookSave)
$('#toc-veil').onclick=closeShelf
matchMedia('(max-width:900px)').addEventListener('change',e=>{
 resizePanel($('#shelf'),$('#toc-toggle'),e.matches)
 if(page==='learn'&&!e.matches)$('#toc-list [aria-current]')?.scrollIntoView({block:'nearest'})
})
function render(){
 closeShelf()
 if(activeSession){
  rememberTab(currentKey)
  if(page==='book'){saveBookView();pager.stop();workspace.stop();pager=null;workspace=null}
  else captureReading(main,activeSession)
  if(page==='map'&&view==='map')Object.assign(activeSession,{zoom})
  if(page==='sim')activeSession.loop=loop
 }
 const from=currentKey

 lastModule=page;D.close()
 ;[page,arg]=location.hash.slice(1).split('/')
 if(page==='evidence'&&lastModule==='book')evidenceStart??=from
 if(page==='foundations'){
  // 관련 절에서 뒤로 온 경우에도 이 방문을 시작한 원래 절과 위치로 돌아간다.
  foundationOrigin=history.state?.foundationOrigin??(lastModule==='foundations'
   ?foundationOrigin:{key:from,y:activeSession?.y,panels:activeSession?.panels})
  history.replaceState({...history.state,foundationOrigin},'')
 }
 const pages={foundations:()=>showFoundations(main,arg,foundationOrigin.key,book,esc),book:textbook,evidence:()=>showEvidence(main,arg,{esc,codeSnippet,exampleBody,evidenceStart}),learn,map:atlas,concept:concepts,read:reader,project:projects,issue:trouble,arch:architecture,refs:references,mine:mine,lab:playground,sim:simulation,runs:historyPage}
 if(!Object.hasOwn(pages,page))page='book'
 document.body.classList.toggle('book-mode',page==='book')
 document.body.classList.toggle('has-shelf',page==='book'||page==='learn')
 if(page!=='book'){
  for(const el of $$('#shelf,#book-tools'))el.replaceChildren()
  document.body.classList.remove('focused','large-type')
 }
 if(page==='map'){
  view=arg==='folders'||arg==='list'?'folders':'map'
  if(arg==='list')history.replaceState(null,'','#map/folders')
 }
 const namedRoute=(page==='book'&&arg===intro.id)||(page==='foundations'&&arg&&/^[a-z][a-z0-9_-]*$/.test(arg))
 if(!namedRoute)arg=/^\d+$/.test(arg)?Number(arg):null
 if(page==='book'&&!namedRoute&&!book.byId.has(arg))arg=resumeBook(book).id
 if(page==='read'&&!book.byId.has(arg))arg=C[0].id
 if(page==='learn'&&!course[arg])arg=resume(guideProgress)
 currentKey=page==='map'&&view!=='map'?'map/'+view:page+(arg===null?'':'/'+arg)
 activeSession=studySession(page==='map'&&view==='map'?'map':currentKey)
 if(page==='book'&&arg===historyBook.last&&activeSession.y==null)Object.assign(activeSession,historyBook.view)
 const editMemo=page==='book'&&arg!==intro.id&&location.hash==='#'+currentKey+'/memo'
 if((page==='learn'||page==='book')&&location.hash!=='#'+currentKey)history.replaceState(null,'','#'+currentKey)
 if(['book','learn','read'].includes(lastModule)&&['project','lab','sim'].includes(page))referenceFrom=from
 else if(!['project','lab','sim'].includes(page))referenceFrom=null
 if(page==='map'&&view==='map'){
  activeSession.concept=book.byId.has(arg)?arg:activeSession.concept??historyBook.last??103
  if(!book.byId.has(activeSession.concept))activeSession.concept=103
 }
 zoom=page==='map'?activeSession.zoom??1:1
 workspaceHeader();pages[page]()
 if(referenceFrom)main.insertAdjacentHTML('afterbegin',link(referenceFrom,I('back',16)+'읽던 '+(referenceFrom.startsWith('learn')?'수업으로':referenceFrom.startsWith('book')?'교재로':'개념으로'),'textlink return-study'))
 if(page==='book'){
  if(editMemo)workspace.editMemo()
  saveBookView()
  return
 }
 restoreReading(main,activeSession)
 window.scrollTo(0,activeSession.y??0)
 if(page==='map'&&view==='folders'&&lastModule==='read'){
   const recent=$('.concept-file.recent')
   recent?.focus({preventScroll:true})
   recent?.scrollIntoView({block:'center'})
 }
}
function atlas(){
 main.innerHTML=`<div class="atlas-space">
   <div class="atlas-head"><h1>시스템 지식맵</h1>
   <div class="row wrap">${link('learn/0','입문 수업','textlink')}
   <div class="toggle">${btn('graph',I('layers',15)+'계층도',view==='map'?'sel':'')}${btn('folders',I('folder',16)+'폴더 구조',view==='folders'?'sel':'')}</div></div></div>
   <div id="concept-map"></div><div id="canvas"></div>
   <div class="map-bottom">${view==='folders'?link('concept','개념 사전 카드 보기 '+I('arrow',16),'textlink'):'<span>계층과 개념을 선택하면 관련 학습 자료가 열립니다.</span>'}${link('project/0','실전 프로젝트 '+I('arrow',16),'textlink')}</div>
  </div>`
 $$('.atlas-head .toggle button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('sel'))))
 if(view==='folders')draw()
 else conceptMap($('#concept-map'),book,activeSession,esc,draw,id=>{
  currentKey='map/'+id
  history.replaceState(null,'','#'+currentKey)
  $('#workspace-rail [aria-current]').href=location.hash
 })
}
const exchange=`<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="요청과 응답"><path d="M7 4v16m-4-4 4 4 4-4M17 20V4m-4 4 4-4 4 4"/></svg>`
const layerLink=(id,label)=>link('read/'+id,label,'term')
const areaLink=(m,label)=>btn('module:'+m,label,'term')
function draw(){
 const canvas=$('#canvas')
 if(view==='folders')return showFolders(canvas)
 const perspective=activeSession.perspective??0
 if(perspective>1)return canvas.replaceChildren()
 step=perspective===1?activeSession.step??0:-1
 canvas.className='layer-wrap'
 canvas.innerHTML=`<div id="trace"></div>
 <div class="layer-scroll"><div class="layer-board" style="--scale:${zoom}" role="group" aria-label="AI Tutor 서비스의 계층별 지식맵">
 <div class="layer sky" data-lane="app">
 <strong>${areaLink(7,'Application Layer')}</strong>
 <div class="sub">${areaLink(7,'iOS')} · ${areaLink(7,'Android')} · ${areaLink(7,'Web')}</div>
 <div>${layerLink(129,'채팅')} · ${layerLink(145,'음성')} · ${layerLink(132,'퀴즈')} · ${areaLink(8,'학습 화면')} · ${layerLink(136,'기기 제어')}</div></div>
 <div class="exchange">${exchange}</div>
 <div class="layer violet" data-lane="harness">
 <strong>${areaLink(6,'Agent Harness / Runtime')}</strong>
 <div class="sub" data-lane="backend">${areaLink(1,'AI 서비스의 실행 및 제어 계층')}</div>
 <div class="runtime-grid">
 ${areaLink(5,'Context Engineering') }${layerLink(103,'Agent Loop') }
 ${layerLink(104,'Tool Calling') }${layerLink(95,'Memory') }
 ${layerLink(110,'Workflow') }${layerLink(119,'Guardrails') }
 </div></div>
 <div class="exchange">${exchange}</div>
 <div class="twins">
 <div class="layer mint" data-lane="knowledge">
 <strong>${areaLink(4,'Knowledge &amp; Tools')}</strong>
 <div>${areaLink(4,'RAG')} · ${layerLink(69,'Vector DB')}</div>
 <div>${layerLink(21,'학습 DB')} · ${layerLink(16,'외부 API')} · ${layerLink(166,'채점기')}</div></div>
 <div class="layer sand" data-lane="serve">
 <strong>${areaLink(2,'Model Serving')}</strong>
 <div>${layerLink(30,'Inference Engine')}</div>
 <div>${layerLink(44,'API')} · ${layerLink(31,'GPU')} · ${layerLink(36,'Batching')}</div></div>
 <div class="exchange">${exchange}</div>
 <div class="layer sand" data-lane="llm">
 <strong>${areaLink(0,'LLM')}</strong>
 <div>${layerLink(45,'Base Model')} · ${areaLink(3,'Fine-tuned Model')}</div>
 <div class="sub">${layerLink(28,'모델 가중치')} · ${layerLink(11,'추론')}</div></div></div>
 <div class="layer cross" data-lane="all">
 <div>${areaLink(9,'Evaluation')} · ${areaLink(10,'Observability')} · ${btn('safety','Security','term')}</div>
 <div class="sub">모든 계층에 걸친 품질 평가 및 운영 관리</div></div>
 </div></div>
 <div class="layer-toolbar">${link('map/folders',I('folder',16)+M.length+'개 폴더 · '+C.length+'개 개념 '+I('chev',14),'directory-link')}<div class="row compact">${btn('minus',I('minus',16),'icon','축소')}<small>${Math.round(zoom*100)}%</small>${btn('plus',I('plus',16),'icon','확대')}${btn('fit',I('fit',16),'icon','크기 초기화')}</div></div>`
 updateTrace()
}
function updateTrace(){
 if(!$('#trace'))return
 $$('.layer-board .current').forEach(el=>el.classList.remove('current'))
 if(step>=0)$(`.layer-board [data-lane="${steps[step][1]}"]`)?.classList.add('current')
 const trace=$('#trace')
 if(step<0){trace.replaceChildren();return}
 if(!trace.childElementCount){
  trace.innerHTML=`<ol class="request-route" aria-label="질문부터 응답까지">${steps.map(([label],i)=>
   `<li>${btn('stage:'+i,`<small>${i+1}</small> ${label}`)}</li>`).join('')}</ol>
   <div class="request-detail" role="status" aria-label="현재 단계"></div>`
 }
 trace.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',i===step))
 trace.querySelector('.request-detail').textContent=steps[step][2]
}
function openModule(i){
 const m=M[i], concepts=C.filter(c=>c.m===i)
 modal(`<div class="row">${groupIcon(i)}<div><h2>${m[0]}</h2><small>${m[1]}</small></div></div><p>${m[5]}</p><div class="callout">${m[6]}</div><div class="row spread"><h3>핵심 개념 · ${concepts.length}</h3>${link('project/'+m[4], 'V'+m[4]+' 프로젝트 '+I('arrow',15),'textlink')}</div>${concepts.map(c=>link('read/'+c.id,tag(c.p)+c.name+I('chev',14),'result')).join('')}`)
}
function options(values,label){
 return `<option value="">${label}</option>`+values.map((a,i)=>`<option value="${Array.isArray(a)?i:a}">${Array.isArray(a)?a[0]:a}</option>`).join('')
}
const levels=['미학습','학습 중','이해 완료','복습 필요']
function concepts(){
 filter=activeSession.filters??{q:'',m:arg!==null&&M[arg]?String(arg):'',v:'',s:'',p:''}
 activeSession.filters=filter
 main.innerHTML=section('개념 사전')+`<div class="filters"><input id="fq" placeholder="개념 또는 사례 검색"><select id="fm" aria-label="기술 영역">${options(M,'전체 영역')}</select><select id="fp" aria-label="중요도">${options(['P0','P1','P2','P3'],'중요도')}</select><select id="fv" aria-label="버전">${options(V.map((a,i)=>['V'+i]),'전 단계')}</select><select id="fs" aria-label="학습 상태">${options(levels,'학습 상태')}</select>${btn('reset','초기화','textlink')}</div><div id="list"></div>`
 for(const key in filter){
 let el=$('#f'+key);el.value=filter[key]
 el.oninput=()=>{filter[key]=el.value;list()}
 }
 list()
}
function cards(rows){return rows.map(c=>link('read/'+c.id,`<div class="row">${groupIcon(c.m)}<div class="grow"><small>${esc(c.title)}　${state.progress[c.id]||''}</small><h3>${c.name}</h3></div>${state.saved.includes(c.id)?I('save'):''}${tag(c.p)}</div><p>${c.def}</p><div class="case-title">${c.figure.interactive?'<span>'+I('lab',15)+' 실험</span>':''}${esc(c.figure.title)}${I('chev',14)}</div>`,'panel card')).join('')||'<p>표시할 개념이 없습니다.</p>'}
function filteredConcepts(){
 const {q,m,p,v,s}=filter
 return C.filter(c=>(m===''||c.m==m)&&(!p||c.p===p)&&(v===''||V[v][7].includes(c.m))&&(!s||(state.progress[c.id]||levels[0])===s)&&c.search.includes(q.trim().toLowerCase()))
}
function list(){
 const rows=filteredConcepts()
 activeSession.sequence=rows.map(c=>c.id)
 $('#list').innerHTML=`<p>${rows.length}개 개념</p><div class="grid2">${cards(rows)}</div>`
}
function readingSummary(c,paragraphs){
 const examples=flowExamples[c.id]
 const steps=c.route.map((label,i)=>{
  const [icon,example]=examples[i]
  return `<li>${I(icon,22)}<div><b>${esc(label)}</b><small>${esc(example)}</small></div>${i===c.route.length-1?'':I('arrow',19)}</li>`
 })
 const exercise=(key,label,[question,answer])=>`<details data-panel="${key}">
  <summary><div><b>${label}</b>${esc(question)}</div><span>해설 ${I('chev',16)}</span></summary>
  ${paragraphs(answer)}</details>`
 return `<div class="thought">
  <ol class="reading-flow" aria-label="처리 흐름">${steps.join('')}</ol>
  ${exercise('answer','개념 확인',c.check)}
  ${c.prediction?exercise('prediction','결과 예측',c.prediction):''}
 </div>`
}
function bindReadingExperiment(id,root,session){
 addLab(root,id)
 if(id===70)bindVectorExperiment(root,session)
 if(id===75)bindRetrievalExperiment(root,session,esc)
}
function reader(sectionId=arg){
 const c=conceptFor(sectionId),m=M[c.m],id=c.id
 const sequence=activeSession.sequence?.includes(id)?activeSession.sequence:C.map(c=>c.id)
 const position=sequence.indexOf(id)
 const adjacent=(offset,label)=>{
  const target=conceptFor(sequence[position+offset])
  return target?link('read/'+target.id,`<span><small>${label}</small><b>${esc(target.title)}</b></span>`,'btn'):''
 }
 const unit=course.findIndex(unit=>unit.ids.includes(id))
 const iss=issues.findIndex(a=>a[3].split('|').some(v=>c.name.includes(v)))
 const sim=simulatorFor(id)
 const {stage:sample=-1,variant}=sampleLinkFor(id)??{}
 const lessonLinks=curriculum[id]
 const study=lessonLinks?.project??(sample>=0?sample:m[4])
 const sourceLinks=c.sources.map(([name,url])=>`<a class="source" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${I('link',16)}${esc(name)}${I('external',15)}</a>`).join('')
 const example=variant?{observation,tuning}[variant]:examples[sample]
 const snippets=sample>=0?`<details class="inline-sample" data-panel="sample"><summary>${I('terminal',16)} ${example[2]} · ${example[0]}</summary>${exampleBody(sample,undefined,example)}</details>`:''
 const paragraphs=text=>esc(text).split(/\n\n+/).map(t=>`<p>${t}</p>`).join('')
 const foundation=lessonLinks?.foundation
 const basics=forConcept(id).map(t=>`<details class="extra foundation" data-panel="foundation-${t.id}"><summary>기초 설명 · ${esc(t.title)}</summary>
  ${t.body.split(/\n\n+/).map(part=>part.startsWith('## ')?`<h3>${esc(part.slice(3))}</h3>`:paragraphs(part)).join('')}
  ${lessonLinks?.prerequisites.length?`<div class="row wrap">선수 지식 ${lessonLinks.prerequisites.map(i=>pill(conceptFor(i))).join('')}</div>`:''}
  ${t.domain==='math'?'<p>그림의 입력을 바꾸며 계산을 확인해 보세요.</p>':''}${link('foundations/'+t.id,'기초 지식맵에서 이어 보기','textlink')}</details>`).join('')
 const how=id===70?vectorExperiment()+basics+paragraphs(c.how)+`
  <h3>같은 계산을 Python으로 확인하기</h3>
  ${codeSnippet(70,'vectors.py · Python 3',foundation.code)}`
  :paragraphs(c.how)+basics+(id===75?retrievalExperiment(esc):'')
 const searchLab=[67,73,74].includes(id)?link('book/75','광합성 근거 찾기 · 검색 실험','btn'):''
 const summary=readingSummary(c,paragraphs)
 const workshop=workshopFor(book.byId.get(id))
 const back=activeSession.from
 const returnLink=back?link(back,I('back',16)+(back.startsWith('book')?'교재로 돌아가기':back.startsWith('learn')?'수업으로 돌아가기':back==='map/folders'?'폴더 구조로 돌아가기':back.startsWith('map')?'지식맵으로 돌아가기':'이전 자료로 돌아가기'),'textlink'):''
 const star=btn('star:'+id,I('save',16)+(state.saved.includes(id)?'저장됨':'북마크'),state.saved.includes(id)?'btn active':'btn')
 const words=c.peerIDs.map(i=>btn('word:'+i,esc(conceptFor(i).title)+I('plus',13),'term-tip')).join('')
 const note=`<textarea id="note" aria-label="개념 메모" placeholder="헷갈리는 점과 실험 결과를 적어 두세요. 이 브라우저에 자동 저장됩니다.">${esc(state.notes[id]||'')}</textarea>`
 if(page==='book'){
  const extras=link('map/'+id,'지식맵에서 보기','btn')+link('project/'+study,'V'+study+' 프로젝트','btn')+
   (sim>=0?link('sim/'+sim,simNames[sim]+' 실험','btn'):'')+
   (unit>=0?link('learn/'+unit,'입문 수업 · '+course[unit].name,'btn'):'')+
   btn('ask:'+id,'이 개념으로 질문하기','btn')
  const template=document.createElement('template')
  template.innerHTML=bookArticle(book,id,{words,extras,summary,snippets,workshop,sources:sourceLinks,
   why:paragraphs(c.why),how,application:paragraphs(c.application)+searchLab})
  const article=template.content.firstElementChild
  const session=studySession('book/'+id)
  bindReadingExperiment(id,article,session)
  addPartReview(article,book.byId.get(id),session)
  restoreReading(article,session)
  return article
 }else{
 main.innerHTML=`<article class="reading" data-read-id="${id}">
 <div class="row spread wrap">${returnLink||(view==='folders'&&treeState.selected===id?link('map/folders',I('back',16)+'폴더 구조로 돌아가기','textlink'):link('concept',I('back',16)+'개념 사전','textlink'))}
  <div class="row wrap">${back==='book/'+id?'':link('book/'+id,I('book',15)+'교재에서 읽기','textlink')}${link('map/'+id,'지식맵에서 보기','textlink')}${star}</div>
 </div>
 <div class="row eyebrow-line">${groupIcon(c.m)} ${m[0]} ${tag(c.p)}<small>${sequence.length<C.length?'선택 목록 ':''}${position+1} / ${sequence.length}</small></div>
 <div class="row spread"><h1>${esc(c.name)}</h1><button class="textlink contents" data-action="contents" aria-haspopup="dialog">${I('menu',16)}목차</button></div>
 <div class="local-title">${esc(c.title)}</div>
 <section class="reason"><h2>왜 필요한가</h2>${paragraphs(c.why)}</section>
 <p class="definition">${esc(c.def)}</p>
 <section class="principle"><h2>동작 원리</h2>${how}</section>
 ${illustration(id,0)}
 <section class="worked"><h2>${I('cap',21)} 학습 튜터에 적용하기</h2>${paragraphs(c.application)}${searchLab}<div class="apply"><b>적용할 때</b> ${esc(c.ex)}</div></section>
 ${summary}${snippets}${workshop}
 <div class="row wrap top">${btn('ask:'+id,I('spark')+'이 개념으로 질문하기','primary')}${sim>=0?link('sim/'+sim,I('lab',16)+simNames[sim]+' 실험','btn'):''}${link('project/'+study,'V'+study+' 프로젝트 '+I('arrow',14),'btn')}</div>
 <section class="learning"><h2>학습 기록</h2><div class="row wrap">${levels.map(l=>btn('level:'+l,l,l=== (state.progress[id]||levels[0])?'active btn':'btn')).join('')}</div>${note}</section>
 ${unit>=0?link('learn/'+unit,I('cap',17)+'수업에서 단계별로 보기 · '+course[unit].name,'textlink'):''}
 <div class="word-list"><b>${I('book',16)} 관련 개념</b>${words}</div>
 <details class="extra"><summary>심화 자료</summary>
 ${iss>=0?link('issue/'+iss,I('help')+issues[iss][0],'quick top'):''}
 ${sourceLinks}
 </details>
 <div class="article-nav">${adjacent(-1,'← 이전 개념')}${adjacent(1,'다음 개념 →')}</div></article>`
 }
 bindReadingExperiment(id,main,activeSession)
 bindIllustration(id)
 $('#note').oninput=e=>{state.notes[id]=e.target.value;persist()}
}

function codeSnippet(i,label,code,language='python'){
 return `<div class="snippet"><div class="row spread wrap"><b>${esc(label)}</b>${btn('snippet:'+i,I('copy',15)+'복사')}</div>${codeBlock(code,language)}</div>`
}
function practiceGuide(folder,label='실습 안내'){
 return `<a class="textlink" href="https://github.com/Jimmy-Jung/TutorAtlas/blob/main/practice/${esc(folder)}/README.md" target="_blank" rel="noopener noreferrer">${label}</a>`
}
function exampleBody(i,command,example=examples[i]){
 const [,why,lang,source,after]=example
 const snippet=(label,code,language)=>codeSnippet(i,label,code,language)
 if(typeof source==='string')return `<p>${why}</p>${snippet(lang,source)}<p>${after}</p>`
 const {folder,starter,test,solution}=source
 const file=(label,item,open=false)=>{
  const language=item.name.endsWith('.js')?'JavaScript':'Python'
  return `<details class="practice-file" data-panel="practice-${esc(item.name)}" ${open?'open':''}><summary>${label} · ${esc(item.name)}</summary>${snippet('V'+i+' · '+language,item.code,language.toLowerCase())}</details>`
 }
 return `<p>${why}</p>
  ${command?`<p>내려받은 저장소의 <code>practice/${esc(folder)}/README.md</code>에서 실행 방법을 확인하세요.</p>`:`
  <p>저장소의 ${practiceGuide(folder)}(<code>practice/${esc(folder)}/README.md</code>)에서 실행 방법을 확인하세요. ${i===7?'로컬 CPU에서 실행하며 모델 다운로드나 로그인이 필요 없습니다.':'가상 모델은 로그인 없이 사용할 수 있습니다.'}</p>`}
  ${file('시작 코드',starter,true)}
  ${file('테스트 코드',test)}
  <p>이 폴더에서 다음 명령으로 실패한 테스트를 확인하고 시작 코드를 수정하세요.</p>
  ${snippet('시작 코드 테스트',command??source.command,'bash')}
  <details class="practice-file" data-panel="practice-explanation"><summary>해설</summary><p>${after}</p></details>
  ${file('모범 구현',solution)}
  ${source.decoder?file('모델 코드',source.decoder):''}
  ${source.server?file('서버 코드',source.server):''}
  ${source.screen?file('웹 화면 코드',source.screen):''}`
}
function lesson(i,example=examples[i]){
 return `<section class="panel roomy top"><div class="eyebrow">LAB NOTE · V${i}</div><h2>${example[0]}</h2>
 ${i===2?`<p>V1에 저장한 답변부터 확인하세요. 검색 조건을 바꿔 본 뒤 아래 코드를 수정하고 같은 조건으로 평가해 보세요.</p>
 <div class="row wrap">${link('evidence/0','V1 답변 확인','btn')}${link('evidence/2','검색 실험','btn')}${link('evidence/4','검색과 인용 평가','btn')}</div>`:''}
 ${exampleBody(i,undefined,example)}</section>`
}
function choose(){
 return `<details class="panel"><summary>프롬프트, RAG, 도구 호출, 파인튜닝은 언제 쓸까요?</summary>
 <p>학생이 “방금 그 과정을 교재와 함께 설명해 줘”라고 할 때 어떤 실패가 나타나는지부터 살펴보세요. 한 번에 한 조건만 바꾸고 같은 문항으로 비교합니다.</p>
 <div class="grid2">${[['프롬프트 · V0','설명을 부탁해도 퀴즈만 낸다','허용할 행동과 반례를 입력에 추가합니다. 비용은 낮지만 지시가 항상 지켜지지는 않습니다.'],['RAG · V2','구판의 쪽수를 인용한다','최신 교재의 승인된 문단을 찾아 전달합니다. 검색 실패와 잘못된 인용은 따로 측정합니다.'],['도구 호출 · V3','지금 듣는 부분을 알지 못한다','수강 권한을 확인하고 재생 위치의 자막을 요청합니다. 실행기는 조회 결과를 모델에 돌려줍니다.'],['파인튜닝 · V7','충분한 예시를 줘도 힌트 습관이 흔들린다','검수한 예시로 응답 패턴을 학습합니다. 재학습과 회귀 검증 비용이 들고 최신 사실은 별도 관리합니다.']].map(([title,q,desc])=>`<div class="callout"><b>${title}</b><p>${q}</p>${desc}</div>`).join('')}</div></details>`
}
function projects(){
 const i=V[arg]?arg:0,v=V[i]
 const experiment=activeSession.experiment??={}
 const version=j=>'V'+j+(V[j][4].split('|').every((_,a)=>state.tasks[j+'-'+a])?' ✓':'')
 main.innerHTML=section('실전 프로젝트','핵심 과정 V0~V6에서 광합성 강의 튜터를 만들고 검증합니다. V7 모델 최적화와 V4 서버에 모바일 앱을 연결하는 실습은 선택할 수 있는 심화 과정입니다.')+
 `${link('learn/'+course.findIndex(c=>c.v===i),I('cap')+'V'+i+' 수업부터 살펴보기','textlink return-study')}<div class="versions">${V.map((_,j)=>link('project/'+j,version(j),j===i?'active':'')).join('')}</div><section class="panel roomy"><h2>${v[0]}</h2><p>${v[1]}</p>${flow(v[2])}<small>기술 스택　${v[3]}</small>
 ${i===4?`<p>웹에서 답변을 이어 받은 뒤 같은 서버에 앱을 연결해 보세요.</p>
 <div class="row wrap">${practiceGuide('mobile/swift','Swift 심화 실습')}${practiceGuide('mobile/kotlin','Kotlin 심화 실습')}</div>`:''}
 <h3>${i?'이번 단계에서 추가할 기능':'첫 실험'} </h3>${v[4].split('|').map((x,j)=>`<label class="task"><input type="checkbox" data-task="${i}-${j}" ${state.tasks[i+'-'+j]?'checked':''}>${x}</label>`).join('')}
 <div class="callout"><b>완료 기준</b><br>${v[5]}</div><b>막히는 지점</b><p>${v[6]}</p><div class="row wrap">${i<2?'<small>아래 브라우저 실험은 계정 없이 진행합니다. Playground는 선택 실습입니다.</small>':''}${btn('example:'+i,I('play',15)+'예제로 실습하기',i<2?'btn':'primary')}${v[7].map(n=>link('concept/'+n,M[n][0],'chip')).join('')}</div></section>${i<2?firstTutorLab(i,experiment,flow):''}${projectFoundations([i],esc)}${lesson(i)}${i===6?lesson(i,observation):i===7?lesson(i,tuning):''}
 ${i===0?'<p class="callout">다음 문제 · 앱이 두 번째 답을 받기 전에 연결이 끊겼습니다. V1에서는 같은 시도를 다시 보내도 대화를 한 번만 저장해 봅니다.</p>':''}
 ${i===1?'<p class="callout">다음 문제 · GET /turns에서 답을 찾았지만 citations가 비어 있습니다. V2에서는 뿌리와 잎에 관한 두 주장을 교재의 어느 문단과 대조할까요?</p>':''}
 ${choose()}<div class="row spread top">${i>0?link('project/'+(i-1),'← 이전 단계','btn'):'<span></span>'}${i<7?link('project/'+(i+1),'다음 단계 →','btn'):link('mine','학습 현황','btn')}</div>`
 if(i<2)bindFirstTutorLab(main,i,experiment)
 $$('[data-task]').forEach(e=>e.onchange=()=>{state.tasks[e.dataset.task]=e.checked;persist();$('.versions .active').textContent=version(i)})
}
function catalog(rows,label,detail){
 let i=rows[arg]?arg:0
 main.innerHTML=section(label)+`<div class="split"><div class="menu">${rows.map((r,j)=>link(page+'/'+j,r[0],i===j?'on':'')).join('')}</div><div class="panel roomy"><h2>${rows[i][0]}</h2>${detail(rows[i],i)}</div></div>`
}
function trouble(){
 catalog(issues,'문제 해결',([,cause,fix,topics,v])=>{
 const items=topics.split('|').map(t=>C.find(c=>c.name.includes(t)))
 return `<h3>가능한 원인</h3><p>${cause}</p><div class="callout">${fix}</div><h3>먼저 확인할 개념</h3>${items.slice(0,2).map(pill).join(' ')}<h3>더 깊게 살펴보기</h3>${items.slice(2).map(pill).join(' ')}<div class="top">${link('project/'+v,'V'+v+' · '+V[v][0]+I('arrow',15),'textlink')}</div>`})
}
function architecture(){
 catalog(diagrams,'아키텍처',([,path,desc,m],i)=>`<div class="diagram">${path.split('>').map((x,j)=>`<div>${tag(String(j+1).padStart(2,'0'))} ${x}</div>`).join(I('arrow',19))}</div><p>${desc}</p><div class="row wrap">${glossary(m)}${[4,9,10].includes(i)?link('sim/3','루프 실습','btn'):btn('module:'+m,M[m][0],'btn')}</div>`)
}
function references(){
 main.innerHTML=section('참고 자료',`공식 문서와 원 논문을 영역별로 모았습니다. ${R.length}개 자료 · 2026년 12월 14일 확인.`)+`<div class="grid2">${M.slice(0,10).map((m,i)=>`<section class="panel"><div class="row">${groupIcon(i)}<b>${i===9?'평가와 운영':m[0]}</b></div>${related(i)}</section>`).join('')}</div>`
}
function mine(){
 const completed=C.filter(c=>state.progress[c.id]===levels[2]).length
 const reviews=C.filter(c=>[levels[1],levels[3]].includes(state.progress[c.id]))
 const projectRows=V.map((v,i)=>{
  const total=v[4].split('|').length
  const done=Array.from({length:total},(_,j)=>state.tasks[i+'-'+j]).filter(Boolean).length
  return link('project/'+i,`<span class="tag">V${i}</span><b>${v[0]}</b><small>${done} / ${total}</small>${I('chev',14)}`,'record-row')
 }).join('')
 const records=[]
 for(const {id,label,concept} of book.sections){
  const note=state.notes[id],bookmark=state.saved.includes(id)
  if(!note&&!bookmark)continue
  const row=(action,preview='')=>`<span class="tag">${label}</span>
   <div class="grow"><b>${esc(concept.title)}</b>${preview}</div><small>${action}</small>${I('chev',14)}`
  if(bookmark)records.push(link('book/'+id,row('북마크 읽기'),'record-row'))
  if(note)records.push(link('book/'+id+'/memo',row('메모 편집',`<p>${esc(note)}</p>`),'record-row'))
 }
 main.innerHTML=section('나의 학습','이 브라우저에 저장한 학습 진도와 메모를 확인하고 이어서 읽을 수 있습니다.')+
  bookLink(book)+continueLink(guideProgress)+
  link('concept',`${I('library',22)}<span><b>개념 사전</b>　${completed} / ${C.length}개 이해 완료</span><small>${Math.round(completed/C.length*100)}%</small>${I('arrow')}`,'guide-resume')+
  `<div class="grid2 record-columns">
    <section><h2>북마크와 메모 <small>${records.length}</small></h2>${records.join('')||'<p>교재에서 북마크를 누르거나 메모를 남기면 여기에 표시됩니다.</p>'}</section>
    <section><h2>프로젝트 진도</h2>${projectRows}</section>
   </div>`+
  (reviews.length?`<h2 class="top">학습 중 · 복습 필요</h2><div class="grid2">${cards(reviews)}</div>`:'')
}
const simNames=['토큰 샘플링','문맥 예산','검색과 RRF','Agent Loop','숙련도 추정']
const sims=[
 ['온도에 따라 다음 단어 후보의 확률이 어떻게 달라질까요?',[['Temperature',1,20,8],['Top-k',1,4,4]],([t,k])=>{
 const nums=[3,2.6,1.9,.4].map((v,i)=>i<k?Math.exp((v-3)*10/t):0),sum=nums.reduce((a,b)=>a+b)
 return ['뿌리','먼저','이제','다음'].map((l,i)=>bar(l,nums[i]/sum)).join('')+`<p>점수 [3, 2.6, 1.9, 0.4]를 온도 ${t/10}로 나누고 상위 ${k}개에 softmax를 적용했습니다. 온도를 낮추면 가장 높은 후보가 두드러집니다.</p>`
 },0],
 ['8,192 토큰 안에서 대화와 교재, 출력 공간을 배분해 보세요.',[['지시문',0,2000,800],['대화 이력',0,6000,3200],['교재 문단',0,6000,2400],['도구 정의',0,2000,600],['출력 예약',0,3000,1000]],nums=>{
 let total=nums.reduce((a,b)=>a+b)
 return bar('예산 사용률',total/8192)+`<h2>${total.toLocaleString()} / 8,192</h2><p>${total>8192?'예산을 '+(total-8192)+' 토큰 초과했습니다. 오래된 대화를 요약하거나 낮은 순위의 문단부터 제거하세요.':(8192-total)+' 토큰이 남았습니다. 질문과 자막이 잘리지 않았는지 확인하세요.'}</p>`
 },5],
 ['“뿌리로 흡수한 물은 광합성에 어떻게 쓰일까?”에 필요한 두 문단을 정합니다. 두 검색 순위를 결합하고 상위 K개의 정밀도와 재현율을 계산합니다.',[['RRF 상수',1,80,10],['상위 K개',1,4,2]],([c,k])=>{
 const docs=[['광합성의 원료',1,3,true],['잎의 모양',2,0,false],['뿌리의 흡수',3,1,true],['줄기의 구조',0,2,false]].map(([n,a,b,t])=>[n,a,b,t,(a?1/(a+c):0)+(b?1/(b+c):0)]).sort((a,b)=>b[4]-a[4])
 let hit=docs.slice(0,k).filter(r=>r[3]).length
 return docs.map(([n,a,b,t,s],j)=>`<div class="result ${j<k?'purple':''}"><b>${j+1}. ${n} ${t?'✓':''}</b><small>어휘 ${a||'–'} · 벡터 ${b||'–'}</small> ${s.toFixed(4)}</div>`).join('')+`<p>관련 문서 ✓ 2개 · Precision@${k} = ${(hit/k).toFixed(2)} · Recall@${k} = ${(hit/2).toFixed(2)}</p>목록별로 1 / (${c} + 순위)를 더합니다. 후보에 없으면 0입니다. 동일 점수는 입력 순서를 유지합니다.`
 },4],
 ['모델의 제안을 앱이 검증하고 결과를 돌려주는 과정을 한 단계씩 따라갑니다.',[['모델 호출 한도',1,3,3]],([n])=>{
 const log=['학생이 “방금 그 과정을 교재와 함께 설명해 줘”라고 묻습니다.',
  ...lectureRun(n).steps.map(([label,text])=>label+' · '+text)]
 return log.slice(0,loop+1).map((l,i)=>`<div class="result">${tag(i+1)} ${l}</div>`).join('')+`<div class="row top">${btn('restart','처음부터','btn')}${loop<log.length-1?btn('advance','다음 단계 →','primary'):tag('실행 종료')}</div>`
 },6],
 ['추측과 실수 가능성을 반영해 한 번의 관측 뒤 숙련 확률을 갱신합니다.',[['사전 숙련도 %',1,99,40],['추측률 %',1,49,20],['실수율 %',1,49,10],['학습 전이율 %',0,50,15]],nums=>{
 let [p,g,s,t]=nums.map(x=>x/100)
 return bar('관측 전',p)+[true,false].map(ok=>{let a=p*(ok?1-s:s),b=(1-p)*(ok?g:1-g),post=a/(a+b);return bar(ok?'정답 후':'오답 후',post+(1-post)*t)}).join('')+'<p>망각이 없는 기본 BKT 예시입니다. 베이즈 규칙으로 관측 후 숙련 확률 q를 구한 다음 q + (1 − q) × 학습 전이율을 계산합니다. 한 문항으로 실력을 단정하지 마세요.</p>'
 },8]]
let loop=0
function bar(l,n){return `<div class="meter"><b>${l}</b><progress value="${Math.min(1,n)}" max="1"></progress><b class="${n>1?'error':'purple'}">${(100*n).toFixed(1)}%</b></div>`}
function simulation(){
 loop=activeSession.loop??0;currentSim=sims[arg]?arg:0
 const [label,inputs,run,m]=sims[currentSim]
 main.innerHTML=section('시뮬레이터','가상의 입력값으로 원리를 실험합니다. 외부 모델을 호출하지 않습니다.')+`<div class="row wrap">${simNames.map((n,i)=>link('sim/'+i,n,i===currentSim?'btn active':'btn')).join('')}</div><div class="panel roomy top"><h2>${simNames[currentSim]}</h2><p>${label}</p><div class="split"><div>${inputs.map(([l,min,max,v],i)=>`<label class="range"><span class="row spread">${l}<b></b></span><input type="range" value="${activeSession.values?.[i]??v}" min="${min}" max="${max}" step="${max>100?50:1}"></label>`).join('')}${glossary(m)}</div><div id="output"></div></div></div>`
 if(currentSim===3){
  const failures=link('book/103','자막 누락과 중간 취소 실험','btn')
  const retry=hasChapterLab(113)?link('book/113','재시도와 기한 실험','btn'):''
  main.querySelector('.panel.roomy').insertAdjacentHTML('beforeend',`<div class="row wrap top">${failures}${retry}</div>`)
 }
 if(currentSim===2){
  main.querySelector('.panel.roomy').insertAdjacentHTML('beforebegin',retrievalExperiment(esc))
  bindRetrievalExperiment(main,activeSession,esc)
 }
 const draw=()=>$('#output').innerHTML=run($$('.range input').map((e,i)=>{e.previousElementSibling.lastChild.textContent=currentSim===0&&i===0?e.value/10:e.value;return +e.value}))
 $$('.range input').forEach(e=>e.oninput=()=>{loop=0;activeSession.values=$$('.range input').map(el=>+el.value);draw()});draw()
 $('#output').onclick=e=>{const a=e.target.closest('button')?.dataset.action;if(a==='advance'||a==='restart'){loop=a==='advance'?loop+1:0;draw()}}
}


const instruction=prompts[0]
const providers=['codex','claude']
const draft={instructions:instruction,question:V[0][8],selected:['codex'],version:0}
let run=null,busy=false,abort=null
function example(i){
 Object.assign(draft,{instructions:i===0?instruction:'AI 학습 튜터 개발 실습입니다. 주어진 요청을 충실히 따르고 한국어로 간결하게 답해 줘.',question:V[i][8],version:i})
 if(!busy)run=null
 if(page==='lab')playground();else location.hash='lab'
}
function practiceLabel(result){
 const i=prompts.indexOf(result.instructions)
 return result.version===0&&i!==-1?[' · A 짧은 답변',' · B 비교와 확인'][i]:''
}
function playground(){
 const controls=localCLI?`<div class="row wrap">${providers.map(k=>`<label class="btn"><input type="checkbox" value="${k}" name="provider" ${draft.selected.includes(k)?'checked':''}><span id="st${k}">${status(k)}</span></label>`).join('')}
 <button class="textlink" data-action="connections">연결 확인</button></div>`:tag('온라인 · 프롬프트 연습')
 const hint=localCLI?'같은 모델로 A를 실행해 결과를 저장한 뒤 B를 선택하세요. 지시문만 바뀝니다.':'A와 B를 번갈아 눌러 같은 질문에 어떤 지시문을 쓰는지 비교하세요.'
 main.innerHTML=section('Playground')+
 `<section class="panel roomy"><div class="row spread wrap">${controls}
 <select id="example" aria-label="실습 예제"><option value="">실습 예제 선택</option>${V.map((x,i)=>`<option value="${i}">V${i} · ${x[0]}</option>`).join('')}</select></div>
 ${draft.version===0?`<div class="v0-choices"><button class="btn" data-prompt="0">A · 짧은 답변</button><button class="btn" data-prompt="1">B · 비교와 확인</button></div><small>${hint}</small>`:''}
 <label>지시문<textarea id="instructions" maxlength="3000">${esc(draft.instructions)}</textarea></label>
 <label>질문 · 참고 문맥<textarea id="question" maxlength="6500">${esc(draft.question)}</textarea></label>
 ${localCLI?`<div class="row spread wrap"><small>선택한 외부 서비스로 두 입력란이 전송되며 구독 한도가 사용됩니다.<br>실제 학생 정보, 비밀 키, 권한 없는 교재는 입력하지 마세요.</small><div id="runner"></div></div></section>
 <div id="answers"></div><details><summary>인증과 측정 방식</summary><p>입력은 CLI에 하나의 프롬프트로 전달합니다. Codex는 완료된 메시지를, Claude는 사용 가능한 텍스트 조각을 보여 줍니다. 시간에는 CLI 시작과 인증 확인이 포함됩니다. 표시한 토큰 수는 CLI가 보고한 출력 값입니다. 구독 요금과 실시간 토큰 속도는 추산하지 않습니다. 중단해도 제공자 측에서 이미 처리한 사용량은 남을 수 있습니다.</p></details>`:
 `<div class="row spread wrap">
   <small>입력 내용은 외부로 전송되지 않습니다.</small>
   ${btn('copy-prompt',I('copy',16)+'프롬프트 복사','primary')}
  </div></section>
  <p>실제 AI 응답 비교와 실험 저장은 로컬 앱에서 이용하세요. ${localGuide}</p>
  ${link('sim/3','시뮬레이터에서 자막과 교재 조회 과정 살펴보기','btn')}`}`
 $('#example').value=draft.version??''
 $('#example').onchange=e=>{if(e.target.value!=='')example(+e.target.value)}
 const highlight=()=>$$('[data-prompt]').forEach(b=>b.setAttribute('aria-pressed',draft.instructions===prompts[b.dataset.prompt]))
 for(const key of ['instructions','question'])$('#'+key).oninput=e=>{draft[key]=e.target.value;highlight()}
 $$('[data-prompt]').forEach(b=>b.onclick=()=>{
  if(busy)return
  $('#instructions').value=draft.instructions=prompts[b.dataset.prompt]
  highlight()
 })
 highlight()
 $$('[name=provider]').forEach(el=>el.onchange=()=>draft.selected=$$('[name=provider]:checked').map(e=>e.value))
 showResults()
}
function formatted(text){
 // HTML을 먼저 이스케이프하고 필요한 표현만 사용한다.
 return esc(text).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>')
   .replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/\\\(([^\\\n]+)\\\)/g,'<var>$1</var>')
}
function results(r){
 // 저장된 실험은 실행 당시 평가 문항과 함께 읽는다.
 const criteria=r.criteria??['수학적으로 정확함','정답 노출 없음','한 단계 힌트 제공']
 return `<div class="grid${r.selected.length}">${r.selected.map(k=>{
 let a=r.answers[k]
 return `<section class="panel"><div class="row spread"><b>${k==='codex'?'Codex':'Claude'}</b>${a.text?btn('copy:'+k,I('copy',16),'icon','응답 복사'):''}</div>
 <small class="${a.failed?'error':''}">${esc(a.info)}</small><div class="answer">${formatted(a.text)}</div>
 ${a.done?`<div class="review"><b>직접 평가</b>${criteria.map((x,i)=>`<label><input type="checkbox" data-grade="${k}:${i}" ${a.grade[i]?'checked':''}>${esc(x)}</label>`).join('')}</div>`:''}</section>`
 }).join('')}</div>`
}
function comparePrompts(current){
 const i=prompts.indexOf(current.instructions)
 if(busy||current.version!==0||i<0)return ''
 return current.selected.map(provider=>{
  if(!current.answers[provider].done)return ''
  const other=state.runs.find(r=>r.version===0&&r.instructions===prompts[1-i]&&
   r.question===current.question&&r.answers[provider]?.done)
  if(!other)return ''
  const pair=i===0?[current,other]:[other,current]
  return `<section class="prompt-pair"><h2>${provider==='codex'?'Codex':'Claude'} · 지시문 비교</h2>
   <p>같은 질문에 대한 이번 응답과 저장한 최근 비교 응답입니다. 두 역할을 구분했는지, 학생의 이해를 어떻게 확인하는지 살펴보세요.</p>
   <div class="grid2">${pair.map((r,n)=>`<div class="panel"><b>${n?'B · 비교와 확인':'A · 짧은 답변'}</b>
    <p>${esc(r.instructions)}</p><small>${r===current?'이번 응답':esc(r.date)}</small>
    <div class="answer">${formatted(r.answers[provider].text)}</div></div>`).join('')}</div></section>`
 }).join('')
}
function showResults(){
 if(!localCLI||page!=='lab')return
 $('#runner').innerHTML=busy?btn('cancel','실행 중단','btn'):btn('run',I('play',15)+(draft.selected.length===2?'두 모델 실행':'실행하기'),'primary')
 $$('#main textarea,#main select,#main [name=provider],#main [data-prompt]').forEach(e=>e.disabled=busy)
 $('#answers').innerHTML=run?`<div class="row spread top"><h2>실행 결과${practiceLabel(run)}</h2>${!busy&&run.selected.some(k=>run.answers[k].done)?btn('keep',I('save',16)+'실험 저장','btn'):''}</div><details><summary>실행에 사용한 입력</summary><p class="answer">${esc(run.instructions+'\n'+run.question)}</p></details>${results(run)}${comparePrompts(run)}`:''
 $$('[data-grade]').forEach(e=>e.onchange=()=>{let [k,i]=e.dataset.grade.split(':');run.answers[k].grade[i]=e.checked})
}
async function execute(){
 if(!localCLI||busy)return
 if(!draft.question.trim()||!draft.selected.length)return toast('모델을 선택하고 질문을 입력하세요.')
 if(!session||draft.selected.some(k=>!auth[k])){await connect();if(draft.selected.some(k=>!auth[k]))return connections()}
 busy=true;abort=new AbortController()
 const criteria=draft.version===0&&draft.question===V[0][8]
  ?['흡수와 합성을 정확히 구분함','학생의 의문에 답함','이해를 확인할 질문을 제시함']
  :['내용이 정확함','요청한 형식과 목적에 맞음','근거와 가정을 구분함']
 run={...structuredClone(draft),criteria,date:new Date().toLocaleString('ko-KR'),id:Date.now(),answers:{}}
 for(const k of run.selected)run.answers[k]={info:'연결 중…',text:'',grade:[]}
 showResults()
 const prompt=[run.instructions,run.question].filter(Boolean).join('\n\n')
 await Promise.all(run.selected.map(async k=>{
 let a=run.answers[k]
 try{
 const response=await fetch('/api/run',{method:'POST',signal:abort.signal,headers:{'Content-Type':'application/json','X-Atlas':session},body:JSON.stringify({provider:k,prompt})})
 if(!response.ok)throw Error(({403:'세션이 만료되었습니다. 새로고침하세요.',409:'이미 실행 중입니다. 잠시 후 다시 시도하세요.',422:'입력 길이를 확인하세요.'})[response.status]||'요청 실패')
 let buf=''
 for await(const s of response.body.pipeThrough(new TextDecoderStream())){
 buf+=s;let rows=buf.split('\n');buf=rows.pop()
 for(const l of rows.filter(Boolean)){
 const e=JSON.parse(l)
 if(e.type==='status')a.info=e.value==='Starting'?'로그인 확인 중…':e.value
 if(e.type==='delta')a.text+=e.value
 if(e.type==='answer')a.text=e.value
 if(e.type==='error')throw Error(e.value)
 if(e.type==='done'){a.done=true;a.info='완료 · '+(e.ms/1000).toFixed(1)+'초'+(Number.isFinite(e.tokens)?' · 출력 '+e.tokens+' tokens':'')}
 }
 showResults()
 }
 if(!a.done)throw Error('완료 전에 연결이 끊겼습니다.')
 }catch(e){a.failed=true;a.info=abort.signal.aborted?'중단됨':e.message}
 showResults()
 }))
 busy=false;showResults()
}
function historyPage(){
 if(!localCLI){
  main.innerHTML=section('실험 기록')+`<section class="panel roomy">
   <h2>실험 기록은 로컬 앱에서 확인할 수 있습니다.</h2>
   <p>모델 응답과 평가 결과는 실험을 저장한 브라우저의 로컬 앱에만 남습니다. ${localGuide}</p>
   ${link('mine','나의 학습 보기','btn')}</section>`
  return
 }
 main.innerHTML=section('실험 기록','직접 저장한 질문과 응답, 평가 결과입니다. 이 브라우저에서만 확인할 수 있습니다.')+
 (state.runs.length?state.runs.map((r,j)=>`<details class="panel"><summary>${esc(r.date)}${practiceLabel(r)} · ${esc(r.question.slice(0,46))}</summary><p class="answer">${esc(r.instructions+'\n\n'+r.question)}</p>${results(r)}<div class="row top">${btn('restore:'+j,'다시 열기','primary') }${btn('delete:'+j,'기록 삭제','btn')}</div></details>`).join(''):`<div class="panel empty">${I('history',32)}<h3>저장한 실험이 없습니다.</h3>${link('lab','첫 실험 시작하기','primary')}</div>`)
 $$('#main input').forEach(e=>e.disabled=true)
 $$('#main [data-action^="copy"]').forEach(e=>e.remove())
}
function connections(){
 modal(`<h2>로컬 CLI 연결</h2><p>이 Mac에서 로그인한 공식 CLI를 실행합니다. 새 인증이 필요하면 터미널에서 직접 로그인하세요.</p>${providers.map(k=>`<div class="result">${status(k)} <small>${auth[k]?'로그인 확인됨':k==='codex'?'codex login':'claude auth login'}</small></div>`).join('')}<p>도구와 외부 연동을 제한한 일회성 텍스트 실습입니다. 웹앱에서 계정 토큰을 읽거나 보관하지 않습니다.</p>${btn('refresh','연결 다시 확인','btn')}`)
}
document.addEventListener('change',e=>{if(e.target.name==='provider')showResults()})
document.addEventListener('click',async e=>{
 const a=e.target.closest('a')
 if(page==='foundations'&&a?.matches('.return-study')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
  const {key,y,panels}=foundationOrigin
  Object.assign(studySession(key.startsWith('map/')&&key!=='map/folders'?'map':key),{y,panels})
 }
 if(a?.hasAttribute('data-evidence-return')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)evidenceStart=undefined
 if(a?.closest('#workspace-rail')){
  if(a.hasAttribute('aria-current')&&!e.metaKey&&!e.ctrlKey)e.preventDefault()
  return
 }
 if(a?.closest('#workspace-pages')&&a.hasAttribute('aria-current')&&page!=='read'&&page!=='foundations'&&!e.metaKey&&!e.ctrlKey){
  e.preventDefault()
  return
 }
 if(page==='book'&&a?.hash?.startsWith('#book/')&&!e.metaKey&&!e.ctrlKey){
  if(a.hash===location.hash){
   e.preventDefault()
   D.close()
   closeShelf()
   pager.jump()
   return
  }
  // 목차 선택은 절의 시작으로, 뒤로가기는 읽던 위치로 돌아간다.
  studySession(a.hash.slice(1)).y=0
 }
 if(a?.hash?.startsWith('#read/')&&!e.ctrlKey&&!e.metaKey){
  const dest=studySession(a.hash.slice(1))
  const returning=a.closest('.return-study')||a.hash.slice(1)===activeSession.from
  if(!returning){
   const inList=a.closest('#list,.article-nav')
   dest.sequence=inList?activeSession.sequence:null
   dest.from=a.closest('.article-nav')?activeSession.from:
    page==='book'||page==='learn'||page==='map'||page==='read'?currentKey:null
  }
 }
 if(a?.hash&&a.origin===location.origin){D.close();if(a.hash===location.hash){e.preventDefault();render()}}
 if(e.target===D&&!(e.clientX>D.getBoundingClientRect().left&&e.clientX<D.getBoundingClientRect().right&&e.clientY>D.getBoundingClientRect().top&&e.clientY<D.getBoundingClientRect().bottom))D.close()
 const b=e.target.closest('[data-action]');if(!b)return
 const [cmd,v]=b.dataset.action.split(':'),i=Number(v)
 switch(cmd){
 case 'contents':{
  const sections=[['reason','왜 필요한가'],['principle','동작 원리'],['visual','그림'],['worked','학습 튜터에 적용하기'],['thought','이해 확인'],['learning','학습 기록'],['extra','심화 자료']]
  modal('<h2>본문 목차</h2><nav class="contents-links">'+sections.map(([key,label])=>btn('jump:'+key,label+I('chev',16),'result')).join('')+'</nav>')
  break
 }
 case 'jump':{
  D.close()
  const target=main.querySelector('.'+v)
  if(v==='extra')target.open=true
  target.tabIndex=-1
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'start'})
  break
 }
 case 'word':glossaryPreview(i);break
 case 'close':D.close();break
 case 'search':search();break
 case 'connections':connections();break
 case 'refresh':b.textContent='확인 중…';await connect();if(D.open)connections();break
 case 'help':modal(`<h2>Tutor Atlas 사용법</h2><p>교재 읽기에서는 ${book.sections.length}개 절을 순서대로 읽습니다. 목차에서 원하는 절을 고르거나 마지막으로 읽던 곳에서 계속하세요. 입문 수업은 12개 사례로 전체 흐름을 먼저 익힙니다. 원리와 실험 조건을 바꿔 보고 확인 문제를 맞히면 해당 수업이 완료됩니다.</p>${continueLink(guideProgress)}<p>지식맵의 폴더 구조에서 개념 사전 전체를 펼치거나 검색할 수 있습니다. 계층도에서 요청 순서를 살펴보고 관심 영역을 누르세요. ⌘ K로 기술 용어와 증상을 찾을 수 있습니다.</p><div class="callout">P0 · 시작 전 필수<br>P1 · 구현하며 학습<br>P2 · 목적 파악<br>P3 · 필요할 때 심화</div><p>시뮬레이터는 예시 값으로 작동합니다. ${localCLI?'Playground의 실행 버튼을 누르면 선택한 CLI에 입력을 보냅니다.':'온라인 Playground에서는 프롬프트를 작성하고 복사할 수 있습니다. 모델 실행은 로컬 앱에서 지원합니다.'} 진도와 메모는 이 브라우저에 저장됩니다.</p><p>JunyoungJung · 2026-12-14</p>${link('project/0','V0부터 시작하기','primary')}`);break
 case 'safety':modal(`<h2>Security · 보안</h2><p>학생의 요청이 들어와 기록으로 남을 때까지 각 단계의 권한과 데이터 범위를 확인합니다.</p>${[19,120,121,139,192,193,194].map(id=>link('read/'+id,conceptFor(id).name+' · '+conceptFor(id).title+I('chev',14),'result')).join('')}`);break
 case 'module':openModule(i);break
 case 'folders':case 'graph':{
   const next=cmd==='graph'?'map':cmd
   if(next!==view)location.hash=next==='map'?'map':'map/'+next
   break
 }
 case 'stage':activeSession.step=step=i;updateTrace();break
 case 'fit':case 'plus':case 'minus':zoom=cmd==='fit'?1:Math.min(1.6,Math.max(.8,Math.round((zoom+(cmd==='plus'?.1:-.1))*10)/10));draw();break
 case 'reset':studySession('concept').filters=null;arg=null;if(location.hash!=='#concept')location.hash='concept';else concepts();break
 case 'star':state.saved=state.saved.includes(i)?state.saved.filter(x=>x!==i):[...state.saved,i];persist()
  b.setAttribute('aria-pressed',state.saved.includes(i))
  if(page!=='book'){
   b.classList.toggle('active',state.saved.includes(i))
   b.innerHTML=I('save',16)+(state.saved.includes(i)?'저장됨':'북마크')
  }
  break
 case 'level':state.progress[arg]=v;persist();$$('[data-action^="level:"]').forEach(el=>el.classList.toggle('active',el===b));break
 case 'example':if(busy)return toast('실행이 끝난 뒤 예제를 바꿀 수 있습니다.');example(i);break
 case 'ask':if(busy)return toast('실행이 끝난 뒤 질문을 바꿀 수 있습니다.');draft.instructions='iOS 개발자에게 한국어로 설명하는 AI Engineering 학습 멘토입니다.';draft.question=`${conceptFor(i).name} 개념을 Swift 개발 경험에 연결해 설명하고 강의와 교재를 활용하는 AI 학습 튜터에 적용할 작은 실험을 제안해 줘.\n\n학습 자료\n${conceptFor(i).def}\n${conceptFor(i).why}\n${conceptFor(i).how}\n${conceptFor(i).application}\n${conceptFor(i).ex}`;draft.version=null;run=null;location.hash='lab';break
 case 'copy-prompt':
  try{
   await navigator.clipboard.writeText([draft.instructions,draft.question].filter(Boolean).join('\n\n'))
   toast('프롬프트를 복사했습니다.')
  }catch{toast('지시문과 질문을 직접 선택해 복사하세요.')}
  break
 case 'run':execute();break
 case 'cancel':abort?.abort();break
 case 'snippet':try{await navigator.clipboard.writeText(b.closest('.snippet').querySelector('code').textContent);toast('예시를 복사했습니다.')}catch{toast('코드를 선택해 복사해 주세요.')}break
 case 'copy':try{await navigator.clipboard.writeText(run.answers[v].text);toast('응답을 복사했습니다.')}catch{toast('응답을 선택해 복사해 주세요.')}break
 case 'keep':state.runs=[structuredClone(run),...state.runs.filter(r=>r.id!==run.id)];if(persist())toast('실험 기록에 저장했습니다.');break
 case 'restore':if(busy)return toast('현재 실험을 마친 뒤 열어 주세요.');run=structuredClone(state.runs[i]);for(const k of Object.keys(draft))draft[k]=structuredClone(run[k]);location.hash='lab';break
 case 'delete':if(confirm('이 실험 기록을 삭제할까요?')){state.runs.splice(i,1);persist();historyPage()}break
 }
})
window.addEventListener('hashchange',render)
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}
 if(e.key==='Escape'&&!$('dialog[open]'))closeShelf()
})
render()
connect()

