// JunyoungJung · 2026-12-16
import test from 'node:test'
import assert from 'node:assert/strict'
import {site} from './book-site.mjs'

const {codeBlock}=await import(new URL('code-block.js',site))

test('구문 강조 후에도 들여쓰기와 한글, HTML처럼 보이는 문자열을 그대로 복사할 수 있다',()=>{
 for(const [language,source,keyword] of [
  ['python','def answer():\n    # 한글 주석\n    return "<b>&</b>"\n','def'],
  ['javascript','const n = 2 // 한글 주석\nif (n < 3) return "<b>&</b>"','const']
 ]){
  const html=codeBlock(source,language)
  assert.ok(html.includes(`<span class="hljs-keyword">${keyword}</span>`))
  assert.match(html,/class="hljs-comment"/)
  assert.match(html,/class="hljs-string"/)
  assert.doesNotMatch(html,/<b>/)
  const text=html.replace(/<[^>]+>/g,'').replaceAll('&quot;','"')
   .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')
  assert.equal(text,source)
 }
})

test('터미널에서 실행할 명령의 환경 변수와 옵션을 구별한다',()=>{
 const html=codeBlock('V2_PROGRAM=starter python3 -m pytest -q tests','bash')
 assert.match(html,/class="hljs-variable">V2_PROGRAM</)
 assert.match(html,/class="hljs-built_in">python3</)
 assert.match(html,/class="hljs-attr">-q</)
})
