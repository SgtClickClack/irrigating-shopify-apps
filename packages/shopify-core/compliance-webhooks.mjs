import { verifyShopifyWebhookHmac } from './hmac.mjs';

const MANDATORY_TOPICS = new Set([
  'customers/data_request',
  'customers/redact',
  'shop/redact',
]);

/**
 * Handle Shopify mandatory GDPR/CCPA compliance webhooks with strict HMAC-SHA256 verification.
 */
export function handleComplianceWebhook({ rawBody, hmacHeader, topic, apiSecret }) {
  if (!verifyShopifyWebhookHmac(rawBody, hmacHeader, apiSecret)) {
    return {
      status: 401,
      body: { error: 'Invalid X-Shopify-Hmac-Sha256 webhook signature.' },
    };
  }

  let payload = {};
  try {
    payload = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return { status: 400, body: { error: 'Invalid JSON webhook payload.' } };
  }

  const normalizedTopic = String(topic || '').trim().toLowerCase();
  if (!MANDATORY_TOPICS.has(normalizedTopic)) {
    return {
      status: 200,
      body: { received: true, ignored: normalizedTopic || 'unknown' },
    };
  }

  return {
    status: 200,
    body: {
      received: true,
      topic: normalizedTopic,
      shopDomain: payload.shop_domain || null,
      shopId: payload.shop_id || null,
      processedAt: new Date().toISOString(),
    },
  };
}
