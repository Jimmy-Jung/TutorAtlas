// JunyoungJung · 2026-12-14
import {cases} from './cases.js?v=7'

// 도식에는 편집한 로컬 교재 데이터와 선택지에서 계산한 숫자만 사용한다.
const pair=s=>[s.slice(0,s.indexOf('=')),s.slice(s.indexOf('=')+1)]
function bars(rows,limit,unit=''){
 const max=limit||Math.max(...rows.map(r=>+r[1]))
 return `<div class="plots">${rows.map(([label,v])=>`<div><b>${label}</b><span><i style="width:${v/max*100}%"></i></span><em>${v}${unit}</em></div>`).join('')}</div>`
}
function partition(rows){
 return `<div class="partition">${rows.map(([k,v])=>`<i style="flex:${v}" title="${k} · ${v}"></i>`).join('')}</div><div class="keys">${rows.map(([k,v])=>`<span>${k} <b>${v}</b></span>`).join('')}</div>`
}
function grid(rows){
 const seen=new Map()
 return `<div class="tiles" style="--cols:${rows[0][1].split(',').length}">${rows.map(([k,v])=>`<b>${k}</b>`+v.split(',').map(x=>{
 if(!seen.has(x))seen.set(x,seen.size%4)
 return `<span class="${x==='·'?'empty':'tone'+seen.get(x)}">${x}</span>`
 }).join('')).join('')}</div>`
}
function sequence([actors,...msgs]){
 const names=actors.split(',')
 return `<div class="lanes"><div>${names.map(x=>`<b>${x}</b>`).join('')}</div>${msgs.map(msg=>{
 const [from,to]=[+msg[0],+msg[1]],label=msg.slice(3)
 return `<div class="message"><span class="${from>to?'reverse':''}" style="grid-column:${2+2*Math.min(from,to)} / span ${2*Math.abs(to-from)}" aria-label="${names[from]}에서 ${names[to]}로">${label}</span></div>`
 }).join('')}</div>`
}
function branch(rows,merge){
 const outer=([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`
 const head=outer(rows[merge?2:0])
 const sides=`<div class="branches">${rows.slice(merge?0:1,merge?2:3).map(outer).join('')}</div>`
 const lines=`<svg aria-hidden="true" viewBox="0 0 400 36" preserveAspectRatio="none"><path d="M50 0V18H350V0M200 18V35" /></svg>`
 return `<div class="fork ${merge?'merge':''}">${merge?sides+lines+head:head+lines+sides}</div>`
}
function diagram(type,data){
 const fields=data.split('/'),rows=fields.map(pair)
 switch(type){
 case 'T':return sequence(fields)
 case 'G':return grid(rows)
 case 'B':return bars(rows)
 case 'P':return bars(rows,100,'%')
 case 'S':return partition(rows)
 case 'M':case 'F':return branch(rows,type==='M')
 case 'L':return `<ol class="ladder">${rows.map(([k,v])=>`<li><b>${k}</b><span>${v}</span></li>`).join('')}</ol>`
 case 'C':return `<div class="compare">${fields.map(s=>{const [h,...rest]=s.split(/(?<! )=(?! )/);return `<div><b>${h}</b><span>${rest[0]}</span><strong>${rest.slice(1).join('=')}</strong></div>`}).join('')}</div>`
 }
}

function choices(options,i){
 if(i==null)return `<div class="fixed-condition">${options[0]}</div>`
 return `<div class="fig-options">${options.map((option,j)=>`<button type="button" data-fig="${j}" aria-pressed="${i===j}">${option}</button>`).join('')}</div>`
}
const formula=s=>`<div class="equation">${s}</div>`
function attention(row){
 const words=['뿌리가','물을 흡수해.','그 물은','어디로 갈까?']
 const values=[[100],[35,65],[14,76,10],[8,29,17,46]]
 return `<div class="heat"><b>조회 ↓　참조 →</b>${words.map(v=>`<b>${v}</b>`).join('')}${words.map((v,j)=>`<b>${v}</b>`+words.map((_,k)=>{
 const n=values[j][k]
 return n?`<span style="background:rgba(21,86,202,${0.07+n*.009});color:${n>54?'white':'#123566'}" class="${j===row?'marked':''}">${n}%</span>`:'<span class="masked">×</span>'
 }).join('')).join('')}</div>`
}
function transformer(i,selection){
 const panels=[
 [`<div class="tokens">${['뿌리가','물을 흡수해.','그 물은','어디로 갈까?'].map((s,j)=>`<div><b>${s}</b><small>위치 ${j+1}</small><i></i></div>`).join('')}</div><div class="block-flow"><span>자기 어텐션</span> → <span>피드포워드</span> <b>↻ 여러 층</b></div>`,'네 덩어리로 단순화했다. 색 띠는 입력 벡터를 나타낸다. 순서 정보가 반영되고, 각 층에서 위치 사이의 정보를 섞은 뒤 위치별로 변환한다. 그림에서는 잔차 연결과 정규화를 생략했다.'],
 [attention(2),'파란색 테두리의 ‘그 물은’ 행을 가로로 읽는다. 한 헤드에서 ‘물을 흡수해.’의 값 벡터에 76%를 곱해 섞는 예다. ×는 아직 볼 수 없는 미래 위치다. 비중만으로 모델의 판단 이유를 확정할 수는 없다.'],
 [formula('마지막 위치의 표현 → 어휘별 점수 → Softmax')+bars([['‘줄기’',68],['‘먼저’',21],['기타 후보 합',11]],100,'%'),'마지막 위치에서 얻은 분포의 예다. 가장 높은 후보 ‘줄기’를 택하면 다음 입력 끝에 ‘줄기’가 붙는다. 이 비율은 설명 전체의 정확도를 나타내지 않는다.']]
 return ['“뿌리가 물을 흡수해. 그 물은 어디로 갈까?”',choices(['① 입력과 층','② 참조 비중','③ 다음 토큰'],selection)+panels[i][0],panels[i][1]]
}
function demo(id,selection){
 const i=selection??0
 switch(id){
 case 0:return transformer(i,selection)
 case 1:{
 const w=[.8,.5,.2][i]
 return ['참조 비중을 바꾸면 어떤 정보가 남을까?',choices(['80 대 20','50 대 50','20 대 80'],selection)+bars([['뿌리 [1, 0]',w*100],['물 [0, 2]',Math.round((1-w)*100)]],100,'%')+formula(`${w} × [1, 0] + ${(1-w).toFixed(1)} × [0, 2] = [${w}, ${(2-2*w).toFixed(1)}]`),'‘그 물은’을 읽을 때 뿌리와 물 두 위치만 남겼다. 두 값 벡터를 각각 [1, 0], [0, 2]로 가정한다. 두 번째 값 벡터의 크기가 2여서 가중치를 똑같이 주어도 출력의 두 번째 성분이 두 배가 된다.']
 }
 case 5:case 6:{
 const soft=id===5,logits=[[2,1],[12,11],[2,2]][i]
 const weights=soft?logits.map(v=>Math.exp(v-Math.max(...logits))):[.60,.25,.10,.05].map((p,j)=>j<([4,3,2,4][i])?p**(i===3?2:1):0)
 const total=weights.reduce((a,b)=>a+b,0)
 return [soft?'점수를 나란히 올리면 확률이 바뀔까?':'후보를 줄인 뒤 확률은 어떻게 달라질까?',choices(soft?['점수 2, 1','둘 다 +10','점수 2, 2']:['기본 분포','k = 3','p = 0.8','T = 0.5'],selection)+bars(weights.map((v,j)=>[['뿌리','먼저','이제','다음'][j],(v*100/total).toFixed(1)]),100,'%'),soft?'최대 점수를 빼면 [2, 1]과 [12, 11]은 둘 다 [0, −1]이다. 점수 차이가 같으면 두 후보의 확률도 같다.':['첫 후보 하나의 확률은 60%다. 설정을 하나씩 바꿔 어떤 후보가 남는지 확인한다.','상위 세 개의 원래 확률 합은 0.95다. 각각을 이 합으로 나눠 전체를 다시 100%로 맞춘다.','0.60 + 0.25 = 0.85에서 기준을 넘는다. 두 후보 중 첫째의 새 확률은 0.60 ÷ 0.85다.','온도를 절반으로 낮추면 여기서는 원래 확률을 제곱한 뒤 다시 정규화한 것과 같다. 낮은 확률의 후보도 남는다.'][i]]
 }
 case 34:{
 const len=[1024,2048,4096][i]
 return ['앞부분을 다시 쓰는 데 필요한 메모리',choices(['1,024토큰','2,048토큰','4,096토큰'],selection)+bars([['Key',len/16],['Value',len/16],['합계',len/8]],512,' MiB')+formula(`2 × 32층 × 8 KV 헤드 × 128차원 × 2바이트 × ${len} = ${len/8} MiB`),'요청 하나의 각 위치에 K와 V를 모두 저장하면 토큰당 128 KiB다. 길이가 두 배면 저장량도 두 배다. 블록의 빈 공간과 관리 정보는 제외했다.']
 }
 case 75:{
 const k=[10,1,60][i],a=1/(k+1),b=2/(k+2)
 return ['두 검색 결과에 모두 등장한 B의 순위',choices(['k = 10','k = 1','k = 60'],selection)+grid([['어휘 순위','A · 1위,B · 2위'],['의미 순위','C · 1위,B · 2위']])+bars([['A · C 각각',a.toFixed(4)],['B',(b).toFixed(4)]],.7),`A와 C는 각각 1/${k+1}, B는 1/${k+2} + 1/${k+2}점을 얻는다. 이 예에서는 2위를 두 번 한 B가 한 번만 1위인 A보다 앞선다.`]
 }
 case 103:{
 const messages=['모델,실행기,자료','01 #7 자막 요청','12 권한 확인 후 조회']
 if(i===2)messages.push('12 취소 요청','21 늦은 자막 폐기')
 else{
  messages.push('21 #7 광합성 자막','10 자막과 함께 재호출','01 #8 교재 요청','12 판본 확인 후 검색','21 #8 교재 42쪽')
  if(!i)messages.push('10 교재와 함께 재호출','01 설명과 확인 질문')
 }
 return ['자막에서 교재로 이어지는 도구 호출',choices(['정상 응답','예산 소진','실행 취소'],selection)+sequence(messages)+formula(['응답 검사 → 학생에게 전달','모델 2회 사용 → 중단','취소 확인 → 재호출 생략'][i]),['첫 결과에서 검색어를 얻고, 두 번째 결과를 근거로 흡수와 합성의 차이를 설명한다. 모델은 세 번 호출된다.','교재를 찾았지만 결과를 읽고 설명을 쓸 세 번째 모델 호출이 남지 않았다.','실행 중인 조회가 끝나더라도 취소한 턴의 결과는 다음 모델 호출에 쓰지 않는다.'][i]]
 }
 case 156:{
 const a=i ? .04 : .36,b=i ? .48 : .12,q=a/(a+b),next=q+(1-q)*.15
 return ['이 한 번의 풀이로 숙달 추정이 얼마나 바뀔까?',choices(['정답을 관찰','오답을 관찰'],selection)+bars([['풀이 전',40],['관찰 직후',(100*q).toFixed(2)],['다음 시점',(100*next).toFixed(2)]],100,'%')+formula(`q = ${a} ÷ (${a} + ${b}) ≈ ${q.toFixed(4)}`),`실수율 10%, 추측률 20%를 가정했다. ${i?'숙달했지만 틀리는 경로는 0.4 × 0.1, 미숙달 상태에서 틀리는 경로는 0.6 × 0.8이다.':'숙달해서 맞힌 경로는 0.4 × 0.9, 추측으로 맞힌 경로는 0.6 × 0.2다.'} 미숙달로 남은 비율의 15%가 이번에 배웠다고 보고 다음 시점을 계산한다.`]
 }
 }
}
// 실측치나 모델의 실제 설정으로 오해할 수 있는 가상 수치에만 표시한다.
const illustrativeValues=new Set([
 0,1,2,3,4,5,6,8,26,31,34,41,53,54,56,57,60,61,
 67,68,69,72,73,75,78,87,88,148,152,155,156,158,159,165,
 168,169,171,172,175,176,177,181,182,183,185,188,189,195
])
function figureBody(id,i){
 const entry=cases.get(id)
 const [title,content,caption]=entry?[entry[1],diagram(entry[0],entry[2]),entry[3]]:demo(id,i)
 return `<div class="fig-head"><span>${entry||i==null?'그림으로 이해하기':'직접 바꿔 보기'}</span>${illustrativeValues.has(id)?'<small>학습용 예시</small>':''}</div><h3>${title}</h3><div class="drawing">${content}</div><figcaption>${caption}</figcaption>`
}
// 교재 본문은 선택 버튼 없이 기본 예시를 보여 준다. 번호를 넘기면 학습 도구와 사전의 선택지를 표시한다.
export function illustration(id,selection=null){
 return `<figure class="visual">${figureBody(id,selection)}</figure>`
}
export function bindIllustration(id,root=document,onSelect){
 const figure=root.querySelector('.visual')
 figure.onclick=e=>{
 const control=e.target.closest('[data-fig]')
 if(!control)return
 const i=Number(control.dataset.fig)
 onSelect?.(i)
 figure.innerHTML=figureBody(id,i)
 figure.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
 }
}

// 목록과 상세 페이지는 같은 제목을 사용한다.
export function figureIndex(id){
 const entry=cases.get(id)
 const [type,title,,caption]=entry||['interactive',...demo(id,0)]
 return {title,interactive:type==='interactive',search:[title,caption].join(' ').toLowerCase()}
}
