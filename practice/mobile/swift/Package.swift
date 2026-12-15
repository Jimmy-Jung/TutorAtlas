// swift-tools-version: 6.0
// JunyoungJung · 2026-12-15

import PackageDescription

let package = Package(
    name: "SwiftTutor",
    platforms: [.macOS(.v14), .iOS(.v17)],
    targets: [
        .target(name: "Tutor"),
        .testTarget(name: "TutorTests", dependencies: ["Tutor"])
    ]
)
