// JunyoungJung · 2026-12-15
async page=>{
 const root=page.url().split('#')[0]
 const context=await page.context().browser().newContext({viewport:{width:1360,height:860}})
 const reader=await context.newPage()
 reader.setDefaultTimeout(4000)
 const errors=[]
 reader.on('pageerror',e=>errors.push(e.message))
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const link=name=>reader.getByRole('link',{name,exact:true})
 try{
  await reader.goto(root+'#book/70')
  const article=reader.locator('article[data-book-id="70"]')
  const length=article.getByLabel('문단 길이')
  await length.selectOption('2')
  await article.getByText('기초 설명 · 벡터의 길이와 방향',{exact:true}).click()
  const next=article.getByRole('link',{name:'기초 지식맵에서 이어 보기',exact:true}).filter({visible:true})
  await next.scrollIntoViewIfNeeded()
  const y=(await next.boundingBox()).y
  await next.click()
  await reader.getByRole('article',{name:'벡터의 길이와 방향'}).waitFor()
  check((await reader.getByRole('article').innerText()).includes('[0.8, 0.6]'),'기초 지식맵 본문')
  await link('읽던 교재로 돌아가기').first().click()
  await next.waitFor()
  check(Math.abs((await next.boundingBox()).y-y)<2,'펼친 기초 설명과 위치 복원')
  check(await length.inputValue()==='2','실험 복원')
  check(!errors.length,errors.join(', '))
  return '기초 지식맵과 원래 학습 화면 복원 통과'
 }catch(e){throw Error(reader.url()+' '+e.message+' '+errors.join(', '))}
 finally{await context.close()}
}
