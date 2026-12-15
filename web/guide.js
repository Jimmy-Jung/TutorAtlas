// JunyoungJung · 2026-12-14
import {course} from './course.js?v=8'
import {setupShelf,showPosition,showProgress} from './shelf.js'
import {icon} from './icons.js?v=7'

const number = n => String(n + 1).padStart(2, '0')
const passed = (record,i) => record[i]?.completed ?? (record[i]?.answer === course[i].quiz[1])
const lessonRecord = (record,i) => record[i]??={step:0,variant:0}

export function recordAnswer(record,index,answer) {
 const local=lessonRecord(record,index)
 // 이전 기록에는 answer만 있으므로 새 답으로 덮기 전에 완료 여부를 확인한다.
 local.completed=passed(record,index) || answer===course[index].quiz[1]
 local.answer=answer
}

const count = record => course.filter((_,i)=>passed(record,i)).length
export function resume(record) {
 const i = record.last ?? 0
 if (!passed(record,i)) return i
 const next = course.findIndex((_,n)=>n>i&&!passed(record,n))
 return next<0 ? Math.max(0,course.findIndex((_,n)=>!passed(record,n))) : next
}

const courseCount=done=>`${course.length}개 수업 중 ${done}개 완료`

export function continueLink(record) {
 const i=resume(record), done=count(record)
 return `<a class="guide-resume" href="#learn/${i}">${icon('cap',23)}<span><b>${done===course.length?'전체 복습':record.last==null?'첫 수업 시작하기':'이어서 학습하기'}</b>　${number(i)}. ${course[i].name}</span><small>${courseCount(done)}</small>${icon('arrow')}</a>`
}

function courseOutline(record,index) {
 const reveal=()=>nav.querySelector('[aria-current]').scrollIntoView({block:'nearest'})
 const nav=setupShelf({
  label:'수업',reveal,
  footer:`<b id="course-count"></b>
   <progress aria-label="완료한 수업" max="${course.length}"></progress>`
 })
 showPosition(number(index),course[index].name)
 return ()=>{
  const done=count(record)
  showProgress('#course-count',done,courseCount(done))
  nav.innerHTML=`<div class="toc-part toc-sections">${course.map((c,i)=>`<a href="#learn/${i}" ${i===index?'aria-current="step"':''}>
   <small>${passed(record,i)?icon('check',14)+'<span class="sr-only">완료</span>':number(i)}</small>
   <span>${c.name}</span><small>V${c.v}</small></a>`).join('')}</div>`
  reveal()
 }
}

function tiles(values) {
 return `<div class="guide-tiles">${values.map(value=>`<span>${value}</span>`).join('')}</div>`
}

function diagram(index,step,example) {
 if(index===0 && step<2) {
  const ids=['17','92','301']
  return `<div class="piece-table">${['광','합성','은'].map((s,i)=>`<div><b>${s}</b>${step?`<small>↓</small><code>${ids[i]}</code>`:''}</div>`).join('')}</div>`
 }
 if(index===1&&step===1) return '<div class="mix"><span>뿌리 위치 20%</span><span>물 위치 80%</span></div>'
 return example.includes(' → ')?`<div class="chain">${example.split(' → ').map(v=>`<b>${v}</b>`).join(icon('arrow',17))}</div>`:`<strong>${example}</strong>`
}

