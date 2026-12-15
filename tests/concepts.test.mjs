// JunyoungJung · 2026-12-15
// node --test tests/concepts.test.mjs
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {site} from './book-site.mjs'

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

test('교재의 각 절에서 그림, 처리 흐름과 실험을 같은 개념으로 찾는다',async()=>{
 const {figureIndex,illustration}=await import(new URL('figures.js',site))
 const {bookDiagram,hasLab,simulator}=await import(new URL('loop-demo.js',site))
 const {flowExamples}=await import(new URL('flow-examples.js',site))
 const {curriculum}=await import(new URL('curriculum.js',site))
 const book=makeBook(loadConcepts(handbook,details))
 for(const {id,concept} of book.sections){
  const label='#book/'+id
  assert.equal(flowExamples[id]?.length,concept.route.length,label)
  assert.ok(figureIndex(id).title,label)
  assert.match(illustration(id,0),/<figcaption>.+<\/figcaption>/s,label)
  if(hasLab(id)){
   assert.match(bookDiagram(id),/<h3>.+<\/h3>/s,label)
   assert.match(simulator(id,[]),/실험/,label)
  }
  assert.ok(curriculum[id].project>=0&&curriculum[id].project<=7,label)
 }
})

test('개념 해설과 결과 예측을 서로 다른 문항으로 읽는다',()=>{
 const pair=details.replace(/^### 071\.5 이해 확인[\s\S]*?(?=^### 071\.6)/m,
  '### 071.5 이해 확인\n\n개념 질문\n\n개념 풀이\n\n#### 결과 예측\n\n예측 질문\n\n예측 풀이\n\n')
 const concept=loadConcepts(handbook,pair).find(c=>c.id===70)
 assert.deepEqual(concept.check,['개념 질문','개념 풀이'])
 assert.deepEqual(concept.prediction,['예측 질문','예측 풀이'])
})

test('등록된 실험을 해당 부의 교재와 사전에서 열 수 있다',async()=>{
 const {modules,workshops}=await import(new URL('workshop-data.js',site))
 const book=makeBook(loadConcepts(handbook,details))
 for(const [key,part] of Object.entries(workshops.labs)){
  const id=Number(key)
  assert.equal(book.byId.get(id).part.number,part,'#book/'+id)
  assert.equal(typeof modules[part].bindLab,'function','조작 연결 '+id)
  const lab=modules[part].renderLab(id,{})
  assert.match(lab,/<h3\b/, '실험 제목 '+id)
  assert.match(lab,/<(select|input|button)\b/,'실험 조건 '+id)
 }
})
