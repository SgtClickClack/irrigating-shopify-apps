from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
STORE_DIR = ROOT / "store-assets"
STORE_DIR.mkdir(parents=True, exist_ok=True)

BG = (2, 6, 23, 255)
SURFACE = (11, 19, 38, 255)
TEAL = (45, 212, 191, 255)
EMERALD = (52, 211, 153, 255)
WHITE = (248, 250, 252, 255)
MUTED = (148, 163, 184, 255)


def load_font(size: int, bold: bool = False):
    paths = (
        ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf"]
        if bold
        else ["C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf"]
    )
    for p in paths:
        if Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                pass
    return ImageFont.load_default()


def make_icon(filename: str, label: str, accent: tuple[int, int, int, int]):
    size = 1200
    img = Image.new("RGB", (size, size), BG[:3])
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([80, 80, size - 80, size - 80], radius=220, fill=SURFACE[:3], outline=accent[:3], width=18)
    font = load_font(340, bold=True)
    bbox = draw.textbbox((0, 0), label, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text(((size - tw) // 2 - bbox[0], (size - th) // 2 - bbox[1] - 40), label, font=font, fill=accent[:3])
    sub_font = load_font(86, bold=True)
    sub = "IRRIGATING"
    sb = draw.textbbox((0, 0), sub, font=sub_font)
    draw.text(((size - (sb[2] - sb[0])) // 2 - sb[0], 860), sub, font=sub_font, fill=WHITE[:3])
    img.save(STORE_DIR / filename, format="PNG")


def make_banner(filename: str, title: str, subtitle: str, bullets: list[str], price_badge: str):
    w, h = 1600, 900
    img = Image.new("RGB", (w, h), BG[:3])
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([48, 48, w - 48, h - 48], radius=36, fill=SURFACE[:3], outline=TEAL[:3], width=4)
    badge_font = load_font(28, bold=True)
    bb = draw.textbbox((0, 0), price_badge, font=badge_font)
    bw = bb[2] - bb[0]
    draw.rounded_rectangle([110, 110, 110 + bw + 56, 174], radius=32, fill=TEAL[:3])
    draw.text((138, 126), price_badge, font=badge_font, fill=BG[:3])
    draw.text((110, 220), title, font=load_font(62, bold=True), fill=WHITE[:3])
    draw.text((110, 310), subtitle, font=load_font(32), fill=TEAL[:3])
    y = 420
    for b in bullets:
        draw.ellipse([116, y + 12, 134, y + 30], fill=EMERALD[:3])
        draw.text((160, y), b, font=load_font(34), fill=WHITE[:3])
        y += 88
    img.save(STORE_DIR / filename, format="PNG")


def main():
    make_icon("app-3a-icon-1200x1200.png", "AI", TEAL)
    make_banner(
        "app-3a-banner-1600x900.png",
        "AI-Search, llms.txt & Schema Optimizer",
        "Get recommended by ChatGPT Shopping, Claude & Perplexity",
        [
            "Auto-generates live /apps/llms catalog for AI crawlers",
            "Audits GPTBot, ClaudeBot & PerplexityBot robots.txt access",
            "Online Store 2.0 Product JSON-LD Theme App Block",
        ],
        "SHOPIFY APP | $15 / MONTH",
    )
    make_icon("app-3b-icon-1200x1200.png", "AU", EMERALD)
    make_banner(
        "app-3b-banner-1600x900.png",
        "AU Wholesale ABN & GST Auto-Validator",
        "Verify B2B wholesale buyers on signup via live ABR & ASIC checks",
        [
            "Instant ATO Modulo-89 & live ABR GST verification",
            "Auto-tags wholesale-approved & gst-registered buyers",
            "Syncs legal entity & ACN to Shopify Customer Metafields",
        ],
        "SHOPIFY APP | $19 - $39 / MONTH",
    )
    print("SHOPIFY_ASSETS_GENERATED_OK")


if __name__ == "__main__":
    main()
