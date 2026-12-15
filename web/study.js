// JunyoungJung · 2026-12-14
// 같은 탭에서 잠시 다른 자료를 참고하는 동안 보관하는 화면 상태
const sessions = new Map()
export function studySession(key) {
 if(!sessions.has(key)) sessions.set(key,{})
 return sessions.get(key)
}

export function captureReading(main,session,y=window.scrollY) {
 session.panels = [...main.querySelectorAll('details')].map(el=>el.open)
 const choice=main.querySelector('[data-fig][aria-pressed=true]')
 if(choice)session.figure=choice.dataset.fig
 session.y = y
}

export function restoreReading(main,session) {
 const panels=main.querySelectorAll('details')
 let opened=session.panels
 // 이전 교재는 해설 앞에 위치 보기, 뒤에 순서 연습을 따로 저장했다.
 if(main.matches('[data-book-id]')&&opened?.length===panels.length+2){
  opened=[opened[1],...opened.slice(3)]
 }
 panels.forEach((el,i)=>{if(typeof opened?.[i]==='boolean')el.open=opened[i]})
 if(session.figure)main.querySelector('[data-fig="'+session.figure+'"]')?.click()
}
