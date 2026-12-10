"""Generate Dispo brand assets (Aurora identity) from the bolt mark.

Run from the project root:  python scripts/generate-brand-assets.py
Outputs into assets/: icon.png, adaptive-icon.png (foreground),
adaptive-icon-bg.png, splash-icon.png, splash-icon-dark.png.
Plus docs/store/feature-graphic.png (Play Store, 1024x500, uses 01-home.png).
"""
from PIL import Image, ImageDraw, ImageFilter, ImageFont

# Same bolt as app/index.tsx (viewBox 24x24).
BOLT = [(13.5, 2), (4.5, 13.5), (11, 13.5), (10, 22), (19.5, 10), (13, 10)]
GRAD = ((91, 75, 219), (134, 87, 240))  # #5B4BDB -> #8657F0 (theme hero)
SS = 4  # supersampling for smooth edges


def bolt_mask(size: int, scale: float) -> Image.Image:
    """Bolt alpha mask centered in a size x size canvas, bolt height = scale*size."""
    big = size * SS
    m = Image.new("L", (big, big), 0)
    k = big * scale / 20.0  # bolt spans y 2..22 => 20 units tall
    ox = big / 2 - 12 * k
    oy = big / 2 - 12 * k
    pts = [(ox + x * k, oy + y * k) for x, y in BOLT]
    ImageDraw.Draw(m).polygon(pts, fill=255)
    m = m.filter(ImageFilter.GaussianBlur(SS * 0.6))  # soften corners slightly
    return m.resize((size, size), Image.LANCZOS)


def diagonal_gradient(size: int, height: int | None = None) -> Image.Image:
    w, h = size, height or size
    g = Image.new("RGB", (w, h))
    px = g.load()
    (r1, g1, b1), (r2, g2, b2) = GRAD
    for y in range(h):
        for x in range(w):
            t = (x + y) / (w + h - 2)
            px[x, y] = (round(r1 + (r2 - r1) * t), round(g1 + (g2 - g1) * t), round(b1 + (b2 - b1) * t))
    return g


def with_highlight(img: Image.Image) -> Image.Image:
    """Soft top-left light, same as in-app hero cards."""
    s = img.size[0]
    glow = Image.new("L", img.size, 0)
    ImageDraw.Draw(glow).ellipse((-s * 0.35, -s * 0.45, s * 0.75, s * 0.55), fill=26)
    glow = glow.filter(ImageFilter.GaussianBlur(s * 0.14))
    white = Image.new("RGB", img.size, (255, 255, 255))
    return Image.composite(white, img, glow)


def solid(color, mask: Image.Image) -> Image.Image:
    out = Image.new("RGBA", mask.size, color + (0,))
    out.putalpha(mask)
    return out


def main():
    # App icon (stores crop it to their own shape): gradient + white bolt.
    icon = with_highlight(diagonal_gradient(1024)).convert("RGBA")
    icon.alpha_composite(solid((255, 255, 255), bolt_mask(1024, 0.56)))
    icon.convert("RGB").save("assets/icon.png")

    # Android adaptive icon: bolt within the 66% safe zone, gradient background layer.
    solid((255, 255, 255), bolt_mask(1024, 0.40)).save("assets/adaptive-icon.png")
    with_highlight(diagonal_gradient(1024)).save("assets/adaptive-icon-bg.png")

    # Splash marks (bolt in brand color on the app background).
    solid((91, 75, 219), bolt_mask(512, 0.9)).save("assets/splash-icon.png")
    solid((139, 124, 255), bolt_mask(512, 0.9)).save("assets/splash-icon-dark.png")
    feature_graphic()
    widget_preview()
    print("brand assets written to assets/ and docs/store/")


def font(bold: bool, px: int):
    # ponytail: Segoe UI is Windows-only; other OSes fall back to PIL's default.
    try:
        return ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf", px)
    except OSError:
        return ImageFont.load_default(px)


