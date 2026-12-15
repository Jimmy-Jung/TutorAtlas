// JunyoungJung · 2026-12-14
// 사전의 마지막 열은 #read, #book, 학습 기록에서 공유하는 고정 ID다.
// 기존 해설의 001은 ID 0이다. 행의 위치나 표시용 절 번호에서 ID를 계산하지 않는다.
export function loadConcepts(handbook, source) {
  const concepts=new Map()
  let group=0
  for(const line of handbook.split('\n')){
    if(line.startsWith('## '))group=Number(line.slice(3,5))-1
    if(!/^\| .+ \| P\d \|/.test(line))continue
    const [name,p,def,ex,key]=line.split('|').slice(1).map(x=>x.trim())
    const id=Number(key)
    if(!/^\d+$/.test(key)||!Number.isSafeInteger(id))throw Error('사전 개념 ID 오류: '+name)
    if(concepts.has(id))throw Error('사전 개념 ID 중복: '+id+' '+name)
    concepts.set(id,{id,name,p,def,ex,m:group})
  }
  const sections = source.split(/^## /m).slice(1)
  for (const section of sections) {
    const [head, ...blocks] = section.trim().split(/^### /m)
    const [label, name] = head.trim().split(' · ')
    const [number, title] = label.split('. ')
    const c=concepts.get(Number(number)-1)
    if (!c || c.title || c.name!==name) throw new Error('개념 번호를 확인하세요. '+number)
    const parts = Object.fromEntries(blocks.map((part,index) => {
      const cut=part.indexOf('\n')
      const prefix=number+'.'+(index+1)+' '
      if (!part.startsWith(prefix)) throw new Error('해설 소제목 번호를 확인하세요. '+number)
      return [part.slice(prefix.length,cut), part.slice(cut+1).trim()]
    }))
    const why=parts['왜 필요한가'], how=parts['동작 원리'], application=parts['학습 튜터 사례']
    const [check,prediction]=(parts['이해 확인']??'').split(/^#### 결과 예측$/m).map(block=>{
      const [question,...answer]=block.trim().split(/\n\n+/)
      if(!question||!answer.length)throw Error('이해 확인 질문과 해설을 확인하세요. '+number)
      return [question,answer.join('\n\n')]
    })
    const route=(parts['시스템 안의 위치']??'').split(' → ')
    const peerIDs=Array.from((parts['관련 개념']??'').matchAll(/#read\/(\d+)\)/g), m=>Number(m[1]))
    const sources=Array.from((parts['심화 학습 자료']??'').matchAll(/^- \[(.+?)\]\((https:[^\s]+)\)$/gm),m=>[m[1],m[2]])
    if (!title || !why || !how || !application || route.length<2 || !sources.length ||
        !peerIDs.length) throw new Error('해설 구성을 확인하세요. '+number)
    for(const id of peerIDs){
      if(!concepts.has(id)||id===c.id)throw Error(name+' 관련 개념 링크 오류: #read/'+id)
    }
    const search=[c.name,title,c.def,c.ex,why,how,application,check[0],prediction?.[0],...route].join(' ').toLowerCase()
    Object.assign(c,{title,why,how,application,check,prediction,route,peerIDs,sources,search})
  }
  const entries=[...concepts.values()]
  const missing=entries.find(c=>!c.title)
  if(missing)throw new Error('해설 누락: '+missing.id+' '+missing.name)
  return entries
}

// 실습 목표가 해당 개념과 직접 맞을 때만 표시한다.
const practice=[
  [5,6,7], [2,8,86,87,89,91], [72,73,74,75,76,178], [100,101,102,103,104,106,111,123], [148,152,155,156,161]
]
export const simulatorFor=id=>practice.findIndex(set=>set.includes(id))

// 같은 단계의 기본 과제와 추가 과제는 한 절에 하나만 연결한다.
const samples=[
  {stage:0,ids:[83,85]},
  {stage:1,ids:[12,13,14,16]},
  {stage:2,ids:[74,75,78]},
  {stage:3,ids:[101,103,104,106,111,123]},
  {stage:4,ids:[125,128,129,130,140,141]},
  {stage:5,ids:[148,149,156,161,167]},
  {stage:6,ids:[169,171,173,177,196]},
  {stage:6,ids:[185,189],variant:'observation'},
  {stage:7,ids:[33,34,37,41,188]},
  {stage:7,ids:[48,57,60],variant:'tuning'}
]
export const sampleLinkFor=id=>samples.find(sample=>sample.ids.includes(id))
export const sampleFor=id=>sampleLinkFor(id)?.stage??-1
