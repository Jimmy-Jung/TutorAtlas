// JunyoungJung · 2026-12-15
// node --test tests/concepts.test.mjs
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

const site=process.env.BOOK_SITE?pathToFileURL(resolve(process.env.BOOK_SITE)+'/'):new URL('../web/',import.meta.url)
const {makeBook}=await import(new URL('outline.js',site))
const {loadConcepts}=await import(new URL('reading.js',site))

const text=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const handbook=readFileSync(new URL('Handbook.md',site),'utf8')
const details=readFileSync(new URL('DeepDive.md',site),'utf8')

test('개편 전 196개 링크에서 같은 개념을 찾는다',()=>{
 const original=text('./legacy-concepts.tsv').trim().split('\n').slice(1)
 assert.equal(original.length,196)
 const current=makeBook(loadConcepts(handbook,details))
 for(const row of original){
  const [id,name,title]=row.split('\t')
  const concept=current.byId.get(Number(id))?.concept
  assert.deepEqual([concept?.name,concept?.title],[name,title],'#read/'+id)
 }
})

test('같은 개념 ID의 사전 행이 두 번 나오면 해당 ID를 알린다',()=>{
 const twice=handbook+'\n'+handbook.match(/^\| Embedding .*$/m)[0]
 assert.throws(()=>loadConcepts(twice,details),/중복.*3/)
})

test('없는 관련 개념을 참조하면 출발 개념과 끊긴 링크를 알린다',()=>{
 const broken=details.replace(/#read\/\d+\)/,'#read/9876)')
 assert.throws(()=>loadConcepts(handbook,broken),/Transformer.*9876/)
})

test('목차에 없는 개념과 중복 ID, 사전에 없는 목차 참조를 구별한다',()=>{
 const concepts=[{id:7,name:'A'},{id:103,name:'B'}]
 const first='# 기초\n## 수업\n7 설명|질문\n'
 assert.throws(()=>makeBook(concepts,first),/목차 누락.*103/)
 assert.throws(()=>makeBook(concepts,first+'7 반복|질문'),/중복.*7/)
 assert.throws(()=>makeBook(concepts,first+'99 없는 절|질문'),/사전.*99/)
})

test('해설이 빠지면 사전의 개념 ID와 이름을 알린다',()=>{
 const incomplete=details.replace(/^## 004\.[\s\S]*?(?=^## 005\.)/m,'')
 assert.throws(()=>loadConcepts(handbook,incomplete),/해설 누락.*3.*Embedding/)
})
