"""Import a Figma editor bulk PNG export using the pinned handoff frame IDs.

Usage: python3 artifacts/DES-03/import-figma-export.py /path/to/export.zip
Only numbered frames 13–42 are read; archive paths are never extracted.
"""
import hashlib
import json
import re
import struct
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PACKET = ROOT / 'artifacts' / 'DES-03'
HANDOFF = ROOT / 'docs' / 'design' / 'FIGMA_HANDOFF.md'
DEST = PACKET / '2026-12-15'


def main():
    if len(sys.argv) != 2:
        raise SystemExit('Pass the Figma editor export ZIP path')
    frames = {}
    for line in HANDOFF.read_text(encoding="utf-8").splitlines():
        match = re.match(r'\| (\d{2}) \| (.*?) \| \[`(\d+:\d+)`\]', line)
        if match:
            number, title, node = match.groups()
            frames[int(number)] = (title, node)
    records = {}
    with zipfile.ZipFile(sys.argv[1]) as archive:
        for item in archive.infolist():
            match = re.match(r'(\d{2}) ', item.filename.rsplit('/', 1)[-1])
            if not match or not item.filename.lower().endswith('.png'):
                continue
            number = int(match.group(1))
            if number not in range(13, 43):
                continue
            if number in records or number not in frames:
                raise ValueError(f'duplicate or unmapped frame {number}')
            data = archive.read(item)
            if data[:8] != b'\x89PNG\r\n\x1a\n' or data[12:16] != b'IHDR':
                raise ValueError(f'not a PNG: {number}')
            width, height = struct.unpack('>II', data[16:24])
            title, node = frames[number]
            records[number] = (data, {'frame': f'{number:02}', 'title': title,
                'node': node, 'file': f'{node.replace(":", "-")}.png',
                'width': width, 'height': height, 'sha256': hashlib.sha256(data).hexdigest()})
    if set(records) != set(range(13, 43)):
        raise ValueError(f'missing frames: {sorted(set(range(13, 43)) - set(records))}')
    DEST.mkdir(exist_ok=True)
    for data, record in records.values():
        (DEST / record['file']).write_bytes(data)
    manifest = {'exportDate': '2026-12-15', 'method': 'Figma editor bulk PNG export, 1x',
        'fileKey': 'cwUY3KdHl2cvPVztpe6Vu7', 'pageId': '35:119',
        'frames': [records[n][1] for n in sorted(records)]}
    (PACKET / 'editor-export-manifest.json').write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + '\n', encoding="utf-8")
    print(f'Imported {len(records)} numbered PNGs; wrote editor-export-manifest.json')


if __name__ == '__main__':
    main()
