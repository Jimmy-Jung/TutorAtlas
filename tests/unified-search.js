// JunyoungJung · 2026-12-15
async page=>{
 const root=page.url().split('#')[0]
 const context=await page.context().browser().newContext()
 const reader=await context.newPage()
 reader.setDefaultTimeout(8000)
 const errors=[]
 let currentSearch='임베딩 메모 작성'
 reader.on('pageerror',e=>errors.push(e.message))
 const dialog=reader.getByRole('dialog')
 const results=dialog.getByRole('link')
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 async function search(start,query){
  currentSearch=start+' · '+query
  await reader.goto(root+'#'+start)
  await reader.getByRole('button',{name:'통합 검색'}).click()
  await dialog.getByRole('textbox').fill(query)
 }
 async function open(name,heading,path){
  await dialog.getByRole('link',{name,exact:true}).click()
  if(path)await reader.waitForURL(root+'#'+path)
  await dialog.waitFor({state:'hidden'})
  await reader.getByRole('main').getByRole('heading',{name:heading,exact:true}).waitFor()
 }
 try{
  const memo='우주선 발사 연습'
  await reader.goto(root+'#read/3')
  await reader.getByLabel('개념 메모').fill(memo)
  for(const start of ['book/2','learn/0']){
   await search(start,'찾을수없는주제z789')
   check(!await results.count()&&(await dialog.innerText()).includes('검색 결과가 없습니다'),start+' 결과 없음 안내')
   await dialog.getByRole('textbox').fill('')
   await dialog.getByRole('link',{name:'입문 수업 토큰과 임베딩'}).waitFor()
   await dialog.getByRole('link',{name:'실전 프로젝트 V2 교재를 읽는 튜터'}).waitFor()
   await dialog.getByRole('button',{name:'닫기'}).click()
   const book='교재 1.2 임베딩 · Embedding'
   const glossary='개념 사전 임베딩 · Embedding'
   for(const query of ['임베딩','Embedding']){
    await search(start,query)
    const first=(await results.allInnerTexts()).slice(0,2).map(name=>name.replace(/\s+/g,' '))
    check(first.includes(book)&&first.includes(glossary),'제목 일치 결과 우선 표시 · '+first.join(', '))
    await open(book,'1.2 임베딩 Embedding','book/3')
    await search(start,query)
    await open(glossary,'Embedding','read/3')
   }
   await search(start,memo)
   await open(glossary,'Embedding','read/3')
   check(await reader.getByLabel('개념 메모').inputValue()===memo,start+' 메모가 있는 개념')
   await search(start,'토큰과 임베딩')
   await open('입문 수업 토큰과 임베딩','모델은 한글을 어떻게 읽을까?','learn/0')
   await search(start,'V2')
   await open('실전 프로젝트 V2 교재를 읽는 튜터','교재를 읽는 튜터','project/2')
   for(const [domain,title] of [
    ['수학','벡터의 길이와 방향'],
    ['Python','비동기 함수로 모델 응답 기다리기'],
    ['서버','HTTP 요청과 응답, API의 약속']
   ]){
    await search(start,title)
    await open('기초 지식 · '+domain+' '+title,title)
   }
   await search(start,'기초 지식맵')
   await open('전체 보기 기초 지식맵','기초 지식맵')
  }
  check(!errors.length,errors.join(', '))
  return '통합 검색과 결과 이동 통과'
 }catch(e){throw Error(currentSearch+' '+reader.url()+' '+e.message+' '+errors.join(', '))}
 finally{await context.close()}
}
