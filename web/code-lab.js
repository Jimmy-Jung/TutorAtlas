// JunyoungJung · 2026-12-15
import {codeBlock} from './code-block.js'

// 숫자 조건으로 계산을 바꾸고 실제로 실행한 함수를 펼쳐 보는 실험에 쓴다.
export function codeLabs(labs){
 function renderLab(id,state){
  const lab=labs[id]
  if(!lab)return ''
  return `${lab.controls(state)}<div role="status">${lab.result(state)}</div><p>${lab.note}</p>
   <details data-panel="lab-${id}-code"${state.showCode?' open':''}><summary>이 실험에서 실행한 JavaScript</summary>
   ${codeBlock(lab.code.toString(),'javascript')}</details>`
 }

 function bindLab(root,id,state){
  const details=root.querySelector('details')
  details.ontoggle=()=>{state.showCode=details.open}
  for(const control of root.querySelectorAll('select')){
   control.onchange=()=>{
    state[control.name]=Number(control.value)
    root.querySelector('[role=status]').innerHTML=labs[id].result(state)
   }
  }
 }

 return {renderLab,bindLab}
}
