// JunyoungJung · 2026-12-15
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'

const {recordAnswer,resume,continueLink}=await import(new URL('guide.js',site))

test('01 이해 확인에서 처음 맞혔을 때만 완료 수가 늘고 복습해도 02로 이어진다',()=>{
 const record={last:0}
 recordAnswer(record,0,0)
 assert.equal(resume(record),0)
 assert.match(continueLink(record),/12개 수업 중 0개 완료/)
 for(const [answer,attempt] of [[1,'최초 정답'],[0,'복습 오답'],[1,'반복 정답']]){
  recordAnswer(record,0,answer)
  assert.equal(resume(record),1,attempt)
  assert.match(continueLink(record),/12개 수업 중 1개 완료/,attempt)
 }
})

test('완료 표시가 없던 기존 기록에서도 정답인 01만 완료하고 복습 오답 뒤에도 유지한다',()=>{
 const record={last:0,0:{step:2,variant:1,answer:1},1:{step:0,variant:0,answer:1}}
 assert.equal(resume(record),1)
 assert.match(continueLink(record),/12개 수업 중 1개 완료/)
 recordAnswer(record,0,0)
 assert.equal(resume(record),1)
 assert.match(continueLink(record),/12개 수업 중 1개 완료/)
})
