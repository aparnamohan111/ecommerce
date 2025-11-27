//login

(function(){
    // Elements
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passInput = document.getElementById('password');
    const toggle = document.getElementById('showHide');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');
    const btnSpinner = document.getElementById('btnSpinner');
    const alertPlaceholder = document.getElementById('alertPlaceholder');

    // show / hide password
    toggle.addEventListener('click', () => {
      const isPwd = passInput.type === 'password';
      passInput.type = isPwd ? 'text' : 'password';
      toggle.textContent = isPwd ? 'Hide' : 'Show';
    });

    // show alert
    function showAlert(message, type = 'danger') {
      alertPlaceholder.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
          ${message}
          <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
      `;
    }

    // login submit
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // loading state
      submitBtn.disabled = true;
      btnText.classList.add('d-none');
      btnSpinner.classList.remove('d-none');

      // REAL AJAX request
      fetch("login.php", {
        method: "POST",
        body: new FormData(loginForm)
      })
      .then(res => res.json())
      .then(data => {
        submitBtn.disabled = false;
        btnText.classList.remove('d-none');
        btnSpinner.classList.add('d-none');

        if (data.success) {
  showAlert(data.message, "success");

  // Redirect to home page
  setTimeout(() => {
    window.location.href = "index.html";
  }, 600);
}

 else {
          showAlert(data.message, "danger");
        }
      })
      .catch(err => {
        submitBtn.disabled = false;
        btnText.classList.remove('d-none');
        btnSpinner.classList.add('d-none');
        showAlert("Server error. Try again.", "danger");
      });
    });
})();
