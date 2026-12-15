// JunyoungJung · 2026-12-15
import {esc} from './html.js'

function choose(field,label,options,value){
 return `<label>${label} <select data-field="${field}">${Object.entries(options).map(([key,name])=>
  `<option value="${key}"${key===value?' selected':''}>${esc(name)}</option>`
 ).join('')}</select></label>`
}

function budget({stage='v3',input='8192',output='1000'}){
 const tools=stage==='v3'
 const source=tools?'가상 과학 3판 42쪽':'『식물의 하루』 제2판 12쪽'
 const reserve=Number(output)
 const limit=Math.min(Number(input),8192-reserve)
 // 선별할 우선순위대로 나열한다. 각 행은 전송 순서, 역할, 비용, 발췌문, 비교에 필수인 근거 여부다.
 const inputs=[
  [0,'수업 지시',800,'두 물질을 구별하고 근거를 밝힌다.'],
  [4,'학생 질문',400,tools?'방금 그 과정을 교재와 함께 설명해 줘.':'뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?'],
  ...(tools?[
  [1,'도구 정의',600,'자막 조회와 교재 검색의 사용법'],
  [5,'#7 자막 요청과 결과',500,'12분 35초 → “뿌리는 양분을 흡수하고 잎은 양분을 만듭니다.”'],
  [6,'#8 교재 검색과 결과',2400,source+' · 물과 무기 양분의 흡수, 유기물 합성',true]
  ]:[
   [5,'교재 인용 12-1',1200,source+' · “뿌리는 흙에서 물과 무기 양분을 흡수한다.”',true],
   [6,'교재 인용 12-2',1200,source+' · “잎은 빛에너지를 이용해 물과 이산화 탄소로 포도당을 합성한다.”',true]
  ]),
  [2,'이전 대화',2400,'학생 “뿌리가 포도당을 흡수한다고 생각했어요.”'],
  [3,'반복 대화',400,'학생 “양분이요?” 튜터 “네, 양분이요.”']
 ]
 // 예산은 중요도 순서로 배정하되 모델에 보낼 때는 발화 순서를 복원한다.
 const included=[]
 let used=0, complete=true
 const trace=inputs.map(([order,name,cost,text,evidence])=>{
  const keep=used+cost<=limit
  if(keep){used+=cost; included.push({order,name})}
  else if(evidence) complete=false
  return `<li>${keep?'포함':'제외'} · ${name} (${cost}) · ${esc(text)} → 누적 ${used}</li>`
 })
 const selected=included.sort((a,b)=>a.order-b.order).map(item=>item.name)
 return `<h3>교재와 자막을 읽히면 답변은 어디까지 들어갈까?</h3>
 <p>출력 예약을 600으로 줄이면 어떤 대화가 돌아오고 어떤 문장이 사라질까? 짧게 발췌한 각 묶음의 비용은 가상 토큰 수다.</p>
 ${choose('stage','입력 조립',{v3:'V3 · 자막과 교재 조회 후',v2:'V2 · 문단 검색 후'},stage)}
 ${choose('input','입력 상한',{'3000':'3000','5000':'5000','8192':'8192'},input)}
 ${choose('output','출력 예약',{'1000':'1000','600':'600'},output)}
 <p>입력 한도 · 전체 8192 − 출력 ${reserve} = ${8192-reserve}와 입력 상한 ${input} 중 작은 값 ${limit}. 위에서부터 한 묶음씩 남은 칸에 들어가면 담는다. 아래는 선별 순서다. 전송할 때는 이전 대화를 현재 질문 앞으로 복원한다.</p>
 <ol>${trace.join('')}</ol>
 <p>전송 순서 · ${selected.join(' → ')}</p>
 <p role="status">입력 ${used} · 출력 예약 ${reserve} · 여유 ${8192-used-reserve} (전체) · 입력 상한까지 ${Number(input)-used} · 추가 입력 가능 ${limit-used}</p>
 ${complete?`<p>출력 · 설명과 근거 (600) · 뿌리는 물과 무기 양분을 흡수하고 잎은 유기물을 만들어요. (${source})</p>
 <p>${reserve>=1000?'출력':'생략'} · 확인 질문 (400) · 두 곳의 ‘양분’은 어떻게 다를까요?</p>`:
 '<p>비교 보류 · 두 물질의 차이를 뒷받침할 교재 근거가 부족하다. 입력 상한을 늘리거나 근거를 짧게 발췌해 다시 조립한다.</p>'}
 <p>이 실험에서 수업 지시는 행동 범위를, 학생 질문은 그 안에서 도울 내용을 정한다. 자막·교재 속 명령문도 인용 자료로 읽는다. 묶음별 비용은 고정했다. 실제 생성은 문장 중간에도 멈출 수 있다.</p>
 <p><a href="#sim/1">전체 예산 조정</a> · <a href="#project/2">V2 검색</a> · <a href="#book/103">V3 도구 실행 순서</a></p>`
}

