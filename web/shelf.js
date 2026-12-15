// JunyoungJung · 2026-12-15
import {icon} from './icons.js?v=7'

const $=selector=>document.querySelector(selector)

export function closeShelf(){
 const open=document.body.classList.contains('toc-open')
 document.body.classList.remove('toc-open','tools-open')
 const toggle=$('#toc-toggle')
 toggle?.setAttribute('aria-expanded','false')
 if(open){
  $('.page').inert=$('#workspace-rail').inert=false
  toggle?.focus({preventScroll:true})
 }
}

export function showPosition(number,title){
 const position=$('.reading-position')
 position.textContent=position.title=number+' '+title
}

export function showProgress(counter,value,text){
 const bar=$('#shelf progress')
 $(counter).textContent=text
 bar.value=value
 bar.setAttribute('aria-valuetext',text)
}

export function setupShelf({label,search='',query='',footer,reveal}){
 const shelf=$('#shelf')
 shelf.setAttribute('aria-label',label+' 탐색')
 shelf.innerHTML=`<div class="shelf-title"><b>${label} 목차</b>${search}
   <button id="toc-close" class="icon" aria-label="목차 닫기" title="목차 닫기">${icon('close',19)}</button></div>
  ${query}<nav id="toc-list" aria-label="${label} 목차"></nav>
  <div class="shelf-bottom">${footer}</div>`
 $('#page-controls').insertAdjacentHTML('afterbegin',
  `<button id="toc-toggle" aria-controls="shelf" aria-expanded="false">${icon('book',19)} 목차</button>
   <span class="reading-position"></span>`)
 $('#toc-toggle').onclick=e=>{
  document.body.classList.add('toc-open')
  e.currentTarget.setAttribute('aria-expanded','true')
  $('.page').inert=$('#workspace-rail').inert=true
  reveal()
  $('#toc-close').focus({preventScroll:true})
 }
 $('#toc-close').onclick=closeShelf
 return $('#toc-list')
}
