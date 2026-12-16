// JunyoungJung · 2026-12-15
import {projectFoundations} from './foundations.js?v=7'
import {practice} from './practice-excerpts.js?v=8'
import {lesson} from './retrieval-data.js'
import {retrievalExperiment,bindRetrievalExperiment,localSearch} from './retrieval-lab.js'
import {studySession} from './study.js?v=7'
import {curriculum} from './curriculum.js?v=7'
import {vectorExperiment,bindVectorExperiment} from './vector-lab.js'

const steps=['실패 재현','벡터 비교','검색 실험','V2 구현','평가와 응용']

export function showEvidence(main,index,{esc,codeSnippet,exampleBody,evidenceStart}){
 const shell=(label,command)=>codeSnippet('evidence',label,command,'bash')
 const files=i=>`<details class="inline-sample"><summary>V${i} 시작 코드와 테스트</summary>${exampleBody(i,practice[i].command)}</details>`
 const question=JSON.stringify({attempt_id:1,question:lesson.question})
 const failure=()=>`
 <h1>V0·V1 답변의 근거 확인하기</h1>
 <p class="callout">“${esc(lesson.question)}”</p>
 <p>뿌리가 흡수한 물질과 잎이 만든 물질을 따로 적어 보세요. 튜터가 둘을 잘 구분해도 어느 교재에서 확인했는지 알 수 있을까요?</p>
 <h2>V0 · 지시문만 바꾸기</h2>
 <p>가상 모델을 사용합니다. 이 교재와 같은 버전의 저장소를 열고 macOS 또는 Linux 터미널에서 시작하세요. Python 3.11 이상과 첫 설치 때 인터넷이 필요합니다. 브라우저 실험은 설치 없이 열 수 있습니다.</p>
 ${shell('터미널 1 · 저장소 루트',`python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r practice/requirements.txt
python3 practice/v0-playground/starter.py
python3 practice/v0-playground/solution.py`)}
 <p>두 번째 응답에서 무엇이 달라졌나요? 학생에게 되묻는 문장과 교재에서 확인해야 할 설명을 구분해 보세요.</p>
 ${files(0)}
 <h2>V1 · 저장된 답변에 출처가 있는지 보기</h2>
 <p>V0의 두 번째 지시문을 사용하는 완성 서버를 띄우고 같은 질문을 보냅니다.</p>
 ${shell('터미널 1 · 가상 환경 유지',`cd practice/v1-server
python3 -m uvicorn v1_server:create_app --factory --port 8001`)}
 ${shell('터미널 2 · 질문 보내기',`curl -fsS -H 'Content-Type: application/json' -d '${question}' http://127.0.0.1:8001/turns | python3 -m json.tool --no-ensure-ascii`)}
 <p>unverified_claims의 두 문장과 citations를 대조하세요. 저장된 주장에 출처가 없다면 두 문장을 뒷받침할 문단부터 찾아야 합니다. 터미널 1에서 Ctrl+C로 서버를 종료하세요.</p>
 ${files(1)}`
 const vectors=()=>`<h1>벡터 길이가 검색에 미치는 영향</h1>
 <p>뿌리의 흡수를 설명한 문단의 벡터가 길어지면 잎의 합성을 설명한 문단보다 검색 순위가 높아질까요? 먼저 질문과 문단을 두 숫자로 단순화해 볼게요.</p>
 <details><summary>${esc(curriculum[70].foundation.title)}</summary>
 ${curriculum[70].foundation.body.split('\n\n## ',1)[0].split(/\n\n+/).map(text=>`<p>${esc(text)}</p>`).join('')}</details>
 ${vectorExperiment()}
 <p>내적은 같은 자리의 수끼리 곱해 더합니다. 이 합을 두 길이의 곱으로 나누면 방향이 얼마나 비슷한지 나타내는 코사인 유사도가 됩니다.</p>
 <a class="btn" href="#book/70">벡터 기초와 내적 계산</a>
 <p>교재에서 Σ의 뜻을 확인한 뒤 위의 ‘근거 찾기’로 돌아오세요. 저장소 루트에서 첫 줄을 실행해 그림의 두 결과와 대조하세요. 두 번째 줄의 교재 자동 검사에는 Node.js 22 이상도 필요합니다.</p>
 ${shell('터미널 2 · 저장소 루트',`python3 practice/foundations/vectors.py
python3 -m unittest discover -s tests -p test_vector_example.py`)}
 <details><summary>같은 숫자로 계산한 Python 코드</summary>${codeSnippet(70,'vectors.py',curriculum[70].foundation.code)}</details>`
 const search=()=>`<h1>두 검색 순위를 합쳐 근거 찾기</h1>
 <p>질문과 문단을 비교할 숫자 묶음으로 바꾸는 과정을 임베딩이라고 합니다. 이번엔 두 숫자 대신 다섯 묶음에서 표현을 찾습니다. 예를 들어 ‘숨’과 ‘호흡’은 글자가 달라도 같은 축을 켭니다.</p>
 <div class="row wrap"><a class="btn" href="#book/3">임베딩</a><a class="btn" href="#book/73">의미 검색</a>
 <a class="btn" href="#book/74">하이브리드 검색</a><a class="btn" href="#book/75">역순위 융합</a></div>
 <p>어휘와 의미를 따로 비교하고, 각 목록에서 1/(k + 순위)를 더합니다. 이 방식이 역순위 융합(RRF)입니다. 결과를 보기 전, 한 목록에서만 1위인 A와 두 목록에서 모두 4위인 B 중 누가 k = 1, 2, 60에서 앞설지 적어 보세요.</p>
 ${retrievalExperiment(esc)}
 <p>k와 K를 바꾼 뒤 후보의 ID와 결합 점수를 적어 두세요. 5단계에서 같은 조건으로 직접 만든 서버를 호출합니다.</p>`
 const implement=()=>`<h1>V2에서 각 문장의 근거 연결하기</h1>
 <p>먼저 한 쪽 전체가 한 후보일 때의 문제를 재현합니다. 1단계에서 서버를 종료한 터미널 1은 practice/v1-server에 있습니다. 여기서 시작한다면 1단계의 가상 환경을 준비하고 저장소 루트에서 practice/v1-server로 이동하세요.</p>
 ${shell('터미널 1 · 시작 서버',`cd ../v2-retrieval
python3 -m uvicorn starter:create_app --factory --port 8002`)}
 ${shell('터미널 2 · 검색 결과와 원문',`curl -fsS http://127.0.0.1:8002/experiments | python3 -m json.tool --no-ensure-ascii
curl -fsS http://127.0.0.1:8002/passages/12-1 | python3 -m json.tool --no-ensure-ascii`)}
 <p>12-1의 원문에 두 설명이 모두 나오나요? 터미널 1에서 Ctrl+C를 누르고 기본 검사 7건을 실행하세요. 처음에는 교사용 자료 접근을 막는 1건만 통과하고 6건은 실패합니다.</p>
 ${shell('터미널 1 · 직접 수정한 코드 검사',practice[2].command)}
 <p>practice/v2-retrieval/README.md 2절을 보며 starter.py를 수정하세요. 기본 검사 7건이 통과하면 다음 단계에서 새 질문에 적용합니다.</p>
 <ol>
  <li>가상 교재 JSON에서 제목과 판본, 개념 묶음을 빠뜨리지 않고 BOOK으로 가져옵니다.</li>
  <li>split에서 읽을 수 있는 쪽을 빈 줄로 나눠 12-1과 12-2를 구분합니다.</li>
  <li>embed에서 교재 데이터의 다섯 묶음으로 질문과 문단을 변환합니다.</li>
  <li>search에서 어휘와 코사인 순위를 결합합니다. 전달받은 k를 사용하고 마지막에만 반환 수를 제한하세요.</li>
  <li>answer에서 각 주장에 맞는 원문 경로를 붙입니다. 하나라도 근거가 없다면 설명과 인용을 보류하세요.</li>
 </ol>
 ${files(2)}
 <p>수정할 때마다 시작 코드 검사를 반복하세요. 통과했다면 같은 폴더에서 첫 명령의 서버 실행 줄만 다시 실행하고 다음 단계로 가세요. 모범 구현과 비교하려면 실행 중인 서버를 Ctrl+C로 종료하고 아래 명령을 실행하세요.</p>
 ${shell('터미널 1 · 모범 구현 검사와 실행',`python3 -m pytest -q tests
python3 -m uvicorn v2_retrieval:create_app --factory --port 8002`)}`
 const local=(path,title)=>`<a class="btn" target="_blank" rel="noopener noreferrer" href="http://127.0.0.1:8002/${path}">${title}</a>`
 const evaluate=()=>`<h1>검색과 인용을 나눠 평가하기</h1>
 <p>4단계의 V2 서버가 실행 중인 컴퓨터에서 여세요. 아래 실험과 원문, 새 질문은 로컬 서버의 JSON을 새 탭에 표시합니다. 연결되지 않으면 포트 8002와 실행한 서버를 확인하세요.</p>
 <h2>브라우저에서 바꾼 조건으로 다시 검색하기</h2>
 ${localSearch(studySession('book/75').experiment)}
 <p>3단계의 k와 K를 사용합니다. 조건을 바꾸지 않았다면 k = 60, K = 2입니다. candidates의 순서와 rrf를 적어 둔 값과 소수 여섯 자리까지 대조하세요. 원문 링크에서 책 제목, 판본, 쪽과 문단 번호도 확인하세요.</p>
 <h2>처음 질문으로 세 가지 결과 비교하기</h2>
 <p class="callout">“${esc(lesson.question)}”</p>
 <div class="row wrap">${['normal','missing','wrong'].map(name=>local('experiments?case='+name,name)).join('')}</div>
 <p>아래 실험의 k는 60입니다. normal은 두 문단을 반환합니다. missing과 wrong에서는 어떤 문단이 남았나요? citations의 claim마다 연결된 원문을 읽고 답변을 뒷받침하는지 확인하세요.</p>
 <div class="row wrap">${local('passages/12-1','원문 12-1')}${local('passages/12-2','원문 12-2')}<a class="btn" href="#book/82">출처 인용</a></div>
 <p>evaluation.retrieved는 필요한 문단을 모두 찾았는지, grounded는 각 설명과 출처가 맞는지 나타냅니다. 인용을 보류해 판정할 수 없으면 grounded는 null입니다. 검색 수를 늘려도 해결되지 않는 오류는 어느 쪽인가요?</p>
 <h2>새 질문에서 먼저 고칠 곳 찾기</h2>
 ${local('review','새 질문과 응답 A·B')}
 <p>A와 B에서 각 주장에 필요한 문단을 찾았나요? 인용한 문단이 해당 문장을 뒷받침하나요? 두 응답에서 먼저 고칠 단계와 판단 근거를 적은 뒤 판정을 공개하세요.</p>
 <div class="row wrap" role="group" aria-label="새 질문의 원문과 판정">${local('passages/12-2','원문 12-2')}${local('passages/13-2','원문 13-2')}${local('review?reveal=true','판정 공개')}</div>
 <h2>다음 문제 · 방금 그 과정은 무엇일까요?</h2>
 ${shell('터미널 2 · 새 시도 번호로 질문하기',`curl -fsS -H 'Content-Type: application/json' -d '{"attempt_id":3,"question":"방금 그 과정을 교재와 함께 설명해 줘."}' http://127.0.0.1:8002/turns | python3 -m json.tool --no-ensure-ascii`)}
 <p>이미 3번을 썼다면 빈 번호를 사용하세요. 질문에 과정 이름이 없을 때 embedding과 candidates를 확인하세요. <a href="#project/3">V3</a>에서는 12분 35초의 자막을 읽고 교재 검색어를 얻습니다.</p>
 <p>예측과 결과를 대조한 뒤 터미널 1에서 Ctrl+C로 서버를 종료하세요. 직접 수정한 시작 코드로 기본 7건과 응용 1건을 함께 검사하세요.</p>
 ${shell('터미널 1 · V2 전체 검사',practice[2].reviewCommand)}
 <p>사용자 검수에 참여 중이라면 docs/m2-review-record.md 사본에 막힌 지점과 의견도 남겨 주세요.</p>`
 const current=steps[index]?index:0
 const move=(i,label,style)=>steps[i]?`<a class="${style}" href="#evidence/${i}">${label} · ${steps[i]}</a>`:''
 main.innerHTML=`<div class="eyebrow">광합성 수업 · 근거 찾기</div>
 ${evidenceStart?`<a class="textlink" data-evidence-return href="#${evidenceStart}">처음 읽던 교재로</a>`:''}
 <nav class="row wrap evidence-steps" aria-label="근거 찾기 단계">
 ${steps.map((title,i)=>`<a href="#evidence/${i}" ${i===current?'aria-current="step"':''}>${i+1}. ${title}</a>`).join('')}
 </nav>
 ${[failure,vectors,search,implement,evaluate][current]()}
 ${projectFoundations(current===0?[0,1]:[2],esc)}
 <div class="row wrap spread top">${move(current-1,'이전','btn')}${move(current+1,'다음','primary')}</div>`
 if(current===2)bindRetrievalExperiment(main,studySession('book/75'),esc)
 if(current===1)bindVectorExperiment(main,studySession('book/70'))
}
