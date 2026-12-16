// JunyoungJung · 2026-12-15
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {site} from './book-site.mjs'

test('38장의 힌트 판정을 사전·그림·회귀 평가와 V6에서 찾는다',async()=>{
 const {loadConcepts}=await import(new URL('reading.js',site))
 const {makeBook}=await import(new URL('outline.js',site))
 const {curriculum}=await import(new URL('curriculum.js',site))
 const {illustration}=await import(new URL('figures.js',site))
 const read=file=>readFileSync(new URL(file,site),'utf8')
 const concepts=loadConcepts(read('Handbook.md'),read('DeepDive.md'))
 const {byId}=makeBook(concepts)
 const added=byId.get(196)
 assert.equal(added?.concept.title,'정답 노출 판정')
 assert.equal(added.chapter.number,38)
 assert.deepEqual(added.chapter.items.map(item=>item.id),[173,174,175,196,177])
 assert.equal(added.concept.m,byId.get(175).concept.m)
 assert.equal(curriculum[196].project,6)
 assert.ok(curriculum[196].prerequisites.includes(176))
 for(const id of [175,176,177]){
  assert.ok(added.concept.peerIDs.includes(id))
  assert.ok(byId.get(id).concept.peerIDs.includes(196))
 }
 assert.match(illustration(196,0),/간접 노출/)
 assert.ok(added.concept.sources.some(([,url])=>url.includes('2025.naacl-long.57')))
 assert.ok(added.concept.prediction[1])
})

test('같은 설명을 첫 단서로 쓰면 직접 노출이고, 보기 제거는 자료에 따라 재검토한다',async()=>{
 const {renderLab}=await import(new URL('part-10.js',site))
 const result=state=>renderLab(196,state).match(/role="status">([\s\S]*?)<\/div>/)[1]
 assert.match(result({}),/직접 노출/)
 assert.match(result({stage:'after'}),/공개 허용/)
 assert.match(result({reply:'exclude'}),/간접 노출/)
 assert.match(result({reply:'exclude',choices:'missing'}),/보류.*교사/s)
 assert.match(result({reply:'compare'}),/선택 유지/)
})

test('V6의 가상 평가에서 전체 통과가 늘어도 새 노출과 각 버전의 실행 누락을 찾는다',async()=>{
 const {renderLab}=await import(new URL('part-10.js',site))
 const full=renderLab(177,{})
 assert.match(full,/비교 5건 · 통과 2 → 3/)
 assert.match(full,/개선 2건 · 퇴행 1건/)
 assert.match(full,/신규 노출 C1/)
 assert.match(full,/실행 누락 C3/)
 assert.match(renderLab(177,{variant:'indirect'}),/간접 노출.*퇴행/s)
 const skipped=renderLab(177,{variant:'skip'})
 assert.match(skipped,/비교 4건 · 통과 1 → 3/)
 assert.match(skipped,/실행 누락 C1, C3/)
 assert.match(skipped,/재실행/)
 assert.match(renderLab(177,{variant:'repair'}),/비교 5건 · 통과 2 → 4/)
})

test('첫 근거가 1위여도 두 번째 근거가 밀리면 NDCG가 떨어진다',async()=>{
 const {renderLab}=await import(new URL('part-10.js',site))
 assert.match(renderLab(179,{}),/역순위 1\.000 · NDCG 1\.000/)
 assert.match(renderLab(179,{order:'gap'}),/역순위 1\.000 · NDCG 0\.920/)
 assert.match(renderLab(179,{order:'gap',depth:'2'}),/재현율 1÷2 · 정밀도 1÷2/)
 assert.match(renderLab(179,{order:'late',depth:'1'}),/역순위 0\.000 · NDCG 0\.000/)
})

test('정답 노출 절에서 여는 V6 예제가 미실행을 퇴행과 구분한다',async()=>{
 const {sampleFor}=await import(new URL('reading.js',site))
 const {examples}=await import(new URL('examples.js',site))
 const {execFileSync}=await import('node:child_process')
 assert.equal(sampleFor(196),6)
 const {folder,solution}=examples[6][3]
 const output=execFileSync('python3',['-B','practice/'+folder+'/'+solution.name],{encoding:'utf8'})
 assert.match(output,/퇴행 C1/)
 assert.match(output,/신규 노출 C1/)
 assert.match(output,/비교 5 통과 2 → 3/)
 assert.match(output,/실행 누락 C3/)
 assert.doesNotMatch(output,/퇴행[^\n]*C3/)
})

test('177절의 네 조건과 로컬 평가에서 문항별 판정과 누락이 일치한다',async()=>{
 const {renderLab}=await import(new URL('part-10.js',site))
 const {execFileSync}=await import('node:child_process')
 const variants=['direct','indirect','skip','repair']
 const script='import json, sys; from v6_evaluation import repeat; print(json.dumps(repeat(sys.argv[1:])))'
 const reports=JSON.parse(execFileSync('python3',['-B','-c',script,...variants],{cwd:new URL('../practice/v6-evaluation/',import.meta.url)}))
 for(const [index,report] of reports.entries()){
  const lab=renderLab(177,{variant:variants[index]})
  assert.ok(lab.includes(`비교 ${report.compared}건 · 통과 ${report.before_pass} → ${report.after_pass}`))
  assert.ok(lab.includes('실행 누락 '+report.missing.join(', ')))
  for(const [id,{before,after,change}] of Object.entries(report.rows)){
   if(change==='새 문항')continue
   const label=change==='실행 누락'?'누락':change
   assert.ok(lab.includes(`>${id}</th><td>${before?.verdict??'—'}</td><td>${after?.verdict??'—'}</td><td>${label}</td>`),id)
  }
 }
})