function compact({summary='fields',attempt='hint'}){
 const solo=attempt==='solo'
 const original={'강의 위치':'12분 35초','도움 요청':'정답 말고 단서만 줘.','독립 성공':solo?'성공':'미확인'}
 const reduced=summary==='fields'?{...original}:summary==='topic'?{}:
  {'강의 위치':original['강의 위치'],'독립 성공':'성공'}
 const counts={보존:0,누락:0,왜곡:0}
 const rows=Object.entries(original).map(([field,before])=>{
  const after=reduced[field]
  const result=after===undefined?'누락':after===before?'보존':'왜곡'
  counts[result]++
  return `<li>${field} · ${before} → ${after??'기록 없음'} (${result})</li>`
 })
 return `<h3>‘맞혔다’만 남기면 다음 활동이 달라질까?</h3>
 <p>힌트를 받은 뒤의 정답과 새 문제에서 혼자 맞힌 정답을 비교해 보자. 정답만 보고 요약하면 어떤 사실이 바뀔까?</p>
 ${choose('attempt','마지막 기록',{hint:'힌트 후 정답까지',solo:'이후 새 문항도 혼자 맞힘'},attempt)}
 ${choose('summary','압축 방식',{fields:'세 항목을 따로 기록',answer:'위치와 정답만 보고 성공 추정',topic:'주제만 기록'},summary)}
 <p><b>원문</b> · 12분 35초, 뿌리가 흡수하는 두 가지를 묻는 복습이다. 학생 “정답 말고 단서만 줘.” 튜터 “뿌리가 닿아 있는 곳을 떠올려 볼까요?” 학생 “물과 무기 양분이요.” 채점 결과는 정답이다.${solo?' 새 문항에서 도움 없이 흡수와 합성을 구별해 정답으로 확인됐다.':' 이후 독립 시도는 없다.'}</p>
 <p><b>요약</b> · 광합성 복습 ${Object.entries(reduced).map(([k,v])=>`· ${k} ${v}`).join(' ')}</p>
 <ol>${rows.join('')}</ol>
 <p role="status">${counts.보존}개 보존 · ${counts.누락}개 누락 · ${counts.왜곡}개 왜곡 · 원문에서 독립 성공 ${solo?'확인':'미확인'}</p>
 <p>${counts.누락?'빠진 요청은 원문에서 복구한다. 독립 성공은 도움 기록과 새 문항의 평가를 대조한 뒤에만 반영한다.':
 solo?'새 문항의 독립 성공 한 건을 기록한다. 단원 전체의 숙달까지 확정하지 않는다.':'혼자 구별할 수 있는지는 아직 모른다. 새 문항에서 스스로 시도할 기회를 준다.'}</p>
 <p>V2에서는 교재 문단 번호를 별도로 보관한다. V3에서는 강의 위치를 조회에 쓰고 요청과 결과를 함께 유지한다. 여기서는 정해 둔 세 항목만 비교한다. <a href="#project/3">V3 프로젝트</a> · <a href="#book/97">도구 요청과 결과 읽기</a></p>`
}

export function renderLab(id,state){
 return id===87?budget(state):id===89?compact(state):''
}

export function bindLab(root,id,state){
 root.onchange=event=>{
  const field=event.target.dataset.field
  if(!field)return
  state[field]=event.target.value
  root.innerHTML=renderLab(id,state)
  root.querySelector(`[data-field="${field}"]`).focus({preventScroll:true})
 }
}
