// JunyoungJung · 2026-12-15
import {lesson} from './retrieval-data.js'

const embed=text=>lesson.concepts.map(group=>Number(group.some(word=>text.includes(word))))
const descending=key=>(a,b)=>b[key]-a[key]||(a.id<b.id?-1:a.id>b.id?1:0)
const reciprocal=(k,rank)=>rank===null?0:1/(k+rank)

export function retrieve(k,limit){
 const {question,terms,pages}=lesson
 const embedding=embed(question)
 const rows=pages.flatMap(page=>page.text.split('\n\n').map((text,index)=>{
  const vector=embed(text)
  const dot=vector.reduce((sum,n,i)=>sum+n*embedding[i],0)
  const norm=Math.hypot(...embedding)*Math.hypot(...vector)
  const matches=terms.filter(word=>question.includes(word)&&text.includes(word))
  return {id:page.page+'-'+(index+1),text,embedding:vector,matches,lexical:matches.length,
   dot,norm,semantic:norm?Math.min(1,dot/norm):0,lexicalRank:null,semanticRank:null,rrf:0}
 }))
 for(const method of ['lexical','semantic']){
  rows.sort(descending(method)).forEach((row,i)=>{
   if(row[method]>0)row[method+'Rank']=i+1
   row.rrf+=reciprocal(k,row[method+'Rank'])
  })
 }
 rows.sort(descending('rrf'))
 const selected=rows.filter(row=>row.rrf>0).slice(0,limit).map(row=>row.id)
 // 기대 문단은 순위 결정을 마친 뒤 채점에만 쓴다.
 const hits=selected.filter(id=>lesson.expected.includes(id)).length
 return {embedding,rows,selected,hits,precision:selected.length?hits/selected.length:0,recall:hits/lesson.expected.length}
}

export function compareRanks(k,bRank){
 const a=reciprocal(k,1)+reciprocal(k,null)
 const b=2*reciprocal(k,bRank)
 return {a,b,winner:a===b?'동점':a>b?'A 우세':'B 우세'}
}

const vector=values=>'['+values.join(', ')+']'
const rankText=n=>n===null?'미등장':n+'위'
const fraction=(k,n)=>n===null?'0':`1/(${k} + ${n})`
const score=n=>n.toFixed(6)
const percent=n=>Number((n*100).toFixed(1))+'%'

export function localSearch({k=60,limit=2}={}){
 const query=new URLSearchParams({k,limit})
 return `<a class="btn" target="_blank" rel="noopener noreferrer" href="http://127.0.0.1:8002/experiments?${query}">같은 조건으로 V2 검색</a>`
}

