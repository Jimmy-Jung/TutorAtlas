// JunyoungJung · 2026-12-15
import {manuscript} from './chapters.js?v=7'

// 절 번호는 목차에서 계산한다. 영구 기록과 내부 링크는 개념 사전 ID를 쓴다.
export function makeBook(concepts,source=manuscript){
 const conceptsById=new Map(concepts.map(c=>[c.id,c]))
 const parts=[], sections=[], byId=new Map()
 let part,chapter,number=0
 for(const line of source.trim().split('\n')){
  if(line.startsWith('# ')){
   part={title:line.slice(2),number:parts.length+1,chapters:[]}
   parts.push(part)
   chapter=null
  }else if(line.startsWith('## ')){
   chapter={title:line.slice(3),number:++number,items:[]}
   part.chapters.push(chapter)
  }else{
   const [,key,intro,question]=line.match(/^(\d+) ([^|]+)\|(.+)$/)||[]
   const id=Number(key)
   if(!chapter||!key)throw Error('교재 목차를 확인하세요. '+line)
   if(!conceptsById.has(id))throw Error('사전에 없는 개념 ID: '+line)
   if(byId.has(id))throw Error('목차 개념 ID 중복: '+line)
   const item={id,part,chapter,intro,question,concept:conceptsById.get(id),position:sections.length,
    label:chapter.number+'.'+(chapter.items.length+1)}
   chapter.items.push(item)
   sections.push(item)
   byId.set(id,item)
  }
 }
 for(const c of concepts){
  if(!byId.has(c.id))throw Error('목차 누락: '+c.id+' '+c.name)
 }
 return {sections,byId,parts}
}

export const isChapterEnd=item=>item===item.chapter.items.at(-1)
export const isPartEnd=item=>isChapterEnd(item)&&item.chapter===item.part.chapters.at(-1)
