//change-password

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('changeForm');
  const newPass = document.getElementById('newPass');
  const confirmPass = document.getElementById('confirmPass');
  const alertPlace = document.getElementById('alertPlace');

  function showAlert(msg, type='info') {
    alertPlace.innerHTML = `
      <div class="alert alert-${type} alert-dismissible fade show" role="alert">
        ${msg}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
      </div>`;
    return alertPlace.querySelector('.alert');
  }

  const token = new URLSearchParams(window.location.search).get('token');
  if (!token) {
    showAlert('Missing token in URL', 'danger');
    form.querySelector('button[type="submit"]').disabled = true;
    return;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertPlace.innerHTML = '';
    const p1 = newPass.value.trim();
    const p2 = confirmPass.value.trim();
    if (!p1 || !p2) { showAlert('Please fill both fields', 'danger'); return; }
    if (p1 !== p2) { showAlert('Passwords do not match', 'danger'); return; }
    if (p1.length < 6) { showAlert('Password must be at least 6 characters', 'danger'); return; }

    const data = new URLSearchParams();
    data.append('token', token);
    data.append('password', p1);

    try {
      const res = await fetch('reset_password.php', { method: 'POST', body: data });
      const json = await res.json();
      if (json.success) {
        showAlert(json.message, 'success');
        form.reset();
        // redirect after user closes the alert (bootstrap event)
        const alertBox = alertPlace.querySelector('.alert');
        if (alertBox) {
          alertBox.addEventListener('closed.bs.alert', () => {
            window.location.href = 'login.html';
          });
        }
      } else {
        showAlert(json.message || 'Error', 'danger');
      }
    } catch (err) {
      showAlert('Network or server error', 'danger');
    }
  });

  // Show / Hide password fields
document.querySelectorAll('.toggle-password').forEach(icon => {
  icon.addEventListener('click', () => {
    const target = document.getElementById(icon.dataset.target);

    if (target.type === "password") {
      target.type = "text";
      icon.innerHTML = `<i class="bi bi-eye"></i>`;
    } else {
      target.type = "password";
      icon.innerHTML = `<i class="bi bi-eye-slash"></i>`;
    }
  });
});

});
