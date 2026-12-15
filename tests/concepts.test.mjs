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
 const labIds=[1,6,7,13,19,34,37,41,48,59,60,65,72,82,87,89,113,141,145,156,158,167,177,179,185,189,194,196]
 assert.deepEqual(Object.keys(workshops.labs).map(Number),labIds)
 for(const [key,part] of Object.entries(workshops.labs)){
  const id=Number(key)
  assert.equal(book.byId.get(id).part.number,part,'#book/'+id)
  assert.equal(typeof modules[part].bindLab,'function','조작 연결 '+id)
  const lab=modules[part].renderLab(id,{})
  if(lab.includes('<details'))assert.match(lab,/<details[^>]+data-panel="[^"]+"/,'실험 코드 펼침 '+id)
  assert.match(lab,/<h3\b/, '실험 제목 '+id)
  assert.match(lab,/<(select|input|button)\b/,'실험 조건 '+id)
 }
})

test('11부 42장 197절의 두 문항과 장별·부별 과제를 빠짐없이 제공한다',async()=>{
 const {parts,sections,byId}=makeBook(loadConcepts(handbook,details))
 const {workshops}=await import(new URL('workshop-data.js',site))
 const ids=count=>Array.from({length:count},(_,i)=>i+1)
 assert.deepEqual(parts.map(p=>p.number),ids(11))
 assert.deepEqual(parts.flatMap(p=>p.chapters.map(c=>c.number)),ids(42))
 assert.deepEqual(Object.keys(workshops.chapters).map(Number),ids(42))
 assert.deepEqual(Object.keys(workshops.finals).map(Number),ids(11))
 assert.deepEqual(new Set(Object.values(workshops.labs)),new Set(ids(11)))
 assert.equal(sections.length,197)
 const added=byId.get(196)
 assert.deepEqual([added.part.number,added.chapter.number,added.concept.title],[10,38,'정답 노출 판정'])
 for(const {id,concept} of sections){
  for(const question of [concept.check,concept.prediction]){
   assert.equal(question?.length,2,'질문과 해설 '+id)
   assert.ok(question.every(s=>s.trim()),'빈 문항 '+id)
  }
  assert.notEqual(concept.check[0],concept.prediction[0],'서로 다른 질문 '+id)
 }
})

test('부별 검토표에서 각 절의 제목과 정확성·선수 지식·사례 검토 결과를 찾는다',()=>{
 const {parts,byId}=makeBook(loadConcepts(handbook,details))
 for(const part of parts){
  const review=text('../docs/review/part-'+part.number+'.md')
  const rows=[]
  for(const line of review.split('\n').filter(line=>/^\|\s*\d+\s*\|/.test(line))){
   const [,key,label,accuracy,level,example]=line.split('|').map(s=>s.trim())
   const id=Number(key)
   rows.push(id)
   const section=byId.get(id)
   const location=part.number+'부 검토표 · #book/'+id
   assert.ok(section,location)
   assert.equal(label.replace(/^\d+장 /,''),section.concept.title,location)
   if(/^\d+장 /.test(label))assert.equal(parseInt(label),section.chapter.number,location)
   assert.ok(accuracy&&level&&example,location+' · 정확성·선수 지식·사례 누락')
  }
  const expected=part.chapters.flatMap(chapter=>chapter.items.map(s=>s.id))
  assert.deepEqual(rows.sort((a,b)=>a-b),expected.sort((a,b)=>a-b),part.number+'부 검토표')
 }
})

test('목차의 마지막 절이 바뀌면 장 과제와 부 종합 과제·사례 판단이 함께 이동한다',async()=>{
 const {workshopFor}=await import(new URL('workshop.js',site))
 const {reviewFor}=await import(new URL('part-review.js',site))
 const {sections}=makeBook([{id:11},{id:7},{id:4}],
  '# 첫 부\n## 앞 장\n11 설명|질문\n7 설명|질문\n## 뒤 장\n4 설명|질문')
 const [first,chapterEnd,partEnd]=sections
 assert.equal(workshopFor(first),'')
 assert.equal(reviewFor(first),undefined)
 assert.match(workshopFor(chapterEnd),/1장 마무리/)
 assert.doesNotMatch(workshopFor(chapterEnd),/종합 과제/)
 assert.equal(reviewFor(chapterEnd),undefined)
 assert.match(workshopFor(partEnd),/2장 마무리[\s\S]*1부 종합 과제/)
 assert.match(reviewFor(partEnd).question,/부호가 다르게/)
})

test('에이전트 반복 실행의 처리 흐름에서 자막과 교재 결과를 모델에 돌려준 뒤 설명을 마친다',async()=>{
 const {flowExamples}=await import(new URL('flow-examples.js',site))
 const steps=flowExamples[103].map(([,example])=>example).join(' → ')
 assert.match(steps,/자막.*#7.*모델.*재전달.*교재.*#8.*반복.*설명.*종료/)
})

test('결과 예측에서 해설을 열기 전에 비교 기준과 분모를 읽을 수 있다',()=>{
 const {byId}=makeBook(loadConcepts(handbook,details))
 for(const [id,conditions] of [
  [109,['4건','3건','2건']], // 전체, 사진 판독으로 보낸 수, 제대로 읽은 수
  [152,['0.7','0.1','0.2','0.4']], // 숙달·실수, 단서 전후의 추측 정답률
  [168,['20명','9명','2명','13명']], // 전체, 기존 정답, 이후 오답, 이후 정답
  [181,['50건','44건','39건']] // 요청 대상, 도구 선택 성공, 인자까지 성공
 ]){
  const [question]=byId.get(id).concept.prediction
  for(const value of conditions)assert.ok(question.includes(value),'#book/'+id+' · 예측 조건 '+value+' 누락')
 }
})
