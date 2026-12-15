// JunyoungJung · 2026-12-15
// 정적 교재나 로컬 앱을 연 뒤 playwright-cli run-code --filename tests/first-tutor.js
async page=>{
 const root=page.url().split('#')[0]
 const check=(ok,message)=>{if(!ok)throw Error(message)}
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 page.setDefaultTimeout(3000)
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:850})
  await page.goto(root+'#project/0')
  await page.reload()
  const question='뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?'
  const compare=page.getByRole('region',{name:'가상 모델 응답 비교'})
  const second=compare.getByLabel('두 번째 지시문')
  const answer=compare.getByRole('status')
  await second.waitFor()
  check((await compare.innerText()).includes(question),'사례 A 누락')
  check(await answer.innerText()==='잎에서 광합성으로 포도당을 만들어.','시작 코드 실패 재현')
  await second.selectOption('guided')
  const guided=await answer.innerText()
  check(guided.includes('물과 무기질을 흡수')&&guided.endsWith('?'),'비교와 확인 질문')
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'V0 가로 넘침')
  await page.getByRole('link',{name:'다음 단계 →',exact:true}).click()
  const server=page.getByRole('region',{name:'V1 요청과 대화 기록'})
  await server.waitFor()
  check((await page.locator('main').innerText()).includes(guided),'V0 두 번째 답변을 V1에 연결')
  for(const [label,expected] of [
   ['같은 요청 재전송','200 · 200 · 1건'],
   ['같은 번호에 다른 질문','200 · 409 · 1건'],
   ['질문 누락','422 · 0건'],
  ]){
   await server.getByLabel('요청 사례').selectOption({label})
   const result=server.getByRole('status')
   check(!await result.textContent(),label+' 결과 미리 노출')
   await server.getByRole('button',{name:'예제 결과 확인'}).click()
   check((await result.innerText()).includes(expected),label+' 상태와 기록')
  }
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'V1 가로 넘침')
 }
 check(!errors.length,errors.join(', '))
 return 'V0 지시문 비교와 V1 재전송·충돌·질문 누락 확인'
}
