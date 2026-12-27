from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "icons"
OUT.mkdir(parents=True, exist_ok=True)
S = 1024
GREEN = (25, 108, 86, 255)
GREEN_DEEP = (16, 77, 61, 255)
WHITE = (255, 253, 248, 255)
ORANGE = (243, 138, 88, 255)
YELLOW = (239, 199, 92, 255)


def rounded_gradient() -> Image.Image:
    base = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    grad = Image.new("RGBA", (S, S))
    px = grad.load()
    for y in range(S):
        t = y / (S - 1)
        c = tuple(int(GREEN[i] * (1 - t) + GREEN_DEEP[i] * t) for i in range(3)) + (255,)
        for x in range(S):
            px[x, y] = c
    mask = Image.new("L", (S, S), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle((62, 62, S - 62, S - 62), radius=232, fill=255)
    base.paste(grad, (0, 0), mask)
    return base


def build() -> Image.Image:
    img = rounded_gradient()
    d = ImageDraw.Draw(img)

    # soft decorative rings
    d.ellipse((540, -180, 1190, 470), outline=(255, 255, 255, 20), width=18)
    d.ellipse((610, -110, 1120, 400), outline=(255, 255, 255, 16), width=12)

    # speech bubble: rounded body + tail
    d.rounded_rectangle((206, 204, 746, 704), radius=186, fill=WHITE)
    d.polygon([(285, 654), (266, 802), (445, 696)], fill=WHITE)

    # clock ring and hands
    ring_box = (300, 288, 652, 640)
    d.ellipse(ring_box, outline=GREEN, width=56)
    d.line([(476, 464), (476, 355)], fill=GREEN_DEEP, width=46)
    d.line([(476, 464), (562, 512)], fill=GREEN_DEEP, width=46)
    d.ellipse((448, 436, 504, 492), fill=GREEN_DEEP)
    for x, y in [(476, 326), (616, 464), (476, 604), (336, 464)]:
        d.ellipse((x - 13, y - 13, x + 13, y + 13), fill=GREEN)

    # small sound arcs
    d.arc((654, 392, 806, 600), start=-55, end=55, fill=YELLOW, width=34)
    d.arc((706, 444, 820, 550), start=-50, end=50, fill=YELLOW, width=28)

    # notification spark, warm orange
    d.ellipse((680, 164, 820, 304), fill=ORANGE)
    d.ellipse((720, 204, 780, 264), fill=WHITE)

    return img


def main() -> None:
    master = build()
    master.save(OUT / "icon-source.png")
    for size in (16, 32, 48, 128):
        resized = master.resize((size, size), Image.Resampling.LANCZOS)
        resized.save(OUT / f"icon{size}.png", optimize=True)
    print("generated:", ", ".join(f"icon{s}.png" for s in (16, 32, 48, 128)))


if __name__ == "__main__":
    main()
