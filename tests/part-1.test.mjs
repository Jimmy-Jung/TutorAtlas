// JunyoungJung · 2026-12-15
import test from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'
const {renderLab}=await import(new URL('part-1.js',site))

test('질의 방향을 바꾸면 내적과 비중을 거쳐 두 값의 가중합이 달라진다',()=>{
 const initial=renderLab(1,{})
 assert.match(initial,/2 × 1 \+ 0 × 0 = 2/)
 assert.match(initial,/2 ÷ √2 ≈ 1.414/)
 assert.match(initial,/80\.4%/)
 assert.match(initial,/\[0\.804, 0\.391\]/)
 assert.match(renderLab(1,{query:1}),/\[0\.5, 1\]/)
 assert.match(renderLab(1,{query:2}),/\[0\.196, 1\.609\]/)
})

test('온도만 낮추면 네 후보가 남고 같은 누적 기준의 통과 지점은 앞당겨진다',()=>{
 assert.match(renderLab(6,{}),/뿌리 · 60\.0%/)
 assert.match(renderLab(6,{temperature:1}),/4개 유지[\s\S]*뿌리 · 82\.8%/)
 assert.match(renderLab(6,{limit:1}),/3개 유지[\s\S]*뿌리 · 63\.2%/)
 assert.match(renderLab(6,{limit:2}),/2개 유지[\s\S]*뿌리 · 70\.6%/)
 assert.match(renderLab(6,{temperature:1,limit:2}),/1개 유지[\s\S]*뿌리 · 100\.0%/)
 assert.match(renderLab(6,{temperature:2,limit:2}),/3개 유지/)
})

test('같은 문장이 보여도 한도와 종료 토큰을 구별하고 선택한 첫 토큰을 다음 입력에 붙인다',()=>{
 const early=renderLab(7,{budget:0}).split('<details')[0]
 assert.match(early,/뿌리는 물을/)
 assert.doesNotMatch(early,/흡수해\./)
 const cut=renderLab(7,{budget:1})
 assert.match(cut,/뿌리는 물을 흡수해\./)
 assert.match(cut,/종료 사유 · 길이 한도/)
 const complete=renderLab(7,{budget:2})
 assert.match(complete,/뿌리는 물을 흡수해\./)
 assert.match(complete,/종료 사유 · 종료 토큰/)
 assert.match(renderLab(7,{budget:2,first:1}),/잎은 포도당을 만들어\./)
})

test('실험 아래에서 내적, 온도 적용, 반복 종료의 실제 실행 코드를 읽을 수 있다',()=>{
 for(const [id,fragment] of [[1,'Math.sqrt'],[6,'1/T'],[7,'break']]){
  const view=renderLab(id,{})
  const code=view.match(/<code class="language-javascript">([\s\S]*?)<\/code>/)[1]
  assert.ok(code.replace(/<[^>]+>/g,'').includes(fragment))
 }
})
