// JunyoungJung · 2026-12-15
package org.tutoratlas.lesson

import java.io.Serializable
import org.json.JSONObject

enum class Arrival { IGNORE, REPLAY, APPEND }
enum class Phase { STREAMING, COMPLETING, COMPLETE, CANCELLING, CANCELLED }

// 화면 한 장을 복원하는 데 필요한 값만 보관한다. 소켓과 Activity는 넣지 않는다.
class Turn(val id: Long, val question: String) : Serializable {
    internal var submitted = false
    var seq = 0
        private set
    var answer = ""
        private set
    var sources = ""
        private set
    var phase = Phase.STREAMING
        private set
    var status = "응답 대기"
        private set

    fun accept(line: String): Arrival {
        val event = JSONObject(line)
        val action = arrival(event.getLong("turn"), event.getInt("seq"))
        if (action != Arrival.APPEND) return action

        when (event.getString("type")) {
            "progress" -> status = if (event.getString("tool") == "caption") "자막 조회" else "교재 검색"
            "delta" -> {
                answer += event.getString("text")
                status = "답변 수신 중"
            }
            "done" -> {
                val citations = event.getJSONArray("citations")
                sources = (0 until citations.length()).joinToString(", ") {
                    "${citations.getJSONObject(it).getInt("page")}쪽"
                }
                phase = Phase.COMPLETING
            }
            else -> error("알 수 없는 사건")
        }
        seq = event.getInt("seq")
        return action
    }

    fun stop() {
        if (phase == Phase.STREAMING) phase = Phase.CANCELLING
    }

    fun confirm(body: String) {
        val receipt = JSONObject(body)
        check(receipt.getInt("seq") == seq && receipt.getString("text") == answer)
        val state = receipt.getString("state")
        phase = when {
            phase == Phase.COMPLETING && state == "completed" -> Phase.COMPLETE
            phase == Phase.CANCELLING && state == "cancelled" -> Phase.CANCELLED
            else -> error("서버의 종료 상태가 일치하지 않아요.")
        }
    }
}
