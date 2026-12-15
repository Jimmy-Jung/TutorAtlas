// JunyoungJung · 2026-12-15

import Foundation
import Observation

@MainActor @Observable
final class TutorSession {
    private(set) var turn: Turn?
    private(set) var interrupted = false
    private let server = V4()
    private var submitted = false
    @ObservationIgnored private var work: Task<Void, Never>?

    var canSend: Bool {
        turn == nil || turn?.phase == .completed || turn?.phase == .cancelled
    }

    func send(_ input: String) {
        let question = input.trimmingCharacters(in: .whitespacesAndNewlines)
        guard canSend, !question.isEmpty else { return }
        turn = Turn(id: Int.random(in: 1...9_007_199_254_740_991), question: question)
        submitted = false
        resume()
    }

    func stop() {
        guard turn?.phase == .receiving else { return }
        turn?.stop()
        // POST 응답 전이면 등록이 끝나는 즉시 0번으로 취소한다.
        if !submitted && work != nil { return }
        work?.cancel()
        work = nil
        resume()
    }

    func disconnect() {
        guard turn?.phase == .receiving else { return }
        leave()
        interrupted = true
    }

    func leave() {
        guard turn?.phase == .receiving else { return }
        work?.cancel()
        work = nil
    }

    func resume() {
        guard !canSend, work == nil else { return }
        interrupted = false
        work = Task {
            do {
                try await deliver()
            } catch {
                if !Task.isCancelled { interrupted = true }
            }
            if !Task.isCancelled { work = nil }
        }
    }

    func wait() async { await work?.value }

    private func deliver() async throws {
        try Task.checkCancellation()
        guard let initial = turn else { return }
        if !submitted {
            try await server.submit(initial)
            try Task.checkCancellation()
            submitted = true
        }

        // 같은 순번에서 계속 실패할 때는 자동 재연결을 멈추고 사용자에게 알린다.
        var lastGap: Int?
        while let current = turn, current.phase == .receiving {
            let bytes = try await server.events(current)
            defer { bytes.task.cancel() }
            var gap = false
            for try await line in bytes.lines {
                try Task.checkCancellation()
                if try turn?.receive(line) == .reconnect {
                    guard lastGap != turn?.seq else { throw URLError(.cannotParseResponse) }
                    lastGap = turn?.seq
                    gap = true
                    break
                }
                if turn?.phase == .confirming { break }
            }
            try Task.checkCancellation()
            if turn?.phase == .receiving && !gap {
                throw URLError(.networkConnectionLost)
            }
        }

        if let current = turn, current.phase == .confirming || current.phase == .cancelling {
            try await server.finish(current)
            try Task.checkCancellation()
            turn?.confirmed()
        }
    }
}
