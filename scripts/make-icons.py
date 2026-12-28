#!/usr/bin/env python3
"""Generate PWA icons without third-party image libraries."""

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "public" / "icons"
ROOT.mkdir(parents=True, exist_ok=True)

PINE = (27, 77, 62, 255)
CREAM = (244, 240, 230, 255)
GOLD = (196, 163, 90, 255)
INK = (18, 53, 44, 255)


def write_png(path, width, height, pixel):
    raw = bytearray()
    for y in range(height):
        raw.append(0)
        for x in range(width):
            raw.extend(pixel(x, y, width, height))
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    path.write_bytes(
        b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    )


def rounded_rect(x, y, w, h, r, px, py):
    if px < x or py < y or px >= x + w or py >= y + h:
        return False
    cx = min(max(px, x + r), x + w - r - 1)
    cy = min(max(py, y + r), y + h - r - 1)
    if (px < x + r or px >= x + w - r) and (py < y + r or py >= y + h - r):
        return (px - cx) ** 2 + (py - cy) ** 2 <= r * r
    return True


def icon_pixel(maskable):
    def pixel(x, y, w, h):
        pad = int(w * (0.18 if maskable else 0.06))
        if not maskable and not rounded_rect(0, 0, w, h, int(w * 0.22), x, y):
            return (0, 0, 0, 0)
        color = PINE
        cx, cy = w / 2, h / 2 + h * 0.03
        radius = w * (0.22 if maskable else 0.26)
        dx, dy = x - cx, y - cy
        if dx * dx + dy * dy <= radius * radius:
            color = CREAM
        if dx * dx + dy * dy <= (radius * 0.18) ** 2:
            color = INK
        # flag pole
        pole_x = w * 0.50
        if abs(x - pole_x) <= w * 0.018 and h * 0.22 <= y <= h * 0.40:
            color = GOLD
        # flag
        if h * 0.20 <= y <= h * 0.34:
            t = (y - h * 0.20) / (h * 0.14)
            left = pole_x
            right = pole_x + w * 0.18 * (1 - abs(t - 0.5) * 0.15)
            if left <= x <= right and y <= h * 0.20 + (x - left) * 0.35 + h * 0.08:
                if y >= h * 0.20 + (x - left) * 0.05:
                    color = GOLD
        return color
    return pixel


write_png(ROOT / "icon-192.png", 192, 192, icon_pixel(False))
write_png(ROOT / "icon-512.png", 512, 512, icon_pixel(False))
write_png(ROOT / "icon-512-maskable.png", 512, 512, icon_pixel(True))
write_png(ROOT / "apple-touch-icon.png", 180, 180, icon_pixel(False))
print("wrote icons to", ROOT)
