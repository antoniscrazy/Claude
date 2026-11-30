#!/usr/bin/env python3
"""Baut AppleOS.html: eine einzige Datei, die ohne Ordner/Server läuft.
Aufruf: python3 tools/build.py [--no-fonts]   (Ausgabe: dist/AppleOS.html)"""
import base64, mimetypes, os, re, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
nofonts = '--no-fonts' in sys.argv
def rd(p): return open(os.path.join(root, p), encoding='utf-8').read()
def uri(p):
    mt = mimetypes.guess_type(p)[0] or ('font/woff2' if p.endswith('woff2') else 'application/octet-stream')
    return f"data:{mt};base64," + base64.b64encode(open(os.path.join(root, p), 'rb').read()).decode()
def inline_assets(text, prefix):
    def sub(m):
        rel = m.group(1)
        path = os.path.normpath(os.path.join(prefix, rel))
        if nofonts and path.startswith('assets/fonts'): return 'about:blank'
        return uri(path) if os.path.exists(os.path.join(root, path)) else m.group(0)
    return re.sub(r"(?:\.\./)?(assets/[A-Za-z0-9_./-]+\.(?:png|jpg|jpeg|woff2|svg))", lambda m: sub(m) if True else m.group(0), text)
html = rd('index.html')
css = inline_assets(rd('css/os.css').replace('../assets/', 'assets/'), '')
html = html.replace('<link rel="stylesheet" href="css/os.css">', f'<style>{css}</style>')
def script(m):
    js = rd(m.group(1)); js = inline_assets(js, '')
    return f'<script>{js}</script>'
html = re.sub(r'<script src="([^"]+)"></script>', script, html)
os.makedirs(os.path.join(root, 'dist'), exist_ok=True)
out = os.path.join(root, 'dist', 'AppleOS-lite.html' if nofonts else 'AppleOS.html')
open(out, 'w', encoding='utf-8').write(html)
print(out, round(os.path.getsize(out) / 1e6, 2), 'MB')
