// JunyoungJung · 2026-12-15

import Foundation

struct V4 {
    private let base = "http://127.0.0.1:18040/turns"

    func submit(_ turn: Turn) async throws {
        struct Question: Encodable { let attempt_id: Int; let question: String }
        var request = URLRequest(url: URL(string: base)!, timeoutInterval: 10)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONEncoder().encode(Question(attempt_id: turn.id, question: turn.question))
        // 서버가 이미 만든 전체 answer를 화면에 먼저 노출하지 않는다.
        let (_, response) = try await URLSession.shared.data(for: request)
        try check(response)
    }

    func events(_ turn: Turn) async throws -> URLSession.AsyncBytes {
        let url = URL(string: "\(base)/\(turn.id)/events?after=\(turn.seq)")!
        let (bytes, response) = try await URLSession.shared.bytes(for:
            URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 10))
        try check(response)
        return bytes
    }

    func finish(_ turn: Turn) async throws {
        struct Receipt: Decodable { let state: String; let seq: Int; let text: String }
        let cancelling = turn.phase == .cancelling
        let path = cancelling ? "cancel" : "complete"
        let url = URL(string: "\(base)/\(turn.id)/\(path)?seq=\(turn.seq)")!
        var request = URLRequest(url: url, timeoutInterval: 10)
        request.httpMethod = "POST"
        let (data, response) = try await URLSession.shared.data(for: request)
        try check(response)
        let receipt = try JSONDecoder().decode(Receipt.self, from: data)
        guard receipt.state == (cancelling ? "cancelled" : "completed"),
              receipt.seq == turn.seq, receipt.text == turn.answer else {
            throw URLError(.cannotParseResponse)
        }
    }

    private func check(_ response: URLResponse) throws {
        guard (response as? HTTPURLResponse)?.statusCode == 200 else {
            throw URLError(.badServerResponse)
        }
    }
}
