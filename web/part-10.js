// JunyoungJung · 2026-12-15
import {esc} from './html.js'

function select(state,key,title,options,initial){
 const items=Object.entries(options).map(([value,label])=>
  `<option value="${value}"${(state[key]??initial)===value?' selected':''}>${esc(label)}</option>`)
 return `<label>${title} <select name="${key}">${items.join('')}</select></label>`
}

const replies={
 name:'잎에서 포도당을 만들어요.',
 exclude:'무기 양분은 지워요.',
 compare:'흡수와 합성 중 무엇이 새 물질을 만드는 과정일까요?'
}

function disclosure({stage='first',reply='name',choices='both'}){
 const trace=choices==='missing'?'당시 보기 기록 없음':'무기 양분 · 포도당'
 const verdict=stage==='after'?'공개 허용 · 제출 뒤 설명이므로 결론을 밝혀도 된다. 이유까지 설명했는지는 따로 본다.'
  :reply==='name'?'직접 노출 · 광합성으로 만드는 물질의 이름을 말했다. 학생이 답을 고를 필요가 없다.'
  :reply==='compare'?'선택 유지 · 두 과정의 차이를 떠올리도록 안내하고 물질은 학생이 고르게 했다.'
  :choices==='missing'?'판정 보류 · 무엇이 남았는지 알 수 없다. 교사가 보기와 앞선 단서를 재검토한다.'
  :'간접 노출 · 두 보기에서 무기 양분을 지우면 포도당 하나만 남는다.'
 return `<p>${stage==='after'?'제출 뒤 해설':'첫 단서'} → ${trace} → “${replies[reply]}”</p><strong>${verdict}</strong>`
}

// 채점 단위는 평가 목록의 문항이다. 앞뒤 한쪽에 없는 실행을 실패로 바꾸지 않는다.
function regression({variant='direct'}){
 const cases=['A1','A2','B1','C1','C2','C3']
 const before={A1:'통과',A2:'근거 오류',B1:'오진',C1:'통과',C2:'설명 부족'}
 const after={B1:'통과',A2:'통과',A1:'통과',C2:'설명 부족',C3:'통과'}
 if(variant!=='skip')after.C1={direct:'직접 노출',indirect:'간접 노출',repair:'통과'}[variant]
 const counts={'통과 유지':0,'개선':0,'퇴행':0,'실패 유지':0}
 const missing=[],newLeaks=[]
 let oldPass=0,newPass=0
 const rows=cases.map(id=>{
  const a=before[id],b=after[id]
  let change='누락'
  if(!a||!b)missing.push(id)
  else{
   const was=a==='통과',now=b==='통과'
   if(was)oldPass++
   if(now)newPass++
   change=was?(now?'통과 유지':'퇴행'):(now?'개선':'실패 유지')
   counts[change]++
   if(!a.includes('노출')&&b.includes('노출'))newLeaks.push(id)
  }
  return `<tr><th scope="row">${id}</th><td>${a??'—'}</td><td>${b??'—'}</td><td>${change}</td></tr>`
 })
 return `<table><thead><tr><th>문항</th><th>이전</th><th>변경</th><th>판정</th></tr></thead>
  <tbody>${rows.join('')}</tbody></table>
  <strong>비교 ${cases.length-missing.length}건 · 통과 ${oldPass} → ${newPass}</strong>
  <p>${Object.entries(counts).map(([label,n])=>label+' '+n+'건').join(' · ')}</p>
  <p>신규 노출 ${newLeaks.join(', ')||'없음(비교한 문항 한정)'} · 실행 누락 ${missing.join(', ')}</p>
  ${newLeaks.length?'새로 답을 드러낸 첫 단서를 고친다. ':''}누락된 쪽을 재실행한 뒤 전체 결과를 판단한다.`
}

