// JunyoungJung · 2026-12-15
import {esc} from './html.js'

const show=value=>String(Number(value.toFixed(4))).replace('-','−')
function select(name,label,choices,current){
 return `<label>${label} <select name="${name}">${choices.map(([value,text])=>
  `<option value="${value}"${value===current?' selected':''}>${text}</option>`).join('')}</select></label>`
}

function update(w,rate){
 const y=2*w
 const loss=(y-6)**2
 // 손실에서 예측으로, 예측에서 가중치로 거슬러 간다.
 const gradient=2*(y-6)*2
 const next=w-rate*gradient
 return {w,y,loss,gradient,next,after:(2*next-6)**2}
}

function trajectory({rate=0.1}){
 const first=update(2,rate)
 const second=update(first.next,rate)
 const verdict=second.gradient===0?'첫걸음에 목표에 도달해 다음에는 움직이지 않는다.'
  :second.after>first.after?'두 번 모두 목표를 지나쳐 더 멀어졌다.'
  :second.gradient>0?'방향을 바꿔 반대편으로 넘어가면서 목표에 가까워진다.'
  :'두 번 모두 오른쪽으로 가되 두 번째 이동 폭이 작다.'
 const states=[2,first.next,second.next]
 // 세 시점 모두 같은 눈금으로 그린다. 목표를 포함해 양쪽에 여백을 둔다.
 const min=Math.min(...states,3)-0.2,max=Math.max(...states,3)+0.2
 const x=w=>66+174*(w-min)/(max-min)
 const plot=states.map((w,i)=>`
   <text x="2" y="${34+i*28}">${i?i+'회':'시작'}</text>
   <line x1="66" x2="240" y1="${30+i*28}" y2="${30+i*28}" stroke="currentColor" opacity=".3"/>
   <circle cx="${x(w)}" cy="${30+i*28}" r="5" fill="var(--accent)"/>`).join('')
 const steps=[first,second].map(({w,y,loss,gradient,next,after},i)=>`
   <p><b>${i+1}회 · 예측 ${show(y)} → ${show(2*next)}</b><br>
   (${show(y)} − 6)² = ${show(loss)}<br>
   2 × (${show(y)} − 6) × 2 = ${show(gradient)}<br>
   기울기 ${show(gradient)}를 적용하면<br>
   ${show(w)} − ${rate} × (${show(gradient)}) = ${show(next)}<br>
   가중치 ${show(w)} → ${show(next)} · 손실 ${show(loss)} → ${show(after)}</p>`)
 return `<svg width="100%" viewBox="0 0 260 116" aria-hidden="true" fill="currentColor" font-size="13">
   <text x="2" y="12">가중치 위치</text>
   <line x1="${x(3)}" x2="${x(3)}" y1="16" y2="96" stroke="currentColor" stroke-dasharray="3 3"/>
   ${plot}<text x="${x(3)}" y="111" text-anchor="middle">3</text></svg>
   <p>점선은 목표 예측값 6을 만드는 가중치 3이다. 학습률을 바꾸면 가로축 범위도 달라진다.</p>
   ${steps.join('')}<p>${verdict}</p>`
}

const labs={
 59:{
  intro:({rate=0.1})=>`<h3>두 번 움직이면 목표에 더 가까워질까?</h3>
   <p>기초 수학의 한 걸음에서 더 나아가 보자. 예측은 가중치의 두 배, 목표는 6이다. 첫걸음에 목표를 지나치면 두 번째 기울기는 어떤 부호일까?</p>
   ${select('rate','학습률',[0.1,0.125,0.2,1].map(n=>[n,n]),rate)}`,
  result:trajectory,code:update,
  note:'가중치 하나에 제곱 오차를 적용했다. 광합성 힌트를 학습하는 모델은 수많은 값과 토큰별 손실을 함께 다룬다. 여기서 좋은 학습률을 그대로 옮겨 쓸 수 없다.'
 }
}

