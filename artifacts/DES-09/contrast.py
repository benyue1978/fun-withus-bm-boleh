"""WCAG relative luminance ratios for the CSS colors used in this study."""
import json
from pathlib import Path


def luminance(color):
    values = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    linear = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in values]
    return sum(v * weight for v, weight in zip(linear, (0.2126, 0.7152, 0.0722)))


pairs = [
    ("Body text on page", "#112f37", "#eff7f4", 4.5),
    ("Text on card and secondary button", "#112f37", "#fffdf3", 4.5),
    ("Card label and border", "#246c79", "#fffdf3", 4.5),
    ("Status border on page", "#246c79", "#eff7f4", 3),
    ("Navigation text", "#fffdf3", "#112f37", 4.5),
    ("Active navigation text and underline", "#f3c94d", "#112f37", 4.5),
    ("Primary button text", "#112f37", "#f3c94d", 4.5),
    ("Button border and focus on page", "#246c79", "#eff7f4", 3),
    ("Disabled button text, exempt", "#465b60", "#d8e1de", None),
]
results = []
for name, foreground, background, minimum in pairs:
    a, b = sorted((luminance(foreground), luminance(background)))
    ratio = (b + 0.05) / (a + 0.05)
    if minimum is not None:
        assert ratio >= minimum, (name, ratio, minimum)
    results.append(dict(state=name, foreground=foreground, background=background,
                        ratio=ratio, minimum=minimum))
Path(__file__).with_name("contrast.json").write_text(json.dumps(results, indent=2) + "\n")
