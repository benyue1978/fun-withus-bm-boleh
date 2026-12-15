"""Exercise the DES-03 importer with root and nested ZIP member names."""
import importlib.util
import json
import sys
import tempfile
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('figma_importer', HERE / 'import-figma-export.py')
importer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(importer)
manifest = json.loads((HERE / 'editor-export-manifest.json').read_text(encoding='utf-8'))

with tempfile.TemporaryDirectory() as temporary:
    root = Path(temporary)
    for layout in ('root', 'nested'):
        output = root / layout
        output.mkdir()
        archive_path = root / f'{layout}.zip'
        with zipfile.ZipFile(archive_path, 'w') as archive:
            for frame in manifest['frames']:
                name = f"{frame['frame']} Frame.png"
                if layout == 'nested':
                    name = f'export/page/{name}'
                archive.write(HERE / '2026-12-15' / frame['file'], name)
        importer.PACKET = output
        importer.DEST = output / 'images'
        sys.argv = ['importer', str(archive_path)]
        importer.main()
        actual = json.loads((output / 'editor-export-manifest.json').read_text(encoding='utf-8'))
        assert actual == manifest, f'{layout} manifest differs'
        for frame in manifest['frames']:
            assert (importer.DEST / frame['file']).read_bytes() == (HERE / '2026-12-15' / frame['file']).read_bytes()
        print(f'{layout}: 30 frames and manifest match')
