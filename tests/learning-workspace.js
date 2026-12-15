// JunyoungJung · 2026-12-15
// 정적 사이트나 로컬 서버에서 playwright-cli run-code --filename=tests/learning-workspace.js
async page => {
 const root=page.url().split('#')[0]
 const context=await page.context().browser().newContext({viewport:{width:1360,height:860}})
 const reader=await context.newPage()
 reader.setDefaultTimeout(4000)
 const errors=[]
 reader.on('pageerror',e=>errors.push(e.message))
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const button=name=>reader.getByRole('button',{name,exact:true})
 const link=name=>reader.getByRole('link',{name,exact:true})
 try{
  await reader.goto(root+'#map')
  const selected=reader.getByLabel('탐색할 개념')
  await selected.selectOption('1')
  for(const view of ['전체 구조','요청 흐름','선수 지식','구현 흐름']){
   await button(view).click()
   check(await selected.inputValue()==='1',view+'에 어텐션 유지')
   check(await button(view).getAttribute('aria-pressed')==='true',view+' 선택')
   if(view==='선수 지식')await link('벡터 비교 기준').waitFor()
  }
  const explanation=await reader.getByRole('region',{name:'구현 흐름'}).innerText()
  for(const word of ['직접 구현','모델 내부','어텐션','가상 모델'])check(explanation.includes(word),word)
  for(const [id,role] of [[57,'학습 준비'],[34,'서빙 엔진'],[35,'서빙 엔진'],[75,'직접 구현'],[140,'앱으로 확장할 때']]){
   await selected.selectOption(String(id))
   const description=await reader.getByRole('region',{name:'구현 흐름'}).innerText()
   check(description.startsWith(role),id+' · '+role)
  }
  for(const [id,version] of [[103,3],[141,4],[156,5],[177,6],[196,6],[185,6],[189,6]]){
   await selected.selectOption(String(id))
   const flow=reader.getByRole('region',{name:'구현 흐름'})
   const description=await flow.innerText()
   check(description.startsWith('직접 구현'),`#map/${id} · V${version}에서 구현하는 개념 · ${description}`)
   const target=await flow.getByRole('link',{name:`V${version} 실전 프로젝트`}).getAttribute('href')
   check(target==='#project/'+version,`#map/${id} → ${target}`)
  }
  for(const [id,extension] of [[21,'PostgreSQL과 Redis는 확장'],[22,'ORM은 확장']]){
   await selected.selectOption(String(id))
   const description=await reader.getByRole('region',{name:'구현 흐름'}).innerText()
   for(const word of ['V1 · 직접 구현','SQLite','트랜잭션',extension]){
    check(description.includes(word),id+' · '+word)
   }
  }
  await selected.selectOption('1')
  await link('V0 실전 프로젝트').click()
  await reader.getByRole('heading',{name:'LLM Playground'}).waitFor()
  await reader.goBack()
  await button('요청 흐름').click()
  const trace=reader.getByRole('list',{name:'질문부터 응답까지'})
  const path=[]
  for(const stage of await trace.getByRole('button').all()){
   await stage.click()
   path.push(await reader.getByRole('status',{name:'현재 단계'}).innerText())
  }
  const events=path.join(' ')
  let index=-1
  for(const word of ['학생','자막 조회 #7','12분 35초','#7','교재 검색 #8','42쪽','#8','세 번째 호출','최종','종료']){
   index=events.indexOf(word,index+1)
   check(index>=0,'요청 흐름 누락 '+word)
  }
  for(const word of ['한도 소진','취소','권한 거부'])check(events.includes(word),'중단 조건 '+word)
  await button('전체 구조').click()
  await link('선택한 절 읽기').click()
  await reader.locator('article[data-book-id="1"] h1').waitFor()
  await reader.goto(root+'#map/103')
  await button('선수 지식').click()
  await reader.getByRole('region',{name:'선수 지식'}).getByRole('link',{name:'도구 등록과 실행'}).waitFor()
  await selected.selectOption('1')
  await link('선택한 절 읽기').click()
  await reader.waitForURL('**/#book/1')
  await reader.goBack()
  await selected.waitFor()
  check(await selected.inputValue()==='1','다른 절을 본 뒤 선택한 개념 복원')
  check(!errors.length,errors.join(', '))
  return '학습 경로와 지식맵 통과'
 }catch(e){throw Error(reader.url()+' '+e.message+' '+errors.join(', '))}
 finally{await context.close()}
}
