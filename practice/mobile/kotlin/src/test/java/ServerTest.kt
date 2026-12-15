// JunyoungJung · 2026-12-15
package org.tutoratlas.lesson

import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import org.json.JSONArray
import org.junit.Assert.*
import org.junit.Assume.assumeNotNull
import org.junit.Test
import java.net.URL

class ServerTest {
    private val question = "방금 그 과정을 교재와 함께 설명해 줘."

    private fun serverUrl(): String {
        val url = System.getenv("V4_URL")
        assumeNotNull(url)
        return requireNotNull(url)
    }

    private suspend fun disconnectAfterFirstDelta(url: String): Turn {
        val turn = Turn(System.currentTimeMillis(), question)
        val first = TutorClient(url)
        first.deliver(turn) {
            if (turn.answer.isNotEmpty()) first.disconnect()
        }
        assertEquals(Phase.STREAMING, turn.phase)
        assertEquals(3, turn.seq)
        assertEquals("교재 42쪽을 ", turn.answer)
        return turn
    }

    private fun assertDelivery(url: String, turn: Turn, state: String) {
        val history = JSONArray(URL("$url/turns").readText())
        val saved = (0 until history.length()).map { history.getJSONObject(it) }
            .single { it.getLong("attempt_id") == turn.id }
        val delivery = saved.getJSONObject("delivery")
        assertEquals(state, delivery.getString("state"))
        assertEquals(turn.seq, delivery.getInt("seq"))
        assertEquals(turn.answer, delivery.getString("text"))
        val fullAnswer = saved.getString("answer")
        if (state == "completed") {
            assertEquals(fullAnswer, turn.answer)
        } else {
            assertTrue(fullAnswer.startsWith(turn.answer) && fullAnswer.length > turn.answer.length)
        }
    }

    @Test fun resumeAfterDisconnectAgainstV4() {
        val url = serverUrl()
        runBlocking {
            val turn = disconnectAfterFirstDelta(url)
            val prefix = turn.answer
            TutorClient(url).deliver(turn) {}
            assertEquals(Phase.COMPLETE, turn.phase)
            assertTrue(turn.answer.startsWith(prefix))
            assertTrue(turn.answer.contains("교재 42쪽"))
            assertEquals("42쪽", turn.sources)
            assertDelivery(url, turn, "completed")
        }
    }

    @Test fun cancelBeforeFirstEventAgainstV4() {
        val url = serverUrl()
        runBlocking {
            val turn = Turn(System.currentTimeMillis(), question)
            // 전송을 시작하고 첫 IO 대기에서 돌아오자마자 같은 스레드에서 중지한다.
            val sending = launch(start = CoroutineStart.UNDISPATCHED) {
                TutorClient(url).deliver(turn) {}
            }
            turn.stop()
            assertEquals(Phase.CANCELLING, turn.phase)
            sending.join()
            assertEquals(Phase.CANCELLED, turn.phase)
            assertEquals(0, turn.seq)
            assertEquals("", turn.answer)
            assertDelivery(url, turn, "cancelled")
        }
    }

    @Test fun cancelAfterFirstDeltaAndStartNewTurnAgainstV4() {
        val url = serverUrl()
        runBlocking {
            val turn = disconnectAfterFirstDelta(url)
            // 취소 뒤에는 구독이 닫히므로 이전 턴의 3번 조각을 미리 한 번 더 받아 둔다.
            val delayed = URL("$url/turns/${turn.id}/events?after=2")
                .openStream().bufferedReader().use { it.readLine() }
            turn.stop()
            assertEquals(Phase.CANCELLING, turn.phase)
            TutorClient(url).deliver(turn) {}
            assertEquals(Phase.CANCELLED, turn.phase)

            val next = Turn(turn.id + 1, "안녕")
            var rejectedOldDelta = false
            TutorClient(url).deliver(next) {
                // 새 턴도 3번을 기다리는 순간에 이전 턴의 조각이 늦게 도착하게 한다.
                if (next.seq == 2) {
                    assertEquals(Arrival.IGNORE, next.accept(delayed))
                    rejectedOldDelta = true
                }
            }
            assertTrue(rejectedOldDelta)
            assertEquals(Phase.COMPLETE, next.phase)
            assertEquals("강의에서 어떤 과정이 궁금한가요?", next.answer)
            assertEquals("", next.sources)

            assertDelivery(url, turn, "cancelled")
            assertDelivery(url, next, "completed")
        }
    }
}
