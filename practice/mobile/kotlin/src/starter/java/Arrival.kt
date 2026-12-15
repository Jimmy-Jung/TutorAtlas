// JunyoungJung · 2026-12-15
package org.tutoratlas.lesson

// 처음에는 모든 조각을 그대로 붙인다. 중복·누락·다른 턴을 각각 어떻게 구별할까?
fun Turn.arrival(turn: Long, next: Int): Arrival = Arrival.APPEND
