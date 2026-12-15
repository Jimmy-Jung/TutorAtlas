// JunyoungJung · 2026-12-14
import {isPartEnd} from './outline.js?v=7'

// 사례는 부 번호에 연결하고 선택 결과는 탭 안에서만 유지한다.
const reviews={
 1:{
  path:'사진·질문 → 각 입력 인코딩 → 통합 해석 → 불확실한 부호 확인',
  evidence:[['원본 판독','2x <em>+</em> 3 = 11'],['확대 판독','2x <em>−</em> 3 = 11']],
  question:'같은 풀이 사진에서 부호가 다르게 읽혔습니다. 튜터는 무엇을 먼저 해야 할까요?',
  options:['학생에게 부호를 확인한다','확대본으로 바로 채점한다'],correct:0,
  why:'“여기 부호가 +인가요, −인가요?”라고 확인하면 사진 판독 오류를 학생의 계산 실수로 기록하는 일을 막을 수 있습니다.',
  retry:'확대본도 잘못 읽었을 수 있습니다. 채점 기준이 될 식을 먼저 확정해 보세요.'
 },
 2:{
  path:'요청별 메모리 측정 → 장치 용량 대조 → 더 큰 장치에서 실행',
  evidence:[['장치 한 대','메모리 12 GB'],['요청 한 건','최소 14 GB']],
  question:'한 요청을 여러 장치로 나눌 수 없습니다. 이 요청을 처리하려면 어떻게 해야 할까요?',
  options:['같은 장치를 한 대 더 둔다','메모리가 더 큰 장치를 쓴다'],correct:1,
  why:'각 요청을 한 장치에서 처리하므로 그 장치에 필요한 메모리가 모두 들어가야 합니다. 실행 중 쓸 여유 공간도 확인하세요.',
  retry:'장치가 늘어도 각 장치의 메모리는 12 GB입니다. 한 요청이 실제로 쓸 수 있는 용량을 살펴보세요.'
 },
 3:{
  path:'필요한 자료 확인 → 연결 복구 → 자막 조회 후 요약',
  evidence:[['기기에 저장됨','요약 모델'],['서버에만 있음','강의 자막']],
  question:'비행기 모드에서 어제 강의의 12분 지점을 요약해 달라고 합니다. 어떻게 답할까요?',
  options:['기기 모델로 강의 내용을 추정한다','연결 후 자막을 받아 요약한다'],correct:1,
  why:'기기에서 문장을 만들 수 있어도 해당 구간의 내용을 확인하려면 자막이 필요합니다. 오프라인 수업을 위해서는 자료도 미리 준비해야 합니다.',
  retry:'모델이 자연스럽게 답해도 어제 강의에서 실제로 한 말인지 확인할 수 없습니다. 어디에 근거 자료가 있을까요?'
 },
 4:{
  path:'검증 점수 비교 → 1,000단계 선택 → 별도 시험 문항으로 평가',
  evidence:[['1,000단계','검증 정답률 86%'],['1,500단계','검증 정답률 78%']],
  question:'같은 검증 문항의 정답률로 모델을 고릅니다. 최종 시험에는 어느 시점을 쓸까요?',
  options:['1,000단계','1,500단계'],correct:0,
  why:'정해 둔 검증 기준에서 1,000단계의 성적이 더 좋습니다. 이 시점의 모델을 고른 다음 별도로 남긴 시험 문항으로 평가합니다.',
  retry:'학습을 더 진행해도 새 문제에서 점수가 떨어질 수 있습니다. 두 시점의 검증 결과를 비교해 보세요.'
 },
 5:{
  path:'판본과 문단 식별 → 주장 대조 → 원본 위치 연결',
  evidence:[['구판 42쪽','빛과 광합성'],['개정판 45쪽','빛과 광합성']],
  question:'지난 답변의 출처를 다시 열려고 합니다. 두 판본의 제목이 같다면 어떻게 연결할까요?',
  options:['개정판의 같은 제목으로 바꾼다','인용한 판본과 문단을 먼저 찾는다'],correct:1,
  why:'답변 당시 사용한 문단을 확인해야 주장의 근거를 재현할 수 있습니다. 개정판을 안내하려면 해당 내용도 다시 대조합니다.',
  retry:'제목이 같아도 실험 조건이나 결론은 달라졌을 수 있습니다. 무엇을 읽고 답했는지 추적해 보세요.'
 },
 6:{
  path:'결과 수신 → 활동·시도 번호 확인 → 해당 기록 갱신',
  evidence:[['현재 화면','활동 B'],['도착한 결과','활동 A 통과']],
  question:'어제 제출한 답안의 채점 결과가 늦게 왔습니다. 어느 활동을 갱신할까요?',
  options:['제출 기록을 확인하고 A에 반영한다','현재 화면의 B를 완료로 바꾼다'],correct:0,
  why:'결과의 활동과 시도 번호가 제출 기록과 일치할 때 해당 기록에 반영합니다. 지금 보고 있는 활동 B의 상태는 유지합니다.',
  retry:'결과를 받은 시점과 답안을 제출한 시점이 다릅니다. 이 결과가 어느 시도에서 나온 것인지 확인해 보세요.'
 },
 7:{
  path:'힌트 사용 관찰 → 독립 수행 확인 → 다음 활동 결정',
  evidence:[['지난 수업','힌트 사용 8회'],['이번 수업','힌트 사용 4회']],
  question:'힌트 사용이 절반으로 줄었습니다. 다음 수업의 난이도를 정하려면 무엇을 더 볼까요?',
  options:['바로 다음 수준으로 올린다','비슷한 새 문제를 혼자 풀게 한다'],correct:1,
  why:'비슷한 난이도에서 도움 없이 풀었는지 확인하면 힌트가 필요 없어진 경우와 시도를 포기한 경우를 구분하는 데 도움이 됩니다.',
  retry:'문제를 적게 풀었거나 힌트 버튼을 찾지 못했을 수도 있습니다. 실력을 직접 보여 줄 증거가 필요합니다.'
 },
 8:{
  path:'발화 감지 → 이전 재생 중단 → 늦은 음성 조각 걸러내기',
  evidence:[['학생 발화','“잠깐만요”'],['스피커','이전 설명 재생 중']],
  question:'학생이 끼어들어 설명을 멈췄는데 이전 음성이 다시 들립니다. 무엇을 확인할까요?',
  options:['버퍼와 늦게 도착한 음성을 확인한다','마이크 감도만 낮춘다'],correct:0,
  why:'이미 대기 중인 소리를 비우고, 이전 턴에서 늦게 도착한 조각도 재생되지 않도록 턴 번호를 대조합니다.',
  retry:'중단 요청은 이미 인식했습니다. 중단 뒤에도 소리가 남아 있거나 다시 들어올 수 있는 경로를 찾아보세요.'
 },
 9:{
  path:'다른 표현으로 출제 → 풀이 관찰 → 원리 적용 여부 확인',
  evidence:[['그림으로 풀기','정답'],['글로 풀기','오답']],
  question:'같은 원리를 글로 물었더니 틀렸습니다. 무엇을 확인해야 할까요?',
  options:['그림 문제의 정답만으로 완료한다','다른 표현에서도 원리를 쓰는지 본다'],correct:1,
  why:'새로운 표현에서도 스스로 적용하는지 확인합니다. 학생이 문제의 문장을 다르게 읽었는지도 함께 물어보세요.',
  retry:'익숙한 그림의 단서를 기억했을 가능성이 있습니다. 다른 표현으로 제시한 과제의 결과도 살펴보세요.'
 },
 10:{
  path:'집단별 응시율 비교 → 이탈자 특성 확인 → 효과 해석',
  evidence:[['튜터 사용','40명 중 20명 응시'],['비교 집단','40명 중 39명 응시']],
  question:'일주일 뒤 응시자 평균은 튜터 집단이 높았습니다. 효과를 판단하기 전에 무엇을 할까요?',
  options:['미응시자의 사전 점수를 살핀다','응시자 평균만으로 효과를 확정한다'],correct:0,
  why:'처음에 어려움을 겪던 학생이 한 집단에서 더 많이 빠지면 평균이 높아 보일 수 있습니다. 집단별 이탈과 사전 수준을 함께 확인합니다.',
  retry:'두 집단에서 시험에 남은 학생 수가 크게 다릅니다. 어떤 학생이 빠졌는지에 따라 평균이 어떻게 변할까요?'
 },
 11:{
  path:'과제별 범위 확인 → 제한 배포 → 결과에 따라 확대 또는 복구',
  evidence:[['용어 질문','50건 성공'],['긴 풀이 검토','0건 관찰']],
  question:'새 모델을 일부 수업에 적용했습니다. 전면 배포 전에 무엇을 해야 할까요?',
  options:['50건이 성공했으니 전체에 적용한다','긴 풀이도 제한된 범위에서 확인한다'],correct:1,
  why:'용어 질문만으로는 긴 풀이에서 생기는 지연이나 채점 오류를 알 수 없습니다. 과제별로 확인하고 이전 버전으로 돌아갈 기준도 정합니다.',
  retry:'성공한 요청이 한 유형에 몰려 있습니다. 전체 수업에서 자주 쓰지만 아직 관찰하지 못한 과제를 찾아보세요.'
 }
}

