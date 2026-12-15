// JunyoungJung · 2026-12-15
// 교재와 개념 사전에서 동일한 두 벡터를 비교한다.
async page => {
 const context=await page.context().browser().newContext()
 const reader=await context.newPage()
 const errors=[]
 reader.on('requestfailed',r=>errors.push(r.url()+r.failure().errorText))
 reader.on('pageerror',e=>errors.push(e.message))
 reader.setDefaultTimeout(9000)
 const check=(value,message)=>{if(!value)throw Error(message)}
 try{
  for(const route of ['book','read']){
   await reader.goto(page.url().split('#')[0]+'#'+route+'/70')
   const lab=reader.getByRole('region',{name:'두 벡터 비교'})
   const diagram=lab.getByRole('img')
   const scores=lab.getByRole('status')
   const length=lab.getByLabel('문단 길이')
   await lab.waitFor().catch(e=>{throw Error([e.message,reader.url(),...errors].join(" "))})
   const article=reader.locator('article.reading').filter({has:lab})
   const text=await article.innerText()
   let index=-1
   for(const part of ['두 벡터 비교','1 × 0.8 + 0 × 0.6','Σ','for i in range(len(q))','학습 튜터에 적용하기','뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?']){
    const next=text.indexOf(part,index+1)
    check(next>index,'학습 순서 · '+part)
    index=next
   }
   const answer=lab.getByText(/분자와 분모가 모두 두 배/)
   check(!await answer.isVisible(),'예측 전에 해설이 보임')
   await lab.getByRole('button',{name:'예측 해설 보기'}).click()
   check(await answer.isVisible(),'예측 후 해설')
   check((await diagram.getAttribute('aria-label')).includes('문단 [0.8, 0.6]'),'처음 문단')
   check((await scores.innerText()).includes('1 × 0.8 + 0 × 0.6 = 0.8'),'내적 손계산')
   check((await scores.innerText()).includes('0.8 ÷ (1 × 1) = 0.8'),'코사인 손계산')
   const before=await diagram.screenshot()
   await length.selectOption({label:'2'})
   check((await diagram.getAttribute('aria-label')).includes('문단 [1.6, 1.2]'),'두 배 문단')
   check(!before.equals(await diagram.screenshot()),'길이가 달라진 그림')
   check((await scores.innerText()).includes('1 × 1.6 + 0 × 1.2 = 1.6'),'두 배 내적')
   check((await scores.innerText()).includes('1.6 ÷ (1 × 2) = 0.8'),'두 배 코사인')
   const doubled=await diagram.screenshot()
   await lab.getByLabel('문단 방향').selectOption({label:'[0, 1]'})
   check(!doubled.equals(await diagram.screenshot()),'방향이 달라진 그림')
   check((await scores.innerText()).includes('1 × 0 + 0 × 2 = 0'),'수직인 두 벡터의 내적')
   check((await scores.innerText()).includes('0 ÷ (1 × 2) = 0'),'수직인 두 벡터의 코사인')
   await lab.getByLabel('질문 방향').selectOption({label:'[0, 1]'})
   check((await scores.innerText()).includes('2 ÷ (1 × 2) = 1'),'같은 방향')
   await lab.getByLabel('질문 길이').selectOption({label:'0'})
   check((await scores.innerText()).includes('정의되지 않음'),'길이 0의 코사인')
   check((await scores.innerText()).includes('0으로 나눌 수 없'),'영벡터 해설')
   const foundation=article.locator('details').filter({hasText:'벡터의 길이와 방향'})
   await foundation.locator('summary').click()
   const previous=foundation.getByRole('link',{name:'Embedding',exact:true})
   await previous.scrollIntoViewIfNeeded()
   const y=(await previous.boundingBox()).y
   await previous.click()
   await reader.getByRole('heading',{name:'Embedding',exact:true}).waitFor()
   await reader.goBack()
   check(reader.url().endsWith("#"+route+"/70"),reader.url()+" 복원")
   await lab.waitFor().catch(e=>{throw Error([e.message,reader.url(),...errors].join(" "))})
   check(await previous.isVisible(),'펼친 기초 설명 복원')
   check(Math.abs((await previous.boundingBox()).y-y)<2,'본문 위치 복원')
   check((await scores.innerText()).includes('정의되지 않음')&&await length.inputValue()==='2','두 벡터의 조건 복원')
   check(await answer.isVisible(),'해설 복원')
   await lab.getByRole('button',{name:'처음 조건으로'}).click()
   check((await scores.innerText()).includes('0.8 ÷ (1 × 1) = 0.8')&&!await answer.isVisible(),'다시 예측하기')
  }
  check(!errors.length,errors.join(', '))
  return '교재와 개념 사전의 벡터 실험 통과'
 }finally{await context.close()}
}
