"""Crops each rendered PNG to its visible shape, centres it on an 800x600 transparent
canvas at a consistent size, and saves WebP to public/assets/services-3d/.
Usage (from this folder): python3 export.py   (needs Pillow: pip install pillow)"""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'out')
DST = os.path.normpath(os.path.join(HERE, '..', '..', 'public', 'assets', 'services-3d'))
NAMES = ['market-entry', 'investment-advisory', 'gateway-to-asean', 'gateway-to-india',
         'compliance', 'cfo-advisory', 'management-consulting']
W, H = 800, 600

os.makedirs(DST, exist_ok=True)
for name in NAMES:
    src = os.path.join(SRC, f'{name}.png')
    if not os.path.exists(src):
        print('skip (not rendered):', name)
        continue
    im = Image.open(src).convert('RGBA')
    shape = im.crop(im.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox())
    scale = min(W * 0.86 / shape.width, H * 0.84 / shape.height)
    shape = shape.resize((round(shape.width * scale), round(shape.height * scale)), Image.LANCZOS)
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    canvas.paste(shape, ((W - shape.width) // 2, (H - shape.height) // 2), shape)
    out = os.path.join(DST, f'{name}.webp')
    canvas.save(out, 'WEBP', quality=84, method=6)
    print(f'{name}.webp', os.path.getsize(out) // 1024, 'KB')
