#!/usr/bin/env python3
"""
RepairMate branding asset generator (Play Store / Capacitor).

Design: an original device-repair mark — a smartphone outline crossed
diagonally by a bold open-end/ring wrench, with a cyan "fixed" check badge
on the phone's corner — over the app's ink-navy / indigo / violet / cyan
brand gradient (tokens from frontend/src/index.css). No text in the icon.

Outputs (paths resolved relative to this script, so it can run anywhere):
  frontend/resources/icon.png                 1024x1024  Capacitor icon source
  frontend/resources/icon-foreground.png      1024x1024  adaptive icon foreground (transparent, safe-zone padded)
  frontend/resources/icon-background.png      1024x1024  adaptive icon background
  frontend/resources/splash.png               2732x2732  Capacitor splash source
  docs/play-store/assets/play-icon-512.png     512x512   Play Store listing icon
  docs/play-store/assets/feature-graphic-1024x500.png     Play Store feature graphic

Requires: Pillow.  Run:  python3 generate-assets.py
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

RESOURCES = Path(__file__).resolve().parent
PLAY_ASSETS = RESOURCES.parents[1] / "docs" / "play-store" / "assets"

# Brand tokens (frontend/src/index.css)
INK = (11, 16, 32)        # #0b1020
INK_3 = (26, 35, 66)      # #1a2342
INDIGO = (79, 70, 229)    # #4f46e5
VIOLET = (124, 58, 237)   # #7c3aed
CYAN = (6, 182, 212)      # #06b6d4
CYAN_LT = (34, 211, 238)  # #22d3ee
PERI = (199, 210, 254)    # #c7d2fe
WHITE = (255, 255, 255)


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def multi_stop(stops, t):
    """stops: list of (position 0..1, rgb)."""
    for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
        if t <= p1:
            return lerp(c0, c1, 0 if p1 == p0 else (t - p0) / (p1 - p0))
    return stops[-1][1]


def diagonal_gradient(w, h, stops, angle_t=lambda x, y: (x + y) / 2):
    """Smooth diagonal gradient, computed small then upscaled."""
    sw, sh = 256, max(2, round(256 * h / w))
    small = Image.new("RGB", (sw, sh))
    px = small.load()
    for y in range(sh):
        for x in range(sw):
            px[x, y] = multi_stop(stops, angle_t(x / (sw - 1), y / (sh - 1)))
    return small.resize((w, h), Image.BILINEAR)


def add_glow(img, cx, cy, radius, color, alpha):
    """Soft radial glow composited onto img (RGBA)."""
    glow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(glow)
    d.ellipse([cx - radius, cy - radius, cx + radius, cy + radius],
              fill=color + (alpha,))
    glow = glow.filter(ImageFilter.GaussianBlur(radius * 0.55))
    img.alpha_composite(glow)


def brand_background(w, h):
    """Ink-navy diagonal gradient + violet/cyan ambient glows (mirrors the
    login/sidebar treatment in index.css). Full-bleed, no rounded corners:
    launchers and Play apply their own masks."""
    bg = diagonal_gradient(w, h, [
        (0.0, INK_3), (0.45, (17, 24, 48)), (0.78, INK), (1.0, (6, 10, 23)),
    ]).convert("RGBA")
    add_glow(bg, w * 1.02, h * -0.05, w * 0.62, VIOLET, 120)
    add_glow(bg, w * -0.08, h * 1.05, w * 0.58, CYAN, 85)
    add_glow(bg, w * 0.85, h * 1.02, w * 0.42, INDIGO, 70)
    return bg


def wrench_mask(size):
    """Bold combination wrench silhouette (open jaw + ring end), drawn
    vertically, head up, centred. Returns an 'L' mask."""
    m = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(m)
    c = size / 2
    u = size / 1200  # local unit; wrench spans ~1040u tall

    # Ring end (bottom) and tapered handle
    d.ellipse([c - 132 * u, c + 268 * u, c + 132 * u, c + 532 * u], fill=255)
    d.polygon([(c - 98 * u, c - 210 * u), (c + 98 * u, c - 210 * u),
               (c + 76 * u, c + 360 * u), (c - 76 * u, c + 360 * u)], fill=255)
    # Open-end head (top)
    d.ellipse([c - 212 * u, c - 512 * u, c + 212 * u, c - 88 * u], fill=255)
    # Jaw slot cut: parallel faces with a rounded throat
    d.polygon([(c - 96 * u, c - 560 * u), (c + 96 * u, c - 560 * u),
               (c + 88 * u, c - 300 * u), (c - 88 * u, c - 300 * u)], fill=0)
    d.ellipse([c - 88 * u, c - 388 * u, c + 88 * u, c - 212 * u], fill=0)
    # Ring hole
    d.ellipse([c - 58 * u, c + 342 * u, c + 58 * u, c + 458 * u], fill=0)
    return m


def draw_mark(size, scale=1.0):
    """Phone + diagonal wrench + cyan check badge, on transparency.
    `size` is the square canvas; the mark is designed on a 1024 grid and
    multiplied by `scale` (use <1 for adaptive-icon safe-zone padding)."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    u = size / 1024 * scale
    cx = cy = size / 2

    def box(x0, y0, x1, y1):
        return [cx + x0 * u, cy + y0 * u, cx + x1 * u, cy + y1 * u]

    # --- phone body -------------------------------------------------------
    phone = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    pd = ImageDraw.Draw(phone)
    pd.rounded_rectangle(box(-202, -318, 202, 292), radius=80 * u,
                         fill=(30, 27, 75, 255))  # deep indigo panel
    # soft cyan light pooling at the bottom of the screen
    add_glow(phone, cx - 90 * u, cy + 300 * u, 300 * u, CYAN, 90)
    add_glow(phone, cx + 170 * u, cy - 320 * u, 280 * u, VIOLET, 110)
    # re-clip glows to the phone silhouette, then stroke the outline
    clip = Image.new("L", (size, size), 0)
    ImageDraw.Draw(clip).rounded_rectangle(box(-202, -318, 202, 292),
                                           radius=80 * u, fill=255)
    phone.putalpha(clip)
    pd = ImageDraw.Draw(phone)
    pd.rounded_rectangle(box(-202, -318, 202, 292), radius=80 * u,
                         outline=(224, 231, 255, 255), width=max(2, round(46 * u)))
    # speaker slit
    pd.rounded_rectangle(box(-56, -262, 56, -240), radius=11 * u,
                         fill=(224, 231, 255, 170))

    # phone drop shadow
    shadow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    shadow.putalpha(clip.point(lambda a: a * 110 // 255))
    shadow = shadow.filter(ImageFilter.GaussianBlur(26 * u))
    img.alpha_composite(shadow, (round(10 * u), round(26 * u)))
    img.alpha_composite(phone)

    # --- wrench -----------------------------------------------------------
    wsize = round(1200 * u * 0.86)
    mask = wrench_mask(wsize)
    fill = diagonal_gradient(wsize, wsize, [
        (0.0, WHITE), (0.55, (226, 232, 255)), (1.0, PERI),
    ]).convert("RGBA")
    wrench = Image.new("RGBA", (wsize, wsize), (0, 0, 0, 0))
    wrench.paste(fill, (0, 0), mask)
    wrench = wrench.rotate(-42, resample=Image.BICUBIC, expand=False)
    wshadow = Image.new("RGBA", (wsize, wsize), (0, 0, 0, 0))
    wshadow.putalpha(wrench.getchannel("A").point(lambda a: a * 130 // 255))
    wshadow = wshadow.filter(ImageFilter.GaussianBlur(18 * u))
    pos = (round(cx - wsize / 2), round(cy - wsize / 2 - 6 * u))
    img.alpha_composite(wshadow, (pos[0] + round(8 * u), pos[1] + round(20 * u)))
    img.alpha_composite(wrench, pos)

    # --- cyan "fixed" check badge on the phone's bottom-right corner ------
    bx, by, br = cx + 202 * u, cy + 292 * u, 94 * u
    d = ImageDraw.Draw(img)
    d.ellipse([bx - br - 15 * u, by - br - 15 * u, bx + br + 15 * u, by + br + 15 * u],
              fill=INK + (255,))  # separating ring
    badge = diagonal_gradient(round(2 * br), round(2 * br),
                              [(0.0, CYAN_LT), (1.0, CYAN)]).convert("RGBA")
    bmask = Image.new("L", badge.size, 0)
    ImageDraw.Draw(bmask).ellipse([0, 0, badge.size[0] - 1, badge.size[1] - 1], fill=255)
    img.paste(badge, (round(bx - br), round(by - br)), bmask)
    pts = [(bx - 44 * u, by + 2 * u), (bx - 13 * u, by + 36 * u), (bx + 48 * u, by - 34 * u)]
    wdt = max(2, round(31 * u))
    d.line(pts, fill=WHITE + (255,), width=wdt, joint="curve")
    for px_, py_ in (pts[0], pts[2]):  # round the check's ends
        d.ellipse([px_ - wdt / 2, py_ - wdt / 2, px_ + wdt / 2, py_ + wdt / 2],
                  fill=WHITE + (255,))
    return img


def font(bold, px):
    candidates = (
        ["/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"] if bold else
        ["/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    )
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, px)
    return ImageFont.load_default()


def render_icon(final=1024, ss=4):
    """Full-bleed app icon (background + mark), supersampled."""
    s = final * ss
    img = brand_background(s, s)
    img.alpha_composite(draw_mark(s, scale=1.0))
    return img.convert("RGB").resize((final, final), Image.LANCZOS)


def render_adaptive(final=1024, ss=4):
    s = final * ss
    bg = brand_background(s, s).convert("RGB").resize((final, final), Image.LANCZOS)
    # Foreground mark kept inside the adaptive safe zone (centre ~66% circle)
    fg = draw_mark(s, scale=0.72).resize((final, final), Image.LANCZOS)
    return fg, bg


def render_splash(final=2732, ss=2):
    s = final * ss
    img = brand_background(s, s)
    # Mark + wordmark sized to survive centre-cropping on tall phones
    mark = draw_mark(round(s * 0.52), scale=1.0)
    img.alpha_composite(mark, (round((s - mark.size[0]) / 2), round(s * 0.275)))
    d = ImageDraw.Draw(img)
    word = "RepairMate"
    f = font(True, round(s * 0.052))
    tw = d.textlength(word, font=f)
    d.text(((s - tw) / 2, s * 0.775), word, font=f, fill=WHITE + (255,))
    tag = "Diagnose it. Fix it. Track it."
    f2 = font(False, round(s * 0.024))
    tw2 = d.textlength(tag, font=f2)
    d.text(((s - tw2) / 2, s * 0.845), tag, font=f2, fill=PERI + (255,))
    return img.convert("RGB").resize((final, final), Image.LANCZOS)


def render_feature(w=1024, h=500, ss=3):
    W, H = w * ss, h * ss
    img = brand_background(W, H)
    # mark on the right, bleeding slightly into the glow
    mark = draw_mark(round(H * 0.94), scale=1.0)
    img.alpha_composite(mark, (round(W - mark.size[0] - W * 0.035), round((H - mark.size[1]) / 2)))

    d = ImageDraw.Draw(img)
    x = round(W * 0.07)
    # eyebrow
    f_eye = font(True, round(H * 0.045))
    d.text((x, H * 0.205), "S M A R T   D E V I C E   R E P A I R",
           font=f_eye, fill=CYAN_LT + (255,))
    # wordmark: "Repair" white, "Mate" cyan->periwinkle feel via solid cyan
    f_name = font(True, round(H * 0.185))
    y = H * 0.275
    d.text((x, y), "Repair", font=f_name, fill=WHITE + (255,))
    d.text((x + d.textlength("Repair", font=f_name), y), "Mate",
           font=f_name, fill=CYAN_LT + (255,))
    # gradient rule under the wordmark
    rule_y = round(H * 0.545)
    rule = diagonal_gradient(round(W * 0.30), max(2, round(H * 0.012)),
                             [(0.0, CYAN_LT), (0.55, INDIGO), (1.0, VIOLET)],
                             angle_t=lambda gx, gy: gx).convert("RGBA")
    img.alpha_composite(rule, (x, rule_y))
    # tagline
    f_tag = font(False, round(H * 0.082))
    d.text((x, H * 0.615), "Diagnose it. Fix it. Track it.",
           font=f_tag, fill=(226, 232, 255, 255))
    return img.convert("RGB").resize((w, h), Image.LANCZOS)


def main():
    PLAY_ASSETS.mkdir(parents=True, exist_ok=True)
    icon = render_icon(1024)
    icon.save(RESOURCES / "icon.png")
    icon.resize((512, 512), Image.LANCZOS).save(PLAY_ASSETS / "play-icon-512.png")
    fg, bg = render_adaptive(1024)
    fg.save(RESOURCES / "icon-foreground.png")
    bg.save(RESOURCES / "icon-background.png")
    render_splash(2732).save(RESOURCES / "splash.png")
    render_feature().save(PLAY_ASSETS / "feature-graphic-1024x500.png")
    for p in [RESOURCES / "icon.png", RESOURCES / "icon-foreground.png",
              RESOURCES / "icon-background.png", RESOURCES / "splash.png",
              PLAY_ASSETS / "play-icon-512.png",
              PLAY_ASSETS / "feature-graphic-1024x500.png"]:
        with Image.open(p) as im:
            print(f"{p}  {im.size[0]}x{im.size[1]}  {p.stat().st_size // 1024} KiB")


if __name__ == "__main__":
    main()
