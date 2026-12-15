// JunyoungJung · 2026-12-15
function choose(name,label,options,value){
 return `<label>${label} <select name="${name}">${options.map(([key,text])=>
  `<option value="${key}"${key===value?' selected':''}>${text}</option>`).join('')}</select></label>`
}

function lane(title,start,length){
 // 전체 폭은 항상 500ms다. 점선은 차례를 얻기 전까지의 대기다.
 return `<p>${title} · 시작 ${start} ms · 종료 ${start+length} ms
 <svg width="100%" viewBox="0 0 500 22" aria-hidden="true">
  <rect width="500" height="22" fill="currentColor" opacity=".09"/>
  <path d="M0 11 H${start}" stroke="currentColor" stroke-width="4" stroke-dasharray="7 6"/>
  <rect x="${start}" width="${length}" height="22" fill="var(--accent)"/>
 </svg></p>`
}

const experiments={
 13:{
  controls:({delay=200,shared=0})=>`<h3>질문 A가 느려지면 질문 B도 늦어질까?</h3>
  <p>뿌리와 잎을 묻는 A와 호흡을 묻는 B가 동시에 도착한다. B의 외부 호출은 100 ms다. A의 대기를 두 배로 늘리기 전에 B의 완료 시각을 예상해 보자.</p>
  ${choose('delay','A의 외부 호출',[[200,'200 ms'],[400,'400 ms']],delay)}
  ${choose('shared','호출 조건',[[0,'독립된 두 호출'],[1,'V1처럼 쓰기 중 호출']],shared)}`,
  result:({delay=200,shared=0})=>{
   const start=shared?delay:0
   const end=start+100
   return `${lane('A',0,delay)}${lane('B',start,100)}
    <p>${shared?'A가 먼저 쓰기 권한을 얻었다. B는 점선 구간에서 기다렸다가 자기 호출을 시작한다.':'두 호출을 함께 시작한다. 마지막으로 끝나는 쪽까지 기다린다.'}</p>
    <p>B의 대기와 호출 · ${start} + 100 = ${end} ms<br>
    B 완료 ${end} ms · 모두 완료 ${Math.max(delay,end)} ms</p>`
  },
  note:'가상 시간표의 폭은 500 ms다. 색 막대는 외부 응답 대기다. 서로 다른 두 번호가 성공한다고 가정하고 준비·저장 시간은 뺐다. V1 기본 모델에는 네트워크 대기가 없다. 7장 과제에서 첫 호출만 늦춰 보자.'
 }
}

export function renderLab(id,state){
 const lab=experiments[id]
 return lab?`${lab.controls(state)}<div role="status">${lab.result(state)}</div><p>${lab.note}</p>`:''
}

export function bindLab(root,id,state){
 for(const select of root.querySelectorAll('select')){
  select.onchange=()=>{
   state[select.name]=Number(select.value)
   root.querySelector('[role=status]').innerHTML=experiments[id].result(state)
  }
 }
}

experiments[19]={
 controls:({access=0,request=0})=>`<h3>누가 1번의 답변을 다시 받을 수 있을까?</h3>
  <p>학생 A의 개인 대화에는 뿌리와 잎을 비교한 1번 질문과 답변 한 건이 있다. 같은 요청을 같은 반 B가 보내면 어느 단계까지 갈까? 조건을 바꿀 때마다 처음 한 건에서 출발한다.</p>
  ${choose('access','요청한 사람',[[0,'학생 A'],[1,'로그인 정보 없음'],[2,'학생 B']],access)}
  ${choose('request','A의 대화에 보낸 내용',[[0,'1번 · 원문 재전송'],[1,'1번 · 호흡 질문'],[2,'2번 · 원문 반복'],[3,'2번 · 질문 누락']],request)}`,
 result:({access=0,request=0})=>{
  const steps=[]
  const finish=(message,count=1)=>`<ol>${steps.map(step=>`<li>${step}</li>`).join('')}<li><b>${message}</b></li></ol>
    <p>실험자가 확인한 A의 기록 · ${count}건</p>`
  if(request===3)return finish('검증 실패 · 422')
  steps.push('입력 검증 통과')
  if(access===1)return finish('인증 실패 · 401')
  steps.push(access===2?'학생 B로 인증':'학생 A로 인증')
  if(access===2)return finish('인가 실패 · 403')
  steps.push('개인 대화 소유자 일치 · 제출 허용')
  if(request===2){
   steps.push('2번 없음 · 새 답변 생성')
   return finish('질문과 답변 저장 · 200',2)
  }
  steps.push('1번 조회 · 앞뒤 공백을 뺀 질문 비교')
  return request===0?finish('같은 질문 · 원래 답변 반환 · 200'):finish('다른 질문 · 충돌 · 409')
 },
 note:'다인용 서비스 설계 예시다. 거부된 사람에게는 기록 수나 내용도 보내지 않는다. V1은 한 학생만 가정해 인증·인가 단계가 없다. 기초 지식의 ‘데이터베이스와 재전송’에서 V1 결과와 대조해 보자.'
}
