# Illustrated learning route

Issue [#293](https://github.com/benyue1978/fun-withus-bm-boleh/issues/293).

## Direction

The first screen introduces a playable Malay learning route for adult English-reading learners. The current lesson, its story, the next action and actual progress remain visible. The illustration evokes a walk through a town without claiming a specific location or representing a real route. All text and progress remain live HTML.

| Study | Composition | Strength | Risk |
| --- | --- | --- | --- |
| [Street atlas](vis-01/street-atlas.svg) | Layered shophouse street and a route mark | Place, movement and a clear mission | Fine details need a simplified mobile rendering |
| [Field notebook](vis-01/field-notebook.svg) | Overlapping annotated paper and a drawn route | Clear reading hierarchy | Can resemble a document editor |
| [Signal board](vis-01/signal-board.svg) | Bold station panels and connected signals | Strong state recognition | Can resemble a transit utility |

Choose Street atlas for the lesson entry. Keep the live route and navigation from the existing design system. Avoid scores, timers and artificial locks. Use the same composition at every lesson with live title, ordinal and progress.

## Implementation

The original SVG uses ink #12363D, deep teal #164852, pale mint #A6CDBB, paper #F8E8BD, ochre #F2C44F and coral #C85C43. Existing display and body fonts remain local. Desktop places the mission copy beside the scene in a 1.15:1 split. Narrow layouts place the full-width scene above the copy. The image is decorative and carries no essential information.

The current, complete and unavailable stops retain their text labels. First use, resumed work, revised content, completion and offline recovery use the same visual hierarchy. Buttons retain keyboard focus and reduced-motion support. A scene is always decorative and cannot imply a completed lesson.

The visual studies are portable SVG files. Browser captures and review evidence live in `artifacts/VIS-01/`. The design requires no Figma subscription.
