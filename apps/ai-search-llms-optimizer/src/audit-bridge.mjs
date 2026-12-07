const HUB_BASE = 'https://irrigatingintelligence.com';

/**
 * Run a combined AI-Readiness + SEO Metadata audit against Irrigating Intelligence Hub.
 */
export async function auditShopifyStore({ storeUrl, apiKey }) {
  const cleanUrl = /^https?:\/\//i.test(storeUrl) ? storeUrl : `https://${storeUrl}`;
  const key = String(apiKey || process.env.IRRIGATING_API_KEY || '').trim();
  if (!key) {
    throw new Error('Missing IRRIGATING_API_KEY to run Hub store audit.');
  }

  const headers = { 'X-API-Key': key };
  const [aiRes, seoRes] = await Promise.all([
    fetch(`${HUB_BASE}/api/ai-readiness?url=${encodeURIComponent(cleanUrl)}`, {
      headers,
      signal: AbortSignal.timeout(9000),
    }),
    fetch(`${HUB_BASE}/api/seo-meta?url=${encodeURIComponent(cleanUrl)}`, {
      headers,
      signal: AbortSignal.timeout(9000),
    }),
  ]);

  const aiJson = await aiRes.json().catch(() => ({}));
  const seoJson = await seoRes.json().catch(() => ({}));
  if (!aiRes.ok) {
    throw new Error(aiJson.error || `AI-Readiness check returned HTTP ${aiRes.status}`);
  }

  const aiBots = aiJson.aiBots || {};
  const blockedBots = Object.entries(aiBots)
    .filter(([, status]) => status === 'blocked')
    .map(([bot]) => bot);

  const jsonLd = Array.isArray(seoJson.jsonLd) ? seoJson.jsonLd : [];
  const hasProductSchema = jsonLd.some((item) =>
    JSON.stringify(item).toLowerCase().includes('"product"')
  );

  return {
    url: cleanUrl,
    aiReadinessScore: Number(aiJson.score ?? 0),
    hasLlmsTxt: Boolean(aiJson.hasLlmsTxt),
    hasSitemap: Boolean(aiJson.hasSitemap),
    blockedAiBots: blockedBots,
    aiBots,
    hasProductSchema,
    hasOpenGraph: Boolean(seoJson.seo?.hasOpenGraph),
    title: seoJson.seo?.title || null,
    checkedAt: new Date().toISOString(),
  };
}
