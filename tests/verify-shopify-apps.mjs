import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { verifyShopifyAppProxySignature, verifyShopifyWebhookHmac } from '../packages/shopify-core/hmac.mjs';
import { handleComplianceWebhook } from '../packages/shopify-core/compliance-webhooks.mjs';
import { buildProductJsonLd, generateStoreLlmsTxt } from '../apps/ai-search-llms-optimizer/src/llms-generator.mjs';
import { evaluateWholesaleCustomer } from '../apps/au-wholesale-abn-validator/src/abn-validator.mjs';

const SECRET = 'shpss_test_secret_123456';
const rawBody = JSON.stringify({ shop_id: 99, shop_domain: 'acme-au.myshopify.com' });
const validHmac = crypto.createHmac('sha256', SECRET).update(rawBody, 'utf8').digest('base64');

assert.equal(verifyShopifyWebhookHmac(rawBody, validHmac, SECRET), true);
assert.equal(verifyShopifyWebhookHmac(rawBody, 'tampered_sig', SECRET), false);

const compOk = handleComplianceWebhook({
  rawBody,
  hmacHeader: validHmac,
  topic: 'customers/redact',
  apiSecret: SECRET,
});
assert.equal(compOk.status, 200);
assert.equal(compOk.body.topic, 'customers/redact');

const compBad = handleComplianceWebhook({
  rawBody,
  hmacHeader: 'invalid',
  topic: 'shop/redact',
  apiSecret: SECRET,
});
assert.equal(compBad.status, 401);

// App Proxy signature test
const params = new URLSearchParams({ shop: 'acme-au.myshopify.com', timestamp: '1700000000', path_prefix: '/apps/llms' });
const sorted = Array.from(params.entries())
  .map(([k, v]) => `${k}=${v}`)
  .sort()
  .join('');
const proxySig = crypto.createHmac('sha256', SECRET).update(sorted, 'utf8').digest('hex');
params.set('signature', proxySig);
assert.equal(verifyShopifyAppProxySignature(params, SECRET), true);
params.set('signature', 'deadbeef'.repeat(8));
assert.equal(verifyShopifyAppProxySignature(params, SECRET), false);

// App 3A llms.txt & JSON-LD tests
const llmsTxt = generateStoreLlmsTxt({
  shop: { name: 'Coastal Surf Supply', domain: 'coastalsurf.com.au', currency: 'AUD' },
  products: [{ title: 'Eco Wax', handle: 'eco-wax', price: '12.00', summary: 'Organic surf wax' }],
  collections: [{ title: 'Surf Gear', handle: 'surf-gear' }],
  pages: [{ title: 'Shipping Policy', handle: 'shipping' }],
});
assert.ok(llmsTxt.includes('# Coastal Surf Supply'));
assert.ok(llmsTxt.includes('Eco Wax'));
const ld = buildProductJsonLd({ title: 'Eco Wax', handle: 'eco-wax', price: '12.00', vendor: 'Coastal' }, { domain: 'coastalsurf.com.au', currency: 'AUD' });
assert.equal(ld['@type'], 'Product');
assert.equal(ld.offers.priceCurrency, 'AUD');

// App 3B wholesale evaluator tests
const passEval = evaluateWholesaleCustomer({
  abn: '53102443916',
  abnFormatted: '53 102 443 916',
  abr: { entityName: 'ATLASSIAN PTY LTD', abnStatus: 'Active' },
  asicCompanies: [{ status: 'REGD' }],
  kybSummary: { isActiveAbn: true, gstRegistered: true, isAsicRegisteredCompany: true, riskFlags: [] },
});
assert.equal(passEval.approved, true);
assert.ok(passEval.tags.includes('wholesale-approved'));
assert.ok(passEval.tags.includes('gst-registered'));

const cancelledEval = evaluateWholesaleCustomer({
  abn: '11111111111',
  abr: { entityName: 'OLD CO', abnStatus: 'Cancelled' },
  kybSummary: { isActiveAbn: false, gstRegistered: false, riskFlags: ['INACTIVE_OR_CANCELLED_ABN'] },
});
assert.equal(cancelledEval.approved, false);
assert.ok(cancelledEval.tags.includes('abn-review-required'));

const drgdEval = evaluateWholesaleCustomer({
  abn: '53102443916',
  abr: { entityName: 'DRGD PTY LTD', abnStatus: 'Active' },
  asicCompanies: [{ status: 'DRGD' }],
  kybSummary: { isActiveAbn: true, gstRegistered: true, riskFlags: ['DEREGISTERED_ASIC_COMPANY_MATCH'] },
});
assert.equal(drgdEval.approved, false);
assert.ok(drgdEval.tags.includes('abn-review-required'));

// Verify App 3B brand-first TOML, 2026-10 GraphQL API version, and Customer Account UI Extension
const root = path.resolve(import.meta.dirname, '..');
const { DEFAULT_SHOPIFY_API_VERSION } = await import('../packages/shopify-core/graphql.mjs');
assert.equal(DEFAULT_SHOPIFY_API_VERSION, '2026-10');

const app3bToml = fs.readFileSync(
  path.join(root, 'apps', 'au-wholesale-abn-validator', 'shopify.app.toml'),
  'utf8'
);
assert.ok(app3bToml.includes('name = "Irrigating AU ABN & GST Verify"'), 'App 3B must use brand-first name');
assert.ok(app3bToml.includes('api_version = "2026-10"'), 'App 3B webhooks must target 2026-10');

const custExtToml = fs.readFileSync(
  path.join(root, 'apps', 'au-wholesale-abn-validator', 'extensions', 'customer-account-abn', 'shopify.extension.toml'),
  'utf8'
);
assert.ok(custExtToml.includes('network_access = true'), 'Customer Account UI extension requires network_access = true');
assert.ok(/owner_type\s*=\s*"CUSTOMER"/i.test(custExtToml), 'Customer Account UI extension metafields must declare owner_type = "CUSTOMER"');

// Zero em-dash / en-dash / secret leak scan across monorepo
const SECRET_PREFIX_RE = new RegExp('(?:rk|sk)_' + 'live_');
function scan(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) scan(full);
    else if (/\.(mjs|js|toml|liquid|md|py)$/i.test(e.name)) {
      const txt = fs.readFileSync(full, 'utf8');
      assert.ok(!txt.includes('\u2014') && !txt.includes('\u2013'), `Dash tell found in ${full}`);
      assert.ok(!SECRET_PREFIX_RE.test(txt), `Secret leak found in ${full}`);
    }
  }
}
scan(root);

console.log('ALL_SHOPIFY_TESTS_PASSED');
