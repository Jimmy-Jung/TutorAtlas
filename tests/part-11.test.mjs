// JunyoungJung · 2026-12-15
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'
const {renderLab}=await import(new URL('part-11.js',site))

const result = (id, state) => renderLab(id, state).match(/role="status"[^>]*>(.*?)<\/p>/s)[1]

test('검색과 자막을 함께 기다리고 모델 대기를 한 번만 센다', () => {
 assert.match(renderLab(185, {}), /모델 대기.*400~600ms/)
 assert.equal(result(185, {}), '겹친 시간 300ms · 생성 시작 600ms · 완료 1400ms')
})

test('검색이 짧아지면 자막이 늦게 끝난다. 순차 호출과 모델 대기도 비교한다', () => {
 assert.equal(result(185, {search:'100'}), '겹친 시간 200ms · 생성 시작 500ms · 완료 1300ms')
 assert.equal(result(185, {order:'serial'}), '겹친 시간 0ms · 생성 시작 900ms · 완료 1700ms')
 assert.equal(result(185, {queue:'0'}), '겹친 시간 300ms · 생성 시작 400ms · 완료 1200ms')
})

test('가상 가격표에서 캐시 포함분을 빼고 재시도를 더한다. 누락분은 0원이 아니다', () => {
 assert.equal(result(189, {}), '가상 사용량 · 합계 5원')
 assert.equal(result(189, {cached:'500'}), '가상 사용량 · 합계 4.75원')
 assert.equal(result(189, {retry:'reported'}), '가상 사용량 · 합계 6.1원')
 assert.equal(result(189, {retry:'missing'}), '가상 사용량 · 확인분 5원 · 전체 비용 미확인')
})

test('실측 기록을 옮길 때는 예제와 분리하고 수량 검증 후 가상 단가로 환산한다', () => {
 const entry = {source:'manual', input:'2000', reuse:'200', output:'250'}
 assert.match(result(189, {source:'manual'}), /세 항목/)
 assert.match(result(189, {...entry, reuse:'2100'}), /전체 입력/)
 assert.match(result(189, {...entry, output:'2.5'}), /세 항목/)
 assert.equal(result(189, entry), '직접 입력 · 가상 단가 환산 3.4원 · 실제 청구액 미확인')
})

test('학교가 다른 7번 학생의 노트가 섞일 때는 모델 입력 전에도 검사한다', () => {
 assert.equal(result(194, {}), 'B의 노트만 사용 · 격리 통과')
 assert.equal(result(194, {scope:'number'}), 'A의 노트 차단 · 캐시 범위 오류')
 assert.equal(result(194, {scope:'number', check:'skip'}), 'A의 노트가 모델 입력에 포함 · 격리 실패')
 assert.equal(result(194, {access:'revoked'}), '권한 만료 · 결과 전달 중단')
})
