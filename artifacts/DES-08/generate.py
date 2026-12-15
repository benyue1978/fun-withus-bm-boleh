"""Generate editable portable correction studies. Requires Pillow and the pinned repository fonts."""
from pathlib import Path
from html import escape
import xml.etree.ElementTree as ET
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / "2026-12-15"
INK, BG, SURFACE, ROUTE, SUN = "#112F37", "#EFF7F4", "#FFFDF3", "#246C79", "#F3C94D"
items = []


def rect(x, y, w, h, fill=SURFACE, stroke="none", radius=12):
    items.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{fill}" stroke="{stroke}"/>')


def text(x, y, value, size=17, color=INK, weight=400, display=False):
    family = "Barlow Condensed" if display else "Karla"
    items.append(f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" font-weight="{weight}" fill="{color}">{escape(value)}</text>')


def lines(x, y, values, step, **kw):
    for i, value in enumerate(values):
        text(x, y + i * step, value, **kw)


def line(x1, y1, x2, y2, color=ROUTE):
    items.append(f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{color}" stroke-width="2" fill="none"/>')


def circle(x, y, r, fill, stroke=ROUTE):
    items.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="2"/>')


def mobile(w=390, h=844, brand=True):
    global items
    items = []
    rect(0, 0, w, h, BG, radius=0)
    if brand:
        text(20 if w == 390 else 24, 35, "BM Boleh", 18, weight=700, display=True)


def nav(active):
    line(20, 770, 370, 770, SURFACE)
    for x, label in zip((36, 130, 221, 317), ("Today", "Route", "Review", "Pocket")):
        text(x, 800, label, 14, ROUTE if label == active else INK, 700 if label == active else 400)
        if label == active:
            circle(x + 17, 811, 4, ROUTE)


def button(x, y, w, label, primary=False, disabled=False):
    fill = "#D8E1DE" if disabled else SUN if primary else SURFACE
    color = "#465B60" if disabled else INK if primary else ROUTE
    rect(x, y, w, 52, fill, "#A9B9B6" if disabled else "none" if primary else ROUTE)
    items.append(f'<text x="{x + w / 2}" y="{y + 33}" text-anchor="middle" font-family="Karla" font-size="17" font-weight="700" fill="{color}">{escape(label)}</text>')


def save(name, w, h):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">\n' + "\n".join(items) + "\n</svg>\n"
    (OUT / (name + ".svg")).write_text(svg, encoding="utf-8")


def pre_release(name, explanation):
    mobile()
    if explanation:
        lines(20, 120, ["A route you can follow at", "your pace."], 40, size=36, weight=700, display=True)
        lines(20, 190, ["Each stop connects a real place, one", "small language choice, its explanation, and a", "story. Older stops remain available after", "launch."], 22, size=17)
        rect(20, 292, 350, 206, radius=16)
        text(40, 321, "FIRST STOP · 1 FEB 2027 · 00:00 MYT", 12, ROUTE, 700)
        line(60, 385, 328, 385)
        for x, r in ((60, 10), (210, 20), (328, 10)):
            circle(x, 385, r, SUN if x == 210 else BG)
        text(40, 462, "Until launch, the route has no playable puzzle.", 15)
        button(24, 685, 342, "Back to start")
    else:
        lines(20, 111, ["A new route is on the", "way."], 40, size=36, weight=700, display=True)
        text(20, 188, "First stop opens 1 Feb 2027 · 00:00 MYT.", 17, ROUTE, 700)
        lines(20, 220, ["Follow everyday Malay through food, travel,", "work, and the moments in between. The first", "stop will be ready at the date above."], 22)
        rect(20, 290, 350, 240, radius=16)
        text(40, 316, "THE ROUTE", 12, ROUTE, 700)
        line(69, 389, 329, 389)
        for x, r in ((69, 14), (214, 23), (329, 14)):
            circle(x, 389, r, SUN if x == 214 else BG)
        text(40, 437, "First stop", 15, weight=700)
        text(157, 437, "Day 01 · 1 Feb", 15, weight=700)
        text(284, 437, "More places", 14, ROUTE)
        text(40, 489, "No puzzle is available before the release time.", 15)
        button(24, 685, 342, "See how the route works")
    nav("Route")
    save(name, 390, 844)


def hint(name, n):
    mobile()
    text(24, 55, "Day 08 · Step 1 of 5", 13, ROUTE, 700)
    text(24, 93, "Kopitiam counter", 22, weight=700, display=True)
    lines(24, 130, ["Which reply tells the server", "you want the drink packed", "to go?"], 31, size=28, weight=700)
    rect(24, 202, 342, 66)
    text(40, 221, f"HINT {n} OF 2", 12, ROUTE, 700)
    lines(40, 242, ["Think about whether you will have it here or take", "it away."] if n == 1 else ["The target word is also used for wrapping or", "packing."], 18, size=15)
    for i, (letter, value) in enumerate(zip("ABC", ("Bungkus, ya.", "Makan sini.", "Kurang manis."))):
        y = 282 + i * 68
        rect(24, y, 342, 60, SURFACE, ROUTE)
        text(40, y + 36, letter, 15, ROUTE, 700)
        text(64, y + 36, value)
    text(24, 506, "Reveal a little more" if n == 1 else "No more hints for this step.", 15, ROUTE, 700)
    text(24, 637, "Choose an answer to continue.", 15, INK)
    button(24, 650, 342, "Check answer", disabled=True)
    nav("Today")
    save(name, 390, 844)


def completion():
    mobile()
    text(24, 69, "DAY 08 · EDITION COMPLETE", 13, ROUTE, 700)
    text(24, 126, "Five stops. One story.", 36, weight=700, display=True)
    rect(24, 154, 342, 180, radius=16)
    text(42, 187, "5 OF 5 PRACTICE STOPS", 12, ROUTE, 700)
    line(42, 211, 342, 211)
    text(42, 252, "Spark opened · bungkus saved", 17, weight=700)
    lines(42, 280, ["You met the word in a counter scene and a", "short story. It returns tomorrow in a new", "situation."], 19, size=15)
    rect(24, 360, 342, 67, BG, ROUTE)
    text(40, 383, "NEXT REVIEW", 12, ROUTE, 700)
    text(40, 409, "9 Feb 2027 · 05:00 MYT", 17, weight=700)
    button(24, 626, 342, "Back to today", primary=True)
    button(24, 692, 342, "View route")
    nav("Today")
    save("43-558", 390, 844)


def desktop(review):
    global items
    items = []
    rect(0, 0, 1440, 900, BG, radius=0)
    text(40, 55, "BM Boleh", 22, weight=700, display=True)
    for x, label in zip((1080, 1160, 1240, 1330), ("Today", "Route", "Review", "Pocket")):
        text(x, 53, label, 16, ROUTE if label == ("Review" if review else "Today") else INK, 700)
    text(40, 134, "Review due" if review else "Monday · 8 Feb 2027", 15, ROUTE, 700)
    text(40, 194, "A word in a new setting" if review else "A drink for the road", 44, weight=700, display=True)
    text(40, 222, "Tuesday · 9 Feb 2027 · 05:00 MYT · Day 09 / 30" if review else "Day 08 / 30 · Food & Markets · Kopitiam")
    if review:
        rect(40, 260, 690, 430, radius=16)
        text(72, 300, "Position 1 of 5 · 5 due", 15, ROUTE, 700)
        line(72, 318, 692, 318)
        text(72, 357, "Day 08 · 8 Feb 2027 · transfer practice", 15, ROUTE, 700)
        lines(72, 400, ["At a snack stall, you want to take a kuih with you for the", "bus. What would you say?"], 27, size=24, weight=700)
        text(72, 462, "Choose one reply.", 15, INK)
        for y, value in ((482, "A     Bungkus, ya."), (550, "B     Makan sini.")):
            rect(72, y, 620, 60, SURFACE, ROUTE)
            text(88, y + 36, value)
        rect(72, 626, 620, 52, "#D8E1DE", "#A9B9B6")
        text(326, 659, "Check answer", 17, "#465B60", 700)
        text(812, 300, "WHY THIS IS DUE", 12, ROUTE, 700)
        lines(812, 337, ["You saved this target after Day 08. Today’s transfer", "prompt uses a different place and purpose."], 22)
        text(812, 420, "Four prompts follow this one.", 17, weight=700)
        button(780, 548, 510, "Defer today")
    else:
        rect(40, 258, 700, 156, radius=16)
        line(121, 323, 659, 323)
        for x, r in ((121, 10), (396, 22), (659, 10)):
            circle(x, 323, r, SUN if x == 396 else BG)
        text(86, 362, "DAY 07", 13, ROUTE, 700)
        text(300, 362, "DAY 08 · FOOD & MARKETS", 13, weight=700)
        text(629, 362, "DAY 09", 13, ROUTE, 700)
        rect(40, 464, 700, 116, BG, ROUTE)
        text(70, 506, "No reviews due", 19, weight=700)
        text(70, 534, "Day 08 transfer practice · next due 9 Feb 2027 at 05:00 MYT", 15, ROUTE)
        rect(780, 258, 510, 330, radius=16)
        text(820, 298, "TODAY’S MISSION", 12, ROUTE, 700)
        text(820, 349, "At the kopitiam counter", 32, weight=700, display=True)
        lines(820, 382, ["Order a drink to take away. Choose the reply that gets", "it packed for the journey."], 22)
        text(820, 452, "5 quick language choices · then a linked story", 15, ROUTE)
        button(820, 497, 430, "Start today’s route", primary=True)
        text(40, 696, "One route. One useful next move. No dashboard metrics.")
    save("44-541" if review else "44-516", 1440, 900)


def render(svg):
    """Render the SVG subset used above with pinned fonts at 2x, then downsample."""
    root = ET.parse(svg).getroot()
    scale = 2
    w, h = int(root.attrib["width"]), int(root.attrib["height"])
    image = Image.new("RGB", (w * scale, h * scale), BG)
    draw = ImageDraw.Draw(image)
    for el in root:
        a = el.attrib
        tag = el.tag.rsplit("}", 1)[-1]
        num = lambda k: float(a[k]) * scale
        if tag == "rect":
            x, y, width, height = (num(k) for k in ("x", "y", "width", "height"))
            stroke = a.get("stroke", "none")
            draw.rounded_rectangle((x, y, x + width, y + height), radius=num("rx"),
                                   fill=a["fill"], outline=None if stroke == "none" else stroke, width=scale)
        elif tag == "circle":
            x, y, r = (num(k) for k in ("cx", "cy", "r"))
            draw.ellipse((x-r, y-r, x+r, y+r), fill=a["fill"], outline=a["stroke"], width=2*scale)
        elif tag == "path":
            import re
            x1, y1, x2, y2 = map(float, re.findall(r"[\d.]+", a["d"]))
            draw.line((x1*scale, y1*scale, x2*scale, y2*scale), fill=a["stroke"], width=2*scale)
        elif tag == "text":
            weight = int(a["font-weight"])
            if a["font-family"] == "Barlow Condensed":
                path = ROOT / "public/fonts/barlowcondensed/BarlowCondensed-Bold.ttf"
            else:
                path = ROOT / "public/fonts/karla/Karla[wght].ttf"
            font = ImageFont.truetype(str(path), round(num("font-size")))
            if a["font-family"] == "Karla":
                font.set_variation_by_axes([weight])
            anchor = "ms" if a.get("text-anchor") == "middle" else "ls"
            draw.text((num("x"), num("y")), el.text or "", font=font, fill=a["fill"], anchor=anchor)
        else:
            raise ValueError(f"Unsupported SVG element {tag}")
    image.resize((w, h), Image.Resampling.LANCZOS).save(svg.with_suffix(".png"))


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    pre_release("41-119", False)
    pre_release("49-570", True)
    hint("42-236", 1)
    hint("42-269", 2)
    completion()
    desktop(False)
    desktop(True)
    for svg in sorted(OUT.glob("*.svg")):
        render(svg)
