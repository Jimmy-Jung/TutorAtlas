// JunyoungJung · 2026-12-15

import XCTest

// README의 느린 V4 서버를 먼저 실행한다. 버튼을 누르는 동안에도 서버는 전송을 계속한다.
@MainActor
final class TutorScreenTests: XCTestCase {
    func testLessonReconnectAndStop() {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launch()
        let send = app.buttons["send"]
        let answer = app.staticTexts["answer"]
        XCTAssertTrue(send.waitForExistence(timeout: 20))
        capture("01-home")
        send.tap()
        XCTAssertTrue(answer.waitForExistence(timeout: 15))
        capture("02-first")
        app.buttons["lesson"].tap()
        XCTAssertTrue(app.buttons["back"].waitForExistence(timeout: 10))
        capture("03-lesson")
        app.buttons["back"].tap()
        XCTAssertTrue(app.buttons["cut"].waitForExistence(timeout: 10))
        app.buttons["cut"].tap()
        XCTAssertTrue(app.buttons["resume"].waitForExistence(timeout: 10))
        capture("04-offline")
        app.buttons["resume"].tap()
        XCTAssertTrue(send.waitForExistence(timeout: 30))
        XCTAssertEqual(answer.label, "교재 42쪽을 보면 뿌리는 물과 무기 양분을 흡수하고, 잎은 빛을 이용해 유기물을 만들어요. 두 곳에서 말하는 양분은 어떻게 다를까요?")
        XCTAssertTrue(app.staticTexts["답변 완료"].exists)
        XCTAssertTrue(app.staticTexts["식물의 하루 · 교재 42쪽"].exists)
        capture("05-done")

        app.buttons["example"].tap()
        send.tap()
        XCTAssertTrue(answer.waitForExistence(timeout: 15))
        app.buttons["stop"].tap()
        XCTAssertTrue(app.staticTexts["표시 중지 · 서버 취소 확인"].waitForExistence(timeout: 15))
        capture("06-stopped")
        app.buttons["hello"].tap()
        send.tap()
        XCTAssertTrue(app.staticTexts["답변 완료"].waitForExistence(timeout: 20))
        XCTAssertEqual(answer.label, "강의에서 어떤 과정이 궁금한가요?")
        XCTAssertFalse(app.staticTexts["식물의 하루 · 교재 42쪽"].exists)
        capture("07-next")
    }

    private func capture(_ name: String) {
        let png = XCUIScreen.main.screenshot().pngRepresentation
        let attachment = XCTAttachment(data: png, uniformTypeIdentifier: "public.png")
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }
}
