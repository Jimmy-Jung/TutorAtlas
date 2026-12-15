// JunyoungJung · 2026-12-15
// playwright-cli run-code --filename=tests/retrieval-experiment.js
async page=>{
 const context=await page.context().browser().newContext()
 const reader=await context.newPage()
 reader.setDefaultTimeout(5500)
 const errors=[]
 reader.on('pageerror',e=>errors.push(e.message))
 reader.on('requestfailed',r=>errors.push(r.url()+r.failure().errorText))
 const check=(condition,why)=>{if(!condition)throw Error(reader.url()+' · '+why)}
 try{
  for(const [route,width] of [['book/75',1280],['read/75',390],['sim/2',768]]){
   await reader.setViewportSize({width,height:850})
   await reader.goto(page.url().split('#')[0]+'#'+route)
   const lab=reader.getByRole('region',{name:'광합성 근거 찾기'})
   await lab.waitFor().catch(e=>{throw Error(reader.url()+' '+errors.join(', ')+' '+e.message)})
   const text=await lab.innerText()
   let previous=-1
   for(const step of ['뿌리로 양분을 흡수하는데 왜 잎에서 만든다고 해?','[1, 1, 1, 0, 0]','12-1','[1, 0, 1, 0, 0]','3점 · 1위','0.816497 · 1위','0.032787','인용 후보 12-1, 12-2']){
    const now=text.indexOf(step,previous+1)
    check(now>previous,'검색 순서 '+step)
    previous=now
   }
   const k=lab.getByLabel('RRF 상수 k')
   const count=lab.getByLabel('반환 문서 수 K')
   const rank=lab.getByLabel('두 목록에서 B의 순위')
   const scores=lab.getByRole('region',{name:'결합 점수'})
   const initial=await scores.innerText()
   for(const [n,ids,p,r] of [['1','12-1','100%','50%'],['4','12-1, 12-2, 13-2, 13-1','50%','100%']]){
    await count.selectOption(n)
    const result=await lab.getByRole('status').innerText()
    for(const expected of ['인용 후보 '+ids,'정밀도 '+p,'재현율 '+r])check(result.includes(expected),expected)
    check(await scores.innerText()===initial,'K 변경 시 점수 유지')
   }
   for(const b of ['4','2']){
    await rank.selectOption(b)
    for(const [value,winner] of [['1','A 우세'],['2','동점'],['60','B 우세']]){
     await k.selectOption(value)
     const expected=b==='2'?'B 우세':winner
     check((await lab.getByRole('img').getAttribute('aria-label')).includes(expected),'k='+value+' B='+b+' '+expected)
     check((await scores.innerText()===initial)===(value==='60'),'상수에 따른 결합 점수 변화')
    }
   }
   await lab.getByLabel('같은 상수 k').selectOption('2')
   check(await k.inputValue()==='2','가상 순위의 상수를 광합성 실험에도 적용')
   check(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth),'가로 넘침')
   await lab.getByRole('link',{name:'벡터 비교 기준'}).click()
   await reader.getByRole('region',{name:'두 벡터 비교'}).waitFor()
   await reader.goBack()
   await lab.waitFor().catch(e=>{throw Error(reader.url()+' '+errors.join(', ')+' '+e.message)})
   check(await k.inputValue()==='2'&&await rank.inputValue()==='2'&&await count.inputValue()==='4','조건 복원')
   await lab.getByRole('button',{name:'처음 조건으로'}).click()
   check(await k.inputValue()==='60'&&await count.inputValue()==='2'&&await rank.inputValue()==='4','처음 조건')
  }
  check(!errors.length,errors.join(', '))
  return '교재·개념 사전·시뮬레이터 검색 실험 통과'
 }finally{await context.close()}
}
