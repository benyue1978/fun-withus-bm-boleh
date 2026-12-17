# Learning entry design

## Audience and task

A new English-speaking learner should recognize the Malay learning game, start the first lesson and understand how reading and review fit together. Returning learners should immediately resume their current lesson.

## Directions

### Woven route

```
Learning path
+---------------------------+------------------+
| Lesson 01                 | geometric weave  |
| Story title               |                  |
| Start lesson              |                  |
+---------------------------+------------------+
| Next lessons              | Due review       |
+---------------------------+------------------+
```

Dark teal, warm gold and pale mint establish a distinctive game surface. Angular woven geometry takes inspiration from textile weaving without reproducing a particular motif. The current lesson is the strongest visual element.

### Reading desk

```
Learning path
+------------------+---------------------------+
| Story index      | Open lesson               |
| Lesson sequence  | Reading preview           |
+------------------+---------------------------+
| Review queue                                 |
+----------------------------------------------+
```

The reading desk favors editorial typography and a compact index. It gives reading more prominence, but makes the first action less immediate on small screens.

## Decision

Use Woven route for the first action. Keep the story title and the learning sequence visible, and move the review panel below the current lesson on narrow screens. The pattern is decorative and has no effect on navigation. The reading desk remains a possible direction for the story explorer.

## Tokens and behavior

- Ink #112F37, canvas #EFF7F4, surface #FFFDF3, route #246C79, gold #F3C94D, dark weave #164852.
- Barlow Condensed for display, Karla for reading and controls. Text is left aligned.
- At 768px the hero and supporting panels can expand into columns. At smaller widths they stack.
- Start, resume, new-version and story actions follow the actual progress state. No estimated durations or invented rewards.
- Keyboard focus remains visible. Decorative SVG is hidden from assistive technology. Reduced motion is respected.

The [Reading desk visual proposal](ux-01-reading-desk.svg) illustrates the alternative at desktop width. Its lesson index would stack below the current story on mobile. The implemented Woven route is shown in [responsive captures](../../artifacts/UX-01/captures/).
