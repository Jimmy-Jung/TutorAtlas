// JunyoungJung · 2026-12-15
// 정적 사이트나 로컬 서버에서 playwright-cli run-code --filename=tests/course-outline.js
async page => {
 const context=await page.context().browser().newContext()
 const reader=await context.newPage()
 reader.setDefaultTimeout(6000)
 const errors=[]
 reader.on('pageerror',e=>errors.push(e.message))
 const check=(ok,msg)=>{if(!ok)throw Error(reader.viewportSize().width+'px · '+msg)}
 const contents=name=>reader.getByRole('navigation',{name,exact:true})
 const lessons=contents('수업 목차')
 const position=name=>reader.getByRole('banner').getByText(name,{exact:true}).waitFor()
 const current=lessons.locator('[aria-current]')
 const root=page.url().split('#')[0]
 try{
  for(const width of [1360,901]){
   await reader.setViewportSize({width,height:510})
   await reader.goto(root+'#book/2')
   const book=await contents('교재 목차').boundingBox()
   await reader.getByRole('link',{name:'입문 수업',exact:true}).click()
   await current.waitFor()
   await position('01 토큰과 임베딩')
   const list=await lessons.boundingBox()
   const article=await reader.getByRole('article').boundingBox()
   check(list.x===book.x&&list.width===book.width&&list.x+list.width<=article.x,'교재와 같은 왼쪽 목차')
   const progress=await reader.getByRole('progressbar',{name:'완료한 수업'}).boundingBox()
   check(progress.y>=list.y+list.height&&progress.y<510,'목록 아래 고정 진도')
   await lessons.getByRole('link',{name:/12.*서빙과 응답 속도.*V7/}).focus()
   check(await lessons.evaluate(el=>el.scrollTop>0&&scrollY===0),'목차만 독립 스크롤')
   await reader.getByRole('link',{name:'교재 읽기',exact:true}).click()
   await contents('교재 목차').waitFor()
  }
  const toggle=reader.getByRole('button',{name:'목차',exact:true})
  const close=reader.getByRole('button',{name:'목차 닫기'})
  for(const width of [390,900]){
   await reader.setViewportSize({width,height:740})
   await reader.goto(root+'#book/2')
   const button=await toggle.boundingBox()
   await toggle.click()
   const book=await contents('교재 목차').boundingBox()
   await close.click()
   await reader.getByRole('link',{name:'입문 수업',exact:true}).click()
   await reader.getByRole('heading',{name:'모델은 한글을 어떻게 읽을까?'}).waitFor()
   const lessonButton=await toggle.boundingBox()
   check(button.x===lessonButton.x&&button.y===lessonButton.y,'교재와 같은 목차 버튼 위치')
   const y=await reader.evaluate(()=>{scrollTo(0,390);return scrollY})
   for(const action of ['Escape','닫기']){
    await toggle.press('Enter')
    const list=await lessons.boundingBox()
    check(list.x===book.x&&list.width===book.width,'교재와 같은 왼쪽 패널')
    check(await close.evaluate(el=>el===document.activeElement),'닫기 버튼 초점')
    if(action==='Escape')await reader.keyboard.press('Escape')
    else await close.click()
    check(!await lessons.isVisible()&&await toggle.evaluate(el=>el===document.activeElement),action+' 후 초점 복귀')
    check(y>0&&await reader.evaluate(()=>scrollY)===y,action+' 후 본문 위치 유지')
   }
  }
  const answer=reader.getByRole('button',{name:/각 토크나이저가 나눈 조각/})
  const choice=reader.getByRole('button',{name:'합성 제외'})
  const progress=reader.getByRole('progressbar',{name:'완료한 수업'})
  await position('01 토큰과 임베딩')
  await toggle.click()
  check(await reader.getByText('12개 수업 중 0개 완료',{exact:true}).isVisible(),'수업 열기만으로 완료하지 않음')
  await close.click()
  await choice.click()
  await answer.click()
  for(const width of [390,901,1360,900]){
   await reader.setViewportSize({width,height:740})
   if(width<=900)await toggle.click()
   await lessons.getByRole('link',{name:/완료.*토큰과 임베딩.*V0/}).waitFor()
   check(await progress.evaluate(el=>el.value===1&&el.max===12),'12개 수업 중 1개 완료')
   await lessons.getByRole('link',{name:/02.*어텐션/}).press('Enter')
   await reader.getByRole('heading',{name:'‘그 물’은 어디에서 왔을까?'}).waitFor()
   await position('02 어텐션')
   check(await reader.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'본문 너비')
   if(width<=900){
    check(!await lessons.isVisible(),'수업 이동 후 패널 닫기')
    await toggle.click()
   }
   check(await reader.getByText('12개 수업 중 1개 완료',{exact:true}).isVisible(),'수업 이동 후 완료 수 유지')
   check((await current.innerText()).includes('어텐션'),'02 어텐션 강조')
   await lessons.getByRole('link',{name:/토큰과 임베딩/}).click()
   await answer.waitFor()
   await position('01 토큰과 임베딩')
   check(await answer.getAttribute('aria-pressed')==='true'&&await choice.getAttribute('aria-pressed')==='true','풀이와 실험 유지')
  }
  check(!errors.length,errors.join(', '))
  return '교재와 입문 수업 목차 통과'
 }catch(e){throw Error(reader.viewportSize().width+' '+reader.url()+' '+errors.join(', ')+' '+e.message)}
 finally{await context.close()}
}
