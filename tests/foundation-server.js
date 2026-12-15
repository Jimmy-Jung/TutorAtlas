// JunyoungJung · 2026-12-15
async tab=>{
 const context=await tab.context().browser().newContext({viewport:{width:390,height:844}})
 const page=await context.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('requestfailed',r=>errors.push(r.url()))
 page.setDefaultTimeout(6000)
 try{
  const check=(ok,message)=>{if(!ok)throw Error(message)}
  const lab=page.getByRole('region',{name:'V1 요청과 대화 기록'})
  const result=lab.getByRole('status')
  const base=tab.url().split('#')[0]
  const cases=[
   ['http','질문 누락','422','0건','검증 오류'],
   ['http','요청 미도착','응답 없음','0건','서버에 닿지'],
   ['http','정상 요청','200','1건','가상 모델의 답변'],
   ['database','같은 요청 재전송','200 · 200','1건','첫 응답을 그대로'],
   ['database','같은 번호에 다른 질문','200 · 409','1건','충돌'],
   ['concurrency','서로 다른 번호로 동시 질문','200 · 200','2건','저장 순서'],
   ['concurrency','같은 번호로 동시 전송','200 · 200','1건','쓰기 권한']
  ]
  for(const [topic,name,status,records,why] of cases){
   const url=base+'#foundations/server-'+topic
   if(page.url()!==url)await page.goto(url)
   await lab.getByLabel('요청 사례').selectOption({label:name})
   check(!(await result.innerText()).trim(),name+' 예측 전에 결과 노출')
   const predicted=topic==='http'?'200':'200 · 200'
   await lab.getByLabel('예상 응답').selectOption({label:predicted})
   await lab.getByLabel('예상 기록').selectOption({label:'1건'})
   await lab.getByRole('button',{name:'예제 결과 확인'}).click()
   const output=await result.innerText()
   const feedback=status===predicted&&records==='1건'?'예측과 일치':'예측과 다른 부분'
   for(const text of ['내 예측 · '+predicted+' · 1건','실행 결과 · '+status+' · '+records,why,feedback]){
    check(output.includes(text),name+'에서 '+text+' 누락 '+output)
   }
  }
  await page.getByText('같은 요청을 보내는 Python 코드와 실행 방법',{exact:true}).click()
  check(await page.getByText(/from v1_server import create_app/).isVisible(),'예제 원본')
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'좁은 화면 가로 넘침')
  await page.goto(base+'#book/114')
  const article=page.locator('article[data-book-id="114"]')
  const title='프로세스와 동시 질문'
  const details=article.locator('details').filter({hasText:'기초 설명 · '+title})
  await details.locator('summary').click()
  const link=details.getByRole('link',{name:'기초 지식맵에서 이어 보기'})
  const text=await details.locator('p').first().innerText()
  await link.scrollIntoViewIfNeeded()
  const y=(await link.boundingBox()).y
  await link.click()
  const topic=page.getByRole('article',{name:title})
  await topic.waitFor()
  check((await topic.innerText()).includes(text),'본문과 기초 지식맵의 원고 일치')
  check((await result.innerText()).includes('예측과 일치'),'예측과 결과 유지')
  check(await topic.getByRole('link',{name:'V1 실습'}).isVisible(),'V1 실습 연결')
  await page.getByRole('link',{name:'읽던 교재로 돌아가기'}).click()
  await link.waitFor()
  check(Math.abs((await link.boundingBox()).y-y)<2,'본문 위치 복원')
  check(!errors.length,errors.join(', '))
  return '서버 기초 세 주제 · 일곱 사례 예측 대조와 본문 복원 통과'
 }finally{await context.close()}
}
