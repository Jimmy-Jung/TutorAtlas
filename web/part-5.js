// JunyoungJung · 2026-12-15
function choice(state,name,label,options){
 const selected=String(state[name]??options[0][0])
 return `<label>${label}<select name="${name}">${options.map(([value,text])=>
  `<option value="${value}"${value===selected?' selected':''}>${text}</option>`).join('')}</select></label>`
}

function trace(state){
 const body=`<h3>어느 단계에서 근거가 사라졌을까?</h3>
 <p>“뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?” 수업에서 허용한 『식물의 하루』 제2판 12쪽에서 첫 문단은 흡수, 둘째는 합성을 설명한다. 첫 후보가 하나일 때 잎을 앞으로 보내면 두 설명을 모두 읽을 수 있을까?</p>
 ${choice(state,'stage','바꿀 조건',[
  ['normal','두 문단 모두 전달'],['edition','제1판만 준비됨'],['ingest','12쪽을 빼고 반입'],
  ['split','첫 문단만 저장'],['limit','상위 1개만 검색'],['context','모델에 첫 후보만 전달']
 ])}
 ${choice(state,'order','재정렬',[['same','검색 순서 유지'],['leaf','잎 문단을 앞으로']])}
 ${choice(state,'citation','주장에 붙일 문단',[['match','내용에 맞게 연결'],['swap','두 인용 맞바꾸기']])}`
 // V2의 질문에서 12쪽 두 근거만 추적한다. 다른 쪽의 순위를 다시 계산하지 않는다.
 const {stage}=state
 const allowed=stage!=='edition'
 const page=allowed&&stage!=='ingest'
 const chunks=page?['12-1','12-2'].slice(0,stage==='split'?1:2):[]
 const candidates=chunks.slice(0,stage==='limit'?1:2)
 const ranked=state.order==='leaf'?[...candidates].reverse():candidates
 const sent=ranked.slice(0,stage==='context'?1:2)
 const cause={edition:'판본 불일치',ingest:'12쪽 반입 누락',split:'분할 중 둘째 문단 유실',limit:'검색 후보 수 부족',context:'모델 입력에서 둘째 후보 제외'}[stage]
 const list=ids=>ids.join(', ')||'없음'
 const steps=[['허용 판본',allowed?'제2판':'없음'],['반입',page?'12쪽':'해당 쪽 없음'],
  ['분할',list(chunks)],['검색',list(candidates)],['재정렬',list(ranked)],['모델 입력',list(sent)]]
 const [root,leaf]=state.citation==='swap'?['12-2','12-1']:['12-1','12-2']
 const citation=sent.includes(root)&&sent.includes(leaf)
  ?`흡수 → ${root} · 합성 → ${leaf}<br><b>${root==='12-1'?'인용 일치':'인용 오류'}</b>`
  :'인용 보류 · 두 주장을 모두 대조할 수 없다.'
 const status=`<ol>${steps.map(([step,value])=>`<li>${step} → ${value}</li>`).join('')}</ol>
 <p>${cause?'처음 끊긴 곳 · '+cause:'두 문단이 모델에 도착했다.'}</p>
 <b>검색 ${candidates.length===2?'성공':'누락'} · ${candidates.length}/2</b>
 <p>${citation}</p>`
 const note='<a href="#project/2">V2 실습</a>의 normal, missing, wrong은 각각 기본 조건, 상위 1개 검색, 인용 맞바꾸기에 해당한다. 여기서는 두 근거만 추적한다. 판본 교체와 재정렬, 입력 잘림은 원인을 비교하기 위해 추가한 가정이다. 실제 검색 순위는 <a href="#read/75">광합성 근거 찾기</a>에서 바꿔 보자.'
 return {body,status,note}
}

