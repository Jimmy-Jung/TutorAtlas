// JunyoungJung · 2026-12-14
// 같은 탭에서 잠시 다른 자료를 참고하는 동안 보관하는 화면 상태
const sessions = new Map()
export function studySession(key) {
 if(!sessions.has(key)) sessions.set(key,{})
 return sessions.get(key)
}

export function captureReading(main,session,y=window.scrollY) {
 const panels=[...main.querySelectorAll('details')]
 session.panels=main.matches('[data-book-id]')
  ?Object.fromEntries(panels.map(el=>[el.dataset.panel,el.open]))
  :panels.map(el=>el.open)
 const choice=main.querySelector('[data-fig][aria-pressed=true]')
 if(choice)session.figure=choice.dataset.fig
 session.y = y
}

export function restoreReading(main,session) {
 const panels=[...main.querySelectorAll('details')]
 let opened=session.panels
 if(main.matches('[data-book-id]')&&Array.isArray(opened)){
  // M2에서는 70번 절의 벡터만 기초 설명으로 저장했다.
  const legacy=panels.filter(el=>{
   if(el.closest('.workshop,.chapter-lab')||el.dataset.panel==='prediction')return false
   return !el.matches('.foundation')||(main.dataset.bookId==='70'&&el.dataset.panel==='foundation-vectors')
  })
  // 그 이전 교재는 해설 앞에 위치 보기, 뒤에 순서 연습을 따로 저장했다.
  if(opened.length===legacy.length+2)opened=[opened[1],...opened.slice(3)]
  opened=Object.fromEntries(legacy.map((el,i)=>[el.dataset.panel,opened[i]]))
 }
 panels.forEach((el,i)=>{
  const open=opened?.[Array.isArray(opened)?i:el.dataset.panel]
  if(typeof open==='boolean')el.open=open
 })
 if(session.figure)main.querySelector('[data-fig="'+session.figure+'"]')?.click()
}
