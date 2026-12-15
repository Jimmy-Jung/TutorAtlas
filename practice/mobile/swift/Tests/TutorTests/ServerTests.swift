// JunyoungJung · 2026-12-15

import Foundation
import Testing
@testable import Tutor

@Suite(.enabled(if: ProcessInfo.processInfo.environment["V4_LIVE"] == "1"))
@MainActor struct ServerTests {
    private let question = "방금 그 과정을 교재와 함께 설명해 줘."

    @Test func 복귀하면_같은_턴에서_서버와_일치하는_답변을_완성한다() async throws {
        let session = TutorSession()
        session.send(question)
        let id = try #require(session.turn?.id)
        try await waitForPiece(session)
        session.leave()
        let paused = session.turn?.answer
        #expect(paused?.isEmpty == false)
        session.resume()
        await session.wait()
        let result = try #require(session.turn)
        #expect(result.id == id)
        #expect(result.phase == .completed)
        #expect(result.pages == [42])
        #expect(result.answer == "교재 42쪽을 보면 뿌리는 물과 무기 양분을 흡수하고, 잎은 빛을 이용해 유기물을 만들어요. 두 곳에서 말하는 양분은 어떻게 다를까요?")
    }

    @Test(arguments: [true, false])
    func 표시_중지는_서버_취소_확인을_기다린다(immediate: Bool) async throws {
        let session = TutorSession()
        session.send(question)
        if !immediate { try await waitForPiece(session) }
        let oldID = session.turn?.id
        let displayed = session.turn?.answer
        session.stop()
        session.leave()
        session.resume()
        session.send("안녕")
        #expect(session.turn?.id == oldID)
        #expect(session.turn?.phase == .cancelling)
        await session.wait()
        #expect(session.turn?.phase == .cancelled)
        #expect(session.turn?.answer == displayed)
        session.send("안녕")
        await session.wait()
        #expect(session.turn?.phase == .completed)
        #expect(session.turn?.answer == "강의에서 어떤 과정이 궁금한가요?")
        #expect(session.turn?.pages == [])
    }

    private func waitForPiece(_ session: TutorSession) async throws {
        let deadline = ContinuousClock.now + .seconds(5)
        while session.turn?.answer.isEmpty == true && ContinuousClock.now < deadline {
            try await Task.sleep(for: .milliseconds(20))
        }
        try #require(session.turn?.phase == .receiving)
    }
}
