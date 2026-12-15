// JunyoungJung · 2026-12-15
// 정적 교재 또는 로컬 앱을 열고 playwright-cli run-code --filename=tests/saved-notes.js
async page=>{
 const root=page.url().split('#')[0]
 for(const width of [390,1360]){
  const context=await page.context().browser().newContext({viewport:{width,height:844}})
  const reader=await context.newPage()
  reader.setDefaultTimeout(8000)
  const errors=[]
  reader.on('pageerror',e=>errors.push(e.message))
  reader.on('requestfailed',r=>errors.push(r.url()+' '+r.failure().errorText))
  const check=(ok,message)=>{if(!ok)throw Error(message)}
  const button=name=>reader.getByRole('button',{name,exact:true})
  const editor=reader.getByLabel('이 절의 메모')
  const bookmark=title=>reader.getByRole('link',{name:new RegExp(title+'.*북마크 읽기')})
  const embedding=reader.getByRole('link',{name:/임베딩.*문장을 벡터로.*메모 편집/})
  const records=async()=>{
   await reader.getByRole('link',{name:'기록',exact:true}).click()
   await reader.getByRole('heading',{name:'나의 학습'}).waitFor()
  }
  try{
   await reader.goto(root+'#book/3')
   await button('학습 도구 열기').click()
   await button('메모').click()
   await editor.fill('문장을 벡터로')
   await button('관련 개념').click()
   await button('학습 도구 접기').click()
   await records()
   await embedding.click()
   await button('북마크').waitFor()
   check(reader.url().endsWith('#book/3'),'임베딩 절로 이동')
   check(await editor.isVisible(),'메모 편집기 표시')
   check(await button('메모').getAttribute('aria-pressed')==='true','메모 탭 선택')
   check(await editor.inputValue()==='문장을 벡터로','기존 메모 표시')
   check(await editor.evaluate(el=>el===document.activeElement),'메모 편집기 초점')
   await button('학습 도구 접기').click()
   await button('북마크').click()
   await reader.goto(root+'#book/2')
   await button('북마크').click()
   await records()
   await bookmark('토큰과 토크나이저').click()
   await button('북마크').waitFor()
   check(reader.url().endsWith('#book/2')&&!await editor.isVisible(),'북마크만 있는 절 읽기')
   await records()
   await bookmark('임베딩').click()
   await button('북마크').waitFor()
   check(reader.url().endsWith('#book/3')&&!await editor.isVisible(),'메모도 있는 절의 북마크로 읽기')
   await records()
   await embedding.click()
   await editor.waitFor()
   check(await editor.inputValue()==='문장을 벡터로','북마크와 함께 저장한 메모 열기')
   await reader.keyboard.insertText(' 표현')
   check(await editor.inputValue()==='문장을 벡터로 표현','바로 이어 쓰기')
   await button('학습 도구 접기').click()
   check(reader.url().endsWith('#book/3')&&!await editor.isVisible(),'편집 후 임베딩 절에서 이어 읽기')
   await records()
   const edited=reader.getByRole('link',{name:/임베딩.*문장을 벡터로 표현/})
   await edited.waitFor()
   await reader.goto(root+'#book/0')
   await button('학습 도구 열기').click()
   await button('메모').click()
   const other='\n어텐션과 <연결> & 비교'
   await editor.fill(other)
   await button('학습 도구 접기').click()
   await records()
   await reader.reload()
   await edited.click()
   await editor.waitFor()
   check(reader.url().endsWith('#book/3')&&await editor.inputValue()==='문장을 벡터로 표현','새로고침 후 임베딩 메모')
   await button('학습 도구 접기').click()
   await records()
   await reader.getByRole('link',{name:/트랜스포머.*어텐션과 <연결> & 비교/}).click()
   await editor.waitFor()
   check(reader.url().endsWith('#book/0')&&await editor.inputValue()===other,'새로고침 후 다른 절의 메모 원문')
   check(!errors.length,'브라우저 오류')
  }catch(error){
   throw Error(width+'px '+reader.url()+' '+error.message+' '+errors.join(', '))
  }finally{
   await context.close()
  }
 }
 return '390px, 1360px 나의 학습 북마크 읽기와 메모 편집·재방문 통과'
}
