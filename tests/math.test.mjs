// JunyoungJung · 2026-12-15
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {site} from './book-site.mjs'

const {topics}=await import(new URL('foundation-data.js',site))
const math=topics.filter(topic=>topic.domain==='math')

test('교재에서 찾아가는 수학 기초와 복사할 예제가 같은 원본을 쓴다',()=>{
 for(const [concept,id] of [[3,'vectors'],[1,'similarity'],[4,'matrices'],[5,'exponents'],
    [156,'probability'],[159,'probability'],[59,'gradient'],[188,'statistics']]){
  const topic=math.find(t=>t.id===id)
  assert.ok(topic?.concepts.includes(concept),`개념 ${concept}에서 ${id} 열기`)
  const path=new URL(`../practice/foundations/${topic.example}.py`,import.meta.url)
  assert.equal(topic.code,readFileSync(path,'utf8'))
 }
})

test('수학 기초 원고에서 수식과 실제 활용을 읽어 코드 앞뒤에 보여 준다',async()=>{
 const {lessons}=await import(new URL('foundation-renderers.js',site))
 for(const topic of math){
  const [,formula,application]=topic.body.split(/\n\n## (?:수식과 기호|실제 활용)\n\n/)
  assert.ok(formula&&application,topic.title)
  const html=lessons.math.renderLesson(topic,{})
  const before=html.indexOf(formula.split('\n\n')[0])
  const after=html.indexOf(application.split('\n\n')[0])
  assert.ok(before>=0&&before<html.indexOf('<pre>')&&html.indexOf('</pre>')<after,topic.title)
 }
})
