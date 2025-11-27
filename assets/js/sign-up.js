
//sign-up

'use strict';

  (function () {
    // Short helpers: show/hide which prefer restoring natural display (non-debug)
    function _getDisplay(el) {
      const d = el.dataset._origDisplay;
      if (d !== undefined) return d;
      // fallback: treat small/help text as block
      return window.getComputedStyle(el).display === 'inline' ? 'inline' : 'block';
    }

    function _localShow(el) {
      if (!el) return false;
      // restore inline display if we saved one
      const orig = el.dataset._origDisplay;
      if (orig !== undefined) {
        el.style.display = orig || '';
        delete el.dataset._origDisplay;
      } else {
        // if currently hidden, set a sensible display
        const comp = window.getComputedStyle(el);
        if (comp.display === 'none') {
          el.style.display = 'block';
        }
      }
      el.classList.add('visible');        // our CSS uses .visible to show
      el.classList.remove('d-none');
      el.style.visibility = '';
      el.style.opacity = '';
      el.removeAttribute('aria-hidden');
      return true;
    }

    function _localHide(el) {
      if (!el) return false;
      // save current inline display so we can restore later
      if (el.dataset._origDisplay === undefined) el.dataset._origDisplay = el.style.display || '';
      el.classList.remove('visible');
      el.classList.add('d-none');
      el.style.setProperty('display','none','important');
      el.setAttribute('aria-hidden','true');
      return true;
    }

    // Expose easy-to-call global functions (for console or other scripts)
    window.show = function (elOrId) {
      const el = typeof elOrId === 'string' ? document.getElementById(elOrId) : elOrId;
      return _localShow(el);
    };
    window.hide = function (elOrId) {
      const el = typeof elOrId === 'string' ? document.getElementById(elOrId) : elOrId;
      return _localHide(el);
    };

    // Optional forceful debug helper (only used when you need it)
    window._forceShowElement = function(el) {
      if (!el) return false;
      el.style.setProperty('display','block','important');
      el.style.setProperty('visibility','visible','important');
      el.style.setProperty('opacity','1','important');
      el.classList.remove('d-none');
      el.classList.add('visible');
      el.removeAttribute('aria-hidden');
      return true;
    };

    // On DOM ready: wire elements and behavior
    document.addEventListener('DOMContentLoaded', function () {
      const form = document.getElementById('signupForm');
      const firstName = document.getElementById('first_name');
      const email = document.getElementById('email');
      const password = document.getElementById('password');
      const passwordConfirm = document.getElementById('password_confirm');
      const submitBtn = document.getElementById('submitBtn');
      const btnText = document.getElementById('btnText');
      const btnSpinner = document.getElementById('btnSpinner');
      const alertPlaceholder = document.getElementById('alertPlaceholder');

      const firstNameHelp = document.getElementById('firstNameHelp');
      const emailHelp = document.getElementById('emailHelp');
      const passwordHelp = document.getElementById('passwordHelp');
      const confirmHelp = document.getElementById('confirmHelp');

      // defensive: ensure elements exist before adding listeners
      if (!form) return console.error('signup form not found');

      function showAlert(message, type = 'info', redirectOnClose = false) {
        if (!alertPlaceholder) {
          alert(message);
          return;
        }
        alertPlaceholder.innerHTML = `
          <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" id="alertCloseBtn"></button>
          </div>
        `;
        if (redirectOnClose) {
          const closeBtn = document.getElementById('alertCloseBtn');
          if (closeBtn) closeBtn.addEventListener('click', () => (window.location.href = 'login.html'));
        }
      }

      function isValidEmail(v) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      }

      // Toggle password visibility
      const togglePass = document.getElementById('togglePass');
      const toggleConfirm = document.getElementById('toggleConfirm');
      if (togglePass && password) {
        togglePass.addEventListener('click', function () {
          const showHide = document.getElementById('showHide');
          if (password.type === 'password') {
            password.type = 'text';
            showHide.textContent = 'Hide';
          } else {
            password.type = 'password';
            showHide.textContent = 'Show';
          }
        });
      }
      if (toggleConfirm && passwordConfirm) {
        toggleConfirm.addEventListener('click', function () {
          const showHideConfirm = document.getElementById('showHideConfirm');
          if (passwordConfirm.type === 'password') {
            passwordConfirm.type = 'text';
            showHideConfirm.textContent = 'Hide';
          } else {
            passwordConfirm.type = 'password';
            showHideConfirm.textContent = 'Show';
          }
        });
      }

      // Live validation: password fields
      function validatePasswords() {
        const pass = password ? password.value : '';
        const conf = passwordConfirm ? passwordConfirm.value : '';

        if (passwordHelp) {
          if (pass.length > 0 && pass.length < 6) {
            passwordHelp.textContent = 'Password must be at least 6 characters.';
            passwordHelp.classList.remove('text-success');
            passwordHelp.classList.add('text-danger');
            window.show(passwordHelp);
          } else {
            passwordHelp.textContent = '';
            window.hide(passwordHelp);
          }
        }

        if (!confirmHelp) return false;
        if (conf.length === 0) {
          confirmHelp.textContent = '';
          confirmHelp.classList.remove('text-success', 'text-danger');
          window.hide(confirmHelp);
          return false;
        }

        if (pass === conf) {
          confirmHelp.textContent = 'Passwords match';
          confirmHelp.classList.remove('text-danger');
          confirmHelp.classList.add('text-success');
          window.show(confirmHelp);
          return true;
        } else {
          confirmHelp.textContent = 'Passwords do not match';
          confirmHelp.classList.remove('text-success');
          confirmHelp.classList.add('text-danger');
          window.show(confirmHelp);
          return false;
        }
      }

      if (password) password.addEventListener('input', validatePasswords);
      if (passwordConfirm) passwordConfirm.addEventListener('input', validatePasswords);

      // Live email validation
      if (email) {
        email.addEventListener('input', function () {
          const v = email.value.trim();
          if (v.length === 0) { window.hide(emailHelp); return; }
          if (!isValidEmail(v)) {
            emailHelp.textContent = 'Please enter a valid email address.';
            window.show(emailHelp);
          } else {
            window.hide(emailHelp);
          }
        });
      }

      // First name validation on blur
      if (firstName) {
        firstName.addEventListener('blur', function () {
          if (firstName.value.trim().length === 0) {
            firstNameHelp.textContent = 'First name is required.';
            window.show(firstNameHelp);
          } else {
            window.hide(firstNameHelp);
          }
        });
      }

      // Form submit
      form.addEventListener('submit', function (e) {
        e.preventDefault();

        // clear previous alerts
        if (alertPlaceholder) alertPlaceholder.innerHTML = '';

        // final checks
        if (!firstName || firstName.value.trim() === '') {
          if (firstName) firstName.focus();
          if (firstNameHelp) { firstNameHelp.textContent = 'First name is required.'; window.show(firstNameHelp); }
          return;
        }

        if (!email || !isValidEmail(email.value.trim())) {
          if (email) email.focus();
          if (emailHelp) { emailHelp.textContent = 'Please enter a valid email address.'; window.show(emailHelp); }
          return;
        }

        if (!password || password.value.length < 6) {
          if (password) password.focus();
          if (passwordHelp) { passwordHelp.textContent = 'Password must be at least 6 characters.'; passwordHelp.classList.add('text-danger'); window.show(passwordHelp); }
          return;
        }

        if (!passwordConfirm || password.value !== passwordConfirm.value) {
          if (passwordConfirm) passwordConfirm.focus();
          if (confirmHelp) { confirmHelp.textContent = 'Passwords do not match'; confirmHelp.classList.add('text-danger'); window.show(confirmHelp); }
          return;
        }

        // loading state
        if (submitBtn) submitBtn.disabled = true;
        if (btnText) btnText.classList.add('visually-hidden');
        if (btnSpinner) btnSpinner.classList.remove('visually-hidden');

        // Perform AJAX POST to registration.php (adjust URL if needed)
        fetch('registration.php', { method: 'POST', body: new FormData(form) })
          .then(resp => resp.json().catch(() => ({ success: false, message: 'Invalid server response' })))
          .then(data => {
            if (submitBtn) submitBtn.disabled = false;
            if (btnText) btnText.classList.remove('visually-hidden');
            if (btnSpinner) btnSpinner.classList.add('visually-hidden');

            if (data.success) {
              showAlert(data.message || 'Registered successfully', 'success', true);
              form.reset();
              window.hide(confirmHelp);
              window.hide(passwordHelp);
            } else {
              showAlert(data.message || 'Something went wrong', 'danger');
            }
          })
          .catch(err => {
            if (submitBtn) submitBtn.disabled = false;
            if (btnText) btnText.classList.remove('visually-hidden');
            if (btnSpinner) btnSpinner.classList.add('visually-hidden');
            showAlert('Something went wrong. Try again.', 'danger');
            console.error('registration error', err);
          });
      });

    }); // DOMContentLoaded
  })();
 