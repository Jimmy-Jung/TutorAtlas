// JunyoungJung · 2026-12-14
import {icon as I} from './icons.js'
const btn=(act,text,cls='',tip='',disabled=false)=>`<button type="button" ${disabled?'disabled':''} class="${cls}" data-go="${act}" ${tip?`aria-label="${tip}" title="${tip}"`:''}>${text}</button>`
const icon=(act,key,title,disabled=false)=>btn(act,I(key,19),'square',title,disabled)
let budget=2,stage=0,example=5
function timeline(){
 const valid=example===4
 return [
  ['도구 요청',`모델이 verify(x=${example})를 제안합니다.`],
  ['입력 확인','실행기가 허용된 도구와 숫자 인자를 확인합니다.'],
  ['검산 결과',`2 × ${example} + 3 = ${2*example+3} ${valid?'=':'≠'} 11`],
  budget===1?['예산 소진','모델을 다시 부를 수 없어 검산 결과만 남기고 종료합니다.']:['결과 전달','실행기가 호출 #7에 결과를 연결해 모델을 다시 부릅니다.'],
  ['최종 힌트',valid?'“양변이 같네요. 첫 단계는 무엇이었나요?”':'“5를 넣었을 때 양쪽 값이 같은가요?”']
 ].slice(0,budget===1?4:5)
}
export function loopArt(){
 const phase=timeline()[stage]
 const node=(key,name,sub,on)=>`<div class="actor ${on?'lit':''}"><i>${I(key,25)}</i><b>${name}</b><small>${sub}</small></div>`
 const arrow=(a,b)=>`<div class="arrows"><span>${a}</span><i></i><i class="left"></i><span>${b}</span></div>`
 return `<div class="loop-art">
 <div class="diagram-title"><b>${I('branch',17)} 검산 요청과 결과의 흐름</b>${btn('sim','실험하기 '+I('arrow',15),'inline')}</div>
 <div class="nodes">${node('brain','모델','판단',stage===0||stage===4)}${arrow('도구 요청',budget===1?'한도 도달':'결과 전달')}${node('blocks','실행기','검사 · 제어',stage===1||stage===3)}${arrow('검산 실행','계산 결과')}${node('terminal','검산기','계산',stage===2)}</div>
 <div class="diagram-foot" aria-live="polite"><span>0${stage+1}</span><div>${phase[1]}</div><div class="page-arrows">${icon('back','back','이전 단계',stage===0)}${icon('advance',stage===timeline().length-1?'history':'arrow',stage===timeline().length-1?'처음부터':'다음 단계')}</div></div>
 </div>`
}
export function simulator(){
 const events=timeline()
 return `<div class="sim"><div class="small-label">AGENT LOOP</div>
 <h3>검산 실험</h3><p class="muted">모델을 한 번만 부르면 검산 결과를 읽고 답할 수 있을까요?</p>
 <div class="formula">2x + 3 = 11</div>
 <div class="sets"><b>대입할 값</b><div>${[4,5].map(n=>btn('value:'+n,'x = '+n,n===example?'on':'')).join('')}</div></div>
 <div class="sets"><b>모델 호출 한도</b><div>${[1,2].map(n=>btn('limit:'+n,n+'회',n===budget?'on':'')).join('')}</div></div>
 <div class="trace-title"><b>실행 과정</b>${btn('reset',I('history',14)+' 초기화','inline')}</div>
 <ol class="events">${events.map(([name,detail],i)=>`<li class="${i===stage?'now':i<stage?'past':''}"><span>${i<stage?I('check',13):i+1}</span><div><b>${name}</b>${i<=stage?`<p>${detail}</p>`:''}</div></li>`).join('')}</ol>
 ${btn('advance',stage===events.length-1?I('history')+' 다시 실험하기':'다음 단계 '+I('arrow',16),'primary')}<small class="sim-hint">예시 계산 · 외부 모델 호출 없음</small></div>`
}
export function stepDemo(cmd,val){
 switch(cmd){
 case 'value':example=+val;stage=0;break
 case 'limit':budget=+val;stage=0;break
 case 'advance':stage=(stage+1)%timeline().length;break
 case 'reset':stage=0;break
 case 'back':stage=Math.max(0,stage-1);break
 default:return false
 }
 return true
}
