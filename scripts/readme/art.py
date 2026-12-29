"""README animasyonları: docs/afis.gif ve docs/ikonlar.gif
Kullanım (proje kökünde): python3 scripts/readme/art.py   (Pillow gerekir, önce npm install)
"""
import json
from PIL import Image, ImageDraw, ImageFont

ICONS = 'assets/pixel/icons/'
FONT = 'node_modules/@expo-google-fonts/jersey-10/400Regular/Jersey10_400Regular.ttf'
INK, WALL, TILE = '#2b2b3a', '#d8def2', '#c7cfe9'
MINT, INNER, SHELF = '#7fc8b8', '#edf7f4', '#a9d3cb'
CRISP, TOMATO = '#dcefcb', '#d94a34'
ALERT = ['.###.', '##!##', '##!##', '##!##', '#####', '##!##', '.###.']


def icon(name):
    return Image.open(f'{ICONS}{name}.png').convert('RGBA').resize((16, 16), Image.NEAREST)


def text(d, xy, s, size, fill):
    d.fontmode = '1'  # yumuşatma yok
    d.text(xy, s, font=ImageFont.truetype(FONT, size), fill=fill)


def notched(d, x0, y0, x1, y1, fill, border=INK):
    d.rectangle((x0 + 1, y0, x1 - 1, y1), fill=border)
    d.rectangle((x0, y0 + 1, x1, y1 - 1), fill=border)
    d.rectangle((x0 + 1, y0 + 1, x1 - 1, y1 - 1), fill=fill)


def save(frames, path, scale, ms):
    big = [f.resize((f.width * scale, f.height * scale), Image.NEAREST) for f in frames]
    # Tek ortak palet: kareler arasında renk titremez, dosya küçük kalır.
    sheet = Image.new('RGB', (big[0].width, frames[0].height * len(frames)))
    for i, f in enumerate(frames):
        sheet.paste(f, (0, i * f.height))
    pal = sheet.quantize(128, dither=Image.Dither.NONE)
    out = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in big]
    out[0].save(path, save_all=True, append_images=out[1:], duration=ms, loop=0, optimize=True)


def wall(w, h):
    im = Image.new('RGB', (w, h), WALL)
    d = ImageDraw.Draw(im)
    for r, y in enumerate(range(15, h + 16, 16)):
        d.line((0, y, w, y), fill=TILE)
        for x in range(12 if r % 2 else 0, w, 24):
            d.line((x, y - 15, x, y), fill=TILE)
    return im


# (ikon, x, raf, uyarı rengi) — sırayla rafa düşerler
SOON = '#b5651d'
ITEMS = [('milk', 116, 0, None), ('white_cheese', 140, 0, None), ('egg', 164, 0, SOON), ('jam', 188, 0, None), ('yogurt', 212, 0, None),
         ('tomato', 116, 1, SOON), ('parsley', 140, 1, TOMATO), ('strawberry', 164, 1, TOMATO), ('lemon', 188, 1, None), ('eggplant', 212, 1, None)]


def banner():
    W, H, N, GAP = 244, 84, 60, 3
    base = wall(W, H)
    d = ImageDraw.Draw(base)
    notched(d, 105, 3, 239, 78, MINT)
    for x in (112, 222):
        d.rectangle((x, 79, x + 10, 81), fill=INK)
    for y, fill in ((7, INNER), (43, CRISP)):
        notched(d, 109, y, 235, y + 32, fill)
        d.rectangle((110, y + 24, 234, y + 25), fill=SHELF)
    text(d, (8, 12), 'Piksel', 30, INK)
    text(d, (8, 34), 'Mutfak', 30, INK)
    d.rectangle((8, 63, 60, 64), fill=TOMATO)
    frames = []
    for t in range(N):
        im = base.copy()
        d = ImageDraw.Draw(im)
        for i, (name, x, row, alert) in enumerate(ITEMS):
            age = t - i * GAP
            if age < 0:
                continue
            y = 16 + row * 36
            hop = [-14, -7, 0, -2, 0][age] if age < 5 else 0
            if alert and t > 34 and (t + i * 3) % 12 in (0, 1, 2):
                hop = [-1, -2, -1][(t + i * 3) % 12]
            pic = icon(name)
            im.paste(pic, (x, max(4, y + hop)), pic)
            if alert and t > 32:
                for ry, line in enumerate(ALERT):
                    for rx, ch in enumerate(line):
                        if ch != '.':
                            d.point((x + 14 + rx, y - 4 + ry + hop), fill='#ffffff' if ch == '!' else alert)
        frames.append(im)
    save(frames, 'docs/afis.gif', 4, [90] * (N - 1) + [1200])


def parade():
    names = [i['icon'] for i in json.load(open('assets/data/ingredient_catalog.json', encoding='utf-8'))['ingredients']]
    per, step, W = 67, 20, 244
    rows = [names[k * per:(k + 1) * per] for k in range(4)]
    rows = [(r + names)[:per] for r in rows]
    # Döngü pürüzsüz olsun diye her satır kendi ilk 15 ikonuna geri sarar.
    strips = []
    for r in rows:
        s = Image.new('RGBA', (per * step + W, 20), (0, 0, 0, 0))
        for x in range(0, s.width, step):
            pic = icon(r[(x // step) % per])
            s.paste(pic, (x + 2, 2), pic)
        strips.append(s)
    total, speed = per * step, 10
    frames = []
    for t in range(0, total, speed):
        im = Image.new('RGB', (W, 4 * 24), INNER)
        d = ImageDraw.Draw(im)
        for k, s in enumerate(strips):
            off = t if k % 2 == 0 else total - t
            d.rectangle((0, k * 24 + 20, W, k * 24 + 22), fill=SHELF)
            im.paste(s.crop((off, 0, off + W, 20)), (0, k * 24 + 1), s.crop((off, 0, off + W, 20)))
        frames.append(im)
    save(frames, 'docs/ikonlar.gif', 3, 140)


if __name__ == '__main__':
    banner()
    parade()
