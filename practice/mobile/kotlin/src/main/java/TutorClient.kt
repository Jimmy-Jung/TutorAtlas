// JunyoungJung · 2026-12-15
package org.tutoratlas.lesson

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.withContext
import okhttp3.Call
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import okhttp3.Response
import org.json.JSONObject
import java.io.IOException
import kotlinx.coroutines.Job

private val http = OkHttpClient()

// 화면에서 연결할 때마다 새로 만든다. Turn은 연결이 바뀌어도 그대로 둔다.
class TutorClient(private val base: String = "http://127.0.0.1:8004") {
    private var call: Call? = null
    private var disconnected = false

    fun disconnect() {
        disconnected = true
        call?.cancel()
    }

    private suspend fun request(
        path: String,
        json: String? = null,
        read: suspend (Response) -> Unit
    ) {
        val request = Request.Builder().url("$base/turns$path").apply {
            if (json != null) post(json.toRequestBody("application/json".toMediaType()))
        }.build()
        val next = http.newCall(request)
        call = next
        withContext(Dispatchers.IO) {
            next.execute().use {
                if (!it.isSuccessful) throw IOException("HTTP ${it.code}")
                read(it)
            }
        }
    }

    suspend fun deliver(turn: Turn, render: () -> Unit) {
        // 제출 응답이 오기 전 화면을 떠나거나 중지해도 같은 번호와 질문으로 재시도한다.
        if (!turn.submitted) {
            val body = JSONObject().put("attempt_id", turn.id).put("question", turn.question)
            request("", body.toString()) { /* 본문 전체를 미리 표시하지 않는다. */ }
            turn.submitted = true
        }

        // 소켓은 IO에서 읽고, 상태 변경과 화면 갱신은 호출한 쪽에서 순서대로 처리한다.
        val ui = currentCoroutineContext().minusKey(Job)
        var previousGap: Int? = null
        while (turn.phase == Phase.STREAMING && !disconnected) {
            val after = turn.seq
            request("/${turn.id}/events?after=$after") { response ->
                val source = response.body!!.source()
                while (true) {
                    // 한글 바이트나 JSON 한 줄이 중간에 끊기면 순번을 올리지 않는다.
                    val line = source.readUtf8LineStrict()
                    val more = withContext(ui) {
                        if (disconnected) return@withContext false
                        val action = turn.accept(line)
                        render()
                        !disconnected && action != Arrival.REPLAY && turn.phase == Phase.STREAMING
                    }
                    if (!more) break
                }
            }
            // 같은 누락이 계속되면 자동 반복 대신 사용자가 다시 연결할 수 있게 한다.
            if (turn.phase == Phase.STREAMING && !disconnected) {
                if (turn.seq == previousGap) throw IOException("누락된 사건")
                previousGap = turn.seq
            }
        }
        if (disconnected) return
        val action = when (turn.phase) {
            Phase.COMPLETING -> "complete"
            Phase.CANCELLING -> "cancel"
            else -> return
        }
        var receipt = ""
        request("/${turn.id}/$action?seq=${turn.seq}", "") { receipt = it.body!!.string() }
        turn.confirm(receipt)
        render()
    }
}
