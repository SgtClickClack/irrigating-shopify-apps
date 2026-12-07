import { render } from 'preact';
import { useState } from 'preact/hooks';

const PROXY_VERIFY_URL = 'https://irrigatingintelligence.com/api/proxy/abn-verify';

export default function extension() {
  render(<CustomerAccountAbnBlock />, document.body);
}

function CustomerAccountAbnBlock() {
  const [abnInput, setAbnInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  async function verifyAbn() {
    const digits = abnInput.replace(/\D/g, '');
    if (digits.length !== 11) {
      setStatus({ ok: false, message: 'Enter an 11-digit Australian Business Number.' });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${PROXY_VERIFY_URL}?abn=${encodeURIComponent(digits)}`);
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setStatus({
          ok: false,
          message: data.actionRequired || 'ABN could not be verified on the Australian Business Register.',
        });
        return;
      }
      setStatus({
        ok: true,
        message: `${data.entityName || 'Verified Business'} | ABN ${data.abnFormatted || digits} | GST: ${
          data.gstRegistered ? 'Registered' : 'Not Registered'
        }${data.asicStatus ? ` | ASIC: ${data.asicStatus}` : ''}`,
      });
    } catch {
      setStatus({ ok: false, message: 'Network error contacting ABR verification service.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <s-section heading="Australian Business &amp; GST Details">
      <s-stack direction="block" gap="base">
        <s-text>
          Verify your 11-digit ABN and GST registration status for wholesale invoicing and ATO A$1,000+ tax invoice records.
        </s-text>
        <s-text-field
          label="11-digit Australian Business Number (ABN)"
          value={abnInput}
          onChange={(e) => setAbnInput(e.target?.value || '')}
          placeholder="51 824 753 556"
        />
        <s-button onClick={verifyAbn} disabled={loading}>
          {loading ? 'Checking ABR...' : 'Verify ABN & GST Status'}
        </s-button>
        {status ? (
          <s-banner tone={status.ok ? 'success' : 'critical'}>{status.message}</s-banner>
        ) : null}
      </s-stack>
    </s-section>
  );
}
