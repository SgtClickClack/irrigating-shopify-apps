import http from 'node:http';
import { createAppSubscription } from '../../../packages/shopify-core/graphql.mjs';
import { verifyShopifyAppProxySignature } from '../../../packages/shopify-core/hmac.mjs';
import { handleComplianceWebhook } from '../../../packages/shopify-core/compliance-webhooks.mjs';
import { auditShopifyStore } from './audit-bridge.mjs';
import { generateStoreLlmsTxt } from './llms-generator.mjs';

const PORT = Number(process.env.PORT || 3010);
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

export async function handleApp3ARequest(req, res) {
  const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && urlObj.pathname === '/health') {
    return sendJson(res, 200, { ok: true, app: 'ai-search-llms-optimizer', priceUsd: 15 });
  }

  if (req.method === 'GET' && urlObj.pathname === '/api/proxy/llms') {
    if (API_SECRET && !verifyShopifyAppProxySignature(urlObj.searchParams, API_SECRET)) {
      return sendJson(res, 401, { error: 'Invalid App Proxy signature.' });
    }
    const shop = urlObj.searchParams.get('shop') || 'demo-store.myshopify.com';
    const md = generateStoreLlmsTxt({
      shop: { name: shop.replace('.myshopify.com', ''), domain: shop },
      products: [],
      collections: [],
      pages: [],
    });
    res.writeHead(200, { 'Content-Type': 'text/markdown; charset=utf-8' });
    return res.end(md);
  }

  if (req.method === 'POST' && urlObj.pathname === '/api/audit') {
    const raw = await readBody(req);
    const body = raw ? JSON.parse(raw) : {};
    if (!body.url) return sendJson(res, 400, { error: 'Missing store url.' });
    try {
      const report = await auditShopifyStore({ storeUrl: body.url, apiKey: body.apiKey });
      return sendJson(res, 200, report);
    } catch (err) {
      return sendJson(res, 424, { error: err.message });
    }
  }

  if (req.method === 'POST' && urlObj.pathname === '/api/billing/subscribe') {
    const raw = await readBody(req);
    const body = raw ? JSON.parse(raw) : {};
    try {
      const sub = await createAppSubscription({
        shopDomain: body.shopDomain,
        accessToken: body.accessToken,
        name: 'Irrigating AI-Search & llms.txt Optimizer',
        priceUsd: 15,
        trialDays: 7,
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
  res.end('<h1>Irrigating Intelligence AI-Search &amp; llms.txt Optimizer ($15/mo)</h1><p>GraphQL Admin API 2026-01 ready.</p>');
}

if (process.argv[1] && process.argv[1].endsWith('server.mjs')) {
  const server = http.createServer((req, res) => {
    void handleApp3ARequest(req, res);
  });
  server.listen(PORT, () => {
    console.log(`App 3A listening on port ${PORT}`);
  });
}
