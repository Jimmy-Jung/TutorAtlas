// JunyoungJung · 2026-12-15
// 정적 교재를 연 뒤 playwright-cli run-code --filename=tests/learning-paths.js
async page=>{
 const root=page.url().split('#')[0]
 const results=[]
 for(const [width,height] of [[1360,860],[820,1180],[390,844]]){
  const reader=await page.context().browser().newPage({viewport:{width,height}})
  reader.setDefaultTimeout(10000)
  const main=reader.getByRole('main')
  const link=name=>reader.getByRole('link',{name,exact:true})
  const errors=[]
  reader.on('pageerror',e=>errors.push(e.message))
  reader.on('requestfailed',r=>errors.push(r.url()+' '+r.failure().errorText))
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  const fits=async()=>check(await reader.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'본문 가로 넘침')
  try{
   await reader.goto(root+'#project/4')
   await main.getByRole('heading',{name:'실시간 튜터 앱',exact:true}).waitFor()
   const intro=await main.innerText()
   check(intro.includes('핵심 과정')&&intro.includes('V0~V6')&&intro.includes('심화')&&intro.includes('V7'),'핵심과 심화 과정 구분')
   for(const language of ['Swift','Kotlin']){
    const guide=main.getByRole('link',{name:new RegExp(language+'.*심화')})
    check(await guide.getAttribute('href')==='https://github.com/Jimmy-Jung/TutorAtlas/blob/main/practice/mobile/'+language.toLowerCase()+'/README.md',language+' 심화 실습')
   }
   await fits()
   await link('V7').click()
   await main.getByRole('heading',{name:/Serving & Fine-tuning/}).waitFor()
   const guides=await main.getByRole('link',{name:'실습 안내'}).evaluateAll(links=>links.map(a=>a.pathname))
   for(const folder of ['v7-optimization','v7-optimization/tuning']){
    check(guides.includes('/Jimmy-Jung/TutorAtlas/blob/main/practice/'+folder+'/README.md'),folder+' 실습')
   }
   await fits()
   await reader.goto(root+'#book/70')
   const section=main.getByRole('article').filter({has:reader.getByRole('heading',{name:/18\.5 벡터 비교 기준/})})
   const length=section.getByLabel('문단 길이')
   await length.selectOption('2')
   check((await section.getByRole('region',{name:'두 벡터 비교'}).getByRole('status').innerText()).includes('1.6 ÷ (1 × 2) = 0.8'),'길이 두 배')
   await section.getByText('참고 자료와 실습',{exact:true}).click()
   const project=section.getByRole('link',{name:'V2 프로젝트'})
   await project.scrollIntoViewIfNeeded()
   const position=(await project.boundingBox()).y
   await project.click()
   await main.getByRole('heading',{name:'교재를 읽는 튜터',exact:true}).waitFor()
   const back=link('읽던 교재로')
   check(await back.isVisible(),'실습에서 읽던 교재로 돌아가는 링크')
   const tasks=main.getByRole('checkbox')
   for(const task of await tasks.all())await task.check()
   await link('V2 ✓').waitFor()
   await tasks.first().uncheck()
   await link('V2').waitFor()
   check(await back.isVisible(),'완료한 항목을 표시한 뒤에도 복귀 가능')
   await back.click()
   await project.waitFor()
   check(Math.abs((await project.boundingBox()).y-position)<2,'V2 실습 전과 같은 줄에서 이어 읽기')
   check(await length.inputValue()==='2','V2 실습 후 그림의 입력 유지')
   await section.getByText('기초 설명 · 벡터의 길이와 방향',{exact:true}).click()
   const topic=section.getByRole('link',{name:'기초 지식맵에서 이어 보기'})
   await topic.click()
   await main.getByRole('article',{name:'벡터의 길이와 방향'}).waitFor()
   await link('읽던 교재로 돌아가기').first().click()
   await topic.waitFor()
   check(await length.inputValue()==='2','기초 지식맵을 다녀온 뒤 실험 값 복원')

   await reader.goto(root+'#map/70')
   for(const name of ['전체 구조','요청 흐름','선수 지식','구현 흐름']){
    await reader.getByRole('button',{name,exact:true}).click()
    check((await main.getByRole('region',{name,exact:true}).innerText()).includes('벡터 비교 기준'),name+' 개념 유지')
   }
   await link('선택한 절 읽기').click()
   await reader.waitForURL('**/#book/70')
   await section.waitFor()
   const toc=reader.getByRole('navigation',{name:'교재 목차'})
   if(!await toc.isVisible())await reader.getByRole('button',{name:'목차',exact:true}).click()
   await toc.getByRole('link',{name:/18\.4.*밀집 표현/}).click()
   await reader.waitForURL('**/#book/68')
   await reader.waitForFunction(()=>document.title.includes("18.4"))
   await section.getByRole('heading',{name:/벡터 비교 기준/}).evaluate(h=>h.scrollIntoView({block:'start'}))
   await reader.waitForURL('**/#book/70')
   await fits()
   check(!errors.length,errors.join(', '))
   results.push(width)
  }catch(e){throw Error(width+'px '+reader.url()+' '+e.message+' '+errors.join(', '))}
  finally{await reader.close()}
 }
 return results
}
