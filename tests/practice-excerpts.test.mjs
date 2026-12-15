// JunyoungJung · 2026-12-15
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {site} from './book-site.mjs'

const {examples}=await import(new URL('examples.js',site))
const stages=[
 ['v0-playground','tests/test_playground.py','solution.py'],
 ['v1-server','tests/test_server.py','v1_server.py'],
 ['v2-retrieval','tests/test_retrieval.py','v2_retrieval.py']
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
