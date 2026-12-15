// JunyoungJung · 2026-12-15
package org.tutoratlas.lesson

import kotlinx.coroutines.runBlocking
import org.junit.Assert.*
import org.junit.Assume.assumeNotNull
import org.junit.Test

class ServerTest {
    @Test fun resumeAfterDisconnectAgainstV4() {
        val url = System.getenv("V4_URL")
        assumeNotNull(url)
        requireNotNull(url)
        val question = "방금 그 과정을 교재와 함께 설명해 줘."
        val turn = Turn(System.currentTimeMillis(), question)
        runBlocking {
            val first = TutorClient(url)
            first.deliver(turn) {
                if (turn.answer.isNotEmpty()) first.disconnect()
            }
            assertEquals(Phase.STREAMING, turn.phase)
            assertTrue(turn.answer.isNotEmpty())
            val prefix = turn.answer
            TutorClient(url).deliver(turn) {}
            assertEquals(Phase.COMPLETE, turn.phase)
            assertTrue(turn.answer.startsWith(prefix))
            assertTrue(turn.answer.contains("교재 42쪽"))
            assertEquals("42쪽", turn.sources)
        }
    }
}
