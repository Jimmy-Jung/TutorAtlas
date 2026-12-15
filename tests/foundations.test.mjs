// JunyoungJung · 2026-12-15
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'

const {topics}=await import(new URL('foundation-data.js',site))
test('정적 교재에서 세 분야의 대표 진입점과 선행 주제를 열 수 있다',async()=>{
 const {lessons}=await import(new URL('foundation-renderers.js',site))
 for(const [domain,key,concept,project] of [
  ['math','similarity',1,2],['math','exponents',158,0],['math','exponents',179,6],
  ['python','python-questions',12,0],['server','server-http',16,1]
 ]){
  const entry=topics.find(t=>t.id===key)
  assert.equal(entry?.domain,domain,key)
  assert.ok(entry.concepts.includes(concept),key+' 교재')
  assert.ok(entry.projects.includes(project),key+' 실습')
 }
 for(const topic of topics){
  const label='#foundations/'+topic.id
  assert.ok(topic.body.trim()&&topic.concepts.length&&topic.projects.length,label)
  assert.match(lessons[topic.domain].renderLesson(topic,{}),/\S/,label)
  for(const previous of topic.prerequisites){
   assert.ok(topics.some(t=>t.id===previous),label+' → '+previous)
  }
 }
})

test('지식맵에서 어텐션의 벡터 비교, 실행기의 도구, 근거 평가의 인용까지 이어 읽는다',async()=>{
 const {curriculum}=await import(new URL('curriculum.js',site))
 for(const [key,prior] of [[1,70],[103,106],[180,82],[156,155],[141,128]]){
  assert.ok(curriculum[key].prerequisites.includes(prior),key+' → '+prior)
 }
})
