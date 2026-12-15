// JunyoungJung · 2026-12-15
// 정적 교재 또는 공개 Pages를 연 세션에서 playwright-cli run-code --filename=tests/pages.js
async page=>{
 const root=new URL('.',page.url()).href
 const reader=await page.context().browser().newPage()
 const assets=new Map(),errors=[]
 reader.setDefaultTimeout(10000)
 reader.on('pageerror',e=>errors.push(e.message))
 reader.on('requestfailed',r=>errors.push(r.url()))
 reader.on('response',r=>{
  const url=new URL(r.url())
  if(!r.ok()||!r.url().startsWith(root))errors.push(r.status()+' '+r.url())
  if(/\.(js|css|md)$/.test(url.pathname))assets.set(r.url(),url.searchParams.get('v'))
 })
 const check=(ok,reason)=>{if(!ok)throw Error(reason)}
 try{
  await reader.goto(root+'#lab')
  const local=reader.getByRole('link',{name:/로컬 실습 방법/})
  check(await local.getAttribute('href')==='https://github.com/Jimmy-Jung/TutorAtlas#playground','로컬 AI 안내')
  await reader.goto(root+'#project/2')
  const guide=reader.locator('main a[href$="/practice/v2-retrieval/README.md"]').first()
  check(await guide.getAttribute('href')==='https://github.com/Jimmy-Jung/TutorAtlas/blob/main/practice/v2-retrieval/README.md','Python 실습 안내')
  check(!errors.length,errors.join(', '))
  const version=assets.get(await reader.locator('script[type=module]').evaluate(el=>el.src))
  check(version,'진입 모듈 주소에 배포 버전이 없다')
  const stale=[...assets].filter(([url,v])=>v!==version)
  check(!stale.length,'다른 판본의 자산 요청 '+stale.map(([url])=>url).join(', '))
  return {version,assets:assets.size}
 }finally{await reader.close()}
}
