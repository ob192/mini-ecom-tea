#!/usr/bin/env python3
"""
Set posters — the first photo of each composed set (public/set/<slug>/poster.jpg).
Replacing a poster that is already live? Save it under a new name
(poster-2.jpg) and update `files` in products.json: optimised images are
cached by URL, so overwriting poster.jpg can keep serving the old picture.

What it makes: a 1200x1200 card in the site's «Лінійка» style (cream page, ink
type, 1px hairline cells, square corners, one amber band) that names the set
and shows every item inside as a circle cropped from that product's own
catalogue photo, with its weight and one line of tasting notes or size.

Why this shape: tea shops that sell sets well lead with a poster of what is in
the box, not a photo of a closed box. Ours copies the idea, not anyone's
artwork, and carries no claims: every note is taken from the product's own
description in public/products.json, every photo is that product's own photo.

Usage (from the repo root):

    python3 tools/set-posters/build.py <out-dir>

writes <out-dir>/<slug>.html for every set below. Render each at 1200x1200
with any headless Chromium and save as JPEG to apps/web/public/set/<slug>/poster.jpg
(the Playwright MCP's page.goto('file://…') + page.screenshot works).
The HTML references the font and photos by absolute file path, so render from
this machine.
"""
import html
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "apps/web/public"
FONT = ROOT / "apps/web/app/fonts/Geist-Variable.woff2"

# (slug, title, subtitle, columns, items[(product slug, or slug/<file>.jpg for another of its photos, name, weight, note)])
SETS = [
    (
        "energy",
        "Бадьорість",
        "3 чаї по 25 г · замість ранкової кави",
        1,
        [
            ("red/dianhong-first-grade", "Дянь Хун", "25 г", "червоний, мед і квіти, оксамит"),
            ("oolong/dahongpao-rougui", "Жоу Гуй", "25 г", "скельний улун, кориця, обсмаженість"),
            ("puer/jingmai-qiaomu-shu/2.jpg", "Шу Цзінмай Цяому", "25 г", "густий, сухофрукти, шоколад"),
        ],
    ),
    (
        "focus",
        "Фокус",
        "4 світлі чаї по 25 г · для роботи й навчання",
        2,
        [
            ("green/longjing-cha", "Лунцзин", "25 г", "зелений, весняна зелень, горіх"),
            ("oolong/jinxuan-oolong", "Цзінь Сюань", "25 г", "вершки, біла лілія"),
            ("oolong/tieguanyin-5", "Тегуань Інь 5", "25 г", "квітковий, м'який"),
            ("oolong/dongding-oolong", "Дун Дін", "25 г", "персик, карамель, димок"),
        ],
    ),
    (
        "calm",
        "Спокій",
        "3 м'які чаї по 25 г · на вечір",
        1,
        [
            ("oolong/gaba-oolong", "ГАБА улун", "25 г", "м'який, фрукти, карамель"),
            ("white/lao-baicha-shoumei/2.jpg", "Лао Шоу Мей", "25 г", "витриманий білий, теплий"),
            ("oolong/tieguanyin-4", "Тегуань Інь 4", "25 г", "квітковий, без терпкості"),
        ],
    ),
    (
        "day-and-night",
        "День і ніч",
        "3 чаї по 25 г · зранку, вдень і ввечері",
        1,
        [
            ("red/dianhong-first-grade", "Зранку: Дянь Хун", "25 г", "міцний червоний, мед і квіти"),
            ("oolong/gaba-oolong", "Вдень: ГАБА улун", "25 г", "м'який, фрукти, карамель"),
            ("white/lao-baicha-shoumei/2.jpg", "Увечері: Шоу Мей", "25 г", "витриманий білий, теплий"),
        ],
    ),
    (
        "flower-cakes",
        "Чаювання<br>з друзями",
        "4 млинці шу пуеру по 100 г",
        2,
        [
            ("puer/moli-shu-jasmine", "З жасмином", "100 г", "свіжий квітковий аромат"),
            ("puer/juhua-shu-chrysanthemum", "З хризантемою", "100 г", "світлий, з медовою ноткою"),
            ("puer/hongfen-meigui-shu-rose", "З трояндою", "100 г", "солодкуватий, квітковий"),
            ("puer/chenpi-shu-mandarin", "З мандарином", "100 г", "апельсинова цедра, сухофрукти"),
        ],
    ),
    (
        "gongfu-start",
        "Перша<br>церемонія",
        "посуд для заварювання і чай для першої церемонії",
        3,
        [
            ("gaiwan/porcelain-110ml", "Гайвань", "110 мл", "білий фарфор"),
            ("accessory/chahai-glass-285ml", "Чахай", "285 мл", "скло"),
            ("piala/porcelain-50ml", "Дві піали", "2 × 50 мл", "фарфор"),
            ("accessory/strainer-steel", "Ситечко", "з підставкою", "нержавіюча сталь"),
            ("oolong/tieguanyin-5", "Тегуань Інь 5", "25 г", "квітковий улун"),
        ],
    ),
]

