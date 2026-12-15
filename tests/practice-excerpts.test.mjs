// JunyoungJung · 2026-12-15
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {site} from './book-site.mjs'

const {examples,observation}=await import(new URL('examples.js',site))
test('이전 배포의 캐시가 남아도 기초 지식과 목차, V7과 생성한 실습은 같은 새 버전으로 읽는다',()=>{
 const read=name=>readFileSync(new URL(name,site),'utf8')
 const entry=read('index.html').match(/src="app\.js\?v=([^"]+)"/)?.[1]
 assert.ok(entry && entry!=='7','이전 앱 주소를 재사용하면 새 모듈에 도달하지 못한다')
 for(const [parent,children] of Object.entries({
  app:['examples','reading','data','course','knowledge-map','guide','evidence','first-tutor','foundations','shelf','book'],
  book:['foundations','shelf'],foundations:['foundation-data','foundation-renderers'],
  'foundation-renderers':['foundation-math','foundation-python','foundation-server'],
  examples:['practice-excerpts'],evidence:['practice-excerpts'],'first-tutor':['practice-excerpts'],
  'knowledge-map':['data','foundation-data'],data:['course'],guide:['course','shelf']
 })){
  const imports=Array.from(read(parent+'.js').matchAll(/from ['"]\.\/([^'"]+)['"]/g),m=>m[1])
  for(const child of children)assert.ok(imports.includes(child+'.js?v='+entry),parent+' → '+child)
 }
})

const stages=[
 ['v0-playground','tests/test_playground.py','solution.py'],
 ['v1-server','tests/test_server.py','v1_server.py'],
 ['v2-retrieval','tests/test_retrieval.py','v2_retrieval.py'],
 ['v3-agent','tests/test_agent.py','v3_agent.py'],
 ['v4-streaming','tests/test_stream.py','v4_stream.py'],
 ['v5-adaptive','tests/test_adaptive.py','v5_adaptive.py'],
 ['v6-evaluation','tests/test_evaluation.py','v6_evaluation.py'],
 ['v7-optimization','tests/test_serving.py','v7_serving.py']
]
for(const [stage,[folder,testFile,solution]] of stages.entries()){
 for(const [role,name] of Object.entries({starter:'starter.py',test:testFile,solution})){
  test(`V${stage} · ${folder}/${name}의 교재 예제가 실행 원본과 일치한다`,()=>{
   const source=readFileSync(new URL(`../practice/${folder}/${name}`,import.meta.url),'utf8')
   const lesson=examples[stage][3]
   assert.equal(lesson.folder,folder)
   assert.equal(lesson[role].name,name)
   assert.equal(lesson[role].code,source)
  })
 }
}
test('V2 실습용 교사용 본문은 웹에 싣지 않는다',()=>{
 assert.ok(!readFileSync(new URL('practice-excerpts.js',site),'utf8').includes('교사용 채점표'))
})

test('기초 70 · foundations/vectors.py의 교재 예제가 실행 원본과 일치한다',async()=>{
 const {curriculum}=await import(new URL('curriculum.js',site))
 const source=readFileSync(new URL('../practice/foundations/vectors.py',import.meta.url),'utf8')
 assert.equal(curriculum[70].foundation.code,source)
})

