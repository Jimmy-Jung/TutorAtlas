// JunyoungJung · 2026-12-14
// 개념 순번은 진도와 북마크에도 사용한다. 인접한 목차를 관련 지식으로 추정하지 않는다.
export function attachReading(concepts, source) {
  const sections = source.split(/^## /m).slice(1)
  for (const section of sections) {
    const [head, ...blocks] = section.trim().split(/^### /m)
    const [label, name] = head.trim().split(' · ')
    const [number, title] = label.split('. ')
    const c=concepts[Number(number)-1]
    if (!c || c.title || c.name!==name) throw new Error('개념 번호를 확인하세요. '+number)
    const parts = Object.fromEntries(blocks.map((part,index) => {
      const cut=part.indexOf('\n')
      const prefix=number+'.'+(index+1)+' '
      if (!part.startsWith(prefix)) throw new Error('해설 소제목 번호를 확인하세요. '+number)
      return [part.slice(prefix.length,cut), part.slice(cut+1).trim()]
    }))
    const why=parts['왜 필요한가'], how=parts['동작 원리'], application=parts['학습 튜터 사례']
    const [question,...answer]=(parts['이해 확인']??'').split(/\n\n+/)
    const check=[question, answer.join('\n\n')]
    const route=(parts['시스템 안의 위치']??'').split(' → ')
    const peerIDs=Array.from((parts['관련 개념']??'').matchAll(/#read\/(\d+)\)/g), m=>Number(m[1]))
    const sources=Array.from((parts['심화 학습 자료']??'').matchAll(/^- \[(.+?)\]\((https:[^\s]+)\)$/gm),m=>[m[1],m[2]])
    if (!title || !why || !how || !application || !check[0] || !check[1] || route.length<2 || !sources.length ||
        !peerIDs.length || peerIDs.some(id=>!concepts[id] || id===c.id)) throw new Error('해설 구성을 확인하세요. '+number)
    const search=[c.name,title,c.def,c.ex,why,how,application,question,...route].join(' ').toLowerCase()
    Object.assign(c,{title,why,how,application,check,route,peerIDs,sources,search})
  }
  if(concepts.some(c=>!c.title))throw new Error('해설 누락')
}

// 실습 목표가 해당 개념과 직접 맞을 때만 표시한다.
const practice=[
  [5,6,7], [2,8,86,87,89,91], [72,73,74,75,76,178], [100,101,102,103,104,106,111,123], [148,152,155,156,161]
]
export const simulatorFor=id=>practice.findIndex(set=>set.includes(id))
export const sampleFor=id=>[
  [83,85],[12,13,14,16],[74,75,78],[101,103,104,106,111,123],[125,128,129,130,140,141],[148,149,161,167],[169,171,173,177],[33,41,188]
].findIndex(set=>set.includes(id))
