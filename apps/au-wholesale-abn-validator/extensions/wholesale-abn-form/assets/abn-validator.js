(function () {
  var btn = document.getElementById('ii-verify-abn-btn');
  var input = document.getElementById('ii-wholesale-abn');
  var statusEl = document.getElementById('ii-abn-status');
  if (!btn || !input || !statusEl) return;

  btn.addEventListener('click', function () {
    var abn = String(input.value || '').replace(/\D/g, '');
    if (abn.length !== 11) {
      statusEl.textContent = 'Enter a valid 11-digit Australian Business Number.';
      statusEl.style.color = '#be123c';
      return;
    }
    statusEl.textContent = 'Verifying ABN and GST status with ABR...';
    statusEl.style.color = '#334155';
    fetch('/apps/abn-verify/abn-verify?abn=' + encodeURIComponent(abn))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.valid) {
          statusEl.textContent = 'Verified: ' + (data.entityName || abn) + (data.gstRegistered ? ' (GST Registered)' : ' (Not GST Registered)');
          statusEl.style.color = '#047857';
        } else {
          statusEl.textContent = 'We could not verify this ABN. Check the number and try again.';
          statusEl.style.color = '#be123c';
        }
      })
      .catch(function () {
        statusEl.textContent = 'We could not check this ABN right now. Please try again shortly.';
        statusEl.style.color = '#b45309';
      });
  });
})();
