// JunyoungJung · 2026-12-15
// 로컬 서버와 정적 출력에서 각각 열어 같은 절, 그림, 출처와 기초 설명을 확인한다.
async page => {
 const root=page.url().split('#')[0]
 const reader=await page.context().newPage()
 reader.setDefaultTimeout(4000)
 const errors=[]
 reader.on('pageerror',e=>errors.push(e.message))
 const check=(ok,message)=>{if(!ok)throw Error(message)}
 try{
  let shared
  for(const route of ['book','read']){
   await reader.goto(root+'#'+route+'/70')
   const article=reader.locator(route==='book'?'[data-book-id="70"]':'article.reading')
   await article.locator('h1').waitFor()
   const text=await article.textContent()
   for(const expected of ['벡터 비교 기준','뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?','그림으로 이해하기','코사인 0.995','좌표가 모두 0인 문단']){
    check(text.includes(expected),route+' 누락 '+expected)
   }
   check(await article.locator('a[href="https://github.com/pgvector/pgvector"]').count()===1,'출처')
   check(await article.locator('a[href="#project/2"]').count()>=1,'V2 실전 프로젝트')
   const foundation=article.locator('details').filter({hasText:'벡터의 길이와 방향'})
   await foundation.locator('summary').click()
   const explanation=await foundation.innerText()
   check(explanation.includes('[0.8, 0.6]'),'벡터 기초 설명')
   if(shared)check(explanation===shared,'교재와 개념 사전의 기초 설명 불일치')
   shared=explanation
  }
  await reader.goto(root+'#book/2')
  await reader.locator('[data-book-id="2"] h1').waitFor()
  check(!errors.length,errors.join(', '))
  return shared
 }finally{await reader.close()}
}