CSS = f"""
@font-face {{ font-family: Geist; src: url('file://{FONT}') format('woff2'); font-weight: 100 900; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{ width: 1200px; height: 1200px; }}
body {{ background: #fdfcf9; color: #1c1a16; font-family: Geist, sans-serif;
        display: flex; flex-direction: column; }}
header {{ padding: 64px 64px 40px; }}
.eyebrow {{ font-size: 22px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #5e594f; }}
h1 {{ margin-top: 18px; font-size: 92px; line-height: 1.02; font-weight: 650; letter-spacing: -0.02em; }}
.sub {{ margin-top: 18px; font-size: 30px; color: #5e594f; }}
.grid {{ flex: 1; min-height: 0; margin: 0 64px; display: grid; grid-auto-rows: minmax(0, 1fr); border-top: 2px solid #1c1a16; border-left: 1px solid #e3ddcf; }}
.cell {{ border-right: 1px solid #e3ddcf; border-bottom: 1px solid #e3ddcf; display: flex; align-items: center; gap: 28px; padding: 24px; min-width: 0; }}
.cell:last-child:nth-child(3n+2) {{ grid-column: span 2; }}
.cell.stack {{ flex-direction: column; align-items: flex-start; gap: 18px; justify-content: center; }}
.disc {{ flex: none; border-radius: 50%; background-size: cover; background-position: center;
         box-shadow: 0 0 0 1px #e3ddcf; }}
.name {{ font-size: 34px; font-weight: 600; line-height: 1.1; }}
.w {{ display: inline-block; margin-top: 12px; background: #d08a2c; color: #1c1a16; font-size: 24px; font-weight: 600; padding: 4px 12px; }}
.note {{ margin-top: 12px; font-size: 24px; line-height: 1.3; color: #5e594f; }}
footer {{ margin-top: 40px; height: 72px; background: #1c1a16; color: #fdfcf9; display: flex; align-items: center;
          justify-content: space-between; padding: 0 64px; font-size: 22px; letter-spacing: .02em; }}
footer b {{ letter-spacing: .3em; font-weight: 600; }}
footer span {{ color: #d08a2c; }}
"""


def page(slug, title, sub, cols, items):
    n = len(items)
    rows = -(-n // cols)
    disc = {1: 200, 2: 230, 3: 190}[cols]
    stack = cols == 3
    cells = []
    for photo, name, weight, note in items:
        img = PUBLIC / (photo if photo.endswith(".jpg") else f"{photo}/1.jpg")
        cells.append(
            f'<div class="cell{" stack" if stack else ""}">'
            f'<div class="disc" style="width:{disc}px;height:{disc}px;background-image:url(\'file://{img}\')"></div>'
            f'<div><div class="name">{html.escape(name)}</div>'
            f'<div class="w">{html.escape(weight)}</div>'
            f'<div class="note">{html.escape(note)}</div></div></div>'
        )
    return f"""<!doctype html><html lang="uk"><head><meta charset="utf-8"><style>{CSS}</style></head><body>
<header><div class="eyebrow">Набір</div><h1>{title}</h1><div class="sub">{html.escape(sub)}</div></header>
<div class="grid" style="grid-template-columns:repeat({cols},1fr)">{''.join(cells)}</div>
<footer><b>JINTEA</b><span>листовий чай</span></footer>
</body></html>"""


def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for slug, title, sub, cols, items in SETS:
        for photo, *_ in items:
            assert (PUBLIC / (photo if photo.endswith(".jpg") else f"{photo}/1.jpg")).exists(), photo
        (out / f"{slug}.html").write_text(page(slug, title, sub, cols, items), encoding="utf-8")
        print(out / f"{slug}.html")


if __name__ == "__main__":
    main()
