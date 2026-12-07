import http from 'node:http';
import { createAppSubscription } from '../../../packages/shopify-core/graphql.mjs';
import { verifyShopifyAppProxySignature, verifyShopifyWebhookHmac } from '../../../packages/shopify-core/hmac.mjs';
import { handleComplianceWebhook } from '../../../packages/shopify-core/compliance-webhooks.mjs';
import {
  evaluateWholesaleCustomer,
  extractAbnFromCustomer,
  syncCustomerKybToShopify,
  verifyAbnViaHub,
} from './abn-validator.mjs';

const PORT = Number(process.env.PORT || 3011);
const API_SECRET = process.env.SHOPIFY_API_SECRET || '';

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
  });
}

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

export async function handleApp3BRequest(req, res) {
  const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && urlObj.pathname === '/health') {
    return sendJson(res, 200, { ok: true, app: 'au-wholesale-abn-validator', plans: [19, 39] });
  }

  if (req.method === 'GET' && urlObj.pathname === '/api/proxy/verify-abn') {
    if (API_SECRET && !verifyShopifyAppProxySignature(urlObj.searchParams, API_SECRET)) {
      return sendJson(res, 401, { error: 'Invalid App Proxy signature.' });
    }
    const abn = urlObj.searchParams.get('abn') || '';
    try {
      const kyb = await verifyAbnViaHub({ abn });
      const evaluation = evaluateWholesaleCustomer(kyb);
      return sendJson(res, 200, evaluation);
    } catch (err) {
      return sendJson(res, 424, { error: err.message });
    }
  }

  if (req.method === 'POST' && urlObj.pathname === '/api/webhooks/customers-create') {
    const rawBody = await readBody(req);
    if (API_SECRET && !verifyShopifyWebhookHmac(rawBody, req.headers['x-shopify-hmac-sha256'], API_SECRET)) {
      return sendJson(res, 401, { error: 'Invalid webhook signature.' });
    }
    const customer = rawBody ? JSON.parse(rawBody) : {};
    const abn = extractAbnFromCustomer(customer);
    if (!abn) {
      return sendJson(res, 200, { skipped: true, reason: 'No ABN found in customer payload.' });
    }
    try {
      const kyb = await verifyAbnViaHub({ abn });
      const evaluation = evaluateWholesaleCustomer(kyb);
      const shopDomain = String(req.headers['x-shopify-shop-domain'] || '');
      const accessToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN || '';
      if (shopDomain && accessToken && customer.id) {
        await syncCustomerKybToShopify({
          shopDomain,
          accessToken,
          customerId: customer.id,
          evaluation,
        });
      }
      return sendJson(res, 200, { verified: true, evaluation });
    } catch (err) {
      return sendJson(res, 424, { error: err.message });
    }
  }

  if (req.method === 'POST' && urlObj.pathname === '/api/billing/subscribe') {
    const raw = await readBody(req);
    const body = raw ? JSON.parse(raw) : {};
    const tier = String(body.tier || 'starter').toLowerCase();
    const priceUsd = tier === 'pro' ? 39 : 19;
    const planName = tier === 'pro' ? 'AU Wholesale ABN Validator Pro (Unlimited)' : 'AU Wholesale ABN Validator Starter (250/mo)';
    try {
      const sub = await createAppSubscription({
        shopDomain: body.shopDomain,
        accessToken: body.accessToken,
        name: planName,
        priceUsd,
        trialDays: 14,
        returnUrl: body.returnUrl || 'https://irrigatingintelligence.com/shopify',
        test: Boolean(body.test),
      });
      return sendJson(res, 200, sub);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === 'POST' && urlObj.pathname === '/api/webhooks/compliance') {
    const rawBody = await readBody(req);
    const out = handleComplianceWebhook({
      rawBody,
      hmacHeader: req.headers['x-shopify-hmac-sha256'],
      topic: req.headers['x-shopify-topic'],
      apiSecret: API_SECRET,
    });
    return sendJson(res, out.status, out.body);
  }

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<h1>Irrigating Intelligence AU Wholesale ABN &amp; GST Validator ($19-$39/mo)</h1><p>GraphQL Admin API 2026-01 ready.</p>');
}

if (process.argv[1] && process.argv[1].endsWith('server.mjs')) {
  const server = http.createServer((req, res) => {
    void handleApp3BRequest(req, res);
  });
  server.listen(PORT, () => {
    console.log(`App 3B listening on port ${PORT}`);
  });
}
