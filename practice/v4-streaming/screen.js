// JunyoungJung · 2026-12-15
const get = id => document.getElementById(id)
const status = text => { get('status').textContent = text }
function log(text) {
 const line = document.createElement('li')
 line.textContent = text
 get('trace').append(line)
}

async function request(path, options={}) {
 const response = await fetch(path, options)
 if (!response.ok) throw Error('HTTP ' + response.status)
 return response
}

// 네트워크에서 끊어 읽은 바이트와 서버가 쓴 한 줄의 경계는 다르다.
async function* read(response) {
 const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
 let buffer = ''
 try {
  while (true) {
   const {done, value} = await reader.read()
   if (done) return
   const lines = (buffer + value).split('\n')
   buffer = lines.pop()
   for (const line of lines) yield JSON.parse(line)
  }
 } finally {
  await reader.cancel().catch(()=>{})
 }
}

let current, delayed

async function* arrivals(response) {
 // 실험에서 보류한 이전 턴의 실제 조각을 다음 연결의 첫 사건으로 전달한다.
 if (delayed) {
  const old = delayed
  delayed = null
  yield old
 }
 yield* read(response)
}

async function stop() {
 const turn = current
 turn.stopped = true
 turn.controller.abort()
 get('stop').hidden = get('resume').hidden = true
 // 다음 답안을 채점하기 전에 화면에 표시한 단서까지 서버가 기록해야 한다.
 status('표시 중지 · 서버 확인 대기')
 try {
  await request('/turns/'+turn.id+'/cancel?seq='+turn.seq, {
   method:'POST', signal:AbortSignal.timeout(10000)
  })
  if (turn === current) {
   status('표시 중지 · 서버 취소 확인')
   get('send').disabled = false
  }
 } catch (error) {
  if (turn === current) {
   status('표시 중지 · 서버 취소 미확인')
   get('stop').textContent = '취소 다시 요청'
   get('stop').hidden = false
  }
 }
}

get('stop').onclick = stop

async function subscribe(turn, after=turn.seq) {
 if (turn.stopped || turn !== current) return
 get('resume').hidden = true
 status('응답 대기')
 try {
  const response = await request('/turns/'+turn.id+'/events?after='+after, {signal:turn.controller.signal})
  for await (const event of arrivals(response)) {
   if (turn.stopped || turn !== current) return
   if (event.turn !== turn.id) {
    log(event.turn+' · 이전 턴 제외')
    continue
   }
   if (turn.mode === 'late' && event.type === 'delta' && turn.pieces === 1) {
    delayed = event
    status('두 번째 조각 보류 · 표시 중지를 누르고 새 질문을 보내세요.')
    return
   }
   if (turn.mode === 'gap' && event.type === 'delta' && turn.pieces === 1) {
    turn.mode = 'normal'
    continue
   }
   if (event.seq <= turn.seq) {
    log(event.seq+' · 중복 제외')
    continue
   }
   if (event.seq > turn.seq+1) {
    log(event.seq+' · '+(turn.seq+1)+'번 복구')
    return subscribe(turn)
   }
   if (event.type !== 'done') turn.seq = event.seq
   if (event.type === 'progress') {
    const label = event.tool === 'caption' ? '자막 조회' : '교재 검색'
    status(label)
    log(event.seq+' · '+label)
   } else if (event.type === 'delta') {
    get('answer').textContent += event.text
    log(event.seq+' · '+event.text)
    status('답변 수신 중')
    turn.pieces++
    if (turn.mode === 'repeat') {
     turn.mode = 'normal'
     return subscribe(turn, turn.seq-1)
    }
    if (turn.mode === 'cut') {
     turn.mode = 'normal'
     break
    }
   } else if (event.type === 'done') {
    get('stop').hidden = true
    // 확인 요청에 실패하면 완료 사건만 다시 받는다.
    await request('/turns/'+turn.id+'/complete?seq='+event.seq,{method:'POST'})
    turn.seq = event.seq
    get('sources').textContent = event.citations.map(e=>e.page+'쪽').join(', ')
    log(event.seq+' · 완료')
    status('답변 완료')
    document.dispatchEvent(new CustomEvent('turn-complete', {detail:turn.record}))
    get('send').disabled = false
    return
   }
  }
 } catch (error) {
  if (turn.stopped || turn !== current) return
  log(error.message)
 }
 if (turn.stopped || turn !== current) return
 status('연결 끊김 · 완료 대기')
 get('resume').hidden = false
}

get('resume').onclick = () => subscribe(current)
document.querySelector('form').onsubmit = async e => {
 e.preventDefault()
 if (get('send').disabled) return
 get('send').disabled = true
 const id = Date.now()
 const fields = Object.fromEntries(new FormData(e.currentTarget))
 const body = JSON.stringify({...fields,attempt_id:id, question:get('question').value})
 let record
 try {
  const response = await request('/turns',{method:'POST', headers:{'Content-Type':'application/json'}, body})
  record = await response.json()
 } catch (error) {
  status('질문 전송 실패 · '+error.message)
  get('send').disabled = false
  return
 }
 current = {id, record, controller:new AbortController(), seq:0, pieces:0, mode:get('mode').value}
 get('stop').textContent = '표시 중지'
 get('turn').textContent = id
 for (const key of ['answer','trace','sources']) get(key).replaceChildren()
 get('stop').hidden = false
 await subscribe(current)
}
