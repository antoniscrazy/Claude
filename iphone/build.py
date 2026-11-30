#!/usr/bin/env python3
"""Baut iPhoneGestenlabor.html: eine einzige Datei mit integriertem CSS und JavaScript."""
import os
root = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: open(os.path.join(root, 'src', p), encoding='utf-8').read()
js = '\n'.join(rd(f) for f in ['engine.js', 'core.js', 'panels.js', 'apps.js', 'main.js'])
html = rd('shell.html').replace('/*CSS*/', rd('style.css')).replace('/*JS*/', js)
out = os.path.join(root, 'iPhoneGestenlabor.html')
open(out, 'w', encoding='utf-8').write(html)
print(out, round(len(html) / 1024, 1), 'KB')
