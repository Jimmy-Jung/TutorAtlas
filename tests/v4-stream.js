// JunyoungJung · 2026-12-15
// V4 서버를 연 Chrome에서 playwright-cli run-code로 실행한다.
async page => {
 const origin = new URL(page.url()).origin
 const check = (ok, message) => { if (!ok) throw Error(message) }
 const find = id => page.locator('#'+id)
 const requests = [], errors = []
 page.setDefaultTimeout(6000)
 page.on('pageerror', error => errors.push(error.message))
 page.on('request', req => requests.push(new URL(req.url()).pathname + new URL(req.url()).search))
 async function ask(mode, question='방금 그 과정을 교재와 함께 설명해 줘.') {
  await find('question').fill(question)
  await find('mode').selectOption(mode)
  await find('send').click()
  await find('stop').waitFor({state:'visible'})
  return Number(await find('turn').textContent())
 }
 const status = text => find('status').filter({hasText:text}).waitFor()
 async function saved(id) {
  const rows = await (await page.request.get(origin+'/turns')).json()
  const matches = rows.filter(row => row.attempt_id === id)
  check(matches.length === 1, id+' 기록 수')
  return matches[0]
 }
 async function complete(id) {
  await status('답변 완료')
  const row = await saved(id)
  const text = await find('answer').textContent()
  check(row.delivery.state === 'completed' && row.answer === text && row.delivery.text === text, id+' 완료 기록과 화면')
  check(await find('sources').textContent() === row.citations.map(e=>e.page+'쪽').join(', '), id+' 출처')
 }
 const a = await ask('cut')
 await status('연결 끊김')
 check((await saved(a)).delivery.state === 'streaming', '단절을 완료로 기록함')
 check((await find('trace').textContent()).includes('자막'), '진행 누락')
 check((await find('answer').textContent()) === '교재 42쪽을 ', '첫 조각')
 await find('resume').click()
 await complete(a)
 check(requests.includes('/turns/'+a+'/events?after=3'), '마지막 연속 순번부터 복구')
 const b = await ask('repeat', '안녕')
 await complete(b)
 check((await find('trace').textContent()).includes('1 · 중복 제외'), '1,1,2,3 처리')
 const c = await ask('gap', '안녕')
 await complete(c)
 check((await find('trace').textContent()).includes('2번 복구'), '누락 복구')
 check(requests.includes('/turns/'+c+'/events?after=1'), '누락된 2번 요청')
 const d = await ask('late')
 await status('두 번째 조각 보류')
 const partial = await find('answer').textContent()
 let release
 const hold = new Promise(resolve => {release = resolve})
 await page.route('**/cancel?*', async route => {
  await hold
  await route.continue()
 })
 await find('stop').click()
 try {
  await status('표시 중지 · 서버 확인 대기')
  check((await saved(d)).delivery.state === 'streaming', '서버 확인 전 중지 확정')
  check(!await find('resume').isVisible(), '중지한 턴 재구독')
  check(await find('send').isDisabled(), '서버 취소 확인 전에 새 질문을 보낼 수 있음')
 } finally { release() }
 await status('서버 취소 확인')
 const stopped = await saved(d)
 check(stopped.delivery.state === 'cancelled' && partial === stopped.delivery.text, '중지 기록')
 const e = await ask('normal', '안녕')
 await complete(e)
 check((await find('trace').textContent()).includes(d+' · 이전 턴 제외'), '지연 도착')
 check(requests.filter(path=>path.startsWith('/turns/'+d+'/events')).length === 1, '중지한 턴 재구독')
 // 실제 요청 실패 뒤에는 동일한 턴으로 복구한다.
 await page.route('**/events?*', route=>route.abort('connectionreset'), {times:1})
 const f = await ask('normal')
 await status('연결 끊김')
 check((await saved(f)).delivery.state === 'streaming', '요청 실패를 완료로 기록함')
 await find('resume').click()
 await status('답변 수신 중')
 await find('stop').click()
 await status('서버 취소 확인')
 const active = await saved(f)
 check(active.delivery.state === 'cancelled' && active.delivery.text === await find('answer').textContent(), '전송 중 취소')
 check(errors.length === 0, errors.join(', '))
 return '단절·중복·누락·중지·지연 도착과 기록 일치'
}
