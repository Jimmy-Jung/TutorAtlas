// JunyoungJung · 2026-12-14
// 본문은 기본 예시를 고정하고, 실험 조건은 해당 절의 학습 도구에서만 바꾼다.
const pieces={'광':17,'합성':92,'은':301,'합':13,'성':23}
const candidates={A:'잎의 구조',B:'뿌리의 모양',C:'흡수와 합성의 차이'}

// 각 도구의 결과를 읽은 다음에야 다음 도구를 선택하는 순차 실행 예시다.
export function lectureRun(limit=3,source=0,cancel=false){
 const steps=[]
 let calls=0
 const model=message=>{
  if(calls>=limit){
   steps.push(['호출 한도 도달','마지막 도구 결과는 남아 있지만 모델이 아직 읽지 못했습니다. 최종 설명 없이 종료합니다.','warn'])
   return false
  }
  steps.push(['모델 '+(++calls)+'회',message])
  return true
 }
 const result=(id,detail)=>steps.push(['결과 #'+id,detail+' 요청과 같은 번호로 이력에 추가합니다.'])
 const finish=message=>steps.push(['응답 검사 후 전달',message,'success'])
 model('“방금 그 과정”이 무엇인지 확인하려고 자막 조회 #7을 요청합니다.')
 steps.push(['실행기','수강 권한과 재생 위치를 확인하고 12분 35초의 자막을 조회합니다.'])
 if(cancel){
  steps.push(['학생이 취소','뒤늦게 온 #7 결과를 버립니다. 대화에 추가하거나 모델을 다시 부르지 않습니다.','warn'])
 }else if(source===1){
  result(7,'해당 구간에 자막이 없습니다.')
  if(model('강의 주제를 추측하지 않고 학생에게 단서를 요청합니다.'))
   finish('방금 들은 단어나 기억나는 문장을 하나 알려 줄래요?')
 }else{
  result(7,'“뿌리는 양분을 흡수하고 잎은 양분을 만듭니다.”')
  if(model('자막을 읽고 광합성에 관한 교재 검색 #8을 요청합니다.')){
   steps.push(['실행기','요청한 검색어를 확인하고 이 강의에서 허용된 판본으로 범위를 좁힙니다.'])
   result(8,source===2?'일치하는 문단이 없습니다.':'42쪽에서 물·무기 양분의 흡수와 유기물 합성을 구분합니다.')
   if(model('두 조회 결과를 읽고 추가 도구 요청 없이 답변을 작성합니다.'))
    finish(source===2?'자막은 뿌리에서 흡수하는 일과 잎에서 만드는 일을 구분해요. 각각 어떤 물질을 뜻하는지는 교재에서 확인하지 못했어요.':'교재 42쪽을 보면 뿌리는 물과 무기 양분을 흡수하고, 잎은 빛을 이용해 유기물을 만들어요. 두 곳에서 말하는 양분은 어떻게 다를까요?')
  }
 }
 return {calls,steps}
}

function loop(){
 return `<div class="cycle">
  <div class="cycle-row entry">
   <div class="cycle-node"><b>실행기</b><span>호출 한도와 취소 상태 확인</span></div>
   <div class="exit-arrow">소진 · 취소</div>
   <div class="cycle-node halt"><b>실행 중단</b></div>
  </div>
  <div class="down-link">호출 가능</div>
  <div class="cycle-row decision">
   <div class="cycle-node model"><b>모델</b><span>도구가 더 필요한가?</span></div>
   <div class="exit-arrow">최종 응답</div>
   <div class="cycle-node done"><b>응답 전달</b><span>출력 검사 후 종료</span></div>
  </div>
  <div class="down-link">도구 요청</div>
  <div class="cycle-row calculation">
   <div class="cycle-node"><b>자막 또는 교재</b><span>#7 자막 · #8 교재</span></div>
   <div class="cycle-note">실행기가 권한과 인자를 확인하고 도구를 실행한다. 결과를 요청 번호에 연결해 다음 호출로 돌려보낸다.</div>
  </div>
 </div>`
}
function splitTokens(split){
 const tokens=split?['광','합','성','은']:['광','합성','은']
 return `<div class="token-table" style="--count:${tokens.length}">
  <span>원문</span><b class="raw">광합성은</b>
  <span>토큰</span>${tokens.map(t=>`<b>${t}</b>`).join('')}
  <span>번호</span>${tokens.map(t=>`<strong>${pieces[t]}</strong>`).join('')}
 </div>`
}
function ranking(found,shape=false){
 const evidence=shape?'B':'C'
 const before=Object.keys(candidates).filter(id=>found||id!=='C')
 const after=(shape?['B','A','C']:['C','A','B']).filter(id=>before.includes(id))
 const row=(id,i)=>`<div class="${id===evidence?'evidence':''}"><small>${i+1}</small><b>${id}</b> ${candidates[id]}</div>`
 const connector=(id,i)=>{
  const y=20+40*i, to=20+40*after.indexOf(id)
  return `<path class="${id===evidence?'rise':''}" d="M0 ${y} C50 ${y} 50 ${to} 100 ${to}"/>`
 }
 return `<div class="ranking">
  <div><b>검색 순위</b>${before.map(row).join('')}</div>
  <svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true">${before.map(connector).join('')}</svg>
  <div><b>재정렬 후</b>${after.map(row).join('')}</div>
 </div>`
}

