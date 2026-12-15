// JunyoungJung · 2026-12-15
// 공개 교재에서 예측하고 실제 출력과 비교한다.
async page => {
 const context = await page.context().browser().newContext({viewport: {width: 390, height: 844}})
 const reader = await context.newPage()
 const root = page.url().split('#')[0]
 reader.setDefaultTimeout(4500)
 const check = (ok, message) => { if (!ok) throw Error(message) }
 const examples = [
  ['python-questions', '첫 번째 다음에 세 번째', '잎에서 무엇을 만들어요?\n뿌리는 무엇을 흡수해요?'],
  ['python-protocol', '정답을 말하지 않고 단서를 준다', '잎은 포도당을 만들어요.\n잎에서 새로 만든 당의 이름을 떠올려 볼래요?'],
  ['python-async', '답변 준비 중', '답변 준비 중\n모델 호출\n잎은 포도당을 만들어요.']
 ]
 try {
  for (const [id, choice, output] of examples) {
   await reader.goto(root + '#foundations')
   await reader.getByRole('navigation', {name: '기초 주제'}).locator('a[href="#foundations/' + id + '"]').click()
   const lab = reader.getByRole('region', {name: 'Python 예제'}).filter({hasText: id + '.py'})
   const prediction = lab.getByLabel('내 예측')
   const result = lab.getByRole('status')
   await prediction.waitFor()
   check((await lab.innerText()).includes('python3 practice/foundations/' + id + '.py'), id + ' 실행 명령')
   check(!await result.isVisible(), id + ' 예측 전 결과 노출')
   check(await lab.locator('pre:visible').evaluateAll(items => items.every(el => el.scrollWidth <= el.clientWidth)), id + ' 모바일 코드 가로 넘침')
   await prediction.selectOption({label: choice})
   await lab.getByRole('button', {name: '실행 결과 보기'}).click()
   check((await result.innerText()).includes('예측과 일치'), id + ' 예측 판정')
   check(await result.locator('pre').innerText() === output, id + ' 실행 결과 불일치')
   check(await reader.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id + ' 화면 가로 넘침')
   await lab.getByRole('button', {name: '다시 예측하기'}).click()
   check(!await result.isVisible() && !await prediction.inputValue(), id + ' 처음 조건으로 복원')
   if (id === 'python-questions') {
    await prediction.selectOption({label: '두 번째만'})
    await lab.getByRole('button', {name: '실행 결과 보기'}).click()
    check((await result.innerText()).includes('예측과 다르다'), id + ' 다른 예측과 결과 비교')
   } else {
    await lab.getByRole('button', {name: '실행 결과 보기'}).click()
    check(await result.locator('pre').innerText() === output, id + ' 예측 없이도 확인 가능')
   }
  }
  await reader.goto(root + '#book/12')
  const article = reader.locator('article[data-book-id="12"]')
  await article.getByText('기초 설명 · 문법과 자료구조로 학생 질문 고르기', {exact: true}).click()
  const more = article.getByRole('link', {name: '기초 지식맵에서 이어 보기', exact: true})
  await more.scrollIntoViewIfNeeded()
  const before = (await more.boundingBox()).y
  await more.click()
  const questions = reader.getByRole('region', {name: 'Python 예제'}).filter({hasText: 'python-questions.py'})
  await questions.getByRole('status').waitFor()
  check(await questions.getByRole('option', {name: '두 번째만'}).evaluate(option => option.selected), '처음 주제의 예측 복원')
  check((await questions.getByRole('status').innerText()).includes('예측과 다르다'), '처음 주제의 결과 복원')
  await reader.getByRole('link', {name: '읽던 교재로 돌아가기'}).first().click()
  await more.waitFor()
  check(Math.abs((await more.boundingBox()).y - before) < 2, '기초 설명과 원래 읽던 위치 복원')
  return 'Python 세 주제의 예측과 출력, 재방문 및 본문 복원 확인'
 } finally { await context.close() }
}
