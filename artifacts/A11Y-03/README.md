# A11Y-03 · Local VoiceOver attempt

Issue #335. Baseline 399fd37 (main after A11Y-02). Outcome **blocked**. No speech output or human usability validation was verified.

## Attempt

VoiceOver was not running before the attempt. Started the system VoiceOver application, a Vite server bound to 127.0.0.1:4199 and a separate Chrome instance with a fresh temporary user-data directory. No existing browser profile was used. Queried the VoiceOver AppleScript dictionary's last-phrase content:

`osascript -e 'tell application "VoiceOver" to get content of last phrase'`

The query returned `VoiceOver got an error: AppleEvent timed out. (-1712)`. The reason for the timeout was not established. No phrase was captured, and keyboard navigation, feedback and continuation could not be verified through VoiceOver. Browser keyboard focus tests in A11Y-02 remain separate automated evidence.

## Cleanup and limits

The test shell's cleanup trap terminated the specific test Chrome, Vite and VoiceOver processes. A subsequent independent check found VoiceOver Quickstart PID 78002, started at 11:18:13 during the attempt. The initial process check had found no VoiceOver processes. This separately launched splash process was terminated after its command and start time were checked. A final process check found no VoiceOver, test Chrome or Vite processes remaining. No preferences were changed. A subsequent authorized attempt needs a working VoiceOver automation or observed speech channel and a local operator if macOS prompts for permissions. This attempt does not satisfy QA-01's assistive-technology verification.
