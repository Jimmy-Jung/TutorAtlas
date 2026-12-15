// JunyoungJung · 2026-12-15
// 정적 교재를 열고 playwright-cli run-code --filename=tests/course-progress.js
async page => {
 const root=page.url().split('#')[0]
 const context=await page.context().browser().newContext({viewport:{width:1440,height:900}})
 const reader=await context.newPage()
 reader.setDefaultTimeout(5000)
 const check=(ok,reason)=>{if(!ok)throw Error(reason)}
 const wrong=reader.getByRole('button',{name:'A 응답의 길이'})
 const right=reader.getByRole('button',{name:'B 각 토크나이저가 나눈 조각'})
 const first=reader.getByRole('navigation',{name:'수업 목차'}).getByRole('link',{name:/완료/}).filter({hasText:'토큰과 임베딩'})
 const completed=async()=>{
  check(await reader.getByText('12개 수업 중 1개 완료',{exact:true}).isVisible(),'수업 목차의 완료 수')
  check(await first.isVisible(),'01 완료 표시')
 }
 const review=async()=>{
  check(await wrong.getAttribute('aria-pressed')==='true' && await right.getAttribute('aria-pressed')==='false','최근 선택 A')
  check(await reader.getByText(/지금 비교하는 것은 입력입니다/).isVisible(),'A 해설')
  await completed()
 }
 try{
  await reader.goto(root+'#learn/0')
  await right.click()
  await completed()
  await wrong.click()
  await review()
  await reader.reload()
  await review()
  await reader.goto(root+'#mine')
  const next=reader.getByRole('link',{name:/이어서 학습하기.*02\. 어텐션.*12개 수업 중 1개 완료/})
  await next.click()
  await reader.waitForURL('**/#learn/1')
  await reader.goto(root+'#learn/0')
  await review()
  // 03을 공부하다가 완료한 01을 다시 풀어도 이어서 학습할 위치는 03이다.
  await reader.goto(root+'#learn/2')
  await reader.getByRole('heading',{name:'한 문장짜리 설명은 어떻게 만들어질까?'}).waitFor()
  await first.click()
  await wrong.click()
  await reader.goto(root+'#mine')
  const resume=reader.getByRole('link',{name:/이어서 학습하기/})
  check(await resume.getAttribute('href')==='#learn/2','복습 전 학습하던 03 수업으로 이어서 학습')
  // 완료 여부를 따로 저장하기 전의 기록으로 다시 연다.
  await reader.evaluate(()=>localStorage.setItem('atlasCourse1',JSON.stringify({last:0,0:{step:2,variant:1,answer:1}})))
  await reader.reload()
  await next.waitFor()
  await reader.goto(root+'#learn/0')
  check(await right.getAttribute('aria-pressed')==='true','기존 정답 복원')
  await completed()
  await wrong.click()
  await reader.reload()
  await review()
  return '입문 수업 복습 오답, 완료 표시와 이어서 학습하기, 새로고침과 재방문, 기존 기록 복원 통과'
 }finally{
  await context.close()
 }
}
