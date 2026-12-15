// JunyoungJung · 2026-12-15

import Testing
@testable import Tutor

@Test func 한글은_조각만_붙이고_완료는_서버가_확인한다() throws {
    var turn = Turn(id: 40, question: "광합성")
    try turn.receive(#"{"turn":40,"seq":1,"type":"progress","tool":"caption"}"#)
    #expect(turn.answer == "")
    try turn.receive(#"{"turn":40,"seq":2,"type":"delta","text":"잎은 "}"#)
    try turn.receive(#"{"turn":40,"seq":3,"type":"delta","text":"양분을 만들어요."}"#)
    #expect(turn.answer == "잎은 양분을 만들어요.")
    try turn.receive(#"{"turn":40,"seq":4,"type":"done","citations":[{"page":42}]}"#)
    #expect(turn.phase == .confirming)
    turn.confirmed()
    #expect(turn.phase == .completed)
    #expect(turn.pages == [42])
}

@Test func 첫_조각을_다시_받거나_둘째가_빠져도_같은_문장을_복구한다() throws {
    var turn = Turn(id: 41, question: "안녕")
    let first = #"{"turn":41,"seq":1,"type":"delta","text":"강의에서 어떤 "}"#
    let third = #"{"turn":41,"seq":3,"type":"delta","text":"요?"}"#
    try turn.receive(first)
    try turn.receive(first)
    let action = try turn.receive(third)
    #expect(action == .reconnect)
    #expect(turn.answer == "강의에서 어떤 ")
    #expect(turn.seq == 1)
    try turn.receive(#"{"turn":41,"seq":2,"type":"delta","text":"과정이 궁금한가"}"#)
    try turn.receive(third)
    #expect(turn.answer == "강의에서 어떤 과정이 궁금한가요?")
}

@Test func 중지_뒤_도착한_조각은_이전_화면과_새_질문에서_제외한다() throws {
    var old = Turn(id: 40, question: "광합성")
    old.stop()
    #expect(old.phase == .cancelling)
    #expect(old.seq == 0)
    let late = #"{"turn":40,"seq":1,"type":"delta","text":"교재 42쪽을 "}"#
    try old.receive(late)
    #expect(old.answer.isEmpty)
    old.confirmed()
    #expect(old.phase == .cancelled)
    var next = Turn(id: 41, question: "안녕")
    try next.receive(late)
    try next.receive(#"{"turn":41,"seq":1,"type":"delta","text":"강의에서 어떤 "}"#)
    #expect(next.answer == "강의에서 어떤 ")
}
