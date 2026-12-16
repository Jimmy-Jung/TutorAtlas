// JunyoungJung · 2026-12-15
import {codeBlock} from './code-block.js'

function choose(field,title,value,options){
 return `<label>${title} <select data-field="${field}">${options.map(number=>
  `<option${number===value?' selected':''}>${number}</option>`).join('')}</select></label>`
}

function calculateMemory(length,count,bits){
 const perRequest = 2 * 32 * 8 * 128 * 2 * length / 1024 ** 2
 const kv = perRequest * count
 const weights = 14 * bits / 16
 const total = weights + 3 + kv / 1024
 return {perRequest,kv,weights,total}
}

function memory({length=1024,count=1,bits=16}){
 const {perRequest,kv,weights,total} = calculateMemory(length,count,bits)
 return `<h3>광합성 수업에 몇 명이 동시에 질문할 수 있을까?</h3>
 <p>위 그림의 한 학생을 여덟 명으로 늘리고 문맥을 4096토큰으로 바꾸기 전에 합계를 예상해 보자. 가중치만 4비트로 줄이면 캐시도 작아질까?</p>
 ${choose('length','각 요청이 보관한 토큰 수',length,[1024,2048,4096,8192])}
 ${choose('count','동시 요청 수',count,[1,2,4,8,16])}
 ${choose('bits','가중치 한 값당 비트',bits,[16,8,4])}
 <div role="status">
 <p>① 한 요청의 키와 값 · 128 KiB × ${length} ÷ 1024 = ${perRequest} MiB</p>
 <p>② 독립된 요청 · ${perRequest} MiB × ${count}건 = ${kv} MiB</p>
 <p>③ 가중치 ${weights} + 작업 공간 3 + KV ${kv/1024} = ${total} GiB</p>
 <meter min="0" max="24" value="${Math.min(total,24)}" aria-label="24 GiB 중 점유한 용량"></meter>
 24 GiB 중 ${Math.abs(total-24)} GiB ${total>24?'초과':'여유'}</div>
 <p>16비트 가중치 한 벌이 14 GiB인 가상 장치다. 가중치 용량만 비트 수에 비례시켰다. KV는 계속 16비트이고 학생끼리 블록을 공유하지 않는다. 배율, 빈칸, 이후에 생성할 토큰을 더하면 여유가 사라질 수 있다.</p>`
}

const labs={
 34:[memory,calculateMemory],
 37:[quantize,quantizeWeight],
 41:[timeline,calculateTimeline],
}
export function renderLab(id,state){
 const [view,calculate]=labs[id]
 return view(state)+`<details data-panel="lab-${id}-code">
 <summary>이 실험에 쓰인 계산 코드</summary>
 ${codeBlock(calculate.toString(),'javascript')}</details>
 <p><a href="#project/7">V7 모델 최적화</a>에서 같은 질문과 장치로 한 조건씩 바꾸고 근거 일치, 정답 노출, 지연과 비용을 함께 비교하자.</p>`
}
export function bindLab(root,id,state){
 root.addEventListener('change',({target})=>{
  if(!target.matches('select[data-field]'))return
  state[target.dataset.field]=Number(target.value)
  const next=document.createElement('template')
  next.innerHTML=renderLab(id,state)
  root.querySelector('[role=status]').innerHTML=next.content.querySelector('[role=status]').innerHTML
 })
}

function quantizeWeight(weight,scale){
 const scaled = weight / scale
 const rounded = Math.round(scaled)
 const code = Math.max(-7,Math.min(7,rounded))
 const restored = code * scale
 return {scaled,rounded,code,restored}
}

function quantize({weight=0.26,scale=0.1}){
 const {scaled,rounded,code,restored} = quantizeWeight(weight,scale)
 return `<h3>4비트로 복원할 때 무엇이 사라질까?</h3>
 <p>간격이 좁아지면 언제나 정확해질까? 0.26을 간격 0.02로 저장할 때 어디까지 표현할 수 있을지 예측해 보자. 4비트 중 −7부터 7까지 대칭인 15개 정수만 사용한다.</p>
 ${choose('weight','원래 가중치',weight,[0.21,0.24,0.26])}
 ${choose('scale','배율',scale,[0.1,0.05,0.02])}
 <div role="status">
 <p>① ${weight} ÷ ${scale} = ${Number(scaled.toFixed(2))}</p>
 <p>② 반올림 → 범위 제한 · ${rounded} → ${code}${rounded===code?'':' (상한 도달)'}</p>
 <p>③ 복원 · ${code} × ${scale} = ${restored.toFixed(2)} · 절대 오차 ${Math.abs(weight-restored).toFixed(2)}</p>
 </div>
 <p>입력 0.21과 0.24를 번갈아 고르고 같은 값으로 복원되는 간격을 찾아보자. 한 숫자의 오차만으로 광합성 설명의 정확도나 장치의 속도를 예측할 수 없다.</p>`
}

function calculateTimeline(batch,hit,tokens){
 const prefill = (batch===1?400:600)*(1-hit/100)
 const gap = batch===1?30:40
 const decode = (tokens-1)*gap
 const wait = batch===1?prefill+decode:0
 const end = wait+prefill+decode
 return {prefill,gap,wait,end,decode}
}

function timeline({batch=1,hit=0,tokens=6}){
 const {prefill,gap,wait,end,decode} = calculateTimeline(batch,hit,tokens)
 return `<h3>두 학생의 첫 응답과 학급 처리량 비교</h3>
 <p>광합성 강의가 끝난 0 ms에 두 질문이 도착했다. 한 건씩 처리하다 두 건을 묶으면 누구의 첫 토큰이 늦어질까? 전체 처리량도 떨어질까?</p>
 <p>가상 조건이다. 한 건씩 처리하면 입력 처리에 400 ms, 이후 간격은 30 ms다. 둘을 함께 처리하면 각각 600 ms와 40 ms가 걸린다고 놓는다. 같은 자막의 앞부분이 이미 캐시에 있으면 입력 시간만 정한 비율로 줄인다. 전송과 검색 시간은 뺐다.</p>
 ${choose('batch','한 번에 처리할 요청 수',batch,[1,2])}
 ${choose('hit','공통 자막 캐시로 줄일 입력 시간 (%)',hit,[0,50])}
 ${choose('tokens','학생별 출력 토큰 수',tokens,[1,6,11])}
 <div role="status">
 <p>입력 처리 ${prefill} ms → 후속 생성 ${tokens===1?'간격 없음':`${tokens-1} × ${gap} ms`}</p>
 <p>학생 A · 첫 토큰 ${prefill} ms → 마지막 ${prefill+decode} ms</p>
 <p>학생 B · 첫 토큰 ${wait+prefill} ms (대기 ${wait} + 입력 ${prefill}) → 마지막 ${end} ms</p>
 <p>전체 출력 ${tokens*2}개 ÷ ${end/1000}초 = ${(tokens*2000/end).toFixed(2)} 토큰/초</p>
 </div>
 <p>두 요청의 길이를 같게 두었다. 길이가 다르면 한 학생이 먼저 끝나고 그 자리에 다른 학생을 받을 수도 있다. 실제 캐시 적중률을 시간 절감률로 쓸 수는 없다.</p>`
}
