// JunyoungJung · 2026-12-15
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'
const {renderLab}=await import(new URL('part-6.js',site))

test('V3의 출력 예약을 줄이면 반복 대화가 들어가고 확인 질문이 빠진다',()=>{
 const full=renderLab(87,{})
 assert.match(full,/입력 7100 · 출력 예약 1000 · 여유 92/)
 assert.match(full,/제외 · 반복 대화.*양분이요/)
 assert.match(full,/출력 · 확인 질문/)
 const short=renderLab(87,{output:'600'})
 assert.match(short,/입력 7500 · 출력 예약 600 · 여유 92/)
 assert.match(short,/포함 · 반복 대화.*양분이요/)
 assert.match(short,/생략 · 확인 질문/)
})

test('V2의 낮은 입력 한도에서는 제2판 근거를 한 문단만 읽고 비교를 보류한다',()=>{
 const before=renderLab(87,{stage:'v2'})
 assert.match(before,/포함 · 교재 인용 12-1.*뿌리는 흙에서/)
 assert.match(before,/포함 · 교재 인용 12-2.*잎은 빛에너지를/)
 assert.doesNotMatch(before,/42쪽/)
 const small=renderLab(87,{stage:'v2',input:'3000'})
 assert.match(small,/포함 · 수업 지시/)
 assert.match(small,/제외 · 교재 인용 12-2/)
 assert.match(small,/비교 보류/)
 assert.doesNotMatch(small,/출력 · 설명과 근거/)
})

test('항목별 압축은 미확인을 보존한다. 정답만 남기면 요청이 빠지고 독립 성공을 잘못 기록한다',()=>{
 assert.match(renderLab(89,{}),/3개 보존 · 0개 누락 · 0개 왜곡/)
 const lossy=renderLab(89,{summary:'answer'})
 assert.match(lossy,/도움 요청.*누락/)
 assert.match(lossy,/독립 성공.*미확인.*성공.*왜곡/)
 assert.match(lossy,/1개 보존 · 1개 누락 · 1개 왜곡/)
 assert.match(renderLab(89,{summary:'topic'}),/0개 보존 · 3개 누락/)
 const next=renderLab(89,{attempt:'solo'})
 assert.match(next,/독립 성공.*성공.*성공.*보존/)
})

test('전송 순서에서 V3 요청과 결과 쌍을 유지하고, V2는 이전 대화를 학생 질문 앞으로 옮긴다',()=>{
 const v3=renderLab(87,{input:'5000'})
 assert.match(v3,/입력 4700 · 출력 예약 1000 · 여유 2492/)
 assert.match(v3,/입력 상한까지 300/)
 assert.match(v3,/전송 순서 · 수업 지시 → 도구 정의 → 학생 질문 → #7 자막 요청과 결과 → #8 교재 검색과 결과/)
 assert.match(v3,/가상 과학 3판 42쪽/)
 const v2=renderLab(87,{stage:'v2',input:'5000'})
 assert.match(v2,/입력 4000 · 출력 예약 1000/)
 assert.match(v2,/전송 순서 · 수업 지시 → 반복 대화 → 학생 질문 → 교재 인용 12-1 → 교재 인용 12-2/)
 assert.match(v2,/제2판 12쪽/)
})

test('세 항목이 그대로 보존되어도 새 시도의 성공 여부를 결과에 알린다',()=>{
 const status=state=>renderLab(89,state).match(/role="status">([^<]+)/)[1]
 assert.match(status({}),/독립 성공 미확인/)
 assert.match(status({attempt:'solo'}),/독립 성공 확인/)
})
