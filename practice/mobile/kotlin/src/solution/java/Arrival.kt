// JunyoungJung · 2026-12-15
package org.tutoratlas.lesson

fun Turn.arrival(turn: Long, next: Int): Arrival = when {
    phase != Phase.STREAMING || turn != id -> Arrival.IGNORE
    next <= seq -> Arrival.IGNORE
    next > seq + 1 -> Arrival.REPLAY
    else -> Arrival.APPEND
}
