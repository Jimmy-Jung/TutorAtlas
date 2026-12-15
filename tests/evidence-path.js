// JunyoungJung · 2026-12-15
// V2 완성 서버(8002)를 실행하고 정적 미리보기 또는 로컬 교재를 연 뒤 playwright-cli run-code --filename=tests/evidence-path.js
async page=>{
 const context=await page.context().browser().newContext()
 const reader=await context.newPage()
 reader.setDefaultTimeout(4000)
 const errors=[]
 reader.on('pageerror',e=>errors.push(e.message))
 const check=(ok,why)=>{if(!ok)throw Error(reader.url()+' · '+why)}
 const link=name=>reader.getByRole('link',{name,exact:true})
 const main=reader.getByRole('main')
 try{
  await reader.goto(page.url().split('#')[0])
  const path=link('근거 찾기')
  await path.waitFor()
  check(await path.evaluate(el=>el.getBoundingClientRect().right<=innerWidth),'첫 화면 진입점')
  const original=reader.url()
  await path.click()
  await main.getByRole('heading',{name:'V0·V1 답변의 근거 확인하기'}).waitFor()
  for(const expected of ['뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?','solution.py','v1_server:create_app','/turns','unverified_claims','citations']){
   check((await main.innerText()).includes(expected),expected)
  }
  for(const [stage,test] of [[0,'test_playground.py'],[1,'test_server.py']]){
   await main.getByText('V'+stage+' 시작 코드와 테스트',{exact:true}).click()
   await main.getByText('테스트 코드 · tests/'+test,{exact:true}).click()
  }
  await link('다음 · 벡터 비교').click()
  const vector=main.getByRole('region',{name:'두 벡터 비교'})
  const length=vector.getByLabel('문단 길이')
  await length.selectOption('2')
  check((await vector.innerText()).includes('1.6 ÷ (1 × 2) = 0.8'),'길이 두 배')
  const chapter=link('벡터 기초와 내적 계산')
  await chapter.scrollIntoViewIfNeeded()
  const y=(await chapter.boundingBox()).y
  await chapter.click()
  await main.getByRole('region',{name:'두 벡터 비교'}).waitFor()
  check(reader.url().endsWith('#book/70'),'벡터 교재')
  await path.click()
  await chapter.waitFor()
  check(Math.abs((await chapter.boundingBox()).y-y)<2,'실험 위치 복원')
  check(await length.inputValue()==='2','실험 조건 복원')
  check((await main.innerText()).includes('python3 practice/foundations/vectors.py'),'손계산 검증')
  await link('다음 · 검색 실험').click()
  const lab=main.getByRole('region',{name:'광합성 근거 찾기'})
  const count=lab.getByLabel('반환 문서 수 K')
  await count.selectOption('1')
  check((await lab.getByRole('status').innerText()).includes('재현율 50%'),'한 문단만 반환')
  for(const [name,id] of [['임베딩',3],['의미 검색',73],['하이브리드 검색',74],['역순위 융합',75]]){
   await link(name).click()
   await reader.waitForURL('**/#book/'+id)
   await path.click()
   check(await count.inputValue()==='1',name+' 본 뒤 반환 수 유지')
  }
  await lab.getByLabel('RRF 상수 k').selectOption('2')
  check((await lab.getByRole('img').getAttribute('aria-label')).includes('동점'),'RRF 동점')
  const replay=link('같은 조건으로 V2 검색')
  check(await replay.count()===1,'실험 조건을 로컬에서 다시 열기')
  check(await replay.getAttribute('href')==='http://127.0.0.1:8002/experiments?k=2&limit=1','실험 조건 반영')
  const scores=await lab.getByRole('region',{name:'결합 점수'}).innerText()
  const textbook=await lab.innerText()
  await link('다음 · V2 구현').click()
  await main.getByText('V2 시작 코드와 테스트',{exact:true}).waitFor()
  const basic='V2_PROGRAM=starter python3 -m pytest -q tests'
  check((await main.innerText()).includes('6건은 실패합니다'),'시작 코드 예상 결과')
  await main.getByText(basic,{exact:true}).first().waitFor()
  await main.getByText('V2 시작 코드와 테스트',{exact:true}).click()
  await main.getByText('테스트 코드 · tests/test_retrieval.py',{exact:true}).click()
  const visible=await main.innerText()
  const commands=(await main.locator('pre code').allTextContents()).filter(code=>code.startsWith('V2_PROGRAM='))
  check(commands.length>0&&commands.every(code=>code===basic),'기본 검사 명령')
  check(!visible.includes('/review')&&!visible.includes('tests review')&&!visible.includes('revealed['),'응용 문제 판정 노출')
  for(const term of ['V2_PROGRAM=starter','starter:create_app','v2_retrieval:create_app','/passages/12-1','12-2','test_compare_search_scores_and_combined_candidates']){
   check((await main.innerText()).includes(term),'V2 실행 안내 · '+term)
  }
  await link('이전 · 검색 실험').click()
  check(await count.inputValue()==='1'&&await lab.getByLabel('RRF 상수 k').inputValue()==='2','이전 실험 조건')
  await link('다음 · V2 구현').click()
  await main.getByText('테스트 코드 · tests/test_retrieval.py',{exact:true}).waitFor()
  await link('다음 · 평가와 응용').click()
  await main.getByText(basic+' review',{exact:true}).waitFor()
  const open=async(name,route,scope=reader)=>{
   const target=scope.getByRole('link',{name,exact:true})
   check(await target.getAttribute('href')==='http://127.0.0.1:8002'+route,name+' 연결')
   const [tab]=await Promise.all([reader.waitForEvent('popup'),target.click()])
   const response=JSON.parse(await tab.locator('body').innerText())
   await tab.close()
   return response
  }
  const current=await open('같은 조건으로 V2 검색','/experiments?k=2&limit=1')
  check(current.candidates.length===1&&current.evaluation.retrieved===false,'같은 반환 수와 근거 누락')
  const [best]=current.candidates
  check(best.id==='12-1'&&scores.split('\n')[0].includes(best.rrf.toFixed(6)),'같은 1위 문단과 점수')
  const source=await open('원문 12-1','/passages/12-1')
  check(textbook.includes(source.title+' '+source.edition)&&textbook.includes(source.text)
   &&best.id===source.page+'-'+source.paragraph,'판본과 원문 위치')
  for(const [sample,ids,found,matched] of [['normal','12-1,12-2',true,true],['missing','12-1',false,null],['wrong','12-1,12-2',true,false]]){
   const answer=await open(sample,'/experiments?case='+sample)
   check(answer.candidates.map(x=>x.id).join(',')===ids,sample+' 문단')
   check(answer.evaluation.retrieved===found&&answer.evaluation.grounded===matched,sample+' 검색과 인용 판정')
  }
  const sample=await open('새 질문과 응답 A·B','/review')
  check(!sample.A.evaluation&&!sample.B.evaluation,'새 질문에서 판정 미리 보임')
  const review=main.getByRole('group',{name:'새 질문의 원문과 판정'})
  for(const [id,text] of [['12-2','포도당을 합성한다'],['13-2','체관을 따라']]){
   const passage=await open('원문 '+id,'/passages/'+id,review)
   check(passage.id===id&&passage.text.includes(text),'새 질문 원문 '+id)
  }
  const revealed=await open('판정 공개','/review?reveal=true')
  check(sample.question===revealed.question&&revealed.A.evaluation.grounded===false&&revealed.B.evaluation.retrieved===false,'새 질문 판정')
  await link('처음 읽던 교재로').click()
  await reader.waitForURL(original)
  const second=original.split('#')[0]+'#book/75'
  await reader.goto(second)
  await lab.waitFor()
  await path.click()
  check(await link('처음 읽던 교재로').getAttribute('href')==='#book/75','두 번째 출발 절')
  await link('처음 읽던 교재로').click()
  await reader.waitForURL(second)
  await reader.setViewportSize({width:390,height:844})
  await path.click()
  for(const [stage,title] of [
   ['1. 실패 재현','V0·V1 답변의 근거 확인하기'],
   ['2. 벡터 비교','벡터 길이가 검색에 미치는 영향'],
   ['3. 검색 실험','두 검색 순위를 합쳐 근거 찾기'],
   ['4. V2 구현','V2에서 각 문장의 근거 연결하기'],
   ['5. 평가와 응용','검색과 인용을 나눠 평가하기']
  ]){
   await link(stage).scrollIntoViewIfNeeded()
   await link(stage).click()
   await main.getByRole('heading',{level:1,name:title}).waitFor()
   check(await main.evaluate(el=>el.scrollWidth<=el.clientWidth),stage+' 모바일 폭')
  }
  await reader.goto(original.split('#')[0]+'#project/2')
  await main.getByRole('heading',{name:'교재를 읽는 튜터',exact:true}).waitFor()
  for(const [label,step] of [['V1 답변 확인',0],['검색 실험',2],['검색과 인용 평가',4]]){
   check(await main.getByRole('link',{name:label,exact:true}).count()===1,'V2 실습에서 '+label)
   check(await main.getByRole('link',{name:label,exact:true}).getAttribute('href')==='#evidence/'+step,label+' 단계')
  }
  check(!errors.length,errors.join(', '))
  return '광합성 질문의 근거 찾기 경로 확인'
 }finally{await context.close()}
}
