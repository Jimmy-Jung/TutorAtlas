// JunyoungJung · 2026-12-15

import SwiftUI

@main
struct SwiftTutorApp: App {
    var body: some Scene {
        WindowGroup { TutorScreen() }
    }
}

private let pine = Color(red: 0.01, green: 0.38, blue: 0.32)
private let paper = Color(red: 0.95, green: 0.97, blue: 0.96)
private let example = "방금 그 과정을 교재와 함께 설명해 줘."

private struct TutorScreen: View {
    @State private var session = TutorSession()
    @State private var draft = example
    @State private var reading = false
    @Environment(\.scenePhase) private var scenePhase
    @FocusState private var typing: Bool

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 22) {
                    LessonBanner()
                    if let turn = session.turn {
                        response(turn)
                    } else {
                        welcome
                    }
                }
                .frame(maxWidth: 560)
                .padding(20)
            }
            .scrollDismissesKeyboard(.interactively)
            .background(paper)
            .navigationTitle("광합성 튜터")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                Button("강의 보기", systemImage: "book") { reading = true }
                    .accessibilityIdentifier("lesson")
            }
            .safeAreaInset(edge: .bottom) { composer }
            .navigationDestination(isPresented: $reading) {
                LessonView { reading = false }
            }
            .onDisappear { session.leave() }
            .onAppear { session.resume() }
            .onChange(of: scenePhase) { _, phase in
                if phase == .background { session.leave() }
                if phase == .active && !reading { session.resume() }
            }
        }
        .tint(pine)
        .preferredColorScheme(.light)
    }

    private var welcome: some View {
        VStack(alignment: .leading, spacing: 12) {
            Label("가상 튜터와 함께", systemImage: "sparkles")
                .font(.subheadline.bold()).foregroundStyle(pine)
            Text("같은 양분을 말하는 걸까요?")
                .font(.title2.bold())
            Text("아래 질문을 보내 보세요. 강의 자막과 교재에서 단서를 찾는 동안 다른 화면에 다녀와도 답변을 이어서 받을 수 있어요.")
                .foregroundStyle(.secondary).lineSpacing(5)
            Button("강의 자막 읽기 →") { reading = true }
                .font(.headline).frame(minHeight: 44)
        }
        .padding(.horizontal, 4)
    }

    private func response(_ turn: Turn) -> some View {
        VStack(alignment: .leading, spacing: 14) {
            Text(turn.question).font(.title3.bold())
            VStack(alignment: .leading, spacing: 14) {
                Label(status(turn), systemImage: session.interrupted ? "wifi.slash" : "leaf.fill")
                    .font(.subheadline.bold()).foregroundStyle(pine)
                if !turn.answer.isEmpty {
                    Text(turn.answer).lineSpacing(6).textSelection(.enabled)
                        .accessibilityIdentifier("answer")
                }
                if turn.phase == .completed {
                    ForEach(turn.pages, id: \.self) { page in
                        Label("식물의 하루 · 교재 \(page)쪽", systemImage: "book.closed")
                            .font(.subheadline).foregroundStyle(pine)
                    }
                }
                Divider()
                Text("턴 \(String(turn.id))  ·  \(turn.seq)번까지 수신")
                    .font(.caption.monospacedDigit()).foregroundStyle(.secondary)
                if session.interrupted {
                    Text("Mac의 V4 서버(18040)를 확인한 뒤 다시 연결하세요.")
                        .font(.footnote).foregroundStyle(.secondary)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(18).background(.white, in: RoundedRectangle(cornerRadius: 20))
        }
    }

    private func status(_ turn: Turn) -> String {
        switch turn.phase {
        case .receiving: session.interrupted ? "연결 끊김" : turn.progress
        case .confirming: session.interrupted ? "완료 미확인" : "서버에 수신 확인 중"
        case .completed: "답변 완료"
        case .cancelling: session.interrupted ? "표시 중지 · 서버 취소 미확인" : "표시 중지 · 서버 확인 대기"
        case .cancelled: "표시 중지 · 서버 취소 확인"
        }
    }

    private var composer: some View {
        VStack(alignment: .leading, spacing: 12) {
            if session.canSend {
                HStack {
                    Button("교재 질문") { draft = example }.accessibilityIdentifier("example")
                    Button("안녕") { draft = "안녕" }.accessibilityIdentifier("hello")
                }
                .buttonStyle(.bordered).buttonBorderShape(.capsule)
                HStack(alignment: .bottom) {
                    TextField("궁금한 점을 적어 보세요", text: $draft, axis: .vertical)
                        .lineLimit(1...4).focused($typing).padding(12)
                    Button {
                        typing = false
                        session.send(draft)
                        draft = ""
                    } label: {
                        Image(systemName: "arrow.up").font(.title3.bold())
                            .frame(width: 44, height: 44)
                            .background(pine, in: Circle()).foregroundStyle(.white)
                    }
                    .disabled(draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                    .accessibilityLabel("질문 보내기").accessibilityIdentifier("send")
                }
                .padding(6).background(paper, in: RoundedRectangle(cornerRadius: 26))
            } else {
                HStack {
                    if session.interrupted {
                        Button(session.turn?.phase == .cancelling ? "취소 다시 요청" : "이어서 받기") {
                            session.resume()
                        }.buttonStyle(.borderedProminent).accessibilityIdentifier("resume")
                    } else if session.turn?.phase == .receiving {
                        Button("연결 끊기 실험") { session.disconnect() }
                            .accessibilityIdentifier("cut")
                    } else {
                        ProgressView("서버 확인 중")
                    }
                    Spacer()
                    if session.turn?.phase == .receiving {
                        Button("표시 중지", role: .destructive) { session.stop() }
                            .buttonStyle(.bordered).accessibilityIdentifier("stop")
                    }
                }
                .controlSize(.large)
            }
        }
        .frame(maxWidth: 560, alignment: .leading)
        .padding(.horizontal, 20).padding(.vertical, 14)
        .frame(maxWidth: .infinity).background(.white)
    }
}

private struct LessonBanner: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Label("식물의 하루   /   12:35", systemImage: "play.circle.fill")
                .font(.subheadline.weight(.semibold)).foregroundStyle(.white)
            Text("뿌리는 양분을 흡수하고\n잎은 양분을 만듭니다.")
                .font(.title2.bold()).lineSpacing(4)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(22).foregroundStyle(.white)
        .background(alignment: .bottomTrailing) {
            Image(systemName: "leaf.fill").resizable().scaledToFit()
                .frame(width: 132).foregroundStyle(.mint.opacity(0.2))
                .offset(x: 25, y: 18)
        }
        .background(pine.gradient)
        .clipShape(RoundedRectangle(cornerRadius: 24))
    }
}

private struct LessonView: View {
    let back: () -> Void

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                LessonBanner()
                Label("생각해 보기", systemImage: "lightbulb")
                    .font(.headline).foregroundStyle(pine)
                Text("뿌리가 흙에서 받아들이는 것과 잎이 빛을 이용해 만드는 것을 나누어 적어 보세요.")
                    .lineSpacing(6)
                Button("튜터로 돌아가기", action: back)
                    .buttonStyle(.borderedProminent).controlSize(.large)
                    .accessibilityIdentifier("back")
            }
            .frame(maxWidth: 560).padding(20)
        }
        .background(paper)
        .navigationTitle("강의 자막").navigationBarTitleDisplayMode(.inline)
    }
}