export function showCourse({main,index,record,save,conceptFor,glossary,projectCode}) {
 if(!course[index]) index=resume(record)
 const c=course[index]
 const local=lessonRecord(record,index)
 if(record.last==null || !passed(record,index)) record.last=index
 save()
 const [question,correct,...answers]=c.quiz
 const next=index+1
 const words=c.ids.map(id=>`<button type="button" class="term-tip" data-word="${id}">${conceptFor(id).title} ${icon('plus',13)}</button>`).join('')
 const stepButtons=c.steps.map(([name],n)=>`<button data-step="${n}"><span>${n+1}</span>${name}</button>`).join('')
 main.innerHTML=`<div class="guide">
 <article>
  <div class="eyebrow"><i></i>AI 튜터 만들기　/　${number(index)}　·　${c.name}</div>
  <h1>${c.title}</h1><p class="lead">${c.goal}</p>
  <div class="student"><span>학생</span><div><strong>${c.scene}</strong><p>${c.context}</p></div></div>
  <div class="word-list"><b>${icon('book',16)} 용어 보기</b>${words}</div>
  <section class="walk"><div class="walk-tabs" role="group" aria-label="원리 설명">${stepButtons}</div>
   <div aria-live="polite" id="walk-body"></div>
   <div class="row spread"><small id="step-count"></small><button class="textlink" id="step-next"></button></div>
  </section>
  <section class="try" id="try"><div class="guide-label">${icon('lab')} 비교 실험 <small>예시 데이터 · 외부 전송 없음</small></div>
   <h2>${c.try}</h2>
   <div class="row wrap variants">${c.variants.map(([label],n)=>`<button class="btn" data-variant="${n}">${label}</button>`).join('')}</div>
   <div id="custom-trial"></div>
   <div id="compare" aria-live="polite"></div>
  </section>
  <section class="test"><div class="guide-label">${icon('help')} 이해 확인</div>
   <h2>${question}</h2>
   ${answers.slice(0,2).map((label,n)=>`<button data-answer="${n}"><span>${n?'B':'A'}</span>${label}</button>`).join('')}
   <div id="feedback" role="status"></div>
  </section>
  <details class="extend"><summary>더 실습하기 · V${c.v} 프로젝트와 연결</summary>
   <div class="row wrap top"><a href="#project/${c.v}" class="btn">V${c.v} 프로젝트 ${icon('arrow',15)}</a>
   ${c.sim!=null?`<a href="#sim/${c.sim}" class="btn">${icon('lab',15)} 시뮬레이터</a>`:''}
   ${index===3?'<button class="btn" data-action="example:0">Playground에서 A와 B 비교</button>':''}</div>
   ${index>=3?projectCode(c.v):c.ids.map(i=>`<a class="source" href="#read/${i}">${conceptFor(i).name} 자세히 읽기 ${icon('arrow',15)}</a>`).join('')}
  </details>
  <footer class="guide-footer">${index?`<a href="#learn/${index-1}" class="textlink">${icon('back',16)} 이전 수업</a>`:'<span></span>'}
   <a class="primary" id="guide-next"></a></footer>
 </article></div>`
 const updateOutline=courseOutline(record,index)
 const find=s=>main.querySelector(s)
 const controls=(attr,value)=>main.querySelectorAll('[data-'+attr+']').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset[attr])===value))
 function walk(){
  const [,example,explanation]=c.steps[local.step]
  controls('step',local.step)
  find('#walk-body').innerHTML=`<div class="lesson-art">${diagram(index,local.step,example)}</div><p>${explanation}</p>`
  find('#step-count').textContent=`원리 ${local.step+1} / ${c.steps.length}`
  find('#step-next').innerHTML=(c.steps[local.step+1]?.[0]??'비교 실험으로')+icon('arrow',16)
 }
 const sliders=c.ranges||[]
 find('#custom-trial').innerHTML=sliders.map(([name,min,max,step])=>
  `<label>${name}<output></output><input type="range" aria-label="${name}" min="${min}" max="${max}" step="${step}"></label>`
 ).join('')
 const inputs=[...main.querySelectorAll('#custom-trial input')]
 inputs.forEach(el=>el.oninput=()=>{
  local.values=inputs.map(input=>Number(input.value))
  compare()
 })
 inputs.forEach(el=>el.onchange=save)
 function compare(){
  const variant=c.variants[local.variant]??c.variants[0]
  const nums=sliders.length?(local.values??variant.slice(1)).map(Number):[]
  const selected=sliders.length?c.variants.findIndex(row=>nums.every((n,i)=>n===row[i+1])):local.variant
  controls('variant',selected)
  inputs.forEach((input,i)=>{
   input.value=nums[i]
   input.previousElementSibling.textContent=nums[i]+sliders[i][4]
  })
  const [values,result,reason]=c.calculate?c.calculate(...nums):variant.slice(1)
  find('#compare').innerHTML=tiles(values)+`<strong>${result}</strong><p>${reason}</p>`
 }
 function assess(){
  const answer=local.answer, ok=answer===correct
  controls('answer',answer)
  find('#feedback').innerHTML=answer==null?'<small>답을 고르면 해설을 볼 수 있습니다.</small>':`<p class="${ok?'right':'again'}"><b>${ok?'정답입니다. 수업을 완료했습니다.':'다시 생각해 보세요.'}</b> ${answers[2+answer]}</p>`
  updateOutline()
  const target=find('#guide-next')
  const pending=course.findIndex((_,i)=>!passed(record,i))
  const destination=course[next]?next:pending
  target.href=destination<0?'#mine':'#learn/'+destination
  target.innerHTML=(destination<0?'학습 현황 보기':(destination===next?'다음 수업':'미완료 수업')+' · '+course[destination].name)+icon('arrow',16)
  if(destination===index){target.href='#learn/'+index;target.textContent='이해 확인으로 돌아가기'}
 }
 function change(key,value){
  if(key==='variant') delete local.values
  if(key==='answer') recordAnswer(record,index,value)
  else local[key]=value
  save()
  if(key==='step') walk()
  else if(key==='variant') compare()
  else assess()
 }
 main.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>glossary(+b.dataset.word))
 for(const key of ['step','variant','answer']){
  main.querySelectorAll('[data-'+key+']').forEach(b=>b.onclick=()=>change(key,+b.dataset[key]))
 }
 find('#step-next').onclick=()=>{
  if(local.step+1<c.steps.length) change('step',local.step+1)
  else {find('[data-variant]').focus({preventScroll:true});find('#try').scrollIntoView({block:'start'})}
 }
 find('#guide-next').onclick=e=>{
  if(e.currentTarget.hash==='#learn/'+index){e.preventDefault();e.stopPropagation();find('[data-answer]').focus()}
 }
 walk();compare();assess()
}