test('V2 기본 실습에는 응용 문제 판정과 전체 검사 명령이 섞이지 않는다',()=>{
 const v2=examples[2][3]
 assert.doesNotMatch(v2.test.code,/\/review|revealed\[/)
 assert.equal(v2.command,'V2_PROGRAM=starter python3 -m pytest -q tests')
 assert.equal(v2.reviewCommand,'V2_PROGRAM=starter python3 -m pytest -q tests review')
})

test('V0 브라우저의 지시문과 응답이 같은 사례로 실행한 완성 코드와 일치한다',async()=>{
 const {execFileSync}=await import('node:child_process')
 const {lesson}=await import(new URL('retrieval-data.js',site))
 const output=execFileSync('python3',['-B','practice/v0-playground/solution.py',lesson.question],{encoding:'utf8'})
 const {short,guided}=examples[0][3].model
 assert.deepEqual(output.trimEnd().split('\n'),[
  '광합성 수업 · 가상 모델','학생 질문 · '+lesson.question,
  '지시문 1 · '+short.instruction,'응답 1 · '+short.answer,
  '지시문 2 · '+guided.instruction,'응답 2 · '+guided.answer,
 ])
})

test('V3 · 브라우저에서 본 결과 번호와 최종 설명을 같은 조건의 실행기와 대조한다',async()=>{
 const {execFileSync}=await import('node:child_process')
 const {lectureRun}=await import(new URL('loop-demo.js',site))
 const script=`
import json
from v3_agent import run
from lecture_tools import LECTURE, LectureTools
q = "방금 그 과정을 교재와 함께 설명해 줘."
book = {**LECTURE["book"], "pages": []}
turns = [run(q, limit=n) for n in (1, 2, 3)]
turns += [run(q, position=756), run(q, tools=LectureTools({**LECTURE, "book": book}))]
print(json.dumps(turns))
`
 const turns=JSON.parse(execFileSync('python3',['-B','-c',script],{cwd:new URL('../practice/v3-agent/',import.meta.url)}))
 const scenarios=[[1],[2],[3],[3,1],[3,2]]
 for(const [index,turn] of turns.entries()){
  const {calls,steps}=lectureRun(...scenarios[index])
  assert.equal(calls,turn.calls)
  const ids=turn.events.filter(e=>e.type==='tool_result').map(e=>'결과 #'+e.id)
  assert.deepEqual(steps.map(([label])=>label).filter(label=>label.startsWith('결과 #')),ids)
  if(turn.status==='budget_exhausted')assert.equal(steps.at(-1)[0],'호출 한도 도달')
  else assert.equal(steps.at(-1)[1],turn.answer)
 }
})

test('V4 · 턴과 순번을 검사하는 화면도 로컬 실습 원본에서 가져온다',()=>{
 const source=readFileSync(new URL('../practice/v4-streaming/screen.js',import.meta.url),'utf8')
 assert.equal(examples[4][3].screen.code,source)
})

test('V5 · 같은 답안을 제출한 서버 기록을 156절의 숙달 추정과 대조한다',async()=>{
 const {sampleFor}=await import(new URL('reading.js',site))
 assert.equal(sampleFor(156),5)
 const {renderLab}=await import(new URL('part-9.js',site))
 const {execFileSync}=await import('node:child_process')
 const script=`
import json, tempfile
from pathlib import Path
from fastapi.testclient import TestClient
from v5_adaptive import create_app
with tempfile.TemporaryDirectory() as folder, TestClient(create_app(Path(folder) / 'test.db')) as client:
    for n, who in enumerate(['alone', 'hint', 'wrong'], 1):
        body = dict(attempt_id=n, learner=who, question='무기 양분' if who == 'wrong' else '포도당', used_hint=who == 'hint')
        client.post('/turns', json=body).raise_for_status()
    print(json.dumps(client.get('/turns').json()))
`
 const rows=JSON.parse(execFileSync('python3',['-B','-c',script],{cwd:new URL('../practice/v5-adaptive/',import.meta.url)}))
 assert.equal(rows.length,3)
 for(const {learner,learning} of rows){
  const lab=renderLab(156,{answer:learner})
  assert.ok(lab.includes('관측 직후 숙달')&&lab.includes((learning.observed*100).toFixed(2)+'%'))
  assert.ok(lab.includes('전이 후 숙달')&&lab.includes((learning.mastery*100).toFixed(2)+'%'))
 }
})

test('실습이 연결된 절은 같은 단계의 기본 과제와 추가 과제를 구분한다',async()=>{
 const {sampleLinkFor}=await import(new URL('reading.js',site))
 for(const [ids,stage,variant] of [
  [[177,196],6,undefined],[[185,189],6,'observation'],
  [[33,34,37,41,188],7,undefined],[[48,57,60],7,'tuning']
 ]){
  for(const id of ids){
   const link=sampleLinkFor(id)
   assert.equal(link.stage,stage)
   assert.equal(link.variant,variant)
  }
 }
 assert.equal(sampleLinkFor(70),undefined)
})

test('V6 관측 실습과 185·189절의 가상 지연과 마지막 호출 비용을 대조한다',async()=>{
 const {sampleFor}=await import(new URL('reading.js',site))
 const {renderLab}=await import(new URL('part-11.js',site))
 for(const id of [185,189])assert.equal(sampleFor(id),6)
 const lesson=observation[3]
 assert.equal(lesson.folder,'v6-evaluation/observation')
 for(const [role,name] of Object.entries({starter:'starter.py',test:'tests/test_observation.py',solution:'v6_observation.py'})){
  assert.equal(lesson[role].code,readFileSync(new URL(`../practice/${lesson.folder}/${name}`,import.meta.url),'utf8'))
 }
 const {execFileSync}=await import('node:child_process')
 const script=`
import json
from v6_observation import plan, observe
_, trace = observe("방금 그 과정을 교재와 함께 설명해 줘.")
print(json.dumps([[plan(search_ms=ms) for ms in (300,100)], trace["spans"][-1]["cost_won"]]))
`
 const [plans,cost]=JSON.parse(execFileSync('python3',['-B','-c',script],{cwd:new URL('../practice/v6-evaluation/observation/',import.meta.url)}))
 for(const [index,plan] of plans.entries()){
  const lab=renderLab(185,{search:['300','100'][index]})
  assert.ok(lab.includes(`겹친 시간 ${plan.overlap_ms}ms`)&&lab.includes(`완료 ${plan.elapsed_ms}ms`))
 }
 assert.ok(renderLab(189,{}).includes('합계 '+cost+'원'))
})

test('V7 · 가중치와 처리량 실험에서 열리는 모델과 서버는 실행 원본과 일치한다',async()=>{
 const {sampleFor}=await import(new URL('reading.js',site))
 for(const id of [34,37,41])assert.equal(sampleFor(id),7)
 const lesson=examples[7][3]
 for(const [role,name] of Object.entries({decoder:'v7_model.py',server:'v7_server.py'})){
  const source=readFileSync(new URL(`../practice/v7-optimization/${name}`,import.meta.url),'utf8')
  assert.equal(lesson[role].code,source)
 }
})

test('V7 · 단서 조정 과제에서 검증으로 고른 후보를 새 문항에 적용한다',async()=>{
 const {tuning}=await import(new URL('examples.js',site))
 const {sampleFor}=await import(new URL('reading.js',site))
 for(const id of [48,57,60])assert.equal(sampleFor(id),7)
 const lesson=tuning[3]
 assert.equal(lesson.folder,'v7-optimization/tuning')
 assert.equal(lesson.command,'V7_PROGRAM=starter python3 -m pytest -q tests')
 for(const [role,name] of Object.entries({starter:'starter.py',test:'tests/test_tuning.py',solution:'v7_tuning.py'})){
  assert.equal(lesson[role].code,readFileSync(new URL(`../practice/${lesson.folder}/${name}`,import.meta.url),'utf8'))
 }
 const {execFileSync}=await import('node:child_process')
 const script=`
import json
from v7_tuning import train, exam, TinyTutor
model, trials = train()
print(json.dumps([next(t["epochs"] for t in trials if t["selected"]),
                  [r["after"]["verdict"] for r in exam(TinyTutor(),model).values()]]))
`
 const [epochs,verdicts]=JSON.parse(execFileSync('python3',['-B','-c',script],{cwd:new URL('../practice/v7-optimization/tuning/',import.meta.url)}))
 assert.ok(tuning[4].includes(epochs+'회 후보'))
 assert.ok(tuning[4].includes('설명 부족 '+verdicts.filter(v=>v==='설명 부족').length+'건'))
})
