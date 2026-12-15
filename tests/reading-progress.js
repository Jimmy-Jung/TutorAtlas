// JunyoungJung · 2026-12-15
// 정적 교재를 열고 playwright-cli run-code --filename=tests/reading-progress.js
async page => {
 const root=page.url().split('#')[0]
 const context=await page.context().browser().newContext()
 const reader=await context.newPage()
 reader.setDefaultTimeout(8000)
 const errors=[]
 reader.on('pageerror',e=>errors.push(e.message))
 reader.on('requestfailed',r=>errors.push(r.url()+' '+r.failure().errorText))
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const header=reader.getByRole('banner')
 const toggle=header.getByRole('button',{name:'목차',exact:true})
 const toc=reader.getByRole('navigation',{name:'교재 목차'})
 const position=async name=>{
  const title=header.getByText(name,{exact:true})
  await title.waitFor()
  check(await title.evaluate(el=>el.scrollHeight<=el.clientHeight),'제목 잘림 '+name)
  const box=await title.boundingBox()
  for(const button of await header.getByRole('button').all()){
   const rect=await button.boundingBox()
   check(rect.x>=0&&rect.x+rect.width<=reader.viewportSize().width&&(rect.x>=box.x+box.width||rect.x+rect.width<=box.x),'상단 버튼과 제목 배치 '+name)
  }
 }
 const progress=async read=>{
  if(reader.viewportSize().width<=900)await toggle.click()
  const bar=reader.getByRole('progressbar',{name:'교재 진도'})
  check(await reader.getByText('197절 중 '+read+'절 읽음',{exact:true}).isVisible(),'누적 진도 '+read)
  check(await bar.evaluate(el=>el.value)===read,'진도 막대')
  const current=toc.getByRole('link',{name:/2\.1 어텐션과 자기 어텐션/})
  check(await current.getByText('읽음',{exact:true}).isVisible()===Boolean(read),'목차의 읽음 표시')
  if(reader.viewportSize().width<=900)await reader.getByRole('button',{name:'목차 닫기'}).click()
 }
 try{
  for(const width of [1360,390,661,320]){
   await reader.setViewportSize({width,height:780})
   await reader.goto(root+'#book/179')
   await position('39.2 첫 관련 순위와 누적 관련도')
   await reader.goto(root+'#book/1')
   await position('2.1 어텐션과 자기 어텐션')
   await reader.getByRole('heading',{name:/2\.2 트랜스포머/}).evaluate(el=>el.scrollIntoView())
   await position('2.2 트랜스포머')
   if(width<=900)await toggle.click()
   await toc.getByRole('link',{name:/2\.1 어텐션과 자기 어텐션/}).click()
   await position('2.1 어텐션과 자기 어텐션')
   await progress(0)
   const article=reader.getByRole('article').filter({has:reader.getByRole('heading',{name:/2\.1 어텐션과 자기 어텐션/})})
   await article.getByRole('button',{name:'읽음으로 표시'}).click()
   await progress(1)
   await article.getByRole('button',{name:'읽음 표시 취소'}).click()
   await progress(0)
  }
  check(!errors.length,'브라우저 오류')
  return '연속 스크롤과 목차 이동 후 현재 절, 읽음 표시와 취소 후 누적 진도 통과'
 }catch(error){
  throw Error(reader.viewportSize().width+'px · '+reader.url()+' · '+error.message+' '+errors.join(', '))
 }finally{await context.close()}
}
