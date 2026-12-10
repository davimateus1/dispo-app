"""Play Store screenshots with headline + phone frame, from the raw captures.

Run from the project root:  python scripts/generate-store-images.py
Reads docs/store/screenshots/NN-name.png (1080x2400 emulator captures) and writes
docs/store/images/NN-name.png (1080x1920, the Play Store portrait format).
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
GRAD = ((91, 75, 219), (134, 87, 240))  # brand: #5B4BDB -> #8657F0
BOLT = [(13.5, 2), (4.5, 13.5), (11, 13.5), (10, 22), (19.5, 10), (13, 10)]
SRC = Path("docs/store/screenshots")
OUT = Path("docs/store/images")

# (file, headline, subline) — pt-BR, the store's main language.
SLIDES = [
    ("01-home", "Sua energia,\norganizada", "Registre manhã, tarde e noite em segundos"),
    ("02-coach", "Um coach de IA que\nlê os seus dados", "Padrões reais e um plano para cada período"),
    ("03-chat", "Converse com\nseu coach", "Pergunte o que quiser sobre a sua rotina"),
    ("04-check-in", "Check-in em\num toque", "Uma nota de 0 a 10 e pronto"),
    ("05-history", "Veja a sua\nevolução", "Médias, tendências e o seu melhor horário"),
    ("06-streak", "Mantenha a\nchama acesa", "Ofensiva com níveis, da faísca à lenda"),
    ("07-weekly", "O resumo da\nsua semana", "E uma meta clara para a próxima"),
    ("08-widget", "Sua ofensiva na\ntela inicial", "Um toque e você já está registrando"),
]


def font(bold: bool, px: int):
    # ponytail: Segoe UI is Windows-only; other OSes fall back to PIL's default font.
    try:
        return ImageFont.truetype("C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf", px)
    except OSError:
        return ImageFont.load_default(px)


def background() -> Image.Image:
    bg = Image.new("RGB", (W, H))
    px = bg.load()
    (r1, g1, b1), (r2, g2, b2) = GRAD
    for y in range(H):
        for x in range(W):
            t = (x * 0.4 + y) / (W * 0.4 + H)
            px[x, y] = (round(r1 + (r2 - r1) * t), round(g1 + (g2 - g1) * t), round(b1 + (b2 - b1) * t))
    img = bg.convert("RGBA")
    # Brand watermark: the Dispo bolt, large and faint, behind the phone.
    mark = Image.new("L", (W, H), 0)
    k = 70
    ox, oy = W - 14 * k, 380
    ImageDraw.Draw(mark).polygon([(ox + x * k, oy + y * k) for x, y in BOLT], fill=20)
    white = Image.new("RGBA", (W, H), (255, 255, 255, 0))
    white.putalpha(mark)
    img.alpha_composite(white)
    return img


def phone(shot: Image.Image, width: int) -> Image.Image:
    """Screenshot inside a simple dark device frame (rounded, thin bezel)."""
    bezel, radius = 16, 78
    sw = width - 2 * bezel
    screen = shot.resize((sw, round(shot.height * sw / shot.width)), Image.LANCZOS).convert("RGBA")
    m = Image.new("L", screen.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, screen.width - 1, screen.height - 1), radius - bezel, fill=255)
    screen.putalpha(m)
    body = Image.new("RGBA", (width, screen.height + 2 * bezel), (0, 0, 0, 0))
    ImageDraw.Draw(body).rounded_rectangle((0, 0, body.width - 1, body.height - 1), radius, fill=(20, 17, 43, 255))
    body.alpha_composite(screen, (bezel, bezel))
    return body


def slide(name: str, headline: str, subline: str):
    img = background()
    d = ImageDraw.Draw(img)
    y = 120
    for line in headline.split("\n"):
        f = font(True, 84)
        w = d.textlength(line, font=f)
        d.text(((W - w) / 2, y), line, font=f, fill="white")
        y += 100
    f = font(False, 38)
    w = d.textlength(subline, font=f)
    d.text(((W - w) / 2, y + 18), subline, font=f, fill=(233, 229, 255))

    shot = Image.open(SRC / f"{name}.png").convert("RGB")
    # Hide the dev-tool icons next to the clock (Expo Go, VPN shield): paint them with the bar color.
    if name != "08-widget":  # the launcher has a wallpaper there, nothing to hide
        ImageDraw.Draw(shot).rectangle((150, 20, 360, 110), fill=shot.getpixel((420, 64)))
    dev = phone(shot, 820)
    top = y + 110
    shadow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(shadow).rounded_rectangle(((W - 820) // 2 + 10, top + 30, (W + 820) // 2 + 10, H + 200), 78, fill=110)
    shadow = shadow.filter(ImageFilter.GaussianBlur(30))
    dark = Image.new("RGBA", (W, H), (25, 12, 70, 0))
    dark.putalpha(shadow)
    img.alpha_composite(dark)
    img.alpha_composite(dev, ((W - 820) // 2, top))  # bleeds off the bottom edge
    OUT.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(OUT / f"{name}.png")


if __name__ == "__main__":
    for s in SLIDES:
        slide(*s)
    print(f"{len(SLIDES)} images written to {OUT}/")
