// JunyoungJung · 2026-12-15
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'
const {renderLab}=await import(new URL('part-5.js',site))

test('V2와 같이 검색에 성공해도 두 인용을 바꾸면 주장과 원문이 어긋난다',()=>{
 const normal=renderLab(82,{})
 assert.match(normal,/검색 성공 · 2\/2/)
 assert.match(normal,/흡수 → 12-1 · 합성 → 12-2/)
 assert.match(normal,/인용 일치/)
 const wrong=renderLab(82,{citation:'swap'})
 assert.match(wrong,/검색 성공 · 2\/2/)
 assert.match(wrong,/흡수 → 12-2 · 합성 → 12-1/)
 assert.match(wrong,/인용 오류/)
})

test('잘못된 판본과 반입·분할·검색 실패는 처음 사라지는 단계가 다르다',()=>{
 for(const [stage,cause,count] of [
  ['edition','판본 불일치',0],['ingest','12쪽 반입 누락',0],
  ['split','분할 중 둘째 문단 유실',1],['limit','검색 후보 수 부족',1]
 ]){
  const html=renderLab(82,{stage,citation:'swap',order:'leaf'})
  assert.match(html,new RegExp('처음 끊긴 곳 · '+cause))
  assert.match(html,new RegExp('검색 누락 · '+count+'/2'))
  assert.match(html,/인용 보류/)
  assert.doesNotMatch(html,/인용 오류/)
 }
})

test('후보에 있는 잎 문단만 재정렬로 위로 이동하며 인용 기준은 유지된다',()=>{
 const reordered=renderLab(82,{order:'leaf'})
 assert.match(reordered,/재정렬 → 12-2, 12-1/)
 assert.match(reordered,/흡수 → 12-1 · 합성 → 12-2/)
 const missing=renderLab(82,{stage:'limit',order:'leaf'})
 assert.match(missing,/재정렬 → 12-1</)
 const dropped=renderLab(82,{stage:'context'})
 assert.match(dropped,/검색 성공 · 2\/2/)
 assert.match(dropped,/모델 입력 → 12-1</)
 assert.match(dropped,/인용 보류/)
})

test('900토큰 분할에서 겹침을 늘리면 원문의 390~409 구간이 한 조각에 남는다',()=>{
 const plain=renderLab(65,{overlap:'0'})
 assert.match(plain,/총 900토큰 · 중복 0토큰/)
 assert.match(plain,/조건과 결과가 갈라진다/)
 const overlap=renderLab(65,{overlap:'100'})
 assert.match(overlap,/총 1100토큰 · 중복 200토큰/)
 assert.match(overlap,/300 이상 700 미만/)
 assert.match(overlap,/조건과 결과를 함께 읽을 수 있다/)
 assert.match(renderLab(65,{overlap:'200'}),/총 1500토큰 · 중복 600토큰/)
})

test('같은 낱말의 BM25 빈도 항은 반복할수록 완만해지고 문단이 길면 작아진다',()=>{
 assert.match(renderLab(72,{}),/빈도 항 · 1.000/)
 assert.match(renderLab(72,{freq:'2'}),/빈도 항 · 1.375/)
 assert.match(renderLab(72,{freq:'3'}),/빈도 항 · 1.571/)
 assert.match(renderLab(72,{length:'200'}),/빈도 항 · 0.710/)
})
