const activationApi = '../api/owner-activation.php';
const query = new URLSearchParams(window.location.search);
const activationToken = query.get('token') || '';
const activationMessage = document.querySelector('#activation-message');
const activationPanel = document.querySelector('#activation-panel');
const activationComplete = document.querySelector('#activation-complete');

function showActivationError(message) {
  activationMessage.textContent = message;
  activationMessage.hidden = false;
}

async function activationRequest(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...options,
    headers: { Accept: 'application/json', ...(options.headers || {}) },
  });
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new Error('The activation service did not return JSON.');
  }
  const payload = await response.json();
  return { response, payload };
}

async function inspectActivationLink() {
  if (!/^[a-f0-9]{64}$/.test(activationToken)) {
    showActivationError('This activation link is invalid or has expired.');
    return;
  }
  try {
    const { response, payload } = await activationRequest(
      `${activationApi}?action=inspect&token=${encodeURIComponent(activationToken)}`
    );
    if (!response.ok) throw new Error(payload.error || 'This activation link is invalid or has expired.');
    document.querySelector('#activation-owner').textContent =
      `Set a password for ${payload.owner.name} (${payload.owner.email}).`;
    activationPanel.hidden = false;
  } catch (error) {
    showActivationError(error.message);
  }
}

document.querySelector('#activation-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  activationMessage.hidden = true;
  const form = event.currentTarget;
  const formData = new FormData(form);
  const password = String(formData.get('password') || '');
  const confirmation = String(formData.get('password_confirmation') || '');
  if (password !== confirmation) {
    showActivationError('The passwords do not match.');
    return;
  }

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const { response, payload } = await activationRequest(`${activationApi}?action=activate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: activationToken,
        password,
        password_confirmation: confirmation,
      }),
    });
    if (!response.ok) throw new Error(payload.error || 'Your account could not be activated.');
    activationPanel.hidden = true;
    activationComplete.hidden = false;
    document.querySelector('.activation-login-link').href = payload.login_url || '../account/';
    window.history.replaceState({}, '', window.location.pathname);
  } catch (error) {
    showActivationError(error.message);
  } finally {
    button.disabled = false;
  }
});

inspectActivationLink();
