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


def make_screenshot(filename: str, header: str, subheader: str, badge: str, cards: list[tuple[str, list[str]]]):
    w, h = 1600, 900
    img = Image.new("RGB", (w, h), BG[:3])
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([32, 32, w - 32, h - 32], radius=28, fill=SURFACE[:3], outline=(51, 65, 85), width=2)
    draw.rectangle([32, 32, w - 32, 118], fill=(15, 23, 42))
    draw.text((72, 56), header, font=load_font(34, bold=True), fill=WHITE[:3])
    badge_font = load_font(22, bold=True)
    bb = draw.textbbox((0, 0), badge, font=badge_font)
    bw = bb[2] - bb[0]
    draw.rounded_rectangle([w - bw - 120, 52, w - 68, 98], radius=22, fill=EMERALD[:3])
    draw.text((w - bw - 94, 62), badge, font=badge_font, fill=BG[:3])
    draw.text((72, 146), subheader, font=load_font(28), fill=TEAL[:3])

    col_w = 468
    gap = 28
    start_x = 72
    top_y = 220
    card_h = 600
    for idx, (card_title, rows) in enumerate(cards[:3]):
        x = start_x + idx * (col_w + gap)
        draw.rounded_rectangle([x, top_y, x + col_w, top_y + card_h], radius=20, fill=(15, 23, 42), outline=(45, 212, 191, 90)[:3], width=2)
        draw.text((x + 28, top_y + 28), card_title, font=load_font(28, bold=True), fill=WHITE[:3])
        ry = top_y + 92
        for line in rows:
            draw.rounded_rectangle([x + 24, ry, x + col_w - 24, ry + 66], radius=12, fill=(30, 41, 59))
            draw.text((x + 42, ry + 20), line, font=load_font(22), fill=MUTED[:3] if "BLOCKED" in line else WHITE[:3])
            ry += 84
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
        "STOREFRONT APP | $15 / MONTH",
    )
    make_screenshot(
        "app-3a-shot-1-audit.png",
        "AI Search & llms.txt Optimizer | Bot Audit",
        "Live robots.txt visibility across 12 AI shopping and answer engine crawlers",
        "SCORE 96 / 100",
        [
            ("OpenAI Crawlers", ["GPTBot: ALLOWED", "OAI-SearchBot: ALLOWED", "ChatGPT-User: ALLOWED"]),
            ("Anthropic & Perplexity", ["ClaudeBot: ALLOWED", "Claude-Web: ALLOWED", "PerplexityBot: ALLOWED"]),
            ("Store Readiness", ["/apps/llms: 200 OK", "Product JSON-LD: VALID", "OpenGraph Tags: COMPLETE"]),
        ],
    )
    make_screenshot(
        "app-3a-shot-2-llms.png",
        "AI Search & llms.txt Optimizer | App Proxy",
        "Auto-generated Markdown product and collection index served at /apps/llms",
        "/apps/llms LIVE",
        [
            ("Store Header", ["# Meridian Roasters", "Origin: Sunshine Coast, AU", "Shipping: AU & Worldwide"]),
            ("Top Collections", ["/collections/espresso", "/collections/filter-beans", "/collections/wholesale"]),
            ("Structured Offers", ["SKU-101 Reserve Blend $42", "InStock | schema.org/Offer", "Direct Markdown Links"]),
        ],
    )
    make_screenshot(
        "app-3a-shot-3-schema.png",
        "AI Search & llms.txt Optimizer | Theme Block",
        "Online Store 2.0 App Block injects rich Product JSON-LD with zero theme edits",
        "ONLINE STORE 2.0",
        [
            ("JSON-LD Output", ["@type: Product", "brand: Store Merchant", "sku + gtin13 mapped"]),
            ("Offer & Availability", ["priceCurrency: AUD / USD", "availability: InStock", "itemCondition: New"]),
            ("Zero Theme Edits", ["No theme.liquid writes", "Instant toggle on/off", "Uninstall leaves zero residue"]),
        ],
    )

    make_icon("app-3b-icon-1200x1200.png", "AU", EMERALD)
    make_banner(
        "app-3b-banner-1600x900.png",
        "AU Wholesale ABN & GST Auto-Validator",
        "Verify B2B wholesale buyers on signup via live ABR & ASIC checks",
        [
            "Instant ATO Modulo-89 & live ABR GST verification",
            "Auto-tags wholesale-approved & gst-registered buyers",
            "Syncs legal entity & ACN to Customer Metafields",
        ],
        "WHOLESALE APP | $19 - $39 / MONTH",
    )
    make_screenshot(
        "app-3b-shot-1-signup.png",
        "AU Wholesale ABN & GST Check | Storefront",
        "Instant 11-digit ABN and GST validation before B2B wholesale accounts are submitted",
        "MODULO-89 + ABR",
        [
            ("Wholesale Form Block", ["ABN: 51 824 753 556", "Checksum: Modulo-89 PASS", "Status: Active (QLD)"]),
            ("Live ABR Lookup", ["Entity: Verified Pty Ltd", "GST: Registered since 2018", "ACN: 123 456 789"]),
            ("Instant Buyer UX", ["Auto-fills Entity Name", "Flags cancelled ABNs", "Zero manual backlog"]),
        ],
    )
    make_screenshot(
        "app-3b-shot-2-tags.png",
        "AU Wholesale ABN & GST Check | Auto-Tagging",
        "Customers are verified via webhook and tagged automatically via GraphQL 2026-01",
        "AUTO-APPROVED",
        [
            ("Approved Wholesale", ["tag: abn-verified", "tag: gst-registered", "tag: wholesale-approved"]),
            ("Exceptions Queue", ["tag: gst-not-registered", "tag: abn-review-required", "Reason saved to note"]),
            ("B2B Catalog Rules", ["Unlock trade price lists", "Trigger net-terms flow", "Audit trail recorded"]),
        ],
    )
    make_screenshot(
        "app-3b-shot-3-kyb.png",
        "AU Wholesale ABN & GST Check | Customer Metafields",
        "Stores ABR legal name, entity type, GST date, and ASIC status on customer profiles",
        "ABR + ASIC SYNC",
        [
            ("irrigating_kyb.abn", ["Value: 51824753556", "abn_status: Active", "state_postcode: QLD 4567"]),
            ("irrigating_kyb.gst", ["gst_registered: true", "effective: 2018-07-01", "match_score: 100%"]),
            ("irrigating_kyb.asic", ["asic_status: REGD", "entity_type: Pty Ltd", "verified_utc: ISO-8601"]),
        ],
    )
    print("SHOPIFY_ASSETS_GENERATED_OK")


if __name__ == "__main__":
    main()
