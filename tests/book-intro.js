// JunyoungJung · 2026-12-16
// 정적 교재 또는 로컬 서버에서 playwright-cli run-code --filename=tests/book-intro.js
async page=>{
 const root=page.url().split('#')[0]
 for(const width of [1360,390]){
  const reader=await page.context().browser().newPage({viewport:{width,height:800}})
  reader.setDefaultTimeout(6000)
  const errors=[]
  reader.on('pageerror',e=>errors.push(e.message))
  const check=(ok,msg)=>{if(!ok)throw Error(width+'px · '+msg)}
  const button=name=>reader.getByRole('button',{name,exact:true})
  const toc=reader.getByRole('navigation',{name:'교재 목차',includeHidden:true})
  const intro=reader.locator('.book-intro')
  const first=reader.locator('[data-book-id="2"]')
  const position=async(id,title)=>{
   await reader.waitForURL(root+'#book/'+id)
   await reader.getByRole('banner').getByText(title,{exact:true}).waitFor()
   check(await reader.title()===title+' · Tutor Atlas','브라우저 제목')
   check(await toc.locator('[aria-current]').getAttribute('href')==='#book/'+id,'목차 현재 위치')
   check(await reader.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'가로 넘침')
  }
  try{
   await reader.goto(root)
   await position('intro','들어가며')
   check(await intro.locator('h1').innerText()==='들어가며','도입부 제목')
   check(!await button('북마크').isVisible()&&!await button('학습 도구 열기').isVisible(),'개념 전용 도구 숨김')
   check(!await intro.locator('.read-toggle').count(),'도입부는 진도에서 제외')
   await first.evaluate(el=>el.scrollIntoView())
   await position(2,'1.1 토큰과 토크나이저')
   await button('북마크').waitFor()
   await intro.evaluate(el=>el.scrollIntoView())
   await position('intro','들어가며')
   await intro.getByRole('link',{name:/1\.1 토큰과 토크나이저/}).click()
   await position(2,'1.1 토큰과 토크나이저')
   await first.getByRole('button',{name:'실험하기',exact:true}).click()
   await button('합성 제외').click()
   await button('학습 도구 접기').click()
   if(width<=900)await button('목차').click()
   check(await toc.locator('a').first().innerText()==='들어가며','목차 맨 위')
   check(await reader.getByText('197절 중 0절 읽음',{exact:true}).isVisible(),'기존 진도 유지')
   await button('목차 검색').click()
   await reader.getByLabel('교재 목차 검색').fill('들어가며')
   await toc.getByRole('link',{name:'들어가며'}).click()
   await position('intro','들어가며')
   await reader.goto(root+'?resume')
   await reader.waitForURL(root+'?resume#book/2')
   await button('통합 검색').click()
   await reader.getByLabel('검색어',{exact:true}).fill('서문')
   await reader.getByRole('link',{name:'교재 들어가며'}).click()
   await reader.waitForURL(root+'?resume#book/intro')
   check(!errors.length,errors.join(', '))
  }finally{await reader.close()}
 }
 return '데스크톱·모바일 첫 방문, 연속 읽기, 첫 실험, 목차와 통합 검색, 이전 절 복원 통과'
}
