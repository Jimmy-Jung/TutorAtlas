// JunyoungJung · 2026-12-15
import {vectorExperiment,bindVectorExperiment} from './vector-lab.js'

const esc=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const paragraphs=text=>text.split(/\n\n+/).map(p=>'<p>'+esc(p)+'</p>').join('')
const usesVectors=topic=>topic.example==='vectors'

const round=n=>Number(n.toFixed(3))
const bar=(label,value,max,unit='')=>`<div class="math-bar">
 <span>${label}</span><div><i style="width:${100*value/max}%"></i></div><b>${value}${unit}</b>
</div>`

const experiments={
 statistics:{
  label:'세 번째 대기 시간(초)',inputs:['3','6','12'],
  compare(input){
   const last=Number(input)
   return {
    picture:bar('첫째',1,12,'초')+bar('둘째',2,12,'초')+bar('셋째',last,12,'초'),
    caption:`첫 문장 대기 시간 1초, 2초, ${last}초`,
    steps:[`평균　(1 + 2 + ${last}) ÷ 3 = ${(3+last)/3}초`,
     `중앙값　[1, 2, ${last}]의 가운데는 2초`,`범위　${last} − 1 = ${last-1}초`]
   }
  }
 },
 gradient:{
  label:'학습률',inputs:['0.1','0.125','0.3'],
  compare(input){
   const w=round(2-Number(input)*(-8))
   const loss=round((2*w-6)**2)
   // 가중치 한 칸은 70, 손실 한 칸은 14로 그린다.
   return {
    picture:`<svg viewBox="0 0 300 208" aria-hidden="true">
     <path d="M30 18V150H275M30 94H80" fill="none" stroke="currentColor"/>
     <path d="M45 24Q150 276 255 24" stroke="var(--accent)" stroke-width="2" fill="none"/>
     <g font-size="14" fill="currentColor" text-anchor="middle">
      <text x="16" y="13">손실</text><text x="17" y="99">4</text><text x="17" y="154">0</text>
      <text x="80" y="171">2</text><text x="150" y="171">3</text><text x="220" y="171">4</text>
      <text x="265" y="171">가중치</text>
      <text x="94" y="197">○ 시작점</text><text x="199" y="197" fill="var(--teal)">● 한 걸음 뒤</text>
     </g>
     <circle cx="80" cy="94" r="6" fill="white" stroke="var(--accent)" stroke-width="2"/>
     <circle cx="${70*w-60}" cy="${150-14*loss}" r="6" fill="var(--teal)"/>
    </svg>`,
    caption:`손실 곡선에서 시작점 (2, 4), 한 걸음 뒤 (${w}, ${loss}), 최저점 (3, 0)`,
    steps:['기울기　2 × (4 − 6) × 2 = −8',`가중치　2 − ${input} × (−8) = ${w}`,
     `손실　(2 × ${w} − 6)² = ${loss}`]
   }
  }
 },
 probability:{
  label:'추측 정답률',inputs:['0.2','0.4','0.9'],
  compare(input){
   const known=40*0.9,guessed=60*Number(input)
   const total=known+guessed
   return {
    picture:bar('숙달 후 정답',known,60,'번')+bar('추측 정답',guessed,60,'번'),
    caption:`숙달한 40번 중 ${known}번, 미숙달한 60번 중 ${guessed}번 정답`,
    steps:[`숙달　40 × 0.9 = ${known}번`,`미숙달　60 × ${input} = ${guessed}번`,
     `정답 확률　(${known} + ${guessed}) ÷ 100 = ${total}%`,
     `정답 후 숙달 확률　${known} ÷ ${total} = ${round(100*known/total)}%`]
   }
  }
 },
 exponents:{
  label:'뿌리 점수',inputs:['2','1','0'],
  compare(input){
   const a=Number(input),b=1
   const weight=Math.exp(a),other=Math.exp(b)
   const p=weight/(weight+other)
   const first=(100*p).toFixed(1),second=(100*(1-p)).toFixed(1)
   return {
    picture:bar('뿌리',first,100,'%')+bar('먼저',second,100,'%'),
    caption:`뿌리 ${first}%, 먼저 ${second}%`,
    steps:[`점수 [${a}, ${b}] → 지수 값 약 [${round(weight)}, ${round(other)}]`,
     `뿌리 확률　${round(weight)} ÷ (${round(weight)} + ${round(other)}) ≈ ${first}%`,
     `손실　−ln(${round(p)}) ≈ ${round(-Math.log(p))}`]
   }
  }
 },
 matrices:{
  label:'질문 벡터',inputs:['[1, 0]','[1, 1]','[0, 1]'],
  compare(input){
   const [x,y]=JSON.parse(input)
   const leaf=2*x+y,root=2*y
   return {
    picture:`<div class="math-product"><div>문단<br>2　1<br>0　2</div> ×
      <div>질문<br>${x}<br>${y}</div> = <div>점수<br>${leaf}<br>${root}</div></div>`,
    caption:`잎과 뿌리 문단을 질문 ${input}과 곱한 점수는 ${leaf}, ${root}`,
    steps:[`잎　2 × ${x} + 1 × ${y} = ${leaf}`,`뿌리　0 × ${x} + 2 × ${y} = ${root}`]
   }
  }
 }
}

function output(experiment,input){
 const {picture,caption,steps}=experiment.compare(input)
 return `<div role="img" aria-label="${caption}">${picture}</div>
 <div role="status">${steps.map(step=>`<div>${step}</div>`).join('')}</div>`
}

function experimentPanel(topic,state){
 const experiment=experiments[topic.id]
 const {label,inputs}=experiment
 const selected=inputs.includes(state.input)?state.input:inputs[0]
 return `<div class="math-lab">
  <p>${esc(topic.question)}</p>
  <label>${label}<select>${inputs.map(value=>`<option${value===selected?' selected':''}>${value}</option>`).join('')}</select></label>
  <div class="math-output">${output(experiment,selected)}</div>
 </div>`
}

export function renderLesson(topic,state){
 const [intro,formula,application]=topic.body.split(/\n\n## (?:수식과 기호|실제 활용)\n\n/)
 return `<div class="math-lesson">
  ${usesVectors(topic)?vectorExperiment():experimentPanel(topic,state)}
  ${paragraphs(intro)}
  <h3>수식과 기호</h3>
  ${paragraphs(formula??'v = [x, y]에서 x는 가로, y는 세로 성분이다. ‖v‖ = √(x² + y²)는 길이다. ²는 같은 수를 한 번 더 곱하라는 뜻이다. √는 제곱하면 안의 수가 되는 0 이상의 수를 구한다. 코드의 length가 이 길이를 계산한다.')}
  <h3>Python으로 확인하기</h3>
  <p>저장소 루트에서 <code>python3 practice/foundations/${topic.example}.py</code>를 실행해 그림과 비교해 보자.</p>
  <pre><code>${esc(topic.code)}</code></pre>
  <h3>실제 활용</h3>
  ${paragraphs(application??'V2에서는 질문과 교재 문단을 같은 임베딩 모델로 숫자 묶음으로 바꾼다. 좌표가 수백 개여도 길이를 구하는 원리는 같다. 내적과 코사인 유사도에서 문단의 길이가 순위를 바꾸는 경우를 비교해 보자.')}
 </div>`
}

export function bindLesson(root,topic,state){
 if(usesVectors(topic))return bindVectorExperiment(root,state)
 const input=root.querySelector('.math-lab select')
 input.oninput=()=>{
  state.input=input.value
  root.querySelector('.math-output').innerHTML=output(experiments[topic.id],state.input)
 }
}
