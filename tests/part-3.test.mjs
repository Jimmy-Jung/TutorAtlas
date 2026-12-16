// JunyoungJung · 2026-12-15
import test from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'
const {renderLab}=await import(new URL('part-3.js',site))

test('문맥과 동시 요청을 늘리면 요청별 KV가 쌓이고 가중치 한 벌은 유지된다',()=>{
 assert.match(renderLab(34,{}),/128 MiB × 1건 = 128 MiB/)
 assert.match(renderLab(34,{length:4096,count:8}),/512 MiB × 8건 = 4096 MiB[\s\S]*21 GiB/)
 const full=renderLab(34,{length:4096,count:16})
 assert.match(full,/25 GiB[\s\S]*1 GiB 초과/)
 assert.match(renderLab(34,{length:4096,count:16,bits:4}),/8192 MiB[\s\S]*14\.5 GiB[\s\S]*9\.5 GiB 여유/)
})

test('대칭 4비트에서 배율을 줄이면 작은 값의 오차가 줄어도 큰 값은 포화된다',()=>{
 assert.match(renderLab(37,{}),/0.26 ÷ 0.1 = 2.6[\s\S]*0.30[\s\S]*0.04/)
 assert.match(renderLab(37,{scale:0.02}),/13 → 7[\s\S]*0.14[\s\S]*0.12/)
 assert.match(renderLab(37,{scale:0.05,weight:0.21}),/0.20[\s\S]*0.01/)
})

test('동시 질문 두 건에서 첫 학생의 대기와 전체 처리량은 같은 방향으로 움직이지 않는다',()=>{
 const serial=renderLab(41,{})
 assert.match(serial,/학생 A · 첫 토큰 400 ms[\s\S]*학생 B · 첫 토큰 950 ms[\s\S]*10.91 토큰\/초/)
 const batch=renderLab(41,{batch:2})
 assert.match(batch,/학생 A · 첫 토큰 600 ms[\s\S]*학생 B · 첫 토큰 600 ms[\s\S]*15.00 토큰\/초/)
 assert.match(renderLab(41,{batch:2,hit:50}),/300 ms[\s\S]*5 × 40 ms[\s\S]*24.00 토큰\/초/)
 assert.match(renderLab(41,{tokens:1}),/간격 없음[\s\S]*2.50 토큰\/초/)
})

test('조건에 따른 계산 코드와 V7 비교 경로가 함께 열린다',()=>{
 for(const [id,fragment] of [[34,'perRequest'],[37,'Math.round'],[41,'prefill']]){
  const view=renderLab(id,{})
  const code=view.match(/<code class="language-javascript">([\s\S]*?)<\/code>/)[1]
  assert.ok(code.replace(/<[^>]+>/g,'').includes(fragment))
  assert.match(view,/href="#project\/7"/)
 }
})
