"""Generate Dispo brand assets (Aurora identity) from the bolt mark.

Run from the project root:  python scripts/generate-brand-assets.py
Outputs into assets/: icon.png, adaptive-icon.png (foreground),
adaptive-icon-bg.png, splash-icon.png, splash-icon-dark.png.
"""
from PIL import Image, ImageDraw, ImageFilter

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


def diagonal_gradient(size: int) -> Image.Image:
    g = Image.new("RGB", (size, size))
    px = g.load()
    (r1, g1, b1), (r2, g2, b2) = GRAD
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * (size - 1))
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
    print("brand assets written to assets/")


if __name__ == "__main__":
    main()
