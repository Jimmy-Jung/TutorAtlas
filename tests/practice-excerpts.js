// JunyoungJung · 2026-12-15
// Chrome에서 로컬 서버와 정적 미리보기를 각각 열고 playwright-cli run-code로 실행한다.
async page => {
 const root=page.url().split('#')[0]
 const context=await page.context().browser().newContext()
 const reader=await context.newPage()
 const errors=[]
 reader.on('pageerror',error=>errors.push(error.message))
 reader.setDefaultTimeout(4000)
 const check=(ok,message)=>{if(!ok)throw Error(message)}
 try{
  // 이전 배포본에 남은 URL로 요청하면 V7 미세 조정이 없는 응답을 돌려준다.
  await reader.route('**/examples.js?v=7',route=>route.fulfill({
   contentType:'text/javascript',body:'export const examples=[], observation=[]'
  }))
  await reader.route('**/practice-excerpts.js',route=>route.fulfill({
   contentType:'text/javascript',body:'export const practice=Array.from({length:7},()=>({}))'
  }))
  await reader.goto(root+'#project/7')
  check(!errors.length,errors.join(', '))
  await reader.locator('main').getByText('v7_tuning.py',{exact:false}).first().waitFor({state:'attached'})
  await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(root).origin})
  for(const [stage,id,comment] of [[0,83,'질문과 가상 모델을 고정'],[1,12,'재시작하면 이 목록'],[2,74,'지금은 한 쪽 전체'],[3,101,'자막이 비어 있어도'],[4,125,'답변 전체를 보내면'],[5,148,'같은 오답을 두 번'],
   [6,177,'답변이 있으면 통과'],[6,196,'답변이 있으면 통과'],[6,185,'학생에게 보낼 답과 관측'],[6,189,'학생에게 보낼 답과 관측'],[7,37,'첫 단서 한 건만'],[7,48,'회귀 문항의 답'],[7,57,'회귀 문항의 답'],[7,60,'회귀 문항의 답']]){
   for(const route of ['project/'+stage,'book/'+id,'read/'+id]){
    if(route.startsWith('project')&&[196,189,57,60].includes(id))continue
    await reader.goto(root+'#'+route)
    const article=route.startsWith('book')?reader.locator('[data-book-id="'+id+'"]'):
     route==='project/6'?reader.locator('main section.panel').filter({hasText:id===185?'v6_observation.py':'v6_evaluation.py'}):
     route==='project/7'?reader.locator('main section.panel').filter({hasText:id===37?'v7_serving.py':'v7_tuning.py'}):reader.locator('main')
    if(!route.startsWith('project'))await article.locator('.inline-sample > summary').click()
    const panel=label=>article.locator('.practice-file > summary').filter({hasText:label})
    await panel('시작 코드').waitFor()
    const labels=await article.locator('.practice-file > summary').allTextContents()
    const positions=['시작 코드','테스트 코드','해설','모범 구현'].map(label=>labels.findIndex(t=>t.includes(label)))
    check(positions.every((v,i)=>v>=0&&(!i||v>positions[i-1])),route+' 실습 순서')
    for(const label of ['해설','모범 구현'])check(!await panel(label).evaluate(el=>el.parentElement.open),route+' '+label+' 노출')
    for(const label of ['시작 코드','테스트 코드','모범 구현',...(stage===4?['웹 화면 코드']:id===37?['모델 코드','서버 코드']:[])]){
     const section=panel(label).locator('..')
     if(!await section.evaluate(el=>el.open))await panel(label).click()
     const code=await section.locator('pre code').textContent()
     if(label==='시작 코드')check(code.includes('    # '+comment),route+' 한글 주석 또는 들여쓰기')
     await section.getByRole('button',{name:'복사'}).click()
     await reader.waitForFunction(value=>navigator.clipboard.readText().then(text=>text===value),code)
    }
    await panel('해설').click()
    check(await panel('해설').locator('..').locator('p').isVisible(),route+' 해설')
   }
  }
  for(const route of ['book','read']){
   await reader.goto(root+'#'+route+'/70')
   const article=route==='book'?reader.locator('[data-book-id="70"]'):reader.locator('main')
   const vector=article.locator('.snippet').filter({hasText:'vectors.py'})
   const code=await vector.locator('pre code').textContent()
   await vector.getByRole('button',{name:'복사'}).click()
   await reader.waitForFunction(value=>navigator.clipboard.readText().then(text=>text===value),code)
  }
  check(!errors.length,errors.join(', '))
  return 'V0·V1·V2·V3·V4·V5·V6 평가와 관측·V7 서빙과 미세 조정 실습 순서와 예제 복사, 벡터 코드 복사 확인'
 }finally{await context.close()}
}
