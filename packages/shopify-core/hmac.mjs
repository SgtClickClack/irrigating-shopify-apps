import crypto from 'node:crypto';

/**
 * Timing-safe verification of Shopify Webhook X-Shopify-Hmac-Sha256 header (base64).
 */
export function verifyShopifyWebhookHmac(rawBody, hmacHeader, apiSecret) {
  const secret = String(apiSecret || '').trim();
  const sig = String(hmacHeader || '').trim();
  if (!secret || !sig || rawBody === undefined || rawBody === null) return false;

  const computed = crypto
    .createHmac('sha256', secret)
    .update(typeof rawBody === 'string' ? rawBody : String(rawBody), 'utf8')
    .digest('base64');

  const bufA = Buffer.from(computed, 'utf8');
  const bufB = Buffer.from(sig, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Timing-safe verification of Shopify App Proxy query signature (hex).
 */
export function verifyShopifyAppProxySignature(queryParams, apiSecret) {
  const secret = String(apiSecret || '').trim();
  if (!secret || !queryParams || typeof queryParams !== 'object') return false;

  const entries = queryParams instanceof URLSearchParams
    ? Array.from(queryParams.entries())
    : Object.entries(queryParams);

  const sigEntry = entries.find(([k]) => k === 'signature');
  const sig = sigEntry ? String(sigEntry[1] || '').trim() : '';
  if (!sig) return false;

  const sorted = entries
    .filter(([k]) => k !== 'signature')
    .map(([k, v]) => `${k}=${Array.isArray(v) ? v.join(',') : String(v ?? '')}`)
    .sort()
    .join('');

  const computed = crypto.createHmac('sha256', secret).update(sorted, 'utf8').digest('hex');
  try {
    const bufA = Buffer.from(computed, 'hex');
    const bufB = Buffer.from(sig, 'hex');
    if (bufA.length === 0 || bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}
