// JunyoungJung · 2026-12-15

import Foundation

struct Event: Decodable {
    enum Kind: String, Decodable { case progress, delta, done }
    struct Citation: Decodable { let page: Int }

    let turn: Int
    let seq: Int
    let type: Kind
    let tool: String?
    let text: String?
    let citations: [Citation]?
}

struct Turn {
    enum Phase { case receiving, confirming, completed, cancelling, cancelled }

    let id: Int
    let question: String
    private(set) var phase = Phase.receiving
    private(set) var seq = 0
    private(set) var progress = "응답 대기"
    private(set) var answer = ""
    private(set) var pages: [Int] = []

    enum Action { case display, ignore, reconnect }

    @discardableResult
    mutating func receive(_ line: String) throws -> Action {
        let event = try JSONDecoder().decode(Event.self, from: Data(line.utf8))
        let action = action(for: event)
        guard action == .display else { return action }
        switch event.type {
        case .progress:
            progress = event.tool == "caption" ? "자막 조회" : "교재 검색"
        case .delta:
            guard let text = event.text else { throw URLError(.cannotParseResponse) }
            answer += text
            progress = "답변 수신 중"
        case .done:
            guard let citations = event.citations else { throw URLError(.cannotParseResponse) }
            pages = citations.map(\.page)
            phase = .confirming
        }
        seq = event.seq
        return .display
    }

    mutating func stop() {
        if phase == .receiving { phase = .cancelling }
    }

    mutating func confirmed() {
        if phase == .cancelling { phase = .cancelled }
        if phase == .confirming { phase = .completed }
    }
}