export function retrievalExperiment(esc){
 const {embedding,rows}=retrieve(60,2)
 return `<div class="retrieval-lab" role="region" aria-label="광합성 근거 찾기">
  <h3>광합성 근거 찾기</h3>
  <p>“${esc(lesson.question)}”</p>
  <h4>1. 질문을 다섯 숫자로 바꾸기</h4>
  <p>각 묶음에서 표현 하나라도 찾으면 1을 적는다. 질문의 임베딩은 <b>${vector(embedding)}</b>이다.</p>
  <ol>${lesson.concepts.map((group,i)=>`<li>${esc(group.join(' · '))} → <b>${embedding[i]}</b></li>`).join('')}</ol>
  <h4>2. 같은 문단을 두 번 채점하기</h4>
  <p>어휘 점수는 질문과 문단에 공통으로 나온 등록 어휘의 수다. 의미 점수는 두 벡터의 내적을 길이의 곱으로 나눈 값이다. <a href="#read/70">벡터 비교 기준</a>에서 계산을 연습할 수 있다.</p>
  <p>${esc(lesson.title)} ${esc(lesson.edition)}에서 12-1은 12쪽 첫 문단이다. 동점이면 문단 ID 순으로 줄을 세운다. 점수가 0인 문단은 해당 목록에 넣지 않는다.</p>
  <div class="retrieval-passages">${rows.map(r=>`<div>
    <b>${esc(r.id)}</b>　${vector(r.embedding)}
    <p>${esc(r.text)}</p>
    어휘 ${r.lexical}점 · ${rankText(r.lexicalRank)} (${esc(r.matches.join(', ')||'일치 없음')})<br>
    의미 ${score(r.semantic)} · ${rankText(r.semanticRank)}<br>
    <small>${r.norm?`내적 ${r.dot} ÷ 길이의 곱 ${score(r.norm)}`:'길이가 0이라 비교를 건너뛴다.'}</small>
   </div>`).join('')}</div>
  <h4>3. 순위를 합쳐 인용 후보 고르기</h4>
  <p>한 문단만 돌려주면 뿌리와 잎을 모두 설명할 수 있을까? k를 그대로 두고 K만 바꿔 보자.</p>
  <div class="retrieval-controls">
   <label>RRF 상수 k<select name="k"><option>1</option><option>2</option><option>60</option></select></label>
   <label>반환 문서 수 K<select name="limit">${rows.map((_,i)=>`<option>${i+1}</option>`).join('')}</select></label>
  </div>
  <div role="region" aria-label="결합 점수" class="retrieval-scores"></div>
  <div role="status"></div>
  <p>V2 서버를 8002번 포트에서 실행했다면 아래 링크를 열어 보자. 현재 상수 k와 반환 수 K를 적용한 결과가 새 탭에 열린다. 후보의 id와 rrf를 위 점수와 대조하자.</p>
  <div class="retrieval-local"></div>
  <p>기대 문단은 ${esc(lesson.expected.join(', '))}이다. 정밀도는 돌려준 문단 중 필요한 문단의 비율이고, 재현율은 필요한 문단 중 찾아낸 비율이다. 둘 다 100%여도 각 주장에 맞는 문단을 인용했는지는 따로 검사한다.</p>
  <h4>4. 가상 순위로 역전 조건 찾기</h4>
  <p>위 교재와 별개의 두 후보를 비교한다. A는 어휘 1위이고 의미 목록에는 없어 0점을 더한다. B는 두 목록에 모두 나온다. k를 키우면 두 번 등장한 B가 언제 앞설까?</p>
  <div class="retrieval-controls">
   <label>두 목록에서 B의 순위<select name="bRank"><option value="4">각각 4위</option><option value="2">각각 2위</option></select></label>
   <label>같은 상수 k<select name="compareK"><option>1</option><option>2</option><option>60</option></select></label>
  </div>
  <div class="retrieval-comparison" aria-live="polite"></div>
  <p>두 실험의 k는 함께 바뀐다. 동점이면 점수의 우열은 없다. 한 건만 반환할 때는 ID가 앞선 A부터 고른다. B를 각각 2위로 올리고 같은 상수 세 가지로 다시 비교해 보자.</p>
  <button type="button" class="btn">처음 조건으로</button>
 </div>`
}

export function bindRetrievalExperiment(article,session,esc){
 const lab=article.querySelector('.retrieval-lab')
 const controls=Object.fromEntries([...lab.querySelectorAll('select')].map(el=>[el.name,el]))
 const initial={k:60,limit:2,bRank:4}
 function draw(){
  const {k,limit,bRank}=session.experiment
  controls.compareK.value=k
  const {rows,selected,hits,precision,recall}=retrieve(k,limit)
  lab.querySelector('.retrieval-scores').innerHTML=rows.map(r=>`<div class="${selected.includes(r.id)?'chosen':''}">
   <b>${esc(r.id)}</b> ${fraction(k,r.lexicalRank)} + ${fraction(k,r.semanticRank)} ≈ <b>${score(r.rrf)}</b>
   </div>`).join('')
  lab.querySelector('.retrieval-local').innerHTML=localSearch({k,limit})
  lab.querySelector('[role=status]').innerHTML=`<b>인용 후보 ${esc(selected.join(', '))}</b><br>
   정밀도 ${percent(precision)} (${hits}/${selected.length}) · 재현율 ${percent(recall)} (${hits}/${lesson.expected.length})<br>
   ${hits===lesson.expected.length?'두 설명을 뒷받침할 문단이 모두 있다.':'잎에서 당을 만드는 근거가 빠졌다. V2는 인용을 보류한다.'}`
  const {a,b,winner}=compareRanks(k,bRank)
  const bar=(id,value,formula)=>`<div>${id}　${formula} ≈ ${score(value)}
   <span style="width:${percent(value/Math.max(a,b))}"></span></div>`
  lab.querySelector('.retrieval-comparison').innerHTML=`<div role="img" aria-label="A ${score(a)}, B ${score(b)}, ${winner}">
   ${bar('A',a,fraction(k,1)+' + 0')}
   ${bar('B',b,'2 × '+fraction(k,bRank))}
   <b>${winner}</b></div>`
 }
 function restore(saved){
  session.experiment={...initial}
  for(const key of Object.keys(initial)){
   const input=controls[key]
   input.value=saved?.[key]
   if(input.selectedIndex<0)input.value=initial[key]
   session.experiment[key]=Number(input.value)
  }
  draw()
 }
 lab.oninput=({target})=>{
  const key=target.name==='compareK'?'k':target.name
  controls[key].value=target.value
  session.experiment[key]=Number(target.value)
  draw()
 }
 lab.querySelector('.btn').onclick=()=>restore(initial)
 restore(session.experiment)
}