const labs={
 2:{
  title:'‘광합성은’을 몇 조각으로 읽을까?',
  picture:()=>splitTokens(false),
  caption:'가상 어휘표에서 ‘합성’은 한 토큰이다. 그래서 네 글자를 세 번호로 표현한다.',
  label:'토큰 분할',settings:[['어휘표',['합성 포함','합성 제외']]],
  experiment:([split])=>splitTokens(split)+`<p>${split?'‘합’과 ‘성’을 따로 읽어 네 토큰이 됩니다.':'‘합성’을 한 번에 읽어 세 토큰이 됩니다.'} 번호를 다시 글자로 바꾸면 같은 문장을 얻습니다.</p>`
 },
 76:{
  title:'검색 1위가 최종 1위가 아닐 수 있을까?',
  picture:()=>ranking(true),
  caption:'“양분을 뿌리로 흡수하는데 왜 잎에서 만든다고 하나요?”에 답하는 문단은 C뿐이다. 질문과 문단을 함께 읽으면 C가 3위에서 1위로 올라간다.',
  label:'검색과 재정렬',settings:[['첫 검색',['C 포함','C 제외']],['학생 질문',['양분의 차이','뿌리의 모양']]],
  experiment:([missing,shape])=>{
   const question=shape?'뿌리털은 어떻게 생겼나요?':'양분을 뿌리로 흡수하는데 왜 잎에서 만든다고 하나요?'
   const source=shape?'B':missing?null:'C'
   const reason=shape?'뿌리의 모양을 설명하는 B가 질문에 가장 잘 맞습니다. C가 없어도 이 질문에는 답할 수 있습니다.':
    missing?'두 역할을 비교한 문단이 후보에 없습니다. 처음 검색한 범위와 검색어를 확인합니다.':'뿌리의 물·무기 양분 흡수와 잎에서 유기물을 만드는 과정을 구분해 설명할 수 있습니다.'
   return `<p>${question}</p>${ranking(!missing,shape)}
    <div class="lab-outcome ${source?'success':'warn'}">${source?source+'를 근거로 인용':'인용 보류'}</div>
    <p>${reason}</p>`
  }
 },
 103:{
  title:'자막과 교재를 읽으려면 모델을 몇 번 부를까?',
  picture:loop,
  caption:'첫 호출에서 자막을 요청하고 두 번째 호출에서 자막을 읽고 교재를 요청한다. 두 결과를 함께 설명하려면 세 번째 호출이 필요하다.',
  label:'에이전트 반복 실행',
  settings:[['모델 호출 한도',['3회','2회','1회']],['학습 자료',['모두 있음','자막 없음','교재 검색 실패']],['진행 방식',['계속 실행','중간 취소']]],
  experiment:([budget=0,source,cancel])=>{
   const limit=3-budget
   const {calls,steps}=lectureRun(limit,source,cancel)
   return `<div class="lab-summary"><b>실행 과정</b><span>모델 호출 ${calls} / ${limit}회</span></div>
    <ol class="lab-events">${steps.map(([name,detail,tone=''])=>`<li class="${tone}"><b>${name}</b><p>${detail}</p></li>`).join('')}</ol>`
  }
 }
}
export const hasLab=id=>Object.hasOwn(labs,id)
export const labTitle=id=>labs[id]?.title??''
export function bookDiagram(id){
 const lab=labs[id]
 return `<figure class="visual book-diagram">
  <h3>${lab.title}</h3>${lab.picture()}<figcaption>${lab.caption}</figcaption>
 </figure>`
}
export function updateExperiment(id,values,button){
 const [index,option]=button.dataset.setting.split(':').map(Number)
 values[index]=option
 for(const sibling of button.parentElement.children){
  sibling.setAttribute('aria-pressed',sibling===button)
 }
 button.closest('.book-lab').querySelector('.lab-result').innerHTML=labs[id].experiment(values)
}
export function simulator(id,values){
 const lab=labs[id]
 const settings=lab.settings.map(([name,options],i)=>`<div class="lab-setting"><b>${name}</b>
  <div role="group" aria-label="${name}">${options.map((label,j)=>`<button data-setting="${i}:${j}" aria-pressed="${(values[i]??0)===j}">${label}</button>`).join('')}</div></div>`)
 return `<div class="book-lab"><h3>${lab.label} 실험</h3>
  ${id===103?`<div class="lab-equation">방금 그 과정을 교재와 함께 설명해 줘.</div>`:''}
  ${settings.join('')}
  <div class="lab-result" aria-live="polite">${lab.experiment(values)}</div>
  <small>학습용 예시 · 외부 모델 호출 없음</small></div>`
}
