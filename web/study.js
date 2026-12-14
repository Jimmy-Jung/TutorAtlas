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
 main.querySelectorAll('details').forEach((el,i)=>{if(session.panels?.[i])el.open=true})
 if(session.figure)main.querySelector('[data-fig="'+session.figure+'"]')?.click()
}

export function practiceOrder(container,concept,session) {
 const route=concept.route
 if(!session.order){
  const keys=route.map((_,i)=>i)
  for(let i=keys.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[keys[i],keys[j]]=[keys[j],keys[i]]
  }
  if(keys.every((value,i)=>value===i)) keys.push(keys.shift())
  session.order=keys
  session.completed=0
 }
 const row=document.createElement('div')
 row.className='row wrap'
 const feedback=document.createElement('p')
 feedback.setAttribute('role','status')
 const reset=document.createElement('button')
 reset.textContent='다시 풀기'
 reset.className='textlink'
 reset.onclick=()=>{delete session.order;practiceOrder(container,concept,session);container.querySelector('button').focus()}
 function update(){
  const done=session.completed
  feedback.textContent=done===route.length?'정답입니다. '+route.join(' → '):done?route.slice(0,done).join(' → ')+' → ?':'첫 단계부터 순서대로 눌러 보세요.'
  reset.hidden=!done
  for(const b of row.children)b.disabled=Number(b.value)<done
 }
 for(const i of session.order){
  const choice=document.createElement('button')
  choice.className='btn'
  choice.value=i
  choice.textContent=route[i]
  choice.onclick=()=>{
   if(i!==session.completed){
    feedback.textContent='“'+route[i]+'” 전에 필요한 과정이 있습니다. '+(session.completed?'“'+route[session.completed-1]+'” 다음에 무엇이 필요할까요?':'처음에 주어진 입력이나 상황을 찾아보세요.')
    return
   }
   session.completed++
   update()
   ;(row.querySelector('button:enabled')||reset).focus({preventScroll:true})
  }
  row.append(choice)
 }
 container.replaceChildren(row,feedback,reset)
 update()
}
