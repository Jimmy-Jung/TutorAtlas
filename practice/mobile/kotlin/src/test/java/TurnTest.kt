// JunyoungJung · 2026-12-15
package org.tutoratlas.lesson

import org.junit.Assert.*
import org.junit.Test

class TurnTest {
    @Test fun koreanAnswerWaitsForReceipt() {
        val turn = Turn(71, "방금 그 과정은?")
        turn.accept("""{"turn":71,"seq":1,"type":"progress","tool":"caption"}""")
        turn.accept("""{"turn":71,"seq":2,"type":"delta","text":"잎에서 "}""")
        turn.accept("""{"turn":71,"seq":3,"type":"delta","text":"만들어요."}""")
        turn.accept("""{"turn":71,"seq":4,"type":"done","citations":[{"page":42}]}""")
        assertEquals("잎에서 만들어요.", turn.answer)
        assertEquals(Phase.COMPLETING, turn.phase)
        turn.confirm("""{"state":"completed","seq":4,"text":"잎에서 만들어요."}""")
        assertEquals(Phase.COMPLETE, turn.phase)
        assertEquals("42쪽", turn.sources)
    }

    @Test fun replayAndGapKeepLastContinuousNumber() {
        val turn = Turn(71, "광합성")
        val first = """{"turn":71,"seq":1,"type":"delta","text":"물과 "}"""
        val third = """{"turn":71,"seq":3,"type":"delta","text":"로"}"""
        turn.accept(first)
        turn.accept(first)
        turn.accept(third)
        assertEquals("물과 ", turn.answer)
        assertEquals(1, turn.seq)
        turn.accept("""{"turn":71,"seq":2,"type":"delta","text":"빛으"}""")
        turn.accept(third)
        assertEquals("물과 빛으로", turn.answer)
    }

    @Test fun stoppingBeforeFirstEventFreezesAnswerAndRejectsOldTurn() {
        val stopped = Turn(71, "이전 질문")
        stopped.stop()
        assertEquals(Phase.CANCELLING, stopped.phase)
        val delayed = """{"turn":71,"seq":1,"type":"delta","text":"이전 답"}"""
        stopped.accept(delayed)
        assertEquals("", stopped.answer)
        stopped.confirm("""{"state":"cancelled","seq":0,"text":""}""")
        assertEquals(Phase.CANCELLED, stopped.phase)
        val next = Turn(72, "안녕")
        next.accept(delayed)
        next.accept("""{"turn":72,"seq":1,"type":"delta","text":"안녕!"}""")
        assertEquals("안녕!", next.answer)
    }
}