function chunking(state){
 const overlap=({0:0,100:100,200:200})[state.overlap]??100
 const step=400-overlap
 const chunks=[]
 for(let start=0;start<900;start+=step){
  const end=Math.min(900,start+400)
  chunks.push({start,end,whole:start<=390&&end>=410})
  if(end===900)break
 }
 const total=chunks.reduce((sum,{start,end})=>sum+end-start,0)
 const body=`<h3>조건과 결과를 함께 읽을 수 있을까?</h3>
 <p>900토큰짜리 실험 기록을 최대 400토큰씩 자른다. 위치 390~399에는 수온 조건이, 400~409에는 기포 관찰이 있다. 겹침 없이 자르면 두 내용을 한 조각에서 읽을 수 있을까?</p>
 ${choice({overlap},'overlap','이웃 조각과 겹치는 토큰 수',[['0','0'],['100','100'],['200','200']])}`
 const status=`한 번에 이동할 거리 · 400 − ${overlap} = ${step}토큰
 <svg viewBox="0 0 300 ${chunks.length*18+14}" role="img" aria-label="조각별 범위와 조건부터 결과까지의 세로 띠">
 ${chunks.map(({start,end},i)=>`<rect x="${start/3}" y="${i*18+5}" width="${(end-start)/3}" height="13" rx="3" fill="var(--accent)" opacity=".65"/>`).join('')}
 <rect x="130" width="6.667" height="100%" fill="currentColor"/></svg>
 <ol>${chunks.map(({start,end,whole})=>`<li>${start} 이상 ${end} 미만${whole?' · 둘 다 포함':''}</li>`).join('')}</ol>
 <b>총 ${total}토큰 · 중복 ${total-900}토큰</b>
 <p>${chunks.some(chunk=>chunk.whole)?'조건과 결과를 함께 읽을 수 있다.':'조건과 결과가 갈라진다.'}</p>`
 return {body,status,note:'세로 띠는 조건과 결과를 합친 20토큰이다. 이 구간을 통째로 포함하는 조각이 있어도 실제로 검색될지는 별도로 확인한다.'}
}

function frequency(state){
 const f=Number(state.freq??1)
 const length=Number(state.length??100)
 const penalty=1.2*(0.25+0.75*length/100)
 const weight=n=>n*2.2/(n+penalty)
 const body=`<h3>‘광합성’을 두 번 쓰면 점수도 두 배가 될까?</h3>
 <p>교재 전체에서 이 낱말이 나온 문단 수는 고정한다. 평균 길이가 100단어일 때 같은 문단에서 반복 횟수를 한 번씩 늘리면 증가 폭은 어떻게 될까?</p>
 ${choice(state,'freq','문단 속 등장 횟수 f',[['1','1회'],['2','2회'],['3','3회'],['10','10회']])}
 ${choice({length},'length','문단 길이 L',[['50','50단어'],['100','100단어'],['200','200단어']])}`
 const status=`길이 보정값 · 1.2 × (0.25 + 0.75 × ${length}/100) = ${penalty.toFixed(2)}
 <p>${f} × 2.2 ÷ (${f} + ${penalty.toFixed(2)})</p>
 <b>빈도 항 · ${weight(f).toFixed(3)}</b>
 <p>한 번 더 쓸 때 증가량 · ${weight(f+1).toFixed(3)} − ${weight(f).toFixed(3)} ≈ ${(weight(f+1)-weight(f)).toFixed(3)}</p>
 <svg viewBox="0 0 300 45" role="img" aria-label="위는 현재 값, 아래는 한 번 더 쓴 값. 두 막대의 기준은 2.2">
 ${[f,f+1].map((n,i)=>`<rect y="${i*22}" width="${weight(n)*300/2.2}" height="15" fill="${i?'var(--teal)':'var(--accent)'}"/>`).join('')}</svg>`
 return {body,status,note:'위 막대는 현재 값, 아래는 한 번 더 쓴 값이다. 여기서는 최대 2.2에 가까워지는 형태를 쓴다. 같은 단어의 빈도 항만 비교했으므로 전체 검색 점수나 순위는 따로 계산해야 한다.'}
}

const labs={65:chunking,72:frequency,82:trace}

export function renderLab(id,state){
 if(!labs[id])return ''
 const {body,status,note}=labs[id](state)
 return `${body}<div role="status">${status}</div><p>${note}</p>`
}

export function bindLab(root,id,state){
 root.onchange=({target})=>{
  if(target.tagName!=='SELECT')return
  state[target.name]=target.value
  root.querySelector('[role=status]').innerHTML=labs[id](state).status
 }
}
