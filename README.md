# Irrigating Intelligence Shopify Apps Monorepo

Flagship Shopify App Store solution plus archived reference package built on the Irrigating Intelligence API Hub (`https://irrigatingintelligence.com/ecommerce`):

1. **Flagship Active App (App 3B): Irrigating AU ABN & GST Verify (`$19-$39/mo`)** (`apps/au-wholesale-abn-validator`) - Customer Account UI Extension (works on Basic, Grow, Advanced, and Plus) + Online Store 2.0 Theme App Block + GraphQL `2026-10`.
2. **Archived / Deprecated (App 3A): AI-Search & `llms.txt` Optimizer** (`apps/ai-search-llms-optimizer`) - Kept for reference only; killed due to Shopify's May 2026 native `/llms.txt` and `/agents.md` rollout.

## Architecture & Compliance
- **GraphQL Admin API:** `2026-10`
- **Billing:** Shopify App Pricing (`$19/mo` Starter, `$39/mo` Pro, 14-day free trial)
- **Storefront & Account UI:** Customer Account UI Extensions (`network_access = true`, explicit `owner_type = "customer"`) + Online Store 2.0 Theme App Extensions + Signed App Proxies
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
