// JunyoungJung · 2026-12-15
import {esc} from './html.js'
import {lesson} from './retrieval-data.js'
import {practice} from './practice-excerpts.js?v=8'
import {topics} from './foundation-data.js?v=7'
import {renderCases,bindCases} from './foundation-server.js'

const cases=topics.filter(t=>t.domain==='server').flatMap(t=>t.cases)
const {short,guided}=practice[0].model

export function firstTutorLab(stage,state,flow){
 if(stage===1)return `<section class="panel roomy top">
  <h2>첫 응답을 놓치면 다시 물어야 할까?</h2>
  <p>V0에서 비교와 확인을 요청한 답을 앱으로 보냅니다. 시작 서버는 같은 요청을 두 번 받으면 두 건을 남기고, 서버를 다시 시작하면 모두 잃습니다.</p>
  <div class="callout"><b>학생 · ${esc(lesson.question)}</b><p>${esc(guided.answer)}</p></div>
  <p>같은 시도를 다시 보낸 것인지 구별하려면 질문에 번호를 붙여야 합니다. 앱은 새 질문에 새 번호를 주고, 응답을 받지 못했을 때는 같은 번호로 다시 보냅니다.</p>
  ${flow('번호와 질문 검증>저장된 번호 조회>기존 대화 반환 또는 새 대화 저장')}
  <p>먼저 ‘같은 요청 재전송’을 고르세요. 이어서 번호는 그대로 두고 질문만 바꾸면 어떻게 될까요?</p>
  ${renderCases(cases,state)}
  <h3>직접 구현하고 확인하기</h3>
  <p>아래 실습 안내 1절에서 두 번 전송하고 서버를 다시 시작해 보세요. 3절에서 시작 코드를 검사하고 요청 검증, SQLite 저장·조회, 재전송 처리를 차례로 구현하세요. 마지막으로 조회한 답과 위의 V0 응답을 대조하세요.</p>
 </section>`
 return `<section class="panel roomy top">
  <h2>같은 답이 두 번 나오는 이유</h2>
  <p>“잎에서 만든다”는 말만 두 번 들으면 뿌리가 하는 일을 알 수 있을까요? 시작 코드는 두 번 모두 짧은 답을 요청합니다. 같은 가상 모델에 같은 질문을 보내고 두 번째 지시문만 바꿔 보세요.</p>
  ${flow('학생 질문 + 지시문>가상 모델>준비된 응답 선택')}
  <section class="server-lab" aria-label="가상 모델 응답 비교">
   <b>학생 · ${esc(lesson.question)}</b>
   <div class="grid2">
    <div><p><b>첫 번째 지시문 · 고정</b></p><p>${esc(short.instruction)}</p><div class="server-posts">${esc(short.answer)}</div></div>
    <div><label>두 번째 지시문<select>
     <option value="short">짧은 답변</option>
     <option value="guided"${state.guided?' selected':''}>비교와 확인</option>
    </select></label>
    <p data-instruction>${esc((state.guided?guided:short).instruction)}</p>
    <div role="status">${esc((state.guided?guided:short).answer)}</div></div>
   </div>
   <small>로컬 실습과 같은 가상 모델의 예시입니다. 로그인이나 외부 호출 없이 두 조건을 비교합니다.</small>
  </section>
  <p>뿌리로 들어온 물과 잎에서 새로 만든 포도당을 구별한 문장을 찾으세요. 학생이 어느 문장에 대답하면 이해했는지 알 수 있을까요?</p>
  <h3>직접 구현하고 확인하기</h3>
  <p>아래 실습 안내 1~2절을 따라 시작 코드를 실행하세요. 처음에는 검사 4건 중 1건이 실패합니다. 두 번째 지시문을 고친 뒤 네 검사를 통과하고 두 응답이 위 결과와 같은지 확인하세요.</p>
 </section>`
}

export function bindFirstTutorLab(root,stage,state){
 if(stage===1)return bindCases(root,cases,state)
 const lab=root.querySelector('.server-lab')
 const select=lab.querySelector('select')
 select.onchange=()=>{
  state.guided=select.value==='guided'
  const response=state.guided?guided:short
  lab.querySelector('[data-instruction]').textContent=response.instruction
  lab.querySelector('[role=status]').textContent=response.answer
 }
}
