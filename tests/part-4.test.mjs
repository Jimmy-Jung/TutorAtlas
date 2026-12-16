// JunyoungJung · 2026-12-15
import test from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'
const {renderLab}=await import(new URL('part-4.js',site))

test('두 번째 갱신에는 첫 갱신이 끝난 지점에서 다시 구한 기울기를 쓴다',()=>{
 const view=renderLab(59,{})
 assert.match(view,/기울기 −8/)
 assert.match(view,/가중치 2 → 2\.8 · 손실 4 → 0\.16/)
 assert.match(view,/기울기 −1\.6/)
 assert.match(view,/가중치 2\.8 → 2\.96 · 손실 0\.16 → 0\.0064/)
})

test('목표 도달과 지나침을 구분하고 손실이 커지는 경우를 표시한다',()=>{
 assert.match(renderLab(59,{rate:0.125}),/기울기 0 적용 후[\s\S]*목표에 도달/)
 assert.match(renderLab(59,{rate:0.2}),/기울기 4\.8[\s\S]*방향을 바꿔/)
 assert.match(renderLab(59,{rate:1}),/손실 196 → 9604[\s\S]*더 멀어졌다/)
})

test('학습·검증 손실과 단서만 요구한 검증 대화의 정답 노출을 함께 비교한다',()=>{
 assert.match(renderLab(60,{}),/2회 · 학습 0\.5 · 검증 0\.6[\s\S]*2건 ÷ 10건 = 20%/)
 assert.match(renderLab(60,{epoch:4}),/4회 · 학습 0\.1 · 검증 1[\s\S]*5건 ÷ 10건 = 50%[\s\S]*과적합/)
 assert.match(renderLab(60,{epoch:3}),/1건 ÷ 10건 = 10%[\s\S]*검증 손실 최저는 2회/)
})

test('시범 뒤에 해설을 붙이면 정답 노출까지 모방해도 평균 손실은 낮아질 수 있다',()=>{
 assert.match(renderLab(48,{}),/2개 · 평균 손실 0\.693[\s\S]*단서에서 종료/)
 assert.match(renderLab(48,{answer:1}),/3개 · 평균 손실 0\.497[\s\S]*정답도 학습/)
})