def feature_graphic():
    W, H = 1024, 500
    img = with_highlight(diagonal_gradient(W, H)).convert("RGBA")
    d = ImageDraw.Draw(img)

    # Left: mark, name, slogan (same as login screen's slogan).
    badge = Image.new("RGBA", (84, 84), (0, 0, 0, 0))
    ImageDraw.Draw(badge).rounded_rectangle((0, 0, 83, 83), 24, fill=(255, 255, 255, 46))
    badge.alpha_composite(solid((255, 255, 255), bolt_mask(84, 0.58)))
    img.alpha_composite(badge, (72, 128))
    d.text((68, 222), "Dispo", font=font(True, 92), fill="white")
    d.text((72, 340), "Sua disposição,", font=font(False, 34), fill=(255, 255, 255, 225))
    d.text((72, 382), "no seu tempo.", font=font(False, 34), fill=(255, 255, 255, 225))

    # Right: the real home screen, bleeding off the bottom edge.
    shot = Image.open("docs/store/screenshots/01-home.png").convert("RGBA")
    sw = 300
    shot = shot.resize((sw, round(shot.height * sw / shot.width)), Image.LANCZOS)
    r = Image.new("L", shot.size, 0)
    ImageDraw.Draw(r).rounded_rectangle((0, 0, shot.width - 1, shot.height + 60), 34, fill=255)
    shot.putalpha(r)
    x, y = 640, 58
    shadow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(shadow).rounded_rectangle((x + 6, y + 18, x + sw + 6, H + 80), 34, fill=90)
    shadow = shadow.filter(ImageFilter.GaussianBlur(22))
    img.alpha_composite(solid((20, 12, 60), shadow))
    frame = Image.new("RGBA", (sw + 16, shot.height + 16), (0, 0, 0, 0))
    ImageDraw.Draw(frame).rounded_rectangle((0, 0, sw + 15, shot.height + 80), 42, fill=(255, 255, 255, 60))
    img.alpha_composite(frame, (x - 8, y - 8))
    img.alpha_composite(shot, (x, y))
    img.convert("RGB").save("docs/store/feature-graphic.png")


if __name__ == "__main__":
    main()


def widget_preview():
    """Preview shown in the Android widget picker (mirrors widgets/StreakWidget.tsx)."""
    W, H, S = 750, 330, 3  # 250x110dp at 3x
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, W - 1, H - 1), 24 * S, fill=255)
    grad = diagonal_gradient(W, H).convert("RGBA")
    img.paste(grad, (0, 0), mask)
    d = ImageDraw.Draw(img)
    # flame: simple teardrop in the bonfire colors
    fx, fy = 42 * S, 55 * S
    d.ellipse((fx - 18 * S, fy - 6 * S, fx + 18 * S, fy + 30 * S), fill=(220, 38, 38))
    d.polygon([(fx, fy - 30 * S), (fx - 18 * S, fy + 8 * S), (fx + 18 * S, fy + 8 * S)], fill=(220, 38, 38))
    d.ellipse((fx - 10 * S, fy + 6 * S, fx + 10 * S, fy + 28 * S), fill=(249, 115, 22))
    d.ellipse((fx - 5 * S, fy + 14 * S, fx + 5 * S, fy + 27 * S), fill=(254, 243, 199))
    x = 80 * S
    d.text((x, 14 * S), "21", font=font(True, 34 * S), fill="white")
    d.text((x, 54 * S), "dias seguidos", font=font(False, 13 * S), fill=(233, 229, 255))
    px = x
    for label, on in (("Manhã", True), ("Tarde", False), ("Noite", False)):
        f = font(True, 11 * S)
        w = d.textlength(label, font=f) + 16 * S
        d.rounded_rectangle((px, 76 * S, px + w, 96 * S), 10 * S, fill=(255, 255, 255) if on else (138, 120, 235))
        d.text((px + 8 * S, 79 * S), label, font=f, fill=(91, 75, 219) if on else "white")
        px += w + 6 * S
    img.save("assets/widget-preview.png")
