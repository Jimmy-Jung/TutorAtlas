// JunyoungJung · 2026-12-15
import {lectureRun} from './loop-demo.js?v=2'
import {esc} from './html.js'
import {codeBlock} from './code-block.js'

function canRetry(deadline,elapsed,delay){
 return deadline - elapsed > delay
}

function trace({event='retry',deadline='5',limit='3'}){
 const seconds=Number(deadline)
 const steps=[['모델 1회','실행 A에서 “방금 그 과정”을 확인하려고 자막 조회 #7을 요청합니다.']]
 const end=(reason,message,attempts=1)=>({calls:1,attempts,steps:[...steps,[reason,message]]})
 if(event==='denied')return end('권한 거부','수강 범위 밖의 강의입니다. 자막을 읽지 않고 종료합니다.',0)
 if(event==='invalid')return end('인자 오류','위치 −1초는 강의 시작보다 앞섭니다. 위치를 다시 받아야 합니다.',0)
 steps.push(['실행기','수강 권한과 위치를 확인하고 12분 35초 자막을 요청합니다.'])
 if(event==='stop'||event==='late'){
  steps.push(['학생이 1초에 중지','앱은 실행 A의 취소 확정 후 서버에 중단 신호를 보냅니다.'])
  return event==='stop'
   ? end('작업 중단 확인','서버가 1.2초에 작업을 멈췄습니다. 돌려줄 자막이 없습니다.')
   : end('서버 완료','중단 신호가 닿기 전에 조회가 끝났습니다. 1.2초에 도착한 늦은 #7 결과 폐기.')
 }
 if(event==='slow'){
  steps.push(['기한 만료',`${seconds}초에 대기 종료. 서버에 중단 신호를 보내지 않았습니다.`])
  return end('서버 완료','6초에 도착한 늦은 #7 결과 폐기. 실행 A는 끝났습니다.')
 }
 // #7 응답부터는 에이전트 반복 실행 실험을 이어 간다. 재시도는 실행기 안에서만 센다.
 function resume(attempts){
  if(event==='bookCancel'&&Number(limit)>=2){
   const run=lectureRun(2)
   const result=run.steps.findIndex(([name])=>name==='결과 #8')
   steps.push(...run.steps.slice(2,result))
   steps.push(['#8 대기 중 취소 확정','학생이 중지해 실행 A를 닫습니다.'],['늦은 #8 결과 폐기','자막만 이력에 남습니다. 설명을 생성하거나 읽어 주지 않습니다.'])
   return {calls:run.calls,attempts,steps}
  }
  const run=lectureRun(Number(limit),event==='missing'?1:0)
  return {calls:run.calls,attempts,steps:steps.concat(run.steps.slice(2))}
 }
 if(event==='missing'||event==='ok'||event==='bookCancel'){
  steps.push(['0.5초에 조회 완료',event==='missing'?'해당 구간이 비어 있습니다. 같은 위치를 반복 조회하지 않습니다.':'자막 한 줄을 찾았습니다.'])
  return resume(1)
 }
 const remaining=seconds-1
 steps.push(['1초에 연결 오류',`남은 ${remaining}초 안에 0.5초를 기다린 뒤 한 번 더 읽을 수 있을까요?`])
 if(!canRetry(seconds,1,0.5))return end('재시도 생략','다음 시도를 시작할 때 이미 기한이 됩니다.')
 const elapsed=1+0.5+0.5
 steps.push(['재시도',`첫 시도 + 대기 + 두 번째 시도. 1초 + 0.5초 + 0.5초 = ${elapsed}초`])
 return resume(2)
}

function report(state){
 const {calls,attempts,steps}=trace(state)
 return `<p>자막 시도 ${attempts}회 · 모델 호출 ${calls}회</p>
  <ol>${steps.map(([title,detail])=>`<li><b>${esc(title)}</b> ${esc(detail)}</li>`).join('')}</ol>`
}

const settings={
 event:['실행 상황',[
  ['retry','일시 오류 후 재시도'],['ok','첫 조회 성공'],['slow','기한 뒤 도착'],
  ['stop','취소 후 서버 중단'],['late','취소 후 늦은 완료'],['bookCancel','교재 대기 중 취소'],
  ['missing','자막 없음'],['denied','수강 권한 없음'],['invalid','위치 −1초']
 ]],
 deadline:['자막 조회 기한',[['5','5초'],['1.5','1.5초']]],
 limit:['모델 호출 한도',[['3','3회'],['2','2회'],['1','1회']]]
}

export function renderLab(id,state){
 if(id!==113)return ''
 const controls=Object.entries(settings).map(([key,[name,options]])=>
  `<label>${name}<select name="${key}">${options.map(([value,label])=>
   `<option value="${value}"${String(state[key])===value?' selected':''}>${label}</option>`).join('')}</select></label>`
 ).join('')
 return `<h3>V3 · 자막을 두 번 요청하면 모델도 한 번 더 불러야 할까?</h3>
  <p>“방금 그 과정을 교재와 함께 설명해 줘.” 자막 조회 #7이 1초 만에 실패했다. 다시 읽기 전에 0.5초를 기다린다면 기한을 1.5초로 줄였을 때 교재 검색 #8까지 갈 수 있을지 예측해 보자.</p>
  ${controls}
  <div role="status">${report(state)}</div>
  <p>시간은 첫 자막 요청부터 잰다. 이 가상 실행기는 읽기만 한 번 더 시도한다. 기한은 자막 조회에만 적용한다. 교재 대기 중 취소하려면 모델을 두 번 이상 불러야 한다. 모델 한도는 첫 요청부터 최종 설명까지 센다. 점수 저장처럼 기록이 바뀌는 작업은 재전송 전에 원래 요청의 처리 여부도 확인해야 한다.</p>
  <details data-panel="retry-code"><summary>재시도 판단 코드 보기</summary>
   ${codeBlock(canRetry.toString(),'javascript')}
   <p>deadline은 기한, elapsed는 이미 쓴 시간, delay는 재시도 전 대기 시간이다. 모두 초 단위다. 남은 시간이 대기 시간보다 길어야 새 조회를 시작할 수 있다. 시작만으로 완료까지 보장되지는 않는다.</p>
  </details>
  <p><a href="#book/103">자막과 교재가 모두 있을 때와 없을 때 비교하기</a> · <a href="#project/3">V3 프로젝트</a></p>`
}

export function bindLab(root,id,state){
 if(id!==113)return
 for(const control of root.querySelectorAll('select')){
  control.onchange=()=>{
   state[control.name]=control.value
   root.querySelector('[role="status"]').innerHTML=report(state)
  }
 }
}
