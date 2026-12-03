#!/usr/bin/env python3
"""Inline Calgary Script, images and shared JS into the three standalone HTML pages at the repo root."""
import base64, pathlib, re
R = pathlib.Path(__file__).parent
A = R / 'assets'
b64 = lambda p: base64.b64encode((A / p).read_bytes()).decode()
photo_js = (R / 'src/photo.js').read_text()
paper_js = (R / 'src/paper.js').read_text()
scan_js = (R / 'src/scanner.js').read_text()
colour_js = (R / 'src/colours.js').read_text()
logothe_js = (R / 'src/logothe.js').read_text()
import json as _json
_presets = _json.loads((R / 'src/presets.json').read_text())
_pjs = (R / 'src/presets.js').read_text()
preset_js = {t: _pjs.replace('__LIST__', _json.dumps(v, ensure_ascii=False)) for t, v in _presets.items()}
SCANS = {f'SCAN{i}': f'images/scans/scan-{i}.jpg' for i in range(1, 6)}
MAP = {
 'corner-poster-editor.html': {'CALGARY':'fonts/calgary-script.otf','PLAIN':'fonts/calgary-script-no-calt.otf','PHOTO':'images/corner-default-photo.jpg',**SCANS},
 'dense-type-editor.html': {'PHOTO':'images/dense-default-photo.jpg',**SCANS},
 'show-card-editor.html': {'PHOTO':'images/corner-default-photo.jpg',**SCANS},
 'headliner-editor.html': {'PHOTO':'images/presets/crowns-group.jpg','FACEFINDER':'vendor/facefinder',**SCANS},
 'club-night-editor.html': {'PHOTO':'images/presets/bw-friends.jpg',**SCANS},
 'weekends-editor.html': {'CALGARY':'fonts/calgary-script.otf','PLAIN':'fonts/calgary-script-no-calt.otf','PHOTO':'images/corner-default-photo.jpg',**SCANS},
 'photo-studio.html': {**SCANS},
 'index.html': {'THC':'images/thumb-corner.jpg','THD':'images/thumb-dense.jpg','THS':'images/thumb-show.jpg','THL':'images/thumb-logo.jpg','THH':'images/thumb-headliner.jpg','THN':'images/thumb-club.jpg','THW':'images/thumb-weekends.jpg','THP':'images/thumb-studio.jpg'},
}
for name, m in MAP.items():
    s = (R / 'src' / name).read_text().replace('__PHOTOJS__', photo_js).replace('__PAPERJS__', paper_js).replace('__SCANJS__', scan_js).replace('__COLOURJS__', colour_js).replace('__LOGOTHEJS__', logothe_js).replace('__PRESETJS_CORNER__', preset_js['corner']).replace('__PRESETJS_DENSE__', preset_js['dense']).replace('__PRESETJS_SHOW__', preset_js['show']).replace('__PRESETJS_HEAD__', preset_js['head']).replace('__PRESETJS_CLUB__', preset_js['club']).replace('__PRESETJS_WEEKENDS__', preset_js['weekends'])
    for k, p in m.items(): s = s.replace(f'__{k}__', b64(p))
    s = s.replace('__PICOJS__', (A / 'vendor/pico.js').read_text())
    s = s.replace('__JSZIP__', (A / 'vendor/jszip.min.js').read_text())
    left = re.findall(r'__[A-Z0-9]+__', s)
    assert not left, (name, left)
    (R / name).write_text(s); print('built', name)
