// JunyoungJung · 2026-12-15
import test from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'
const {renderLab}=await import(new URL('part-7.js',site))

test('일시 오류 뒤 #7만 재시도해도 세 번째 모델 호출에서 42쪽을 설명한다',()=>{
 const result=renderLab(113,{event:'retry'})
 assert.match(result,/1초 \+ 0.5초 \+ 0.5초 = 2초/)
 assert.match(result,/자막 시도 2회 · 모델 호출 3회/)
 assert.match(result,/결과 #7[\s\S]*결과 #8[\s\S]*교재 42쪽/)
})

test('전체 기한을 넘길 재시도는 시작하지 않고 대기 종료 뒤 온 결과를 버린다',()=>{
 const result=renderLab(113,{event:'retry',deadline:'1.5'})
 assert.match(result,/남은 0.5초/)
 assert.match(result,/재시도 생략/)
 assert.match(result,/자막 시도 1회 · 모델 호출 1회/)
 const late=renderLab(113,{event:'slow'})
 assert.match(late,/5초에 대기 종료/)
 assert.match(late,/6초.*늦은 #7 결과 폐기/)
 assert.doesNotMatch(late,/결과 #7/)
})

test('학생의 취소가 확정되면 서버의 실제 중단과 늦은 완료 모두 재호출을 막는다',()=>{
 for(const event of ['stop','late']){
  const result=renderLab(113,{event})
  assert.match(result,/취소 확정/)
  assert.match(result,event==='stop'?/작업 중단 확인/:/늦은 #7 결과 폐기/)
  assert.match(result,/자막 시도 1회 · 모델 호출 1회/)
  assert.doesNotMatch(result,/결과 #7/)
 }
})

test('권한과 위치 오류는 조회 전에 걸러 내고, 자막 누락은 #7에 연결해 되묻는다',()=>{
 for(const [event,reason] of [['denied','권한 거부'],['invalid','인자 오류']]){
  const result=renderLab(113,{event})
  assert.match(result,new RegExp(reason))
  assert.match(result,/자막 시도 0회 · 모델 호출 1회/)
 }
 const missing=renderLab(113,{event:'missing'})
 assert.match(missing,/자막 시도 1회 · 모델 호출 2회/)
 assert.match(missing,/결과 #7[\s\S]*기억나는 문장/)
 assert.doesNotMatch(missing,/결과 #8/)
})

test('재시도 후에도 원래의 모델 호출 한도를 지킨다',()=>{
 const first=renderLab(113,{limit:'1'})
 assert.match(first,/결과 #7[\s\S]*호출 한도 도달/)
 assert.doesNotMatch(first,/결과 #8/)
 const second=renderLab(113,{limit:'2'})
 assert.match(second,/결과 #8[\s\S]*호출 한도 도달/)
 assert.doesNotMatch(second,/응답 검사 후 전달/)
})

test('교재를 기다리다 중지하면 이미 받은 자막만 남고 두 번째 결과를 버린다',()=>{
 const result=renderLab(113,{event:'bookCancel'})
 assert.match(result,/자막 시도 1회 · 모델 호출 2회/)
 assert.match(result,/결과 #7[\s\S]*늦은 #8 결과 폐기/)
 assert.doesNotMatch(result,/결과 #8|응답 검사 후 전달/)
})
