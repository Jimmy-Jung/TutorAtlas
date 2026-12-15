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
 async function checkDialogs(width){
  const reader=await page.context().browser().newPage({viewport:{width,height:844}})
  try{await exploreDialogs(reader,width)}finally{await reader.close()}
 }
 async function exploreDialogs(reader,width){
  reader.on('pageerror',e=>errors.push(e.message))
  reader.setDefaultTimeout(6000)
  await reader.goto(root+'#book/70')
  const article=reader.locator('article[data-book-id="70"]')
  const length=article.getByLabel('문단 길이')
  await length.selectOption('0')
  await article.getByRole('button',{name:'예측 해설 보기'}).click()
  const explanation=article.getByText('예측 해설 접기',{exact:true})
  const tools=reader.getByLabel('학습 도구',{exact:true})
  await reader.getByRole('button',{name:'학습 도구 열기'}).click()
  for(const name of ['실험','관련 개념','메모','기초 지식']){
   await tools.getByRole('button',{name,exact:true}).click()
   if(name==='메모')await tools.getByLabel('이 절의 메모').fill('길이 두 배')
  }
  const topic=tools.getByRole('navigation',{name:'기초 주제'}).getByRole('link',{name:'벡터의 길이와 방향'})
  const dialog=reader.getByRole('dialog').filter({has:reader.getByRole('button',{name:'닫기',exact:true})})
  const y=(await explanation.boundingBox()).y
  async function closeAndCheck(entry,escape=false){
   if(escape)await reader.keyboard.press('Escape')
   else await dialog.getByRole('button',{name:'닫기',exact:true}).click()
   await dialog.waitFor({state:'hidden'})
   check(await entry.evaluate(el=>el===document.activeElement),width+' · 기초 지식 링크로 초점 복귀')
   check(await tools.getByRole('button',{name:'기초 지식',pressed:true}).isVisible(),'기초 지식 탭 유지')
   check(Math.abs((await explanation.boundingBox()).y-y)<2,'펼쳐 둔 해설 위치 유지')
   check(await length.inputValue()==='0','교재 실험 입력 유지')
  }
  const before=reader.url()
  await topic.press('Enter')
  for(const key of ['Shift+Tab','Tab']){
   await reader.keyboard.press(key)
   check(await dialog.evaluate(el=>el.contains(document.activeElement)),key+' · 모달 안에서 이동')
  }
  await reader.mouse.move(5,100)
  await reader.mouse.wheel(0,510)
  const lab=dialog.getByRole('region',{name:'두 벡터 비교'})
  await lab.getByLabel('문단 길이').selectOption('2')
  check((await lab.getByRole('status').innerText()).includes('1.6 ÷ (1 × 2) = 0.8'),'모달의 벡터 계산')
  check((await lab.getByRole('img').getAttribute('aria-label')).includes('[1.6, 1.2]'),'모달의 벡터 그림')
  check(reader.url()===before,'모달에서 교재 주소 유지')
  await closeAndCheck(topic)
  const maps=tools.getByRole('navigation',{name:'지식맵 탐색'})
  const all=maps.getByRole('link',{name:'기초 지식맵 전체 보기'})
  await all.click()
  await dialog.getByRole('link',{name:'벡터의 길이와 방향'}).click()
  const vectors=dialog.getByRole('article',{name:'벡터의 길이와 방향'})
  await vectors.getByRole('link',{name:'내적과 코사인 유사도'}).click()
  await dialog.getByRole('article',{name:'내적과 코사인 유사도'}).waitFor()
  check(reader.url()===before,'연결된 주제도 모달에서 탐색')
  await closeAndCheck(all,true)
  const perspectives=maps.getByRole('link',{name:'벡터 비교 기준의 네 관점 보기'})
  await perspectives.click()
  for(const name of ['전체 구조','요청 흐름','선수 지식','구현 흐름']){
   await dialog.getByRole('button',{name,exact:true}).click()
   const text=await dialog.getByRole('region',{name,exact:true}).innerText()
   check(text.includes('벡터 비교 기준')&&reader.url()===before,name+' · 현재 개념 유지')
  }
  await closeAndCheck(perspectives)
  await tools.getByRole('button',{name:'메모',exact:true}).click()
  check(await tools.getByLabel('이 절의 메모').inputValue()==='길이 두 배','메모 보존')
 }
 try{
  await reader.goto(root+'#project/1')
  await reader.getByText('시작 코드 · starter.py',{exact:true}).click()
  await reader.getByText('해설',{exact:true}).click()
  const expanded=reader.getByText('해설',{exact:true}).locator('..').getByRole('paragraph')
  await expanded.waitFor()
  await link('HTTP 요청과 응답, API의 약속').click()
  await reader.getByRole('navigation',{name:'탐색 메뉴'}).getByRole('link',{name:'기초 지식맵'}).click()
  await reader.getByRole('heading',{name:'기초 지식맵'}).waitFor()
  await link('실전 프로젝트로 돌아가기').click()
  await expanded.waitFor()
  check(!await reader.getByText('시작 코드 · starter.py',{exact:true}).locator('..').getByRole('button',{name:'복사'}).isVisible(),'접은 시작 코드 유지')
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
  for(const width of [1360,390])await checkDialogs(width)
  for(const [route,label] of [['project/2','실전 프로젝트'],['evidence/1','근거 찾기']]){
   await reader.goto(root+'#'+route)
   const entry=reader.getByRole('main').getByRole('link',{name:'벡터의 길이와 방향',exact:true})
   await entry.click()
   await link(label+'로 돌아가기').first().click()
   await entry.waitFor()
   check(reader.url().endsWith('#'+route),label+' 돌아가기')
  }
  const probability=reader.getByRole('article',{name:'확률과 조건부 확률'})
  const back=link('읽던 교재로 돌아가기').first()
  const related=probability.locator('footer a[href="#book/159"]')
  const openProbability=async id=>{
   const book=reader.locator('article[data-book-id="'+id+'"]')
   const panel=book.locator('details').filter({hasText:'기초 설명 · 확률과 조건부 확률'})
   await panel.locator('summary').click()
   const entry=panel.getByRole('link',{name:'기초 지식맵에서 이어 보기'})
   await entry.scrollIntoViewIfNeeded()
   const y=(await entry.boundingBox()).y
   await entry.click()
   await probability.waitFor()
   return {entry,y}
  }
  await reader.goto(root+'#book/156')
  const start=await openProbability(156)
  await probability.getByLabel('추측 정답률').selectOption('0.9')
  await related.click()
  await reader.locator('article[data-book-id="159"]').waitFor()
  await reader.goBack()
  await probability.waitFor()
  check(await back.getAttribute('href')==='#book/156','관련 교재에서 뒤로 간 뒤 출발점 '+await back.getAttribute('href'))
  check(await probability.getByLabel('추측 정답률').inputValue()==='0.9','뒤로 간 뒤 실험 조건')
  await back.click()
  await start.entry.waitFor()
  check(Math.abs((await start.entry.boundingBox()).y-start.y)<2,'출발 절의 펼친 설명과 읽던 위치')
  await reader.goto(root+'#book/159')
  await openProbability(159)
  check(await back.getAttribute('href')==='#book/159','같은 주제를 새로 열면 최근 출발점 사용')
  const direct=await context.newPage()
  direct.setDefaultTimeout(5000)
  await direct.goto(root+'#foundations/probability')
  await direct.getByRole('article',{name:'확률과 조건부 확률'}).waitFor()
  check(!await direct.getByRole('link',{name:/돌아가기/}).count(),'직접 연 기초 설명에 출발점 없음')
  // M2에서는 70번 절에만 벡터 기초 설명 한 개가 해설 앞에 있었다.
  for(const [id,panels] of [[5,[true,false]],[70,[false,true,false]],[70,[true,false,false]]]){
   await direct.goto(root+'#mine')
   await direct.evaluate(([last,panels])=>{
    localStorage.setItem('atlasBook1',JSON.stringify({last,view:{panels,y:0}}))
   },[id,panels])
   await direct.goto(root+'?restore='+panels.join('-')+'#book/'+id)
   const restored=direct.locator('article[data-book-id="'+id+'"] details[open] summary')
   const expected=id===70&&panels[0]?'벡터의 길이와 방향':'해설'
   check((await restored.innerText()).includes(expected),id+' · 개편 전 '+expected+' 대신 '+await restored.innerText())
   await direct.reload()
   check((await restored.innerText()).includes(expected),id+' · 새 형식 재저장')
  }
  for(const id of [12,74]){
   await direct.goto(root+'#book/'+id)
   const section=direct.locator('article[data-book-id="'+id+'"]')
   await section.locator('summary').filter({hasText:'Python ·'}).first().click()
   const practice=section.locator('details').filter({has:direct.locator('summary').filter({hasText:'Python ·'})})
   await practice.getByText('해설',{exact:true}).click()
   await direct.reload()
   await practice.waitFor()
   const expanded=await practice.locator('details[open] summary').allTextContents()
   check(expanded.length===2&&expanded[0].startsWith('시작 코드')&&expanded[1]==='해설',id+' · 중첩된 실습 복원 '+expanded)
  }
  check(!errors.length,errors.join(', '))
  return '기초 지식맵과 원래 학습 화면 복원 통과'
 }catch(e){throw Error(reader.url()+' '+e.message+' '+errors.join(', '))}
 finally{await context.close()}
}
