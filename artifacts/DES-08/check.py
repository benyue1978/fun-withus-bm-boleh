"""Check the portable packet's hashes, text geometry and scoped state labels."""
from datetime import datetime
from hashlib import sha256
from pathlib import Path
from zoneinfo import ZoneInfo
import json
import xml.etree.ElementTree as ET
from PIL import Image, ImageFont

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
DATE = HERE / "2026-12-15"


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def check():
    manifest = json.loads((HERE / "manifest.json").read_text(encoding="utf-8"))
    assert len(manifest["frames"]) == 7
    for entry in manifest["frames"]:
        node = entry["node"].replace(":", "-")
        before = ROOT / "artifacts/DES-03/2026-12-15" / (node + ".png")
        assert digest(before) == entry["beforeSha256"], node
        for ext in ("svg", "png"):
            assert digest(DATE / (node + "." + ext)) == entry[ext + "Sha256"], (node, ext)
        root = ET.parse(DATE / (node + ".svg")).getroot()
        w, h = int(root.get("width")), int(root.get("height"))
        assert [w, h] == entry["size"]
        with Image.open(DATE / (node + ".png")) as png:
            assert png.size == (w, h)
        boxes, labels = [], []
        for el in root:
            if not el.tag.endswith("text"):
                continue
            a = el.attrib
            display = a["font-family"] == "Barlow Condensed"
            font_path = ("public/fonts/barlowcondensed/BarlowCondensed-Bold.ttf" if display
                         else "public/fonts/karla/Karla[wght].ttf")
            font = ImageFont.truetype(str(ROOT / font_path), int(a["font-size"]))
            if not display:
                font.set_variation_by_axes([int(a["font-weight"])])
            x, y = float(a["x"]), float(a["y"])
            anchor = "ms" if a.get("text-anchor") == "middle" else "ls"
            l, t, r, b = font.getbbox(el.text, anchor=anchor)
            box = (x + l, y + t, x + r, y + b)
            assert 0 <= box[0] < box[2] <= w and 0 <= box[1] < box[3] <= h, (node, el.text, box)
            for old, label in boxes:
                assert not (box[0] < old[2] and old[0] < box[2] and box[1] < old[3] and old[1] < box[3]), (node, label, el.text)
            boxes.append((box, el.text))
            labels.append(el.text)
        if node in ("41-119", "49-570"):
            assert "1 FEB 2027" in " ".join(labels).upper()
            assert "8 FEB 2027" not in " ".join(labels).upper()
        if node in ("42-236", "42-269"):
            assert "Choose an answer to continue." in labels and "Check answer" in labels
            button = next(el for el in root if el.tag.endswith("text") and el.text == "Check answer")
            assert button.get("fill") == "#465B60"
            assert any(el.tag.endswith("rect") and el.get("fill") == "#D8E1DE" for el in root)
        if node == "43-558":
            assert "View route" in labels and "Review now" not in labels
        if node.startswith("44-"):
            brand = next(box for box, label in boxes if label == "BM Boleh")
            nav = [box for box, label in boxes if label in ("Today", "Route", "Review", "Pocket")]
            assert len(nav) == 4 and all(brand[2] + 24 < box[0] for box in nav)
        print(f"{node}: hashes, dimensions, text bounds and scoped labels OK")
    launch = datetime(2027, 2, 1, tzinfo=ZoneInfo("Asia/Kuala_Lumpur"))
    assert launch.isoformat() == "2027-02-01T00:00:00+08:00"
    print("Pack-local release boundary OK")


if __name__ == "__main__":
    check()
