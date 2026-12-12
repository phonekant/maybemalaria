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
# Embed one landscape rendition for the portable file.
html = html.replace(' data-small="earth-small.mp4" data-ultra="earth-4k.mp4"', '')
assets = {
    'Manrope.ttf': 'font/ttf',
    'mark.svg': 'image/svg+xml',
    'horizon.webp': 'image/webp',
    'horizon-mobile.webp': 'image/webp',
    'bricolage-grotesque-latin-wght-normal.woff2': 'font/woff2',
    'earth-mobile.mp4': 'video/mp4',
    'earth-medium.mp4': 'video/mp4',
}
for name, mime in assets.items():
    assert name in html, name
    html = html.replace(name, inline(name, mime))
Path('Preview.html').write_text(html)
