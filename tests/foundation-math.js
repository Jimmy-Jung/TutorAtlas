// JunyoungJung · 2026-12-15
// 교재를 연 뒤 playwright-cli run-code --filename=tests/foundation-math.js
async page=>{
 const context=await page.context().browser().newContext()
 const reader=await context.newPage()
 reader.setDefaultTimeout(12000)
 const errors=[]
 reader.on('requestfailed',r=>errors.push(r.url()))
 reader.on('pageerror',e=>errors.push(e.stack))
 const base=page.url().split('#')[0]
 const check=(value,reason)=>{if(!value)throw Error(reason)}
 try{
  await reader.setViewportSize({width:390,height:844})
  for(const [id,title] of [['vectors','벡터의 길이와 방향'],['similarity','내적과 코사인 유사도']]){
   await reader.goto(base+'#foundations/'+id)
   const article=reader.getByRole('article',{name:title})
   const lab=article.getByRole('region',{name:'두 벡터 비교'})
   await lab.getByLabel('문단 길이').selectOption({label:'2'})
   check((await lab.getByRole('status').innerText()).includes('1.6 ÷ (1 × 2) = 0.8'),title)
   check((await lab.getByRole('img').getAttribute('aria-label')).includes('[1.6, 1.2]'),title)
   check((await article.innerText()).includes('for i in range(len(q))'),'벡터 코드')
  }

  for(const [id,title,label,change,before,after,code] of [
   ['matrices','행렬로 문단 점수 구하기','질문 벡터','[0, 1]','2 × 1 + 1 × 0 = 2','0 × 0 + 2 × 1 = 2','scores.append'],
   ['exponents','지수와 로그','뿌리 점수','1','73.1%','−ln(0.5) ≈ 0.693','exp(score'],
   ['probability','확률과 조건부 확률','추측 정답률','0.4','36 ÷ 48 = 75%','36 ÷ 60 = 60%','known_correct'],
   ['gradient','미분과 경사하강법','학습률','0.3','가중치　2 − 0.1 × (−8) = 2.8','(2 × 4.4 − 6)² = 7.84','new_w = w'],
   ['statistics','기초 통계','세 번째 대기 시간(초)','12','(1 + 2 + 3) ÷ 3 = 2초','(1 + 2 + 12) ÷ 3 = 5초','spread = max'],
  ]){
   await reader.goto(base+'#foundations/'+id)
   const article=reader.getByRole('article',{name:title})
   const result=article.getByRole('status')
   const image=article.getByRole('img')
   const input=article.getByLabel(label)
   await article.waitFor()
   const read=await article.innerText()
   const question=article.getByRole('paragraph').filter({hasText:/[?]$/}).first()
   check(await question.isVisible()&&(await question.innerText()).includes(change)
    &&(await question.boundingBox()).y<(await input.boundingBox()).y,title+' · 바꿀 조건을 입력 전에 예측')
   let start=-1
   for(const expected of [before,'수식과 기호',code,'실제 활용']){
    const next=read.indexOf(expected,start+1)
    check(next>start,title+' · '+expected+' · '+read.slice(0,220))
    start=next
   }
   const initial=await image.screenshot()
   await input.selectOption({label:change})
   check((await result.innerText()).includes(after),title+' 변경 계산 · '+await result.innerText())
   check(!initial.equals(await image.screenshot()),title+' 그림 변화')
   if(id==='probability'){
    for(const width of [390,320]){
     await reader.setViewportSize({width,height:844})
     const [known,guess]=await image.locator('i').evaluateAll(bars=>bars.map(bar=>{
      const {x,width}=bar.parentElement.getBoundingClientRect()
      return {x,width,fill:bar.getBoundingClientRect().width}
     }))
     check(known.x===guess.x&&known.width===guess.width,width+'px · 정답 수 눈금 '+known.width+' / '+guess.width)
     check(Math.abs(known.fill-1.5*guess.fill)<1,width+'px · 36회와 24회 길이 비율')
     check(await reader.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+'px · 가로 넘침')
    }
    await reader.setViewportSize({width:390,height:844})
   }
   check(await reader.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),title+' 가로 넘침')
   await reader.goto(base+'#foundations/vectors')
   await reader.getByRole('article',{name:'벡터의 길이와 방향'}).waitFor()
   await reader.goBack()
   check(await input.inputValue()===change,title+' 조건 복원')
   check((await result.innerText()).includes(after),title+' 결과 복원')
  }

  await reader.setViewportSize({width:1360,height:860})
  for(const [id,key,title,symbol,label,change] of [
   [5,'exponents','지수와 로그','ln(y)','뿌리 점수','0'],
   [156,'probability','확률과 조건부 확률','P(M | C)','추측 정답률','0.9']
  ]){
   await reader.goto(base+'#book/'+id)
   const reading=reader.locator('article[data-book-id="'+id+'"]')
   const detail=reading.locator('details').filter({hasText:'기초 설명 · '+title})
   await detail.locator('summary').click()
   check((await detail.innerText()).includes(symbol),title+' 본문 기호 풀이')
   const more=detail.getByRole('link',{name:'기초 지식맵에서 이어 보기'})
   await more.scrollIntoViewIfNeeded()
   const y=(await more.boundingBox()).y
   await more.click()
   const article=reader.getByRole('article',{name:title})
   await article.getByLabel(label).selectOption({label:change})
   check((await article.innerText()).includes(symbol),title+' 기초 지식맵 기호 풀이')
   await reader.getByRole('link',{name:'읽던 교재로 돌아가기'}).first().click()
   await more.waitFor()
   check(reader.url().endsWith('#book/'+id)&&Math.abs((await more.boundingBox()).y-y)<2,title+' 본문 위치 복원')
   await more.click()
   check(await article.getByLabel(label).inputValue()===change,key+' 실험 복원')
  }
  check(!errors.length,errors.join(', '))
  return '수학 기초 실험 통과'
 }finally{await context.close()}
}
