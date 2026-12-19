import Cocoa
import ApplicationServices
import Foundation

func attribute(_ element: AXUIElement, _ key: String) -> CFTypeRef? {
    var value: CFTypeRef?
    return AXUIElementCopyAttributeValue(element, key as CFString, &value) == .success ? value : nil
}
func stringAttribute(_ element: AXUIElement, _ key: String) -> String {
    attribute(element, key) as? String ?? ""
}
guard CommandLine.arguments.count == 2, let pid = Int32(CommandLine.arguments[1]) else {
    fputs("Expected Chrome process ID\n", stderr)
    exit(2)
}
guard AXIsProcessTrusted() else {
    fputs("Native accessibility permission unavailable\n", stderr)
    exit(2)
}
let app = AXUIElementCreateApplication(pid)
func find(_ role: String, _ title: String? = nil, focused: Bool = false) -> AXUIElement? {
    var visited = 0
    func walk(_ element: AXUIElement, _ depth: Int) -> AXUIElement? {
        guard depth < 35, visited < 5000 else { return nil }
        visited += 1
        if stringAttribute(element, kAXRoleAttribute) == role,
           title == nil || stringAttribute(element, kAXTitleAttribute) == title,
           !focused || (attribute(element, kAXFocusedAttribute) as? Bool) == true {
            return element
        }
        for child in attribute(element, kAXChildrenAttribute) as? [AXUIElement] ?? [] {
            if let result = walk(child, depth + 1) { return result }
        }
        return nil
    }
    return walk(app, 0)
}
func waitFor(_ role: String, _ title: String, focused: Bool = false) -> AXUIElement {
    for _ in 0..<100 {
        if let element = find(role, title, focused: focused) {
            if role != "AXButton" || (attribute(element, kAXEnabledAttribute) as? Bool) == true {
                return element
            }
        }
        Thread.sleep(forTimeInterval: 0.15)
    }
    fputs("Missing native element: \(role) \(title)\n", stderr)
    exit(1)
}
func press(_ role: String, _ title: String) {
    let element = waitFor(role, title)
    let result = AXUIElementPerformAction(element, kAXPressAction as CFString)
    guard result == .success else {
        fputs("Native press failed: \(title) \(result.rawValue)\n", stderr)
        exit(1)
    }
}
_ = waitFor("AXHeading", "Lesson 01")
press("AXButton", "Start lesson")
_ = waitFor("AXHeading", "Situation and register")
_ = waitFor("AXHeading", "Lesson theme")
press("AXRadioButton", "B. helo")
press("AXButton", "Check answer")
_ = waitFor("AXHeading", "That fits the situation", focused: true)
press("AXButton", "Continue")
_ = waitFor("AXHeading", "Say goodbye as you leave a neighbour’s home.")
_ = waitFor("AXHeading", "Lesson theme")
let result: [String: Any] = [
    "trusted": true,
    "checks": [
        "lessonHeading": true, "startButtonPress": true, "situationHeading": true,
        "radioPress": true, "checkButtonPress": true, "feedbackHeadingFocused": true,
        "continueButtonPress": true, "nextQuestionHeading": true, "lessonThemeHeading": true
    ],
    "limitations": [
        "Native AX tree and actions in isolated headed Chrome only.",
        "No VoiceOver speech, human screen-reader use, or full journey verification."
    ]
]
let data = try JSONSerialization.data(withJSONObject: result, options: [.sortedKeys])
print(String(decoding: data, as: UTF8.self))
