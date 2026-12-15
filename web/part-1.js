// JunyoungJung · 2026-12-15
import {esc} from './html.js'

const round=n=>Number(n.toFixed(3))
const percent=n=>(n*100).toFixed(1)+'%'
const total=values=>values.reduce((a,b)=>a+b,0)
const vector=values=>'['+values.map(round).join(', ')+']'

function select(name,label,choices,index){
 return `<label>${label} <select name="${name}">${choices.map((text,i)=>
  `<option value="${i}"${index===i?' selected':''}>${text}</option>`).join('')}</select></label>`
}

function bar(label,fraction){
 return `<p>${label} · ${percent(fraction)}
 <svg viewBox="0 0 200 8" width="100%" aria-hidden="true">
  <rect width="200" height="8" fill="currentColor" opacity=".08"/>
  <rect width="${200*fraction}" height="8" fill="var(--accent)"/>
 </svg></p>`
}

const queries=[[2,0],[1,1],[0,2]]
function mix([x,y]){
 // 두 키와의 내적을 같은 척도로 바꾼다.
 const keys=[[1,0],[0,1]]
 const dots=keys.map(([a,b])=>x*a+y*b)
 const scores=dots.map(dot=>dot/Math.sqrt(2))
 const weights=scores.map(score=>Math.exp(score))
 const sum=weights[0]+weights[1]
 const [root,water]=weights.map(w=>w/sum)
 // 값 [1, 0]과 [0, 2]를 같은 칸끼리 섞는다.
 const result=[root*1+water*0, root*0+water*2]
 return {keys,dots,scores,weights,root,water,result}
}

function attention({query=0}){
 const [x,y]=queries[query]
 const {keys,dots,scores,weights,root,water,result}=mix([x,y])
 return keys.map(([a,b],i)=>`<p>${i?'물':'뿌리'}의 키 ${vector([a,b])}와 내적<br>
  ${x} × ${a} + ${y} × ${b} = ${dots[i]}<br>
  점수 ${dots[i]} ÷ √2 ≈ ${round(scores[i])}</p>`).join('')+
  `<p>두 점수에 지수 함수를 적용한 근삿값은 ${vector(weights)}이다. 각 수를 합 ${round(total(weights))}로 나눠 비중을 구한다.</p>
  ${bar('뿌리',root)}${bar('물',water)}
  <p>값의 가중합<br>${Number(root.toFixed(5))} × [1, 0] + ${Number(water.toFixed(5))} × [0, 2]<br>
  ≈ <b>${vector(result)}</b></p>
  <p>표시할 때만 반올림했다. 물의 값은 둘째 칸이 2라서 그 칸에는 물의 비중을 두 배 한 수가 들어간다.</p>`
}

const labs={
 1:{
  controls:({query=0})=>`<h3>‘그 물’의 질의를 돌려 보기</h3>
   <p>질의를 [1, 1]로 바꾸면 두 위치의 비중과 가중합의 두 칸은 각각 같아질까?</p>
   ${select('query','질의',queries.map(vector),query)}`,
  result:attention,code:mix,
  note:'앞 그림에서는 비중을 직접 정했다. 여기서는 병렬로 계산하는 여러 묶음 중 한 묶음(헤드)의 질의만 바꿔 두 단서가 얼마나 섞이는지 본다. 어느 설명이 옳은지는 교재와 대조해야 한다.'
 }
}

export function renderLab(id,state){
 const lab=labs[id]
 return lab?`${lab.controls(state)}<div role="status">${lab.result(state)}</div><p>${lab.note}</p>
 <details${state.showCode?' open':''}><summary>이 실험에서 실행한 JavaScript</summary>
 <pre><code>${esc(lab.code.toString())}</code></pre></details>`:''
}

export function bindLab(root,id,state){
 const details=root.querySelector('details')
 details.ontoggle=()=>{state.showCode=details.open}
 for(const control of root.querySelectorAll('select')){
  control.onchange=()=>{
   state[control.name]=Number(control.value)
   root.querySelector('[role=status]').innerHTML=labs[id].result(state)
  }
 }
}

const temperatures=[1,0.5,2]
const tokens=['뿌리','먼저','이제','다음']

function distribute(T,limit){
 const base=[0.60,0.25,0.10,0.05]
 const total=values=>values.reduce((a,b)=>a+b,0)
 // 양수 온도에서는 원래의 내림차순이 보존된다.
 const weights=base.map(p=>p**(1/T))
 const sum=total(weights)
 const adjusted=weights.map(w=>w/sum)
 const cumulative=adjusted.map((_,i)=>total(adjusted.slice(0,i+1)))
 // 제한 없음(0), 상위 3개(1), 누적 80%까지(2)
 const topP=cumulative.findIndex(sum=>sum>=0.8)+1
 const count=[base.length,3,topP][limit]
 const mass=cumulative[count-1]
 const result=adjusted.map((p,i)=>i<count?p/mass:0)
 return {base,weights,adjusted,cumulative,count,mass,result}
}

