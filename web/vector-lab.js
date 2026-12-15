// JunyoungJung · 2026-12-15
const directions=[[1,0],[0.8,0.6],[0,1],[-0.6,0.8],[-1,0]]
const coordinates=v=>'['+v.join(', ')+']'
const round=n=>Number(n.toFixed(4))

function controls(key,label){
 return `<div class="vector-controls">
  <b>${label}</b>
  <label>방향<select name="${key}Direction" aria-label="${label} 방향">
   ${directions.map((v,i)=>`<option value="${i}">${coordinates(v)}</option>`).join('')}
  </select></label>
  <label>길이<select name="${key}Length" aria-label="${label} 길이"><option>0</option><option>1</option><option>2</option></select></label>
 </div>`
}

export function vectorExperiment(){
 return `<div role="region" aria-label="두 벡터 비교" class="vector-lab">
  <h3>두 벡터 비교</h3>
  <p>문단 길이만 1에서 2로 늘리면 어떤 점수가 두 배가 될까? 먼저 예상하고 그림 아래에서 바꿔 보자.</p>
  <button type="button" class="textlink" aria-expanded="false">예측 해설 보기</button>
  <p hidden>처음 조건에서 문단의 두 성분을 두 배로 키우면 내적도 0.8에서 1.6이 된다. 코사인 계산은 분자와 분모가 모두 두 배가 되므로 0.8 그대로다. 방향을 바꾸면 어떻게 될까?</p>
  <div class="vector-plot"></div>
  ${controls('q','질문')}${controls('p','문단')}
  <div role="status"></div>
  <button type="button" class="btn">처음 조건으로</button>
 </div>`
}

function plot(q,p){
 const ticks=[-2,-1,0,1,2]
 const grid=ticks.map(i=>`<path d="M${i*70},0v-140"/><text stroke="none" x="${i*70}" y="20">${i}</text>`).join('')
 function arrow([x,y],color,question=false){
  const length=70*Math.hypot(x,y)
  if(!length)return `<circle r="${question?8:5}" fill="none" stroke="${color}" stroke-width="2"/>`
  return `<g transform="rotate(${-Math.atan2(y,x)*180/Math.PI})" fill="${color}">
    <path stroke="${color}" stroke-width="${question?6:3}" stroke-dasharray="${question?'none':'6 3'}" d="M0,0H${length-11}"/>
    <path d="M${length},0${question?'l-16,8v-16z':'l-13,5v-10z'}"/>
   </g>`
 }
 return `<svg viewBox="-165 -161 330 190" role="img" aria-label="질문 ${coordinates(q)}, 문단 ${coordinates(p)}">
  <g stroke="#d5e0ed" text-anchor="middle" font-size="13" fill="#52637b">
   ${grid}<path d="M-140,-140H140M-140,-70H140M-140,0H140"/>
   <text stroke="none" x="-154" y="-65">1</text><text stroke="none" x="-154" y="-135">2</text>
  </g>
  ${arrow(q,'var(--accent)',true)}${arrow(p,'var(--teal)')}
  <circle r="3" fill="#36485f"/>
 </svg>`
}

export function bindVectorExperiment(article,session){
 const lab=article.querySelector('.vector-lab')
 const inputs=lab.querySelectorAll('select')
 const reveal=lab.querySelector('[aria-expanded]')
 const answer=reveal.nextElementSibling
 function explain(open){
  answer.hidden=!open
  reveal.setAttribute('aria-expanded',String(open))
  reveal.textContent=open?'예측 해설 접기':'예측 해설 보기'
 }
 reveal.onclick=()=>{explain(answer.hidden);update()}
 explain(session.experiment?.explained===true)
 const initial={qDirection:0,qLength:1,pDirection:1,pLength:1}
 for(const input of inputs){
  input.value=String(session.experiment?.[input.name])
  if(input.selectedIndex<0)input.value=String(initial[input.name])
 }
 function update(){
  session.experiment=Object.fromEntries([...inputs].map(input=>[input.name,Number(input.value)]))
  session.experiment.explained=!answer.hidden
  const {qDirection,qLength,pDirection,pLength}=session.experiment
  const q=directions[qDirection].map(n=>round(n*qLength))
  const p=directions[pDirection].map(n=>round(n*pLength))
  const dot=round(q[0]*p[0]+q[1]*p[1])
  const denominator=qLength*pLength
  const cosine=denominator
   ?`${dot} ÷ (${qLength} × ${pLength}) = <b>${round(dot/denominator)}</b>`
   :'<b>정의되지 않음</b> · 길이가 0인 영벡터는 방향이 없다. 두 길이의 곱이 0이고, 0으로 나눌 수 없다.'
  lab.querySelector('.vector-plot').innerHTML=plot(q,p)
  lab.querySelector('[role=status]').innerHTML=`
   <div>질문 ${coordinates(q)} · 문단 ${coordinates(p)}</div>
   <div>내적　${q[0]} × ${p[0]} + ${q[1]} × ${p[1]} = <b>${dot}</b></div>
   <div>코사인　${cosine}</div>`
 }
 lab.querySelector('.btn').onclick=()=>{
  for(const input of inputs)input.value=String(initial[input.name])
  explain(false)
  update()
 }
 lab.oninput=update
 update()
}
