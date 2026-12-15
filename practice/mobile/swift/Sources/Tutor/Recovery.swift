// JunyoungJung · 2026-12-15

#if !STARTER
extension Turn {
    func action(for event: Event) -> Action {
        // 먼저 현재 턴인지 확인해야 이전 턴의 큰 순번이 복구를 일으키지 않는다.
        guard event.turn == id, phase == .receiving else { return .ignore }
        if event.seq <= seq { return .ignore }
        if event.seq != seq + 1 { return .reconnect }
        return .display
    }
}
#endif
