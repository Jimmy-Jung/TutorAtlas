// JunyoungJung · 2026-12-15
// 정적 교재를 연 playwright-cli 세션에서 run-code --filename=tests/knowledge-map.js
async page=>{
 const site=page.url().split('#')[0]
 const context=await page.context().browser().newContext()
 const reader=await context.newPage()
 reader.setDefaultTimeout(5000)
 const errors=[]
 reader.on('pageerror',error=>errors.push(error.message))
 try{
  await reader.goto(site+'#map')
  const paths=await reader.getByLabel('탐색할 개념').evaluate(select=>{
   const ids=new Set([...select.options].map(option=>option.value))
   if(ids.size!==197||select.options.length!==ids.size)throw Error('지식맵 개념 중복 또는 누락')
   const group=document.querySelector('[aria-label="지식맵 관점"]')
   const foundations=new Map(),projects=new Set()
   let count=0
   for(const id of ids){
    select.value=id
    select.dispatchEvent(new Event('change',{bubbles:true}))
    const title=select.selectedOptions[0].textContent.split(' · ')[1]
    for(const mode of ['전체 구조','요청 흐름','선수 지식','구현 흐름']){
     const label='#map/'+id+' · '+mode+' · '+title
     const button=[...group.querySelectorAll('button')].find(b=>b.textContent===mode)
     button?.click()
     const region=document.querySelector('section[aria-label="'+mode+'"]')
     if(button?.getAttribute('aria-pressed')!=='true'||!region?.textContent.includes(title))throw Error(label)
     if(mode==='요청 흐름'&&!region.textContent.includes('→'))throw Error(label+' · 요청 순서 누락')
     const links=[...region.querySelectorAll('a')]
     if(mode==='구현 흐름'&&!links.some(a=>/^#project\/[0-7]$/.test(a.hash)))throw Error(label+' · 프로젝트 누락')
     for(const a of links){
      const [kind,value]=a.hash.slice(1).split('/')
      if(kind==='book'&&(!ids.has(value)||value===id))throw Error(label+' → '+a.hash)
      if(kind==='foundations'&&value)foundations.set(a.hash,a.textContent)
      if(kind==='project')projects.add(a.hash)
     }
     count++
    }
   }
   return {count,foundations:[...foundations],projects:[...projects]}
  })
  await reader.goto(site+'#foundations')
  const index=reader.getByRole('navigation',{name:'기초 주제'})
  await index.waitFor()
  if(await index.getByRole('link').count()!==paths.foundations.length)throw Error('기초 지식맵과 선수 지식 연결 수 불일치')
  for(const [hash,title] of paths.foundations){
   await reader.goto(site+hash)
   await reader.getByRole('heading',{name:title,exact:true}).waitFor()
  }
  if(paths.projects.length!==8)throw Error('구현 흐름에서 V0~V7 연결 누락')
  for(const hash of paths.projects){
   await reader.goto(site+hash)
   await reader.getByText('LAB NOTE · V'+hash.split('/')[1],{exact:true}).first().waitFor()
   await reader.getByText('시작 코드 · starter.py',{exact:true}).first().waitFor()
  }
  await reader.goto(site+'#refs')
  await reader.locator('main a.source').first().waitFor()
  const refs=await reader.evaluate(async()=>{
   const response=await fetch('references.md')
   if(!response.ok)throw Error('references.md · HTTP '+response.status)
   const text=await response.text()
   const shown=[...document.querySelectorAll('main a.source')].map(a=>a.href)
   for(const [,href] of text.matchAll(/\]\((https:\/\/[^)]+)\)/g)){
    if(!shown.includes(new URL(href).href))throw Error('#refs · 누락 '+href)
   }
   return shown.length
  })
  if(errors.length)throw Error(errors.join(', '))
  return {views:paths.count,foundations:paths.foundations.length,projects:paths.projects.length,refs}
 }catch(error){throw Error(reader.url()+' · '+error.message)}
 finally{await context.close()}
}
