// JunyoungJung · 2026-12-14
// 본문은 기본 예시를 고정하고, 실험 조건은 해당 절의 학습 도구에서만 바꾼다.
const equation='2x + 3 = 11'
const pieces={'2':17,x:92,'+3':301,'+':13,'3':23}
const candidates={A:'이항 연습',B:'계산 예제',C:'등식의 성질'}
const ranked=['C','A','B']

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
   <div class="cycle-node done"><b>힌트 전달</b><span>출력 검사 후 종료</span></div>
  </div>
  <div class="down-link">검산 요청 #7</div>
  <div class="cycle-row calculation">
   <div class="cycle-node"><b>검산기</b><span>2 × 5 + 3 = <strong>13 ≠ 11</strong></span></div>
   <div class="cycle-note">실행기가 도구와 인자, 권한을 확인한 뒤 검산을 맡긴다.</div>
  </div>
 </div>`
}
function splitTokens(split){
 const tokens=split?['2','x','+','3']:['2','x','+3']
 return `<div class="token-table" style="--count:${tokens.length}">
  <span>원문</span><b class="raw">2x+3</b>
  <span>토큰</span>${tokens.map(t=>`<b>${t}</b>`).join('')}
  <span>번호</span>${tokens.map(t=>`<strong>${pieces[t]}</strong>`).join('')}
 </div>`
}
function ranking(found){
 const row=(id,i)=>`<div class="${id==='C'?'evidence':''}"><small>${i+1}</small><b>${id}</b> ${candidates[id]}</div>`
 const before=Object.keys(candidates).filter(k=>found||k!=='C')
 return `<div class="ranking">
  <div><b>검색 순위</b>${before.map(row).join('')}</div>
  <svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true">
   ${found?'<path d="M0 20 C50 20 50 60 100 60 M0 60 C50 60 50 100 100 100"/><path class="rise" d="M0 100 C55 100 45 20 100 20"/>':'<path d="M0 20H100 M0 60H100"/>'}
  </svg>
  <div><b>재정렬 후</b>${ranked.filter(k=>before.includes(k)).map(row).join('')}</div>
 </div>`
}

const labs={
 2:{
  title:'‘2x+3’을 몇 조각으로 읽을까?',
  picture:()=>splitTokens(false),
  caption:'가상 어휘표에서 ‘+3’은 한 토큰이다. 그래서 네 글자를 세 번호로 표현한다.',
  label:'토큰 분할',settings:[['어휘표',['+3 포함','+3 제외']]],
  experiment:([split])=>splitTokens(split)+`<p>${split?'‘+’와 ‘3’을 따로 읽어 네 토큰이 됩니다.':'‘+3’을 한 번에 읽어 세 토큰이 됩니다.'} 번호를 다시 글자로 바꾸면 같은 식을 얻습니다.</p>`
 },
 76:{
  title:'검색 1위가 최종 1위가 아닐 수 있을까?',
  picture:()=>ranking(true),
  caption:'“이항하면 왜 부호가 바뀌나요?”에 답하는 문단은 C뿐이다. 질문과 문단을 함께 읽으면 C가 3위에서 1위로 올라간다.',
  label:'검색과 재정렬',settings:[['첫 검색',['C 포함','C 제외']]],
  experiment:([missing])=>`<p>이항하면 왜 부호가 바뀌나요?</p>${ranking(!missing)}
   <div class="lab-outcome ${missing?'warn':'success'}">${missing?'인용 보류':'C를 근거로 인용'}</div>
   <p>${missing?'검색 후보에 C가 없어 재정렬해도 이유를 설명할 수 없습니다. 검색 범위를 다시 확인합니다.':'등식의 양변에서 같은 항을 빼면 반대편에 부호가 바뀐 항이 남습니다.'}</p>`
 },
 103:{
  title:'검산 결과는 어떻게 힌트가 될까?',
  picture:loop,
  caption:'실행기는 결과를 요청 #7에 연결한다. 한도가 남아 있으면 모델은 그 결과를 읽고 힌트를 만들거나 다른 도구를 요청한다.',
  label:'검산',settings:[['학생의 답',['x = 5','x = 4']],['모델 호출 한도',['2회','1회']],['진행 방식',['계속 실행','중간 취소']]],
  experiment:([correct,limited,cancel])=>{
   const x=correct?4:5,left=2*x+3
   const steps=[['검산 요청',`#7 · verify(x = ${x})`],['실행기','도구와 인자, 권한을 확인합니다.']]
   if(cancel)steps.push(['실행 취소','계산 도중 학생이 요청을 취소했습니다.'],['늦은 결과 폐기',`늦게 도착한 결과(${left})를 대화에 추가하지 않습니다.`,'warn'])
   else{
    steps.push(['검산 결과',`2 × ${x} + 3 = ${left}${correct?'':' ≠ 11'}`,correct?'success':'mismatch'])
    if(limited)steps.push(['호출 한도 도달','모델을 다시 부를 수 없어 계산 결과만 남습니다.','warn'])
    else steps.push(['모델 재호출','#7에 결과를 붙여 두 번째로 호출합니다.'],['최종 힌트',correct?'“양변이 같네요. 첫 단계는 무엇이었나요?”':'“5를 넣었을 때 양쪽 값이 같은가요?”','success'])
   }
   return `<div class="lab-summary"><b>실행 과정</b><span>모델 호출 ${limited||cancel?1:2} / ${limited?1:2}회</span></div>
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
  ${id===103?`<div class="lab-equation">${equation}</div>`:''}
  ${settings.join('')}
  <div class="lab-result" aria-live="polite">${lab.experiment(values)}</div>
  <small>학습용 예시 · 외부 모델 호출 없음</small></div>`
}