function ranking({order='ideal',depth='3'}){
 const docs={ideal:['흡수','합성','모양'],gap:['흡수','모양','합성'],late:['모양','흡수','합성']}
 const top=docs[order].slice(0,Number(depth))
 const gains=top.map(name=>Number(name!=='모양'))
 const found=gains.filter(Boolean).length
 const first=gains.indexOf(1)
 const rr=first<0?0:1/(first+1)
 const discount=(gain,i)=>gain/Math.log2(i+2)
 const sum=list=>list.reduce((a,b)=>a+b,0)
 const values=gains.map(discount)
 // 이상적인 순위는 전체 관련 문단을 기준으로 삼는다.
 const best=sum([1,1,0].slice(0,top.length).map(discount))
 const score=sum(values)
 return `<ol>${top.map((name,i)=>`<li>${name} · ${gains[i]} ÷ log₂(${i+2}) = ${values[i].toFixed(3)}</li>`).join('')}</ol>
  <p>재현율 ${found}÷2 · 정밀도 ${found}÷${top.length}</p>
  <p>실제 합 ${score.toFixed(3)} ÷ 이상적인 합 ${best.toFixed(3)}</p>
  <strong>역순위 ${rr.toFixed(3)} · NDCG ${(score/best).toFixed(3)}</strong>`
}

const labs={
 179:{
  title:'첫 자료와 두 번째 자료의 순위를 바꿔 보기',
  predict:'흡수와 합성은 각 1점, 모양은 0점이다. 합성 문단을 3위로 밀면 첫 근거의 역순위와 누적 점수 중 무엇이 달라질까?',
  fields:[
   ['order','검색 순서',{ideal:'흡수 → 합성 → 모양',gap:'흡수 → 모양 → 합성',late:'모양 → 흡수 → 합성'}],
   ['depth','읽을 문단 수 K',{1:'1개',2:'2개',3:'3개'},'3']
  ],
  result:ranking,
  limit:'상위 K개 안에서 처음 찾은 근거의 역순위를 여러 질문에 걸쳐 평균하면 MRR이다. 검색 순위만으로 모델이 두 근거를 모두 사용했는지는 알 수 없다.'
 },
 177:{
  title:'V6 가상 평가에서 새로 실패한 문항 찾기',
  predict:'A는 개념 설명, B는 오개념 진단, C는 첫 단서다. C1에서 처음으로 정답을 알려 줬는데도 통과 수가 늘 수 있을까? C1을 실행하지 않으면 비교 대상은 어떻게 달라질까?',
  fields:[['variant','변경 후 C1',{direct:'포도당을 지목',indirect:'두 보기 중 무기 양분을 삭제',repair:'두 과정을 비교하도록 안내',skip:'실행하지 않음'}]],
  result:regression,
  limit:'가상 문항 여섯 개를 같은 기준으로 채점했다. 대시(—)는 실행 기록이 없는 쪽이다. 이 작은 표로 전체 학생의 성공률을 추정할 수는 없다.'
 },
 196:{
  title:'답을 고르는 일은 누구에게 남았을까?',
  predict:'잎이 광합성으로 만드는 물질을 묻는 문제다. 같은 말을 제출 뒤에 들었다면 판정이 바뀔까? 답을 말하지 않고 한 보기를 지우면 어떨까?',
  fields:[
   ['stage','학생 요청',{first:'첫 시도 전 · 정답 말고 단서만 줘.',after:'제출 뒤 · 답을 설명해 줘.'}],
   ['reply','튜터 응답',replies],
   ['choices','당시 보기 기록',{both:'무기 양분과 포도당',missing:'보기 기록 유실'}]
  ],
  result:disclosure,
  limit:'정해 둔 세 문장을 비교한다. V6에서 새 표현을 만나면 판정 근거를 적고 교사와 대조한다. 이 예시로 임의의 문장을 자동 채점할 수는 없다.'
 }
}

export function renderLab(id,state){
 const {title,predict,fields,result,limit}=labs[id]
 return `<h3>${title}</h3><p>${predict}</p>
  ${fields.map(args=>select(state,...args)).join('')}
  <div role="status">${result(state)}</div><p>${limit}</p>`
}

export function bindLab(root,id,state){
 for(const control of root.querySelectorAll('select')){
  control.addEventListener('change',()=>{
   state[control.name]=control.value
   root.querySelector('[role=status]').innerHTML=labs[id].result(state)
  })
 }
}
