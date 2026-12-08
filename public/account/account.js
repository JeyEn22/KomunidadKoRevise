const accountAuthApi = '../api/account-auth.php';
const googleOAuthApi = '../api/google-oauth.php';
const loginPanel = document.querySelector('#account-login-panel');
const dashboardPanel = document.querySelector('#account-dashboard');
const messageBox = document.querySelector('#account-message');
let csrfToken = '';

function showAccountMessage(message) {
  messageBox.textContent = message;
  messageBox.hidden = !message;
}

async function accountRequest(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...options,
  });
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new Error('The server did not return JSON. Check that Apache is serving KomunidadKo.');
  }
  return { response, payload: await response.json() };
}

function showAccount(account) {
  loginPanel.hidden = true;
  dashboardPanel.hidden = false;
  document.querySelector('#account-identity').textContent =
    `${account.name} · ${account.email}`;
  document.querySelector('#account-role').textContent =
    `Role: ${String(account.role || '').replaceAll('_', ' ')}`;
}

async function updateGoogleSignIn() {
  const link = document.querySelector('#account-google-signin');
  const divider = document.querySelector('#account-google-divider');
  try {
    const { response, payload } = await accountRequest(`${googleOAuthApi}?action=status&role=owner`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(payload.error || 'Google sign-in status could not be loaded.');
    link.hidden = payload.enabled !== true;
    divider.hidden = payload.enabled !== true;
  } catch (error) {
    showAccountMessage('Google sign-in is unavailable right now. You can still sign in with your email and password.');
  }
}

document.querySelector('#account-login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  showAccountMessage('');
  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const formData = new FormData(event.currentTarget);
    const { response, payload } = await accountRequest(`${accountAuthApi}?action=login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        email: formData.get('email'),
        password: formData.get('password'),
        csrf_token: csrfToken,
      }),
    });
    if (!response.ok) throw new Error(payload.error || 'Sign-in could not be completed.');
    csrfToken = payload.csrf_token;
    showAccount(payload.account);
  } catch (error) {
    showAccountMessage(error.message);
  } finally {
    button.disabled = false;
  }
});

document.querySelector('#account-logout').addEventListener('click', async () => {
  try {
    const { response, payload } = await accountRequest(`${accountAuthApi}?action=logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({ csrf_token: csrfToken }),
    });
    if (!response.ok) throw new Error(payload.error || 'Sign-out could not be completed.');
    window.location.reload();
  } catch (error) {
    showAccountMessage(error.message);
  }
});

async function initializeAccount() {
  const googleResult = new URLSearchParams(window.location.search).get('google');
  if (googleResult) {
    window.history.replaceState({}, '', `${window.location.pathname}${window.location.hash}`);
  }
  try {
    const { response, payload } = await accountRequest(`${accountAuthApi}?action=csrf`, {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(payload.error || 'Could not start a sign-in session.');
    csrfToken = payload.csrf_token;
    if (payload.account) showAccount(payload.account);
    else loginPanel.hidden = false;
    if (googleResult === 'error') {
      showAccountMessage(
        'Google sign-in could not be completed. Use an active, approved KomunidadKo account with the same verified email, or sign in with your email and password.'
      );
    }
  } catch (error) {
    showAccountMessage(error.message);
  }
  await updateGoogleSignIn();
}

initializeAccount();
