export const DEFAULT_SHOPIFY_API_VERSION = '2026-01';

/**
 * Execute a Shopify Admin GraphQL 2026-01 query or mutation.
 */
export async function shopifyAdminGraphql(
  shopDomain,
  accessToken,
  query,
  variables = {},
  apiVersion = DEFAULT_SHOPIFY_API_VERSION
) {
  const cleanShop = String(shopDomain || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');
  if (!cleanShop || !cleanShop.endsWith('.myshopify.com')) {
    throw new Error('Invalid myshopify.com shop domain.');
  }
  if (!accessToken) {
    throw new Error('Missing Shopify Admin access token.');
  }

  const endpoint = `https://${cleanShop}/admin/api/${apiVersion}/graphql.json`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': accessToken,
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(8000),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Shopify GraphQL HTTP ${res.status}: ${JSON.stringify(json.errors || json)}`);
  }
  if (Array.isArray(json.errors) && json.errors.length > 0) {
    throw new Error(`Shopify GraphQL errors: ${json.errors.map((e) => e.message).join('; ')}`);
  }
  return json.data || {};
}

const APP_SUBSCRIPTION_CREATE_MUTATION = `
  mutation AppSubscriptionCreate(
    $name: String!,
    $lineItems: [AppSubscriptionLineItemInput!]!,
    $returnUrl: URL!,
    $trialDays: Int,
    $test: Boolean
  ) {
    appSubscriptionCreate(
      name: $name,
      lineItems: $lineItems,
      returnUrl: $returnUrl,
      trialDays: $trialDays,
      test: $test
    ) {
      userErrors {
        field
        message
      }
      confirmationUrl
      appSubscription {
        id
        status
      }
    }
  }
`;

/**
 * Create a recurring Shopify Billing API subscription using GraphQL 2026-01.
 */
export async function createAppSubscription({
  shopDomain,
  accessToken,
  name,
  priceUsd,
  trialDays = 7,
  returnUrl,
  test = false,
}) {
  const data = await shopifyAdminGraphql(shopDomain, accessToken, APP_SUBSCRIPTION_CREATE_MUTATION, {
    name,
    returnUrl,
    trialDays,
    test,
    lineItems: [
      {
        plan: {
          appRecurringPricingDetails: {
            price: { amount: Number(priceUsd), currencyCode: 'USD' },
            interval: 'EVERY_30_DAYS',
          },
        },
      },
    ],
  });

  const payload = data.appSubscriptionCreate || {};
  if (Array.isArray(payload.userErrors) && payload.userErrors.length > 0) {
    throw new Error(payload.userErrors.map((e) => e.message).join('; '));
  }
  return {
    confirmationUrl: payload.confirmationUrl || null,
    appSubscription: payload.appSubscription || null,
  };
}
