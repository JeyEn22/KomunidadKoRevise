const demoLoginForm = document.querySelector('#demo-login-form');
const demoLoginError = document.querySelector('#demo-login-error');

demoLoginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = new FormData(demoLoginForm);
  const username = String(form.get('username') || '').trim();
  const password = String(form.get('password') || '');

  if (username !== 'admin' || password !== 'admin123') {
    demoLoginError.textContent = 'The demo username or password is incorrect.';
    demoLoginError.hidden = false;
    return;
  }

  window.location.assign('admin.html#dashboard');
});
