"""Assemble a single portable HTML preview from the local site."""
from base64 import b64encode
from pathlib import Path


def inline(name, mime):
    payload = b64encode(Path(name).read_bytes()).decode('ascii')
    return f'data:{mime};base64,{payload}'


html = Path('index.html').read_text()
scripts = []
for name in ('incidence.js', 'guidance.js', 'scene.js', 'script.js'):
    html = html.replace(f'<script defer src="{name}"></script>', '')
    scripts.append('<script>' + Path(name).read_text() + '</script>')
html = html.replace('</body>', '\n'.join(scripts) + '</body>')
html = html.replace('<link rel="stylesheet" href="styles.css">',
                    '<style>' + Path('styles.css').read_text() + '</style>')
html = html.replace('<link rel="preload" href="Manrope.ttf" as="font" type="font/ttf" crossorigin>', '')
assets = {
    'Manrope.ttf': 'font/ttf',
    'mark.svg': 'image/svg+xml',
    'earth-poster.jpg': 'image/jpeg',
    'earth-portrait.jpg': 'image/jpeg',
    'bricolage-grotesque-latin-wght-normal.woff2': 'font/woff2',
    'earth-portrait.mp4': 'video/mp4',
    'earth-4k.mp4': 'video/mp4',
}
for name, mime in assets.items():
    assert name in html, name
    html = html.replace(name, inline(name, mime))
Path('Preview.html').write_text(html)
