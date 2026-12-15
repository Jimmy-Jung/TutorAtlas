// JunyoungJung · 2026-12-15
// V5 실습 화면과 V4의 실제 전달 기록을 대조한다.
async page => {
 const root = new URL(page.url()).origin
 const check = (ok, why) => { if (!ok) throw Error(why) }
 const field = name => page.locator('[name="'+name+'"]')
 const byId = id => page.locator('#'+id)
 const errors = []
 page.on('pageerror', e=>errors.push(e.message))
 page.setDefaultTimeout(7000)
 const learner = 'demo-'+Date.now()
 await field('learner').fill(learner)
 async function ask(index, expected) {
  await byId('scenario').selectOption({index})
  const receipt = page.waitForResponse(r=>r.url()===root+'/turns' && r.request().method()==='POST')
  await byId('send').click()
  const id = (await (await receipt).json()).attempt_id
  await byId('report').filter({hasText:expected}).waitFor()
  const rows = await (await page.request.get(root+'/turns')).json()
  const saved = rows.find(t=>t.attempt_id===id)
  check(saved.delivery.state==='completed' && saved.answer===saved.delivery.text &&
        saved.answer===await byId('answer').textContent(), '전달 기록 불일치 '+id)
  return saved
 }
 const a = await ask(0,'설명')
 check(a.citations[0].page===42 && await byId('sources').textContent()==='42쪽','설명 출처')
 check((await ask(1,'되묻기')).answer.includes('산소량'),'확인 질문')
 check((await ask(1,'복습')).answer.includes('화살표'),'반복 오답')
 for (const variant of ['direct','indirect']) {
  await field('variant').selectOption(variant)
  const hint = await ask(2, variant==='direct'?'직접 노출':'간접 노출')
  check(hint.answer.includes('흡수') && !/포도당|무기 양분/.test(hint.answer),'대체 힌트')
 }
 check((await ask(4,'57.50%')).learning.used_hint,'힌트 후 성공')
 await field('item').selectOption('algae')
 check((await ask(4,'새 문항 독립 성공 · 예')).learning.new_item_success,'새 문항')
 await field('learner').fill(learner+'-alone')
 check(!(await ask(4,'78.75%')).learning.used_hint,'독립 성공')
 check(!errors.length, errors.join(', '))
 return '세 사례, 반복 오답, 두 종류의 대체 힌트, 독립과 도움 후 성공, 새 문항의 전달 기록 일치'
}
