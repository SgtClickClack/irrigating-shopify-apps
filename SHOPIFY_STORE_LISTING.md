# Shopify App Store Submission Packet (Apps 3A & 3B)

Both apps adhere strictly to Shopify's 2026 App Store requirements:
- **API Version:** GraphQL Admin API `2026-10`
- **Billing:** Shopify App Pricing (Shopify hosts the plan page; do not call `appSubscriptionCreate`)
- **Storefront & Account Integration:** Customer Account UI Extensions + Online Store 2.0 Theme App Extensions + App Proxies (all Shopify plans including Basic, Grow, Advanced, and Plus; zero `theme.liquid` edits)
- **Compliance Webhooks:** HMAC-SHA256 verified `customers/data_request`, `customers/redact`, `shop/redact`
- **Privacy Policy URL:** `https://irrigatingintelligence.com/privacy/merchant-apps`
- **App Showcase & Scanner URL:** `https://irrigatingintelligence.com/ecommerce`

---

## Flagship Submission: App 3B - Irrigating AU ABN & GST Verify
- **Pricing:** `$19 USD / month` Starter (14-day free trial) | `$39 USD / month` Pro (unlimited customer checks). Starter covers 250 checks a month. Do not advertise alerts, metafields or priority approval: they are not built
- **Scopes:** `read_customers,write_customers,write_app_proxy`
- **App Proxy:** `/apps/abn-verify`
- **Extensions Included:**
  - `extensions/wholesale-abn-form` (Online Store 2.0 Theme App Block)
  - `extensions/customer-account-abn` (Preact Customer Account UI Extension supporting Basic, Grow, Advanced, and Plus plans)
- **Icon:** `store-assets/app-3b-icon-1200x1200.png` (1200x1200)
- **Banner & Screenshots:** `store-assets/app-3b-banner-1600x900.png`, `app-3b-shot-1-signup.png`, `app-3b-shot-2-tags.png`, `app-3b-shot-3-kyb.png`

---

## Deprecated / Killed: App 3A (/llms.txt & AI-SEO Optimizer)
- **Status:** Deprecated (do not submit for App Store review).
- **Reason:** Shopify rolled out native `/llms.txt` and `/agents.md` storefront routes in May 2026 overriding URL redirects/proxies, while Nov 10, 2026 review limits restrict organizations to 1 app in review at a time. The live `/api/shopify-preview` web scanner remains available on `irrigatingintelligence.com/ecommerce` as a free SEO lead magnet.

---

## Deployment Commands for Shopify Partners CLI
1. Authenticate with your Shopify Partner account: `npx @shopify/cli@latest auth login`
2. In `apps/ai-search-llms-optimizer` or `apps/au-wholesale-abn-validator`, replace `client_id` in `shopify.app.toml` with the Partner Dashboard Client ID.
3. Run `npx @shopify/cli@latest app deploy` to publish the app configuration, App Proxy, webhooks, and Theme App Extensions.
