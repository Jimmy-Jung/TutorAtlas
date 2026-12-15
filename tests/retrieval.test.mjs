// JunyoungJung · 2026-12-15
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'
const {retrieve,compareRanks}=await import(new URL('retrieval-lab.js',site))

test('광합성 질문에서 V2와 같은 임베딩, 점수, 순위로 인용 후보를 고른다',()=>{
 const {embedding,rows,selected}=retrieve(60,2)
 assert.deepEqual(embedding,[1,1,1,0,0])
 assert.deepEqual(rows.map(r=>[r.id,r.embedding,r.lexical,r.semantic.toFixed(6),r.lexicalRank,r.semanticRank,r.rrf.toFixed(6)]),[
  ['12-1',[1,0,1,0,0],3,'0.816497',1,1,'0.032787'],
  ['12-2',[0,1,1,0,0],2,'0.816497',2,2,'0.032258'],
  ['13-2',[0,1,1,0,1],1,'0.666667',3,3,'0.031746'],
  ['13-1',[0,0,1,1,0],0,'0.408248',null,4,'0.015625']
 ])
 assert.deepEqual(selected,['12-1','12-2'])
})

test('반환 문서 수만 바꾸면 점수와 순위는 유지되고 정밀도와 재현율만 달라진다',()=>{
 for(const k of [1,2,60]){
  const full=retrieve(k,4)
  for(const [limit,precision,recall] of [[1,1,0.5],[2,1,1],[3,2/3,1],[4,0.5,1]]){
   const result=retrieve(k,limit)
   assert.deepEqual(result.rows,full.rows)
   assert.deepEqual(result.selected,['12-1','12-2','13-2','13-1'].slice(0,limit))
   assert.deepEqual([result.precision,result.recall],[precision,recall],'k='+k+' K='+limit)
  }
 }
})

test('한 목록 1위인 A와 양쪽 4위 또는 양쪽 2위인 B를 비교한다',()=>{
 for(const [k,a,b,winner] of [[1,'0.500000','0.400000','A 우세'],[2,'0.333333','0.333333','동점'],[60,'0.016393','0.031250','B 우세']]){
  const result=compareRanks(k,4)
  assert.deepEqual([result.a.toFixed(6),result.b.toFixed(6),result.winner],[a,b,winner],'k='+k)
  assert.equal(compareRanks(k,2).winner,'B 우세','k='+k)
 }
})
