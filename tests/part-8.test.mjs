// JunyoungJung · 2026-12-15
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'
const {renderLab}=await import(new URL('part-8.js',site))

function result(id, state) {
 const page = renderLab(id, state)
 return page.match(/role="status"[^>]*>(.*?)<\/p>/s)[1]
}

test('V4 재접속 후 1, 1, 2, 3과 완료를 받아 힌트를 한 번만 표시한다', () => {
 assert.equal(result(141, {scenario:'repeat'}), 'T7 · 뿌리는 무엇을 흡수할까요? · 답변 완료')
})

test('3번 뒤 완료가 와도 2번이 올 때까지 첫 조각만 보인다', () => {
 assert.equal(result(141, {scenario:'gap'}), 'T7 · 뿌리는 · 2번 복구 요청')
 assert.equal(result(141, {scenario:'repair'}), 'T7 · 뿌리는 무엇을 흡수할까요? · 답변 완료')
 assert.equal(result(141, {scenario:'cut'}), 'T7 · 뿌리는 무엇을 흡수할까요? · 완료 대기')
})

test('중지 직후에는 수신을 재개하지 않고 새 턴에서만 1번을 다시 받는다', () => {
 assert.equal(result(141, {scenario:'stop'}), 'T7 · 뿌리는 · 표시 중지')
 assert.equal(result(141, {scenario:'late'}), 'T8 · 잎에서는 · 완료 대기')
 assert.match(renderLab(141, {scenario:'late'}), /T7\/2.*이전 턴 제외/)
})

test('음성 끼어들기에서 큐를 비우고 늦은 음성을 차단하는 효과를 나눠 본다', () => {
 assert.equal(result(145, {played:'4', policy:'both'}), '이전 음성 재생 대기 0초 · 대화 기록 경계 4000ms')
 assert.match(result(145, {played:'4', policy:'clear'}), /재생 대기 1초/)
 assert.match(result(145, {played:'4', policy:'filter'}), /재생 대기 6초/)
 assert.match(result(145, {played:'8', policy:'neither'}), /재생 대기 3초 · 대화 기록 경계 8000ms/)
})
