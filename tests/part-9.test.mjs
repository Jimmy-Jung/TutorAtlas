// JunyoungJung · 2026-12-15
import test from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'
const {renderLab}=await import(new URL('part-9.js',site))

test('독립 정답 뒤에는 숙달 추정과 다음 독립 정답 확률이 다르다', () => {
  const lab = renderLab(156, {})
  assert.match(lab, /관측 직후 숙달[^%]*75\.00%/)
  assert.match(lab, /전이 후 숙달[^%]*78\.75%/)
  assert.match(lab, /다음 독립 정답 확률[^%]*75\.13%/)
})

test('힌트 후 정답은 현재 추측률만 높이고 다음에는 다시 독립 조건을 쓴다', () => {
  const lab = renderLab(156, {answer:'hint'})
  assert.match(lab, /관측 직후 숙달[^%]*50\.00%/)
  assert.match(lab, /전이 후 숙달[^%]*57\.50%/)
  assert.match(lab, /다음 독립 정답 확률[^%]*60\.25%/)
})

test('독립 오답에도 실수 가능성을 남기고 전이를 한 번만 반영한다', () => {
  const lab = renderLab(156, {answer:'wrong'})
  assert.match(lab, /관측 직후 숙달[^%]*7\.69%/)
  assert.match(lab, /전이 후 숙달[^%]*21\.54%/)
  assert.match(lab, /다음 독립 정답 확률[^%]*35\.08%/)
})

test('라쉬 모형에서는 능력과 난이도의 차이가 같으면 예측이 같다', () => {
  assert.match(renderLab(158, {}), /50\.00%/)
  assert.match(renderLab(158, {difficulty:'1'}), /26\.89%/)
  assert.match(renderLab(158, {ability:'1',difficulty:'1'}), /50\.00%/)
  assert.match(renderLab(158, {ability:'1'}), /73\.11%/)
})

test('밤에만 호흡한다는 같은 답에도 이전 근거에 따라 확인 질문과 복습이 달라진다', () => {
  const independent = renderLab(167, {})
  const helped = renderLab(167, {history:'hint'})
  const repeated = renderLab(167, {history:'repeat'})
  for (const lab of [independent, helped, repeated]) assert.match(lab, /식물은 밤에만 호흡해요/)
  assert.match(independent, /두 과정이 함께/)
  assert.match(independent, /사흘 뒤/)
  assert.match(helped, /표를 덮고/)
  assert.match(helped, /오늘 수업 끝/)
  assert.match(repeated, /화살표/)
  assert.match(repeated, /다음 날/)
})

test('단서 요청 중에는 결론을 숨기고 설명을 요청하면 순변화의 계산까지 제시한다', () => {
  const hint = renderLab(167, {history:'repeat'})
  assert.doesNotMatch(hint, /낮에도 호흡|8 − 3/)
  const explanation = renderLab(167, {history:'repeat', request:'explain'})
  assert.match(explanation, /낮에도 호흡/)
  assert.match(explanation, /8 − 3 = 5/)
})

test('숙달 여부와 무관하게 90%가 맞히는 단서에서는 관측만으로 추정이 달라지지 않는다', () => {
  const lab = renderLab(156, {answer:'strong'})
  assert.match(lab, /관측 직후 숙달[^%]*40\.00%/)
  assert.match(lab, /전이 후 숙달[^%]*49\.00%/)
  assert.match(lab, /다음 독립 정답 확률[^%]*54\.30%/)
})
