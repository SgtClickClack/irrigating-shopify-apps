# Shopify App Store Submission Packet (Apps 3A & 3B)

Both apps adhere strictly to Shopify's 2026 App Store requirements:
- **API Version:** GraphQL Admin API `2026-01`
- **Billing:** Native Shopify Billing API (`appSubscriptionCreate`)
- **Storefront Integration:** Online Store 2.0 Theme App Extensions + App Proxies (zero `theme.liquid` injection)
- **Compliance Webhooks:** HMAC-SHA256 verified `customers/data_request`, `customers/redact`, `shop/redact`
- **Privacy Policy URL:** `https://irrigatingintelligence.com/privacy/shopify-apps`
- **App Showcase & Scanner URL:** `https://irrigatingintelligence.com/shopify`

---

## App 3A: Irrigating AI-Search, llms.txt & Schema Optimizer
- **Pricing:** `$15 USD / month` (7-day free trial via Shopify Billing API)
- **Scopes:** `read_products,read_content`
- **App Proxy:** `/apps/llms`
- **Icon:** `store-assets/app-3a-icon-1200x1200.png` (1200x1200)
- **Banner:** `store-assets/app-3a-banner-1600x900.png` (1600x900)
- **Key Features:**
  1. Auto-generates `/llms.txt` product and collection catalog for ChatGPT Shopping, Claude, and Perplexity.
  2. Audits `robots.txt` access across 12 AI crawlers (`GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, etc.).
  3. Online Store 2.0 Theme App Block adds Schema.org `Product` + `Offer` JSON-LD and `<link rel="alternate" type="text/markdown">` without editing theme files.

---

## App 3B: Irrigating AU Wholesale ABN & GST Auto-Validator
- **Pricing:** `$19 USD / month` Starter (up to 250 validations/mo) | `$39 USD / month` Pro (unlimited) with 14-day free trial
- **Scopes:** `read_customers,write_customers`
- **App Proxy:** `/apps/abn-verify`
- **Icon:** `store-assets/app-3b-icon-1200x1200.png` (1200x1200)
- **Banner:** `store-assets/app-3b-banner-1600x900.png` (1600x900)
- **Key Features:**
  1. Live storefront Theme App Block verifies 11-digit ABNs and GST status on wholesale registration pages.
  2. `customers/create` webhook checks ABR + ASIC status via Irrigating Intelligence `/api/au-kyb`.
  3. Automatically adds `abn-verified`, `gst-registered`, `wholesale-approved`, or `abn-review-required` customer tags and `irrigating_kyb.*` metafields via GraphQL `2026-01`.

---

## Deployment Commands for Shopify Partners CLI
1. Authenticate with your Shopify Partner account: `npx @shopify/cli@latest auth login`
2. In `apps/ai-search-llms-optimizer` or `apps/au-wholesale-abn-validator`, replace `client_id` in `shopify.app.toml` with the Partner Dashboard Client ID.
3. Run `npx @shopify/cli@latest app deploy` to publish the app configuration, App Proxy, webhooks, and Theme App Extensions.
