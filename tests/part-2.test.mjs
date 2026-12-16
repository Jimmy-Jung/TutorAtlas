// JunyoungJung · 2026-12-15
import test from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'
const {renderLab}=await import(new URL('part-2.js',site))

test('독립적인 두 질문은 첫 대기가 길어져도 짧은 질문의 종료 시각을 유지한다',()=>{
 const screen=renderLab(13,{delay:400})
 assert.match(screen,/B 완료 100 ms/)
 assert.match(screen,/모두 완료 400 ms/)
})

test('같은 SQLite 파일에서 A가 먼저 쓰기 시작하면 번호가 달라도 B가 기다린다',()=>{
 const screen=renderLab(13,{delay:400,shared:1})
 assert.match(screen,/400 \+ 100 = 500 ms/)
 assert.match(screen,/B 완료 500 ms/)
 assert.match(screen,/모두 완료 500 ms/)
})

test('다인용 설계에서 먼저 거부된 요청은 기존 개인 답변까지 갈 수 없다',()=>{
 for(const [access,code,step] of [[1,401,'인증'],[2,403,'인가']]){
  const result=renderLab(19,{access})
  assert.match(result,new RegExp(step+' 실패 · '+code))
  assert.doesNotMatch(result,/원래 답변 반환/)
 }
 const invalid=renderLab(19,{request:3,access:1})
 assert.match(invalid,/검증 실패 · 422/)
 assert.doesNotMatch(invalid,/인증 실패/)
})

test('허용된 요청의 시도 번호와 내용으로 재사용, 충돌, 새 저장을 구별한다',()=>{
 for(const [request,decision,count] of [[0,'원래 답변 반환 · 200',1],[1,'충돌 · 409',1],[2,'질문과 답변 저장 · 200',2]]){
  const screen=renderLab(19,{request})
  assert.match(screen,new RegExp(decision))
  assert.match(screen,new RegExp('기록 · '+count+'건'))
 }
})
