"""Masker baju dan kepala Pak Soleh untuk tiap pose fotonya.

Menghasilkan dua gambar lossless seukuran fotonya di assets/sprites/:
  mask-<pose>.webp   merah = sarung, hijau = baju, biru = sandal yang dipegang.
  kepala-<pose>.webp merah = rambut yang hilang kalau pakai topi, hijau = kumis bawaan,
                     biru = tangan yang harus tetap di depan topi.
Game memakainya untuk mewarnai baju dan memasang topi serta kumis (lihat src/art/outfit.ts).
Titik kepala (HEAD) harus sama dengan ANCHORS di sana. Jalankan ulang kalau fotonya diganti:

    python3 scripts/olah-masker.py
"""
import math
import os

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SPRITES = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sprites')
# Pose → batas atas sarung dan baju (bagian dari tinggi gambar), dan kotak sandal cokelat yang dipegang.
POSES = {
    'heroIdle': (0.5, 0.29, None), 'heroDash': (0.45, 0.2, None), 'heroSlap': (0.45, 0.2, None), 'heroSpin': (0.5, 0.24, None),
    'heroOops': (0.55, 0.25, (0, 0.6, 0.42, 0.83)), 'heroWhistle': (0.5, 0.28, (0, 0.45, 0.26, 0.78)),
}
# Tengah garis bawah topi (x, y), lebar topi, kemiringan; lalu kotak kumis (x0, y0, x1, y1).
HEAD = {
    'heroIdle': ((0.43, 0.165, 0.355, 0), (0.39, 0.26, 0.62, 0.345)),
    'heroDash': ((0.635, 0.125, 0.335, 2), (0.59, 0.21, 0.81, 0.33)),
    'heroSlap': ((0.533, 0.125, 0.29, 3), (0.485, 0.22, 0.67, 0.33)),
    'heroSpin': ((0.465, 0.105, 0.27, -6), (0.345, 0.2, 0.53, 0.325)),
    'heroOops': ((0.49, 0.14, 0.52, 0), (0.39, 0.235, 0.73, 0.32)),
    'heroWhistle': ((0.45, 0.13, 0.345, 0), (0.495, 0.235, 0.635, 0.32)),
}


def hsv(rgb):
    r, g, b = [rgb[..., i] / 255.0 for i in range(3)]
    mx, mn = np.max(rgb, -1) / 255.0, np.min(rgb, -1) / 255.0
    d = mx - mn + 1e-6
    h = np.where(mx == r, (g - b) / d % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, np.where(mx > 0, d / (mx + 1e-6), 0), mx


def parts(m, big, near, skip=None):
    """Bagian besar, ditambah potongan kecil yang menempel di dekatnya (kerah, lipatan di balik garis)."""
    lab, n = ndi.label(m)
    if n == 0:
        return m
    size = ndi.sum(m, lab, range(1, n + 1))
    main = np.isin(lab, [i + 1 for i, a in enumerate(size) if a >= big * m.size])
    around = ndi.binary_dilation(main, iterations=near)
    small = [i for i in np.unique(lab[around]) if i and size[i - 1] > 12 and (lab[around] == i).sum() > 0.25 * size[i - 1]
             and not (skip is not None and skip[lab == i].mean() > 0.6)]
    return main | np.isin(lab, small)


disk = lambda r: np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r

for name, (sarung_top, shirt_top, brown_box) in POSES.items():
    im = np.array(Image.open(os.path.join(SPRITES, name + '.webp')).convert('RGBA'))
    rgb, alpha = im[..., :3].astype(float), im[..., 3] > 40
    h, s, v = hsv(rgb)
    H, W = alpha.shape
    yy, xx = np.mgrid[0:H, 0:W]
    fx, fy = xx / W, yy / H

    held = np.zeros_like(alpha)
    if brown_box:
        x0, y0, x1, y1 = brown_box
        box = (fx >= x0) & (fx <= x1) & (fy >= y0) & (fy <= y1)
        held = parts(box & (h > 8) & (h < 45) & (s > 0.2) & (s < 0.62) & (v > 0.42) & (v < 0.76) & alpha, 0.002, 6)
        held = ndi.binary_closing(held, disk(7)) & alpha & box & ~((h > 10) & (h < 32) & (v > 0.8))
        held = ndi.binary_fill_holes(held)
    red = ((h < 14) | (h > 336)) & (s > 0.4) & (v > 0.32) & (rgb[..., 0] > rgb[..., 1] * 1.65) & alpha & (fy > sarung_top) & ~held
    if name == 'heroSlap':
        red &= fx < 0.63  # garis ayunan sandal
    brown = (v < 0.42) & (s > 0.3) & (h > 8) & (h < 40)
    sarung = ndi.binary_closing(parts(red, 0.0008, 9), disk(6))
    sarung = ndi.binary_fill_holes(sarung) & alpha & (fy > sarung_top - 0.04) & ~(brown & ~red) & ~held
    cream = (s < 0.27) & (v > 0.5) & alpha & (fy > shirt_top) & ~sarung & ~held
    if name == 'heroSpin':
        cream &= ~((h > 300) & (s > 0.05))  # garis putaran merah muda
    # Gigi yang kebetulan dekat kerah bukan baju.
    mx0, my0, mx1, my1 = HEAD[name][1]
    mouth = (fx > mx0 - 0.02) & (fx < mx1 + 0.02) & (fy < my1 + 0.045)
    shirt = ndi.binary_closing(parts(cream, 0.006, 9, mouth), disk(3)) & alpha & ~sarung & ~held
    blue = (h > 185) & (h < 245) & (s > 0.3) & (v > 0.2) & alpha
    sandal = parts(ndi.binary_closing(blue, disk(4)) & alpha, 0.0006, 9) | held
    out = np.stack([sarung, shirt & ~sandal, sandal], -1).astype(np.uint8) * 255
    Image.fromarray(out, 'RGB').save(os.path.join(SPRITES, f'mask-{name}.webp'), 'WEBP', lossless=True)

    (cx, cy, w, deg), _ = HEAD[name]
    # Garis bawah topi, ikut kemiringan kepala.
    line = cy * H + (xx - cx * W) * math.tan(math.radians(deg))
    skin = (h > 8) & (h < 36) & (s > 0.35) & (v > 0.72) & alpha
    zone = (np.abs(fx - cx) < w * 0.56) & (yy < line)
    dark = (v < 0.45) & alpha
    hand = np.zeros_like(alpha)
    if name == 'heroOops':
        hand = parts(skin & (fx > 0.7) & (fy < 0.24), 0.002, 3)
        hand = ndi.binary_dilation(hand, disk(4)) & alpha & (fx > 0.68) & (fy < 0.24)
    hair = zone & (alpha | (im[..., 3] > 0)) & ~blue & ~hand & ~skin
    inside = (fx > mx0) & (fx < mx1) & (fy > my0) & (fy < my1)
    ink = (v < 0.2) & alpha & inside
    lab, n = ndi.label(ndi.binary_opening(ink, disk(max(3, round(W * 0.007)))))
    sizes = ndi.sum(lab > 0, lab, range(1, n + 1))
    kumis = ndi.binary_dilation(lab == 1 + int(np.argmax(sizes)), disk(6)) & ndi.binary_dilation(ink, disk(3)) & inside
    out = np.stack([hair, kumis, hand], -1).astype(np.uint8) * 255
    Image.fromarray(out, 'RGB').save(os.path.join(SPRITES, f'kepala-{name}.webp'), 'WEBP', lossless=True)
    print(name, *[int(m.sum()) for m in (sarung, shirt, sandal, hair, kumis, hand)])
