# Irrigating Intelligence Shopify Apps Monorepo

Two Shopify App Store micro-apps built on top of the Irrigating Intelligence API Hub (`https://irrigatingintelligence.com/shopify`):

1. **App 3A: AI-Search, `llms.txt` & Product Schema Optimizer (`$15/mo`)** (`apps/ai-search-llms-optimizer`)
2. **App 3B: Australian Wholesale ABN & GST Auto-Validator (`$19-$39/mo`)** (`apps/au-wholesale-abn-validator`)

## Architecture & Compliance
- **GraphQL Admin API:** `2026-01`
- **Billing:** Native Shopify Billing API (`appSubscriptionCreate`)
- **Storefront UI:** Online Store 2.0 Theme App Extensions + Signed App Proxies
- **Privacy & Security:** Timing-safe HMAC-SHA256 verification on webhooks (`customers/data_request`, `customers/redact`, `shop/redact`, `customers/create`) and App Proxy requests.

## Quick Verification
```bash
node tests/verify-shopify-apps.mjs
python scripts/generate_store_assets.py
```

- **Live Store Scanner & Showcase:** https://irrigatingintelligence.com/shopify
- **Privacy Policy:** https://irrigatingintelligence.com/privacy/shopify-apps
- **Developer Portal:** https://irrigatingintelligence.com/dashboard

Licensed under MIT.
