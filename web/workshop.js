// JunyoungJung · 2026-12-15
import {isChapterEnd,isPartEnd} from './outline.js?v=7'
import {esc} from './html.js'
import {modules,workshops} from './workshop-data.js?v=7'
import {studySession} from './study.js?v=7'

function task(scope,title,activity){
 const panel=(name,label,answer)=>`<details data-panel="${scope}-${name}">
  <summary>${label}</summary><p>${esc(answer)}</p></details>`
 return `<section class="workshop" data-workshop="${scope}" aria-label="${title}">
  <h2>${title}</h2><p class="workshop-case">${esc(activity.case)}</p>
  <h3>원인 분석</h3><p>${esc(activity.diagnose)}</p>
  ${panel('reason','원인과 근거 확인',activity.reason)}
  <h3>응용 과제</h3><p>${esc(activity.apply)}</p>
  ${panel('solution','모범 답과 판정 기준 확인',activity.solution)}
  ${panel('transfer','과목이 바뀌면',activity.transfer)}
 </section>`
}

export function workshopFor(item){
 const {chapter,part}=item
 const exercise=workshops.chapters[chapter.number]
 if(!exercise||!isChapterEnd(item))return ''
 const chapterTask=task('chapter',chapter.number+'장 마무리',exercise)
 return isPartEnd(item)
  ?chapterTask+task('part',part.number+'부 종합 과제',workshops.finals[part.number])
  :chapterTask
}

export const hasChapterLab=id=>Object.hasOwn(workshops.labs,id)

// 실험 조건은 교재와 사전에서 같은 개념을 다시 열어도 이어 쓴다.
export function addLab(article,id){
 const module=modules[workshops.labs[id]]
 if(!module)return
 const state=studySession('lab/'+id)
 const root=document.createElement('section')
 root.className='chapter-lab'
 root.setAttribute('aria-label','브라우저 실험')
 root.innerHTML=module.renderLab(id,state)
 article.querySelector('.thought').before(root)
 module.bindLab(root,id,state)
}
