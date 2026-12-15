// JunyoungJung · 2026-12-15
// 로컬 또는 정적 교재를 열고 playwright-cli run-code --filename=tests/reading-records.js
async page => {
 const root=page.url().split('#')[0]
 const context=await page.context().browser().newContext()
 const reader=await context.newPage()
 reader.setDefaultTimeout(8000)
 const errors=[]
 reader.on('requestfailed',r=>errors.push(r.url()+' '+r.failure().errorText))
 reader.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 reader.on('pageerror',e=>errors.push(e.message))
 const check=(ok,reason)=>{if(!ok)throw Error(reason+' '+errors.join(', '))}
 const openBook=async(id,title,read,saved)=>{
  const article=reader.locator('article[data-book-id="'+id+'"]')
  await article.locator('h1').waitFor()
  check(reader.url().endsWith('#book/'+id),'마지막으로 읽은 개념 '+id)
  check((await article.locator('h1').innerText()).includes(title),'교재 제목 '+title)
  check(await article.locator('.read-toggle').getAttribute('aria-pressed')===String(read),'읽기 진도')
  check(await reader.locator('#book-star').getAttribute('aria-pressed')===String(saved),'교재 북마크')
  return article
 }
 const readEntry=async(id,name,note,level)=>{
  await reader.goto(root+'#read/'+id)
  await reader.getByRole('heading',{name,exact:true}).waitFor()
  check(await reader.getByLabel('개념 메모').inputValue()===note,'메모 '+name)
  check(await reader.locator('.learning button.active').innerText()===level,'이해 상태 '+name)
 }
 try{
  await reader.goto(root+'#mine')
  await reader.getByRole('heading',{name:'나의 학습'}).waitFor()
  await reader.evaluate(()=>{
   localStorage.setItem('atlas1',JSON.stringify({saved:[3],progress:{3:'이해 완료'},notes:{3:'임베딩 메모'}}))
   localStorage.setItem('atlasBook1',JSON.stringify({last:3,read:[3],view:{y:180}}))
  })
  const restore=async version=>{
   await reader.goto(root+'?edition='+version)
   const article=await openBook(3,'임베딩',true,true)
   check((await article.innerText()).includes('식물은 어떻게 스스로 먹을 것을 만들어'),'임베딩 본문')
   const offset=await article.evaluate(el=>document.querySelector('#bar').offsetHeight-el.getBoundingClientRect().top)
   check(Math.abs(offset-180)<2,'읽던 위치 '+offset)
   await readEntry(3,'Embedding','임베딩 메모','이해 완료')
   check((await reader.locator('.reason').innerText()).includes('식물은 어떻게 스스로 먹을 것을 만들어'),'사전 본문')
   await reader.getByRole('button',{name:'저장됨'}).waitFor()
  }
  await restore(1)
  // 기존 파일은 그대로 두고 이 브라우저에만 순서를 바꾼 개정판을 제공한다.
  const edit=async(file,change)=>reader.route('**/'+file+'*',async route=>{
   const response=await route.fetch({timeout:4000})
   await route.fulfill({response,body:change(await response.text())})
  })
  await edit('Handbook.md',s=>s.replace(/^(\| Tokenizer .*\n)(\| Embedding .*\n)/m,
    '$2| Vector Practice | P1 | 벡터를 계산한다. | 두 벡터를 비교한다. | 320 |\n$1'))
  await edit('DeepDive.md',s=>s+'\n'+s.match(/^## 004\.[\s\S]*?(?=^## 005\.)/m)[0]
   .replaceAll('004.','321.').replace('임베딩 · Embedding','벡터 연습 · Vector Practice'))
  await edit('chapters.js',s=>s.replace(/^(2 .*\n)(3 .*\n)(4 .*\n)/m,
    '$3$1'+'320 벡터를 준비한다.|어떻게 비교할까?\n$2'))
  await edit('cases.js',s=>s+'\ncases.set(320,cases.get(3))\n')
  await edit('flow-examples.js',s=>s+'\nflowExamples[320]=flowExamples[3]\n')
  await restore(2)
  await reader.goto(root+'#book/3')
  const old=await openBook(3,'임베딩',true,true)
  check((await old.locator('h1').innerText()).includes('1.4'),'바뀐 절 번호')
  await readEntry(320,'Vector Practice','','미학습')
  await reader.getByLabel('개념 메모').fill('직접 계산')
  await reader.getByRole('button',{name:'복습 필요'}).click()
  await reader.getByRole('button',{name:'북마크'}).click()
  await reader.goto(root+'#book/320')
  const added=await openBook(320,'벡터 연습',false,true)
  await added.locator('.read-toggle').click()
  await reader.goto(root+'?edition=3')
  await openBook(320,'벡터 연습',true,true)
  await readEntry(320,'Vector Practice','직접 계산','복습 필요')
  await readEntry(3,'Embedding','임베딩 메모','이해 완료')
  check(!errors.length,'브라우저 오류')
  return '개편 전후 링크와 읽던 위치, 기존 및 새 학습 기록 복원 통과'
 }catch(error){
  throw Error(reader.url()+' '+error.message+' '+errors.join(', '))
 }finally{
  await context.close()
 }
}