function sampling({temperature=0,limit=0}){
 const T=temperatures[temperature]
 const {base,weights,adjusted,cumulative,count,mass,result}=distribute(T,limit)
 return `<p>① 원래 확률을 각각 1/T = ${1/T}제곱하고 합으로 나눈다. 첫 후보는 ${round(weights[0])} ÷ ${round(total(weights))} ≈ ${percent(adjusted[0])}다.</p>
 <table><thead><tr><th>후보</th><th>기준</th><th>온도 적용</th><th>누적</th></tr></thead>
 <tbody>${tokens.map((word,i)=>`<tr><th>${word}</th><td>${percent(base[i])}</td><td>${percent(adjusted[i])}</td><td>${percent(cumulative[i])}</td></tr>`).join('')}</tbody></table>
 <p>② ${['전체 선택','위에서 세 줄 선택','누적이 처음 80% 이상인 줄까지 선택'][limit]} → ${count}개 유지</p>
 <p>③ 남은 확률의 합 ${percent(mass)}로 각각 나눈다. 제외한 후보는 0%다.</p>
 ${tokens.map((word,i)=>bar(word,result[i])).join('')}`
}

labs[6]={
 controls:({temperature=0,limit=0})=>`<h3>같은 Top-p에서 후보 수가 달라질까?</h3>
  <p>먼저 온도만 0.5로 바꿔 ‘뿌리’의 확률을 예상해 보자. 이어서 Top-p를 켜면 몇 개가 남을까? 제한을 유지한 채 온도를 1, 2로 올려 보자.</p>
  ${select('temperature','온도 T',temperatures,temperature)}
  ${select('limit','후보 제한',['없음','Top-k · 3개','Top-p · 0.8'],limit)}`,
 result:sampling,code:distribute,
 note:'이 실험에서는 온도를 적용한 뒤 후보를 제한한다. 반올림 전 수로 계산한다. 같은 문맥에서 첫 표현의 다양성을 비교할 수 있고, 뒤따르는 설명의 사실 여부는 별도로 검토한다.'
}

const starts=['뿌리','잎']
const budgets=[3,4,5]
function complete(firstToken,maxSteps){
 // 지금까지 쓴 문구별로 최고 점수 후보를 하나씩 적은 가상 표
 const nextToken={
  '뿌리':'는','뿌리는':' 물을',
  '뿌리는 물을':' 흡수해.','뿌리는 물을 흡수해.':'EOS',
  '잎':'은','잎은':' 포도당을',
  '잎은 포도당을':' 만들어.','잎은 포도당을 만들어.':'EOS'
 }
 let prefix='',reason='길이 한도'
 const steps=[]
 for(let step=1;step<=maxSteps;step++){
  const token=prefix?nextToken[prefix]:firstToken
  steps.push({prefix,token})
  if(token==='EOS'){
   reason='종료 토큰'
   break
  }
  prefix+=token
 }
 return {steps,prefix,reason}
}

function generate({first=0,budget=2}){
 const {steps,prefix,reason}=complete(starts[first],budgets[budget])
 const rows=steps.map(({prefix,token})=>`<li>질문${prefix?' + '+prefix:''} → <b>${token==='EOS'?token:'「'+token+'」'}</b></li>`)
 return `<ol>${rows.join('')}</ol><p>학생 화면 · ${prefix}</p><p>종료 사유 · ${reason}</p>`
}

labs[7]={
 controls:({first=0,budget=2})=>`<h3>마침표 다음에도 한 번 더 계산할까?</h3>
  <p>“뿌리와 잎의 역할을 비교해 줘.” 선택 한도를 5회에서 4회로 바꿔 보자. 학생이 읽는 문장과 종료 사유 중 무엇이 달라질까?</p>
  ${select('first','첫 토큰',starts,first)}
  ${select('budget','선택 한도',budgets,budget)}
  <p>첫 토큰은 직접 정한다. 그 뒤에는 지금까지 쓴 답으로 가상 표를 조회해 1위 후보를 붙인다. 종료 토큰(EOS)도 한 번으로 센다.</p>`,
 result:generate,code:complete,
 note:'종료 토큰이 나와도 비교할 대상 하나가 빠졌다. V0의 두 응답에서는 뿌리와 잎이 모두 설명되는지 살펴보자. V0 가상 모델은 준비한 문장을 반환하므로 이 표의 생성 과정을 관찰할 수 없다.'
}
