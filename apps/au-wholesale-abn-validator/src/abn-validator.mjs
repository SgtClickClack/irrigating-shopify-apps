import { shopifyAdminGraphql } from '../../../packages/shopify-core/graphql.mjs';

const HUB_BASE = 'https://irrigatingintelligence.com';

export function normalizeAbn(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  return digits.length === 11 ? digits : null;
}

export function extractAbnFromCustomer(customer) {
  if (!customer || typeof customer !== 'object') return null;
  const note = String(customer.note || '');
  const mNote = note.match(/\b(\d{2}\s?\d{3}\s?\d{3}\s?\d{3})\b/);
  if (mNote) return normalizeAbn(mNote[1]);
  if (customer.tax_exemptions && Array.isArray(customer.tax_exemptions)) {
    for (const t of customer.tax_exemptions) {
      const n = normalizeAbn(String(t));
      if (n) return n;
    }
  }
  return null;
}

export async function verifyAbnViaHub({ abn, apiKey }) {
  const clean = normalizeAbn(abn);
  if (!clean) {
    return {
      abn: null,
      abnChecksumValid: false,
      kybSummary: { pass: false, isActiveAbn: false, gstRegistered: false, riskFlags: ['INVALID_ABN_FORMAT'] },
    };
  }
  const key = String(apiKey || process.env.IRRIGATING_API_KEY || '').trim();
  if (!key) {
    throw new Error('Missing IRRIGATING_API_KEY for /api/au-kyb verification.');
  }
  const res = await fetch(`${HUB_BASE}/api/au-kyb?abn=${encodeURIComponent(clean)}&includeTenders=false`, {
    headers: { 'X-API-Key': key },
    signal: AbortSignal.timeout(8000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `AU KYB check failed (HTTP ${res.status})`);
  }
  return data;
}

/**
 * Deterministic wholesale approval evaluator from /api/au-kyb payload.
 */
export function evaluateWholesaleCustomer(kybData) {
  const summary = kybData?.kybSummary || {};
  const abr = kybData?.abr || {};
  const asicCompanies = Array.isArray(kybData?.asicCompanies) ? kybData.asicCompanies : [];
  const riskFlags = Array.isArray(summary.riskFlags) ? summary.riskFlags : [];

  const isActiveAbn = Boolean(summary.isActiveAbn);
  const gstRegistered = Boolean(summary.gstRegistered);
  const hasDeregisteredAsic =
    riskFlags.includes('DEREGISTERED_ASIC_COMPANY_MATCH') ||
    asicCompanies.some((c) => String(c.status || '').toUpperCase() === 'DRGD');

  const approved = isActiveAbn && !hasDeregisteredAsic;
  const tags = [];
  if (approved) {
    tags.push('abn-verified', 'wholesale-approved');
  } else {
    tags.push('abn-review-required');
  }
  if (gstRegistered) {
    tags.push('gst-registered');
  } else {
    tags.push('not-gst-registered');
  }

  const asicStatus = asicCompanies[0]?.status || (summary.isAsicRegisteredCompany ? 'REGD' : 'N/A');
  const metafields = [
    { namespace: 'irrigating_kyb', key: 'abn', type: 'single_line_text_field', value: String(kybData?.abn || '') },
    { namespace: 'irrigating_kyb', key: 'entity_name', type: 'single_line_text_field', value: String(abr.entityName || '') },
    { namespace: 'irrigating_kyb', key: 'abn_status', type: 'single_line_text_field', value: String(abr.abnStatus || (isActiveAbn ? 'Active' : 'Inactive')) },
    { namespace: 'irrigating_kyb', key: 'gst_registered', type: 'boolean', value: gstRegistered ? 'true' : 'false' },
    { namespace: 'irrigating_kyb', key: 'asic_status', type: 'single_line_text_field', value: String(asicStatus) },
    { namespace: 'irrigating_kyb', key: 'verified_at', type: 'single_line_text_field', value: String(kybData?.checkedAt || new Date().toISOString()) },
  ];

  return {
    approved,
    isActiveAbn,
    gstRegistered,
    hasDeregisteredAsic,
    entityName: abr.entityName || null,
    abn: kybData?.abn || null,
    abnFormatted: kybData?.abnFormatted || null,
    tags,
    metafields,
  };
}

const SYNC_CUSTOMER_MUTATION = `
  mutation SyncWholesaleKyb($id: ID!, $tags: [String!]!, $metafields: [MetafieldsSetInput!]!) {
    tagsAdd(id: $id, tags: $tags) {
      userErrors { field message }
    }
    metafieldsSet(metafields: $metafields) {
      userErrors { field message }
    }
  }
`;

export async function syncCustomerKybToShopify({ shopDomain, accessToken, customerId, evaluation }) {
  const gid = String(customerId).startsWith('gid://')
    ? String(customerId)
    : `gid://shopify/Customer/${customerId}`;
  const metafields = evaluation.metafields.map((m) => ({
    ownerId: gid,
    namespace: m.namespace,
    key: m.key,
    type: m.type,
    value: m.value,
  }));
  return shopifyAdminGraphql(shopDomain, accessToken, SYNC_CUSTOMER_MUTATION, {
    id: gid,
    tags: evaluation.tags,
    metafields,
  });
}
