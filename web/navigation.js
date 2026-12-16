// JunyoungJung · 2026-12-14
import {icon as I} from './icons.js?v=7'

import {createNavigation} from './reading-ui.js'

export const tabs=[
 {title:'학습',icon:'book',pages:[['book','교재 읽기'],['evidence','근거 찾기'],['learn','입문 수업'],['project','실전 프로젝트']]},
 {title:'탐색',icon:'map',pages:[['map','지식맵'],['foundations','기초 지식맵'],['concept','개념 사전'],['arch','아키텍처'],['issue','문제 해결'],['refs','참고 자료']]},
 {title:'실습',icon:'lab',pages:[['lab','Playground'],['sim','시뮬레이터']]},
 {title:'기록',icon:'save',pages:[['mine','나의 학습'],['runs','실험 기록']]}
]

const workspace=createNavigation(tabs,'Tutor Atlas',{
 aliases:{read:'concept'},
 help:`<button class="icon" data-action="help" aria-label="사용 방법" title="사용 방법">${I('help',20)}</button>`
})
let evidenceRoute='evidence/0'
export function rememberTab(key){
 workspace.remember(key.split('/')[0],'#'+key)
}
export function navigation(page,key){
 if(page==='evidence')evidenceRoute=key
 const label=workspace.show(page,'#'+key,{evidence:'#'+evidenceRoute})
 if(page!=='book')document.title=label+' · Tutor Atlas'
}