export function reviewFor(item){
 if(isPartEnd(item))return reviews[item.part.number]
}

export function addPartReview(article,item,session){
 const review=reviewFor(item)
 if(!review)return
 const {question,evidence,options,correct,why,retry,path}=review
 const root=document.createElement('section')
 root.className='part-review'
 root.setAttribute('aria-label',item.part.number+'부 마무리')
 root.innerHTML=`<div class="review-label">${item.part.number}부 마무리 · 사례 판단</div>
 <div class="review-layout">
  <dl>${evidence.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
  <div><h2 id="review-${item.id}">${question}</h2>
   <div class="review-options" role="group" aria-labelledby="review-${item.id}">
    ${options.map(option=>`<button type="button">${option}</button>`).join('')}
   </div>
  </div>
 </div>
 <div class="review-result"><span role="status"></span><button type="button" class="textlink" hidden>다시 풀기</button></div>`
 const choices=[...root.querySelectorAll('.review-options button')]
 const result=root.querySelector('[role=status]')
 const reset=root.querySelector('.textlink')
 function show(choice){
  const solved=choice===correct
  root.dataset.state=choice==null?'ready':solved?'correct':'retry'
  choices.forEach((button,i)=>{
   button.setAttribute('aria-pressed',i===choice)
   button.disabled=solved
  })
  result.textContent=choice==null?'':solved?'정답입니다. '+why:'다시 생각해 보세요. '+retry
  if(solved){
   const route=document.createElement('small')
   route.textContent=path
   result.append(route)
  }
  reset.hidden=!solved
 }
 choices.forEach((button,i)=>button.onclick=()=>{
  session.reviewChoice=i
  show(i)
  if(i===correct)reset.focus({preventScroll:true})
 })
 reset.onclick=()=>{
  delete session.reviewChoice
  show()
  choices[0].focus({preventScroll:true})
 }
 show(session.reviewChoice)
 article.querySelector('[data-panel=references]').before(root)
}
