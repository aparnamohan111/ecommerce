// forget.js
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('forgetForm');
  const emailInput = document.getElementById('email');
  const submitBtn = document.getElementById('submitBtn');
  const btnText = document.getElementById('btnText');
  const btnSpinner = document.getElementById('btnSpinner');
  const alertPlaceholder = document.getElementById('alertPlaceholder');

  function showAlert(msg, type='info') {
    alertPlaceholder.innerHTML = `
      <div class="alert alert-${type} alert-dismissible fade show" role="alert">
        ${msg}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
      </div>`;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertPlaceholder.innerHTML = '';
    const email = emailInput.value.trim();
    if (!email) { showAlert('Please enter email', 'danger'); return; }

    submitBtn.disabled = true;
    btnText.classList.add('d-none');
    btnSpinner.classList.remove('d-none');

    const data = new URLSearchParams();
    data.append('email', email);

    try {
      const res = await fetch('forgot_request.php', {
        method: 'POST',
        body: data
      });
      const json = await res.json();
      if (json.success) {
        showAlert(json.message + (json.reset_url ? `<br><small>Test link: <a href="${json.reset_url}">${json.reset_url}</a></small>` : ''), 'success');
        form.reset();
      } else {
        showAlert(json.message || 'Error', 'danger');
      }
    } catch (err) {
      showAlert('Network or server error', 'danger');
    } finally {
      submitBtn.disabled = false;
      btnText.classList.remove('d-none');
      btnSpinner.classList.add('d-none');
    }
  });
});