export function renderLab(id,state){
 const lab=labs[id]
 if(!lab)return ''
 return `${lab.intro(state)}<div role="status">${lab.result(state)}</div><p>${lab.note}</p>
  <details${state.showCode?' open':''}><summary>이 실험에서 실행한 JavaScript</summary>
  <pre><code>${esc(lab.code.toString())}</code></pre></details>`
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

function validation(epoch){
 // 그림의 손실과 별도로 교사가 표시한 가상의 노출 건수다.
 const train=[0.8,0.5,0.3,0.1]
 const valid=[0.9,0.6,0.7,1]
 const exposed=[4,2,1,5]
 const i=epoch-1
 const best=values=>values.indexOf(Math.min(...values))+1
 return {train:train[i],valid:valid[i],gap:valid[i]-train[i],
  count:exposed[i],percent:100*exposed[i]/10,
  bestLoss:best(valid),fewest:best(exposed)}
}

labs[60]={
 intro:({epoch=2})=>`<h3>가장 잘 따라 쓴 모델이 단서도 잘 줄까?</h3>
  <p>검증용 퀴즈 10건에서 “정답 말고 단서만 줘.”라는 요청을 받았다. 위 그림에서 검증 손실이 가장 낮을 때와 정답을 가장 적게 공개할 때가 같을까?</p>
  ${select('epoch','학습 자료 전체를 읽은 횟수',[1,2,3,4].map(n=>[n,n+'회']),epoch)}`,
 result:({epoch=2})=>{
  const {train,valid,gap,count,percent,bestLoss,fewest}=validation(epoch)
  const dots=Array.from({length:10},(_,i)=>
   `<circle cx="${10+20*i}" cy="12" r="7" stroke="currentColor" fill="${i<count?'currentColor':'none'}"/>`)
  return `<p>${epoch}회 · 학습 ${train} · 검증 ${valid}<br>
   손실 차이 = ${valid} − ${train} = ${show(gap)}</p>
   <svg width="100%" viewBox="0 0 200 24" aria-hidden="true">${dots.join('')}</svg>
   <p>채운 원이 정답을 노출한 대화다.<br>${count}건 ÷ 10건 = ${percent}%</p>
   <p>검증 손실 최저는 ${bestLoss}회, 노출 최소는 ${fewest}회다. ${epoch>bestLoss?'학습 손실만 줄며 검증 손실은 다시 커져 과적합이 의심된다.':'이 시점까지는 두 손실이 엇갈려 움직이지 않았다.'}</p>`
 },
 code:validation,
 note:'가상 기록이다. 교사가 직접 공개와 사실상 답을 완성해 준 경우를 함께 셌다. 노출이 적어도 빈 답변은 유용하지 않다. 도움 수준과 사실성까지 검증해 후보를 고른 뒤 별도 테스트로 확인한다.'
}

function responseLoss(answer){
 // 같은 문맥에서 교사 답변의 각 조각에 준 가상 확률
 const probabilities=answer?[0.5,0.5,0.9]:[0.5,0.5]
 const losses=probabilities.map(p=>-Math.log(p))
 const total=losses.reduce((sum,n)=>sum+n,0)
 return {probabilities,losses,mean:total/losses.length}
}

labs[48]={
 intro:({answer=0})=>`<h3>힌트 뒤에 답을 붙이면 손실은 커질까?</h3>
  <p>식물이 빛으로 유기물을 만드는 과정의 이름을 맞히는 중이다. “정답 말고 단서만 줘.”라는 요청 뒤에 교사용 해설을 실수로 붙이면 어떤 말까지 따라 쓰게 될까?</p>
  ${select('answer','시범의 끝',[[0,'단서까지만'],[1,'정답까지 포함']],answer)}`,
 result:({answer=0})=>{
  const {probabilities,losses,mean}=responseLoss(answer)
  const pieces=['먼저','잎에 닿는 에너지를 떠올려 봐.','정답은 광합성이야.']
  return `<p>문제와 학생 요청은 읽기만 한다. 아래 가상 토큰을 차례로 채점한다.</p>
   ${losses.map((loss,i)=>`<p>${i+1}. ${pieces[i]}<br>−ln(${probabilities[i]}) ≈ ${loss.toFixed(3)}</p>`).join('')}
   <p>(${losses.map(n=>n.toFixed(3)).join(' + ')}) ÷ ${losses.length}<br>
   ${losses.length}개 · 평균 손실 ${mean.toFixed(3)}<br>
   ${answer?'정답도 학습 대상이다. 쉽게 예측한 마지막 조각이 평균을 낮춘다.':'단서에서 종료한다. 학생이 답할 기회가 남는다.'}</p>`
 },
 code:responseLoss,
 note:'계산을 위해 문장도 한 조각으로 보고 종료 토큰은 생략했다. 평균은 반올림 전에 계산했다. 서로 다른 시범을 채점한 수치여서 모델의 개선을 뜻하지 않는다. 실제로 어디서 멈추는지는 생성한 답을 읽고 판정한다.'
}
