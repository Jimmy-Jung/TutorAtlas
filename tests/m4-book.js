// JunyoungJung · 2026-12-15
// 모든 부를 합친 교재에서 playwright-cli run-code --filename=tests/m4-book.js
async page=>{
 const root=page.url().split('#')[0]
 const context=await page.context().browser().newContext({viewport:{width:1360,height:860}})
 const reader=await context.newPage()
 const errors=[]
 reader.on('pageerror',error=>errors.push(error.message))
 reader.on('requestfailed',request=>errors.push(request.url()+' '+request.failure().errorText))
 try{
  reader.setDefaultTimeout(8000)
  for(const width of [1360,360]){
   await reader.setViewportSize({width,height:860})
   await reader.goto(root+'#book/113')
   const tools=reader.locator('#book-tools')
   const article=reader.locator('[data-book-id="113"]')
   const lab=article.locator('.chapter-lab')
   await lab.waitFor()
   if(!await tools.isVisible())await reader.getByRole('button',{name:'학습 도구 열기'}).click()
   await tools.getByRole('button',{name:'실험',exact:true}).click()
   const jump=tools.getByRole('button',{name:'본문 실험으로 이동'})
   if(await jump.count()!==1)throw Error(width+'px · 본문 실험 이동 버튼')
   await jump.press('Enter')
   if(width===360&&await tools.isVisible())throw Error('모바일 도구 패널 닫기')
   if(!await lab.evaluate(el=>{
    const top=el.getBoundingClientRect().top
    return el===document.activeElement&&top>=document.querySelector('#bar').offsetHeight&&top<innerHeight/2
   }))throw Error(width+'px · 실험으로 스크롤 및 포커스')
   await reader.keyboard.press('Tab')
   const event=lab.getByLabel('실행 상황')
   if(!await event.evaluate(el=>el===document.activeElement))throw Error('키보드로 첫 조건 선택')
   await event.selectOption('denied')
   if(!await tools.isVisible())await reader.getByRole('button',{name:'학습 도구 열기'}).click()
   await jump.click()
   if(await event.inputValue()!=='denied'||await tools.locator('.chapter-lab').count())throw Error('실험 조건 유지와 중복 방지')
   await event.selectOption('retry')
  }
  await reader.setViewportSize({width:1360,height:860})
  await reader.goto(root+'#book/2')
  await reader.locator('#toc-list [aria-current]').waitFor({timeout:8000})
  // 목차와 해시 링크를 따라간다. 현재 절 앞뒤만 본문에 남는 연속 읽기에서도 검사한다.
  const results=await reader.evaluate(async()=>{
   const check=(ok,reason)=>{if(!ok)throw Error(location.hash+' · '+reason)}
   const navigate=async hash=>{
    if(location.hash===hash)return
    const ready=new Promise(resolve=>window.addEventListener('hashchange',()=>resolve(),{once:true}))
    location.hash=hash
    await ready
   }
   const visible=el=>el?.checkVisibility()&&el.offsetHeight>0&&el.textContent.trim().length>0
   const chapters=[...document.querySelectorAll('#toc-list .toc-part')].flatMap((part,p)=>{
    const links=[...part.querySelectorAll('.toc-chapter')]
    return links.map((a,i)=>({number:Number(a.dataset.chapter),hash:a.hash,part:p+1,last:i===links.length-1}))
   })
   check(chapters.length===42&&chapters.at(-1).part===11,'42장·11부 목차')
   const sections=[]
   for(const chapter of chapters){
    await navigate(chapter.hash)
    const links=[...document.querySelectorAll('#toc-list [data-section]')]
    check(links.length>0&&links[0].hash===chapter.hash,'장 첫 절')
    for(const [i,a] of links.entries()){
     const id=Number(a.dataset.section)
     check(a.hash==='#book/'+id,'목차 링크')
     sections.push({id,title:a.querySelector('span').textContent,chapter,last:i===links.length-1})
    }
   }
   const ids=new Set(sections.map(s=>s.id))
   check(ids.size===197&&ids.size===sections.length&&Array.from({length:197},(_,id)=>ids.has(id)).every(Boolean),'기존 절 누락·중복')
   function reveal(article,name){
    const detail=article.querySelector('[data-panel="'+name+'"]')
    const summary=detail?.querySelector('summary'),answer=detail?.querySelector('p')
    check(visible(summary)&&!detail.open&&!visible(answer),name+' 질문과 접힌 해설')
    summary.click()
    check(detail.open&&visible(answer),name+' 해설 열기')
    return answer.textContent
   }
   function change(lab){
    const result=()=>[...lab.querySelectorAll('[role=status]')].map(el=>el.innerText).join(' ').trim()
    const before=result()
    check(visible(lab.querySelector('h3'))&&lab.querySelector('[role=status]'),'실험 제목과 결과')
    for(const control of lab.querySelectorAll('select,input,button')){
     if(control.disabled||!control.offsetHeight)continue
     if(control.matches('button,input[type=radio],input[type=checkbox]')){
      control.click()
     }else{
      if(control.matches('select')){
       const other=[...control.options].find(opt=>!opt.disabled&&!opt.selected)
       if(!other)continue
       control.value=other.value
      }else{
       const min=control.min||'0'
       control.value=control.value===min?control.max||'1':min
      }
      control.dispatchEvent(new Event('input',{bubbles:true}))
      if(control.isConnected)control.dispatchEvent(new Event('change',{bubbles:true}))
     }
     if(result()&&result()!==before)return result()
    }
    throw Error(location.hash+' · 실험 조건을 바꿔도 결과가 같음')
   }
   const labs=[],labParts=new Set()
   let chapterCount=0,partCount=0
   for(const {id,title,chapter,last} of sections){
    await navigate('#book/'+id)
    const article=document.querySelector('[data-book-id="'+id+'"]')
    check(article?.querySelector('h1').textContent.includes(title),'교재 제목 '+title)
    check(document.querySelector('#toc-list [aria-current]')?.hash===location.hash,'현재 절')
    const figure=article.querySelector('figure.visual')
    check(visible(figure?.querySelector('h3'))&&visible(figure.querySelector('figcaption')),'그림과 설명')
    check(visible(article.querySelector('.reading-flow')),'처리 흐름')
    const answer=reveal(article,'answer')
    const prediction=reveal(article,'prediction')
    check(answer!==prediction,'개념 설명과 예측 풀이 구분')
    for(const [scope,expected] of [['chapter',last],['part',last&&chapter.last]]){
     const activity=article.querySelector('[data-workshop="'+scope+'"]')
     check(Boolean(activity)===expected,scope+' 과제 위치')
     if(!expected)continue
     if(scope==='chapter')chapterCount++
     else partCount++
     check(visible(activity.querySelector('.workshop-case'))&&activity.querySelectorAll('h3+p').length===2,'사례와 두 과제')
     for(const key of ['reason','solution','transfer'])reveal(activity,scope+'-'+key)
    }
    const review=article.querySelector('.part-review')
    check(Boolean(review)===(last&&chapter.last),'부 마무리 위치')
    if(review){
     check(review.previousElementSibling?.dataset.workshop==='part','부 과제 뒤 사례 판단')
     const choices=review.querySelectorAll('.review-options button')
     check(choices.length===2,'사례 판단 두 선택지')
     choices[0].click()
     if(!choices[1].disabled)choices[1].click()
     check(visible(review.querySelector('[role=status]'))&&choices[0].disabled,'사례 판단 해설')
    }
    const lab=article.querySelector('.chapter-lab')
    const changed=lab&&change(lab)
    if(lab){labs.push(id);labParts.add(chapter.part)}
    await navigate('#read/'+id)
    const entry=document.querySelector('[data-read-id="'+id+'"]')
    check(visible(entry?.querySelector('figure.visual figcaption')),'사전 그림')
    check(reveal(entry,'answer')===answer&&reveal(entry,'prediction')===prediction,'교재와 사전의 해설 일치')
    if(lab){
     const status=[...entry.querySelectorAll('.chapter-lab [role=status]')].map(el=>el.innerText).join(' ').trim()
     check(status===changed,'사전으로 이동한 뒤 실험 조건 복원')
    }
    if(last||lab){
     await navigate('#book/'+id)
     const back=document.querySelector('[data-book-id="'+id+'"]')
     check(back.querySelectorAll('.thought details[open]').length===2,'두 문항 복원')
     check(back.querySelectorAll('.workshop details[open]').length===(last?(chapter.last?6:3):0),'과제 설명 복원')
    }
   }
   check(chapterCount===42&&partCount===11&&labParts.size===11,'42장·11부 과제와 부별 실험')
   return {sections:sections.length,chapters:chapterCount,parts:partCount,labs}
  })
  if(errors.length)throw Error(errors.join(', '))
  return results
 }catch(error){throw Error(error.message+' '+errors.join(', '))}
 finally{await context.close()}
}
