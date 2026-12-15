// JunyoungJung · 2026-12-15
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {site} from './book-site.mjs'

test('서버 기초 지식맵의 세 주제에서 V1 예제 원본과 같은 코드와 사례를 읽는다',async()=>{
 const {topics}=await import(new URL('foundation-data.js',site))
 const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
 const entries=JSON.parse(read('content/foundations/server.json'))
 const server=topics.filter(topic=>topic.domain==='server')
 assert.equal(server.length,3)
 for(const topic of server){
  assert.ok(topic.projects.includes(1))
  assert.ok(topic.concepts.some(id=>[16,14,114].includes(id)))
  assert.ok(read('content/foundations/'+topic.source+'.md').includes('# '+topic.title+'\n\n'+topic.body))
  assert.equal(topic.code,read('practice/foundations/server-turns.py'))
  assert.deepEqual(topic.cases,entries.find(entry=>entry.id===topic.id).cases)
 }
})
