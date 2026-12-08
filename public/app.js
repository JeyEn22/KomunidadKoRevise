const homePage = document.querySelector('[data-page="home"]');
const registrationPage = document.querySelector('[data-page="registration"]');
const registrationHeaderAction = document.querySelector('.header-actions a[href="#owner-registration"]');

function currentRoute() {
  const raw = decodeURIComponent(window.location.hash.slice(1));
  return raw === 'owner-registration' ? 'registration' : 'home';
}

function renderRoute() {
  const route = currentRoute();
  homePage.hidden = route !== 'home';
  registrationPage.hidden = route !== 'registration';
  registrationHeaderAction.hidden = route === 'registration';
  if (route === 'registration') {
    document.title = 'Subdivision owner registration — KomunidadKo';
  } else {
    document.title = 'KomunidadKo — Community operations, connected';
  }
  document.querySelector('.primary-nav')?.classList.remove('is-open');
  document.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
  if (route === 'registration' || !window.location.hash.slice(1)) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

const registrationForm = document.querySelector('#owner-registration-form');
const registrationError = document.querySelector('#registration-error');
const registrationPanels = [...document.querySelectorAll('[data-registration-panel]')];
const subdivisionList = document.querySelector('#subdivision-list');
const registrationProgress = document.querySelector('.registration-progress');
const registrationVerification = document.querySelector('#registration-verification');
const registrationSuccess = document.querySelector('#registration-success');
const verificationMessage = document.querySelector('#registration-verification-message');
const resendVerificationButton = document.querySelector('#registration-resend-code');
const ownerPhoneInput = document.querySelector('#owner-phone');
const MAX_SUBDIVISIONS = 10;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
let registrationCsrfToken = '';
let subdivisionSequence = 0;
let verificationResendTimer = null;
const locationRequests = new Map();
let registrationLocationsInitialized = false;

ownerPhoneInput.addEventListener('input', () => {
  const value = ownerPhoneInput.value.trim();
  const digits = value.replace(/\D/g, '');
  const valid = value === ''
    || (/^\+?[0-9().\-\s]+$/.test(value) && digits.length >= 7 && digits.length <= 15);
  ownerPhoneInput.setCustomValidity(valid ? '' : 'Enter a contact number with 7 to 15 digits.');
});

const brandedSelectSync = new WeakMap();
const brandedSelectClose = new WeakMap();

function initializeBrandedSelect(select) {
  const control = select.closest('[data-branded-select]');
  const trigger = control.querySelector('[data-select-trigger]');
  const listbox = control.querySelector('[role="listbox"]');
  const valueLabel = trigger.querySelector('[data-select-value]');
  let options = [];
  let optionElements = [];
  let activeIndex = -1;

  function updateOptions() {
    const nextOptions = [...select.options].filter((option) => option.value !== '' && !option.disabled);
    const unchanged = nextOptions.length === options.length
      && nextOptions.every((option, index) => (
        option.value === options[index].value
        && option.textContent.trim() === options[index].textContent.trim()
      ));
    if (unchanged) return;

    options = nextOptions;
    optionElements = options.map((option, index) => {
      const element = document.createElement('div');
      element.id = `${select.id}-option-${index}`;
      element.className = 'branded-select-option';
      element.setAttribute('role', 'option');
      element.setAttribute('aria-selected', String(option.value === select.value));
      element.dataset.value = option.value;
      element.textContent = option.textContent.trim();
      return element;
    });
    listbox.replaceChildren(...optionElements);
    activeIndex = -1;
    trigger.removeAttribute('aria-activedescendant');
  }

  function syncValue() {
    updateOptions();
    const selectedOption = select.selectedOptions[0];
    valueLabel.textContent = selectedOption ? selectedOption.textContent.trim() : 'Select an option';
    trigger.setAttribute('aria-valuetext', valueLabel.textContent);
    trigger.setAttribute('aria-required', String(select.required));
    trigger.disabled = select.disabled;
    optionElements.forEach((element, index) => {
      element.setAttribute('aria-selected', String(options[index].value === select.value));
    });
    if (select.value) trigger.removeAttribute('aria-invalid');
    if (select.disabled) close();
  }

  function setActive(index) {
    if (options.length === 0) return;
    activeIndex = (index + optionElements.length) % optionElements.length;
    optionElements.forEach((element, optionIndex) => {
      element.dataset.active = String(optionIndex === activeIndex);
    });
    trigger.setAttribute('aria-activedescendant', optionElements[activeIndex].id);
    optionElements[activeIndex].scrollIntoView({ block: 'nearest' });
  }

  function open(direction = 1) {
    if (trigger.disabled || options.length === 0) return;
    listbox.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    const selectedIndex = options.findIndex((option) => option.value === select.value);
    setActive(selectedIndex >= 0 ? selectedIndex : direction < 0 ? options.length - 1 : 0);
  }

  function close(restoreFocus = false) {
    listbox.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.removeAttribute('aria-activedescendant');
    optionElements.forEach((element) => { element.dataset.active = 'false'; });
    activeIndex = -1;
    if (restoreFocus) trigger.focus();
  }

  function choose(index) {
    if (!options[index]) return;
    select.value = options[index].value;
    syncValue();
    close(true);
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }

  trigger.hidden = false;
  control.classList.add('is-enhanced');
  syncValue();
  select.addEventListener('change', syncValue);
  trigger.addEventListener('click', () => {
    if (listbox.hidden) open();
    else close();
  });
  trigger.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      if (listbox.hidden) open(direction);
      else setActive((activeIndex + direction + options.length) % options.length);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      if (listbox.hidden) open(event.key === 'Home' ? 1 : -1);
      setActive(event.key === 'Home' ? 0 : options.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (listbox.hidden) open();
      else if (activeIndex >= 0) choose(activeIndex);
    } else if (event.key === 'Escape' && !listbox.hidden) {
      event.preventDefault();
      close();
    }
  });
  listbox.addEventListener('pointermove', (event) => {
    const option = event.target.closest('[role="option"]');
    if (option) setActive(optionElements.indexOf(option));
  });
  listbox.addEventListener('click', (event) => {
    const option = event.target.closest('[role="option"]');
    const index = optionElements.indexOf(option);
    if (index >= 0) choose(index);
  });

  brandedSelectSync.set(select, syncValue);
  brandedSelectClose.set(control, close);
  return syncValue;
}

document.querySelectorAll('.branded-select-native').forEach(initializeBrandedSelect);

document.addEventListener('pointerdown', (event) => {
  const activeControl = event.target instanceof Element
    ? event.target.closest('[data-branded-select]')
    : null;
  document.querySelectorAll('[data-branded-select]').forEach((control) => {
    if (control !== activeControl) brandedSelectClose.get(control)?.();
  });
});

function syncBrandedSelect(select) {
  brandedSelectSync.get(select)?.();
}

registrationForm.addEventListener('reset', () => {
  window.setTimeout(() => {
    document.querySelectorAll('.branded-select-native').forEach(syncBrandedSelect);
  }, 0);
});

async function registrationJson(response, parseError) {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new Error(
      'The API returned a web page instead of JSON. Open this site through XAMPP Apache and check that the public API routes are available.'
    );
  }

  try {
    return await response.json();
  } catch {
    throw new Error(parseError);
  }
}

function showRegistrationError(message) {
  registrationError.textContent = message;
  registrationError.hidden = false;
  registrationError.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function clearRegistrationError() {
  registrationError.textContent = '';
  registrationError.hidden = true;
}

function showVerificationMessage(message) {
  verificationMessage.textContent = message;
  verificationMessage.classList.toggle('is-error', Boolean(message));
}

function showRegistrationVerification(payload, errorMessage = '') {
  registrationForm.hidden = true;
  registrationProgress.hidden = true;
  registrationSuccess.hidden = true;
  registrationVerification.hidden = false;
  document.querySelector('#registration-verification-description').textContent =
    payload.message || 'Enter the six-digit code we sent to verify your email address.';
  document.querySelector('#registration-verification-email').textContent =
    payload.email ? `Verification code sent to ${payload.email}` : '';
  document.querySelector('#registration-reference').textContent =
    payload.registration?.reference_code || '';
  showVerificationMessage(errorMessage);
  startVerificationResendTimer(payload.resend_wait_seconds);
  if (!errorMessage) document.querySelector('#registration-verification-code').focus();
}

function showRegistrationComplete(payload) {
  registrationForm.hidden = true;
  registrationProgress.hidden = true;
  registrationVerification.hidden = true;
  registrationSuccess.hidden = false;
  document.querySelector('#registration-success-message').textContent =
    payload.message || 'Your email is verified. After approval, we’ll email a secure account activation link.';
  document.querySelector('#registration-reference').textContent =
    payload.registration?.reference_code || '';
  if (verificationResendTimer) {
    window.clearInterval(verificationResendTimer);
    verificationResendTimer = null;
  }
}

function startVerificationResendTimer(seconds) {
  if (verificationResendTimer) window.clearInterval(verificationResendTimer);
  let remaining = Math.max(0, Number(seconds) || 0);
  const update = () => {
    resendVerificationButton.disabled = remaining > 0;
    resendVerificationButton.textContent = remaining > 0
      ? `Send a new code in ${remaining}s`
      : 'Send a new code';
    if (remaining === 0 && verificationResendTimer) {
      window.clearInterval(verificationResendTimer);
      verificationResendTimer = null;
    }
    remaining = Math.max(0, remaining - 1);
  };
  update();
  if (remaining > 0) verificationResendTimer = window.setInterval(update, 1000);
}

async function registrationRequest(action, options = {}) {
  if (!registrationCsrfToken) {
    const csrfResponse = await fetch('api/owner-registration.php?action=csrf', {
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    });
    const csrfPayload = await registrationJson(
      csrfResponse,
      'Could not read the secure registration session response.'
    );
    if (!csrfResponse.ok || !csrfPayload.csrf_token) {
      throw new Error(csrfPayload.error || 'Could not start a secure registration session.');
    }
    registrationCsrfToken = csrfPayload.csrf_token;
  }

  const headers = new Headers(options.headers || {});
  headers.set('X-CSRF-Token', registrationCsrfToken);
  headers.set('Accept', 'application/json');
  if (options.body instanceof FormData) {
    options.body.append('csrf_token', registrationCsrfToken);
  } else if (options.body && typeof options.body === 'object') {
    headers.set('Content-Type', 'application/json');
    options.body.csrf_token = registrationCsrfToken;
    options.body = JSON.stringify(options.body);
  }

  const response = await fetch(`api/owner-registration.php?action=${encodeURIComponent(action)}`, {
    ...options,
    headers,
    credentials: 'same-origin',
  });
  const payload = await registrationJson(
    response,
    'The registration service returned unreadable JSON.'
  );
  if (payload.csrf_token) registrationCsrfToken = payload.csrf_token;
  if (!response.ok) {
    const error = new Error(payload.error || 'The registration request could not be completed.');
    error.payload = payload;
    error.status = response.status;
    throw error;
  }
  return payload;
}

function applicantDetailsAreValid(preserveCurrentStep = false) {
  const accountPanel = registrationForm.querySelector('[data-registration-panel="1"]');
  const fields = [...accountPanel.querySelectorAll('input[required]')].filter((field) => !field.disabled);
  const invalid = [...fields, ...accountPanel.querySelectorAll('select[required]')]
    .find((field) => !field.checkValidity());
  if (invalid) {
    if (preserveCurrentStep) {
      showRegistrationError('Applicant or HOA details need correction. Use Back to return to that step; your entries will stay in place.');
      return false;
    }
    const control = invalid.closest('[data-branded-select]');
    if (control) {
      const trigger = control.querySelector('[data-select-trigger]');
      trigger.setAttribute('aria-invalid', 'true');
      trigger.focus();
      showRegistrationError(
        invalid.id === 'applicant-position'
          ? 'Choose your position in the HOA.'
          : 'Choose the HOA registration status.'
      );
    } else {
      invalid.reportValidity();
    }
    return false;
  }
  return true;
}

function updateRequiredDocumentHints() {
  const registered = document.querySelector('#hoa-registration-status').value === 'dhsud_registered';
  const requiresResolution = ['authorized_representative', 'other_officer']
    .includes(document.querySelector('#applicant-position').value);
  const registrationNumberField = document.querySelector('#hoa-registration-number-field');
  const registrationNumber = document.querySelector('#hoa-registration-number');
  registrationNumberField.hidden = !registered;
  registrationNumber.required = registered;
  const requirements = {
    'dhsud-certificate': registered,
    'latest-gis': registered,
    'board-resolution': requiresResolution,
  };
  for (const [id, required] of Object.entries(requirements)) {
    const input = document.getElementById(id);
    input.required = required;
    const marker = document.querySelector(`[data-required-document="${id === 'dhsud-certificate' ? 'dhsud' : id === 'latest-gis' ? 'gis' : 'resolution'}"]`);
    marker.hidden = !required;
  }
}

function setRegistrationStep(step) {
  clearRegistrationError();
  registrationPanels.forEach((panel) => {
    panel.hidden = Number(panel.dataset.registrationPanel) !== step;
  });
  registrationProgress.querySelectorAll('[data-progress-step]').forEach((item) => {
    const itemStep = Number(item.dataset.progressStep);
    item.classList.toggle('is-complete', itemStep < step);
    if (itemStep === step) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  document.querySelector('.registration-shell').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function optionForLocation(location) {
  const option = document.createElement('option');
  option.value = location.code;
  option.textContent = location.name;
  return option;
}

async function getLocationOptions(level, params = {}) {
  const query = new URLSearchParams({ level, ...params });
  const response = await fetch(`api/locations.php?${query}`, {
    credentials: 'same-origin',
    cache: 'no-cache',
    headers: { Accept: 'application/json' },
  });
  const payload = await registrationJson(response, 'Location data returned unreadable JSON.');
  if (!response.ok || !Array.isArray(payload.locations)) {
    throw new Error(payload.error || 'Location data is temporarily unavailable.');
  }
  return payload.locations;
}

function resetSelect(select, placeholder, disabled = true) {
  select.replaceChildren(new Option(placeholder, ''));
  select.disabled = disabled;
  syncBrandedSelect(select);
}

async function populateSelect(card, select, level, params, placeholder) {
  resetSelect(select, 'Loading locations…');
  const requestId = `${card.dataset.subdivisionId}:${level}`;
  const currentRequest = (locationRequests.get(requestId) || 0) + 1;
  locationRequests.set(requestId, currentRequest);
  try {
    const options = await getLocationOptions(level, params);
    if (locationRequests.get(requestId) !== currentRequest) return null;
    card.querySelector('[data-location-error]').textContent = '';
    select.replaceChildren(new Option(placeholder, ''));
    options.forEach((location) => select.append(optionForLocation(location)));
    select.disabled = options.length === 0;
    if (options.length === 0) select.replaceChildren(new Option('No locations found', ''));
    syncBrandedSelect(select);
    return options;
  } catch (error) {
    if (locationRequests.get(requestId) === currentRequest) {
      resetSelect(select, 'Location data unavailable');
      card.querySelector('[data-location-error]').textContent = error.message;
    }
    return null;
  }
}

async function loadCities(card) {
  const region = card.querySelector('[data-location="region"]');
  const province = card.querySelector('[data-location="province"]');
  const city = card.querySelector('[data-location="city"]');
  const barangay = card.querySelector('[data-location="barangay"]');
  resetSelect(city, 'Choose a city or municipality');
  resetSelect(barangay, 'Choose a barangay');
  if (province.value) {
    await populateSelect(card, city, 'cities', { province_code: province.value }, 'Choose a city or municipality');
  } else if (region.value) {
    await populateSelect(card, city, 'cities', { region_code: region.value }, 'Choose a city or municipality');
  }
}

async function loadRegions(card) {
  const region = card.querySelector('[data-location="region"]');
  const regions = await populateSelect(card, region, 'regions', {}, 'Choose a region');
  if (regions && regions.length > 0) card.querySelector('[data-location-error]').textContent = '';
}

function initializeSubdivisionLocations() {
  if (registrationLocationsInitialized) return;
  registrationLocationsInitialized = true;
  subdivisionList.querySelectorAll('.subdivision-card').forEach(loadRegions);
}

function brandedLocationField(subdivisionId, location, label, placeholder, className = 'registration-field', disabled = false) {
  const selectId = `subdivision-${subdivisionId}-${location}`;
  return `
    <div class="${className}">
      <span id="${selectId}-label">${label} <i aria-hidden="true">*</i></span>
      <div class="branded-select" data-branded-select>
        <select id="${selectId}" class="branded-select-native" data-location="${location}" required aria-hidden="true" tabindex="-1"${disabled ? ' disabled' : ''}>
          <option value="">${placeholder}</option>
        </select>
        <button class="branded-select-trigger" type="button" role="combobox" aria-labelledby="${selectId}-label" aria-controls="${selectId}-options" aria-expanded="false" aria-haspopup="listbox" aria-required="true" data-select-trigger hidden>
          <span data-select-value>${placeholder}</span>
          <span class="branded-select-chevron" aria-hidden="true"></span>
        </button>
        <div class="branded-select-menu" id="${selectId}-options" role="listbox" aria-labelledby="${selectId}-label" hidden></div>
      </div>
    </div>
  `;
}

function createSubdivisionCard() {
  const id = subdivisionSequence++;
  const card = document.createElement('article');
  card.className = 'subdivision-card';
  card.dataset.subdivisionId = String(id);
  card.dataset.subdivisionIndex = String(subdivisionList.children.length);
  card.innerHTML = `
    <div class="subdivision-card-heading">
      <span data-subdivision-label>SUBDIVISION ${subdivisionList.children.length + 1}</span>
      <strong>Subdivision details</strong>
      <button class="remove-subdivision" type="button" data-remove-subdivision aria-label="Remove this subdivision">Remove</button>
    </div>
    <div class="registration-fields">
      <label class="registration-field registration-field-wide">
        <span>Subdivision name <i aria-hidden="true">*</i></span>
        <input type="text" data-subdivision-name maxlength="255" required>
      </label>
      ${brandedLocationField(id, 'region', 'Region', 'Loading regions…')}
      ${brandedLocationField(id, 'province', 'Province', 'Choose a region first', 'registration-field province-field', true)}
      ${brandedLocationField(id, 'city', 'City / municipality', 'Choose a province first', 'registration-field', true)}
      ${brandedLocationField(id, 'barangay', 'Barangay', 'Choose a city first', 'registration-field', true)}
      <label class="registration-field registration-field-wide">
        <span>Street / house number <i aria-hidden="true">*</i></span>
        <input type="text" data-street maxlength="255" autocomplete="street-address" required>
      </label>
      <label class="registration-field">
        <span>Postal code <small>(optional)</small></span>
        <input type="text" data-postal-code inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="postal-code">
      </label>
    </div>
    <p class="location-error" data-location-error role="status" aria-live="polite"></p>
  `;
  subdivisionList.append(card);
  card.querySelectorAll('.branded-select-native').forEach(initializeBrandedSelect);
  if (registrationLocationsInitialized) loadRegions(card);
  updateSubdivisionControls();
  return card;
}

function updateSubdivisionControls() {
  const cards = [...subdivisionList.querySelectorAll('.subdivision-card')];
  document.querySelector('#subdivision-count').textContent =
    `${cards.length} ${cards.length === 1 ? 'subdivision' : 'subdivisions'}`;
  document.querySelector('[data-registration-action="add-subdivision"]').disabled = cards.length >= MAX_SUBDIVISIONS;
  cards.forEach((card, index) => {
    card.dataset.subdivisionIndex = String(index);
    card.querySelector('[data-subdivision-label]').textContent = `SUBDIVISION ${index + 1}`;
    card.querySelector('[data-remove-subdivision]').hidden = cards.length === 1;
  });
}

function selectedLocation(card, name) {
  const select = card.querySelector(`[data-location="${name}"]`);
  const option = select.selectedOptions[0];
  return { code: select.value, name: option && select.value ? option.textContent.trim() : '' };
}

function buildSubdivisionPayload(card) {
  const region = selectedLocation(card, 'region');
  const province = selectedLocation(card, 'province');
  const city = selectedLocation(card, 'city');
  const barangay = selectedLocation(card, 'barangay');
  return {
    subdivision_name: card.querySelector('[data-subdivision-name]').value.trim(),
    region_code: region.code,
    region_name: region.name,
    province_code: province.code,
    province_name: province.name,
    city_code: city.code,
    city_name: city.name,
    barangay_code: barangay.code,
    barangay_name: barangay.name,
    street_address: card.querySelector('[data-street]').value.trim(),
    postal_code: card.querySelector('[data-postal-code]').value.trim(),
  };
}

function validateFiles(preserveCurrentStep = false) {
  const inputs = [...document.querySelectorAll('#dhsud-certificate, #latest-gis, #board-resolution, #other-document')];
  for (const input of inputs) {
    if (!input.checkValidity()) {
      if (preserveCurrentStep) {
        showRegistrationError('A required supporting document is missing. Use Back to review the documents; your entries will stay in place.');
      } else {
        input.reportValidity();
      }
      return false;
    }
    const file = input.files[0];
    if (!file) continue;
    if (file.size > MAX_UPLOAD_BYTES) {
      showRegistrationError(preserveCurrentStep
        ? 'A supporting document exceeds 5 MB. Use Back to replace it; your entries will stay in place.'
        : 'Each document must be no larger than 5 MB.');
      if (!preserveCurrentStep) input.focus();
      return false;
    }
    if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) {
      showRegistrationError(preserveCurrentStep
        ? 'A supporting document must be PDF, JPG, or PNG. Use Back to replace it; your entries will stay in place.'
        : 'Upload a PDF, JPG, or PNG document.');
      if (!preserveCurrentStep) input.focus();
      return false;
    }
  }
  return true;
}

function validateSubdivisionFields(preserveCurrentStep = false) {
  for (const card of subdivisionList.querySelectorAll('.subdivision-card')) {
    const fields = [...card.querySelectorAll('input[required], select[required]')];
    for (const field of fields) {
      const provinceOptional = field.matches('[data-location="province"]')
        && field.closest('.province-field').hidden;
      if (field.disabled && !provinceOptional) {
        const locationError = card.querySelector('[data-location-error]').textContent.trim();
        showRegistrationError(preserveCurrentStep
          ? 'Subdivision location details need attention. Use Back to review them; your entries will stay in place.'
          : locationError || 'Wait for the location options to load before continuing.');
        return false;
      }
      if (!field.disabled && !field.checkValidity()) {
        if (preserveCurrentStep) {
          showRegistrationError('Subdivision details need correction. Use Back to review them; your entries will stay in place.');
        } else {
          const control = field.closest('[data-branded-select]');
          if (control) {
            const trigger = control.querySelector('[data-select-trigger]');
            trigger.setAttribute('aria-invalid', 'true');
            trigger.focus();
            const messages = {
              region: 'Choose a region.',
              province: 'Choose a province.',
              city: 'Choose a city or municipality.',
              barangay: 'Choose a barangay.',
            };
            showRegistrationError(messages[field.dataset.location] || 'Choose a location.');
          } else {
            field.reportValidity();
          }
        }
        return false;
      }
    }
  }
  return validateFiles(preserveCurrentStep);
}

function addReviewText(parent, label, value) {
  const line = document.createElement('p');
  const strong = document.createElement('strong');
  const span = document.createElement('span');
  strong.textContent = label;
  span.textContent = value || 'Not provided';
  line.append(strong, span);
  parent.append(line);
}

function renderRegistrationReview() {
  const summary = document.querySelector('#registration-review-summary');
  summary.replaceChildren();
  const account = document.createElement('section');
  account.className = 'review-account';
  const accountHeading = document.createElement('h3');
  accountHeading.textContent = 'Applicant information';
  account.append(accountHeading);
  addReviewText(account, 'Name', document.querySelector('#owner-name').value.trim());
  addReviewText(account, 'Email', document.querySelector('#owner-email').value.trim());
  addReviewText(account, 'Contact number', document.querySelector('#owner-phone').value.trim());
  addReviewText(account, 'Position in HOA', formatRegistrationLabel(document.querySelector('#applicant-position').value));
  summary.append(account);

  const hoa = document.createElement('section');
  hoa.className = 'review-account';
  const hoaHeading = document.createElement('h3');
  hoaHeading.textContent = 'HOA information';
  hoa.append(hoaHeading);
  addReviewText(hoa, 'Official HOA name', document.querySelector('#hoa-name').value.trim());
  addReviewText(hoa, 'Registration status', formatRegistrationLabel(document.querySelector('#hoa-registration-status').value));
  if (document.querySelector('#hoa-registration-status').value === 'dhsud_registered') {
    addReviewText(hoa, 'DHSUD registration number', document.querySelector('#hoa-registration-number').value.trim());
  }
  addReviewText(hoa, 'Date established', document.querySelector('#hoa-established-date').value || 'Optional');
  summary.append(hoa);

  const documents = document.createElement('section');
  documents.className = 'review-account';
  const documentsHeading = document.createElement('h3');
  documentsHeading.textContent = 'Supporting documents';
  documents.append(documentsHeading);
  for (const [id, label] of [
    ['dhsud-certificate', 'DHSUD Certificate'],
    ['latest-gis', 'Latest GIS'],
    ['board-resolution', 'Board Resolution / Authorization Letter'],
    ['other-document', 'Other document'],
  ]) {
    const file = document.getElementById(id).files[0];
    if (file) addReviewText(documents, label, file.name);
  }
  summary.append(documents);

  subdivisionList.querySelectorAll('.subdivision-card').forEach((card, index) => {
    const details = buildSubdivisionPayload(card);
    const subdivision = document.createElement('section');
    subdivision.className = 'review-subdivision';
    const heading = document.createElement('h3');
    heading.textContent = `Subdivision ${index + 1}: ${details.subdivision_name}`;
    subdivision.append(heading);
    const location = [
      details.street_address,
      details.barangay_name,
      details.city_name,
      details.province_name,
      details.region_name,
      details.postal_code,
    ].filter(Boolean).join(', ');
    addReviewText(subdivision, 'Address', location);
    summary.append(subdivision);
  });
}

function formatRegistrationLabel(value) {
  return String(value || '').replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

for (const input of document.querySelectorAll('#dhsud-certificate, #latest-gis, #board-resolution, #other-document')) {
  input.addEventListener('change', () => {
    document.querySelector(`[data-file-name="${input.id}"]`).textContent =
      input.files[0]?.name || 'Choose a file';
  });
}

document.querySelector('#hoa-registration-status').addEventListener('change', updateRequiredDocumentHints);
document.querySelector('#applicant-position').addEventListener('change', updateRequiredDocumentHints);

document.querySelectorAll('[data-next-registration-step]').forEach((button) => {
  button.addEventListener('click', () => {
    clearRegistrationError();
    const nextStep = Number(button.dataset.nextRegistrationStep);
    if (nextStep === 2) {
      if (!applicantDetailsAreValid()) return;
      updateRequiredDocumentHints();
      setRegistrationStep(2);
      return;
    }
    if (!validateSubdivisionFields()) return;
    renderRegistrationReview();
    setRegistrationStep(3);
  });
});

document.querySelectorAll('[data-previous-registration-step]').forEach((button) => {
  button.addEventListener('click', () => setRegistrationStep(Number(button.dataset.previousRegistrationStep)));
});

document.querySelector('[data-registration-action="add-subdivision"]').addEventListener('click', () => {
  if (subdivisionList.children.length >= MAX_SUBDIVISIONS) return;
  createSubdivisionCard();
});

subdivisionList.addEventListener('click', (event) => {
  const removeButton = event.target.closest('[data-remove-subdivision]');
  if (!removeButton || subdivisionList.children.length <= 1) return;
  removeButton.closest('.subdivision-card').remove();
  updateSubdivisionControls();
});

subdivisionList.addEventListener('change', async (event) => {
  const card = event.target.closest('.subdivision-card');
  if (!card) return;
  const location = event.target.dataset.location;
  card.querySelector('[data-location-error]').textContent = '';
  if (location === 'region') {
    const province = card.querySelector('[data-location="province"]');
    const provinceField = province.closest('.province-field');
    province.value = '';
    if (!event.target.value) {
      provinceField.hidden = false;
      province.required = true;
      resetSelect(province, 'Choose a region first');
      await loadCities(card);
      return;
    }
    provinceField.hidden = false;
    province.required = true;
    const options = await populateSelect(
      card,
      province,
      'provinces',
      { region_code: event.target.value },
      'Choose a province'
    );
    if (options === null) return;
    if (options.length === 0) {
      provinceField.hidden = true;
      province.required = false;
      province.disabled = true;
    } else {
      provinceField.hidden = false;
      province.required = true;
    }
    syncBrandedSelect(province);
    await loadCities(card);
    return;
  }
  if (location === 'province') {
    await loadCities(card);
    return;
  }
  if (location === 'city') {
    const barangay = card.querySelector('[data-location="barangay"]');
    resetSelect(barangay, 'Choose a barangay');
    if (event.target.value) {
      await populateSelect(
        card,
        barangay,
        'barangays',
        { city_code: event.target.value },
        'Choose a barangay'
      );
    }
    return;
  }
});

registrationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearRegistrationError();
  if (!applicantDetailsAreValid(true)) {
    return;
  }
  if (!validateSubdivisionFields(true)) return;
  const privacyConsent = registrationForm.elements.privacy_consent.checked;
  const accuracyConfirmation = registrationForm.elements.accuracy_confirmation.checked;
  if (!privacyConsent || !accuracyConfirmation) {
    setRegistrationStep(3);
    showRegistrationError('Confirm both statements before submitting your application.');
    registrationForm.elements[privacyConsent ? 'accuracy_confirmation' : 'privacy_consent'].focus();
    return;
  }

  const payload = {
    name: document.querySelector('#owner-name').value.trim(),
    email: document.querySelector('#owner-email').value.trim(),
    phone: document.querySelector('#owner-phone').value.trim(),
    applicant_position: document.querySelector('#applicant-position').value,
    hoa_name: document.querySelector('#hoa-name').value.trim(),
    hoa_registration_status: document.querySelector('#hoa-registration-status').value,
    hoa_registration_number: document.querySelector('#hoa-registration-number').value.trim(),
    hoa_established_date: document.querySelector('#hoa-established-date').value,
    privacy_consent: privacyConsent,
    accuracy_confirmation: accuracyConfirmation,
    subdivisions: [...subdivisionList.querySelectorAll('.subdivision-card')].map(buildSubdivisionPayload),
  };
  const formData = new FormData();
  formData.append('registration', JSON.stringify(payload));
  for (const [id, key] of [
    ['dhsud-certificate', 'dhsud_certificate'],
    ['latest-gis', 'latest_gis'],
    ['board-resolution', 'board_resolution'],
    ['other-document', 'other_document'],
  ]) {
    const file = document.getElementById(id).files[0];
    if (file) formData.append(key, file);
  }

  const submitButton = document.querySelector('#registration-submit');
  submitButton.disabled = true;
  submitButton.textContent = 'Submitting…';
  try {
    const result = await registrationRequest('submit', { method: 'POST', body: formData });
    showRegistrationVerification(result);
  } catch (error) {
    if (error.payload?.verification_pending) {
      showRegistrationVerification(error.payload, error.message);
      return;
    }
    showRegistrationError(error.message);
    submitButton.disabled = false;
    submitButton.innerHTML = 'Submit registration <span aria-hidden="true">→</span>';
  }
});

document.querySelector('#registration-verification-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  showVerificationMessage('');
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const code = new FormData(form).get('code');
  button.disabled = true;
  try {
    const result = await registrationRequest('verify', {
      method: 'POST',
      body: { code: String(code || '').trim() },
    });
    showRegistrationComplete(result);
  } catch (error) {
    if (error.payload?.registration_expired) {
      registrationVerification.hidden = true;
      registrationForm.hidden = false;
      registrationProgress.hidden = false;
      setRegistrationStep(1);
      showRegistrationError(error.message);
      return;
    }
    showVerificationMessage(error.message);
  } finally {
    button.disabled = false;
  }
});

document.querySelector('#registration-edit-details').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  const confirmed = window.confirm(
    'Going back will withdraw the saved pending application. The previous application and uploaded documents will remain in the application history. You can edit the details and submit again. Continue?'
  );
  if (!confirmed) return;

  button.disabled = true;
  try {
    await registrationRequest('withdraw', {
      method: 'POST',
      body: {},
    });
    if (verificationResendTimer) {
      window.clearInterval(verificationResendTimer);
      verificationResendTimer = null;
    }
    registrationVerification.hidden = true;
    registrationForm.hidden = false;
    registrationProgress.hidden = false;
    document.querySelector('#registration-verification-code').value = '';
    clearRegistrationError();
    showVerificationMessage('');
    setRegistrationStep(1);
  } catch (error) {
    showVerificationMessage(error.message);
  } finally {
    button.disabled = false;
  }
});

resendVerificationButton.addEventListener('click', async () => {
  resendVerificationButton.disabled = true;
  showVerificationMessage('');
  try {
    const result = await registrationRequest('resend', {
      method: 'POST',
      body: {},
    });
    startVerificationResendTimer(result.resend_wait_seconds);
    showVerificationMessage(result.message);
  } catch (error) {
    if (Number.isFinite(error.payload?.resend_wait_seconds)) {
      startVerificationResendTimer(error.payload.resend_wait_seconds);
    } else {
      resendVerificationButton.disabled = false;
    }
    if (error.payload?.registration_expired) {
      registrationVerification.hidden = true;
      registrationForm.hidden = false;
      registrationProgress.hidden = false;
      setRegistrationStep(1);
      showRegistrationError(error.message);
      return;
    }
    showVerificationMessage(error.message);
  }
});

document.querySelector('#registration-new-application').addEventListener('click', async () => {
  const button = document.querySelector('#registration-new-application');
  button.disabled = true;
  try {
    await registrationRequest('new', { method: 'POST', body: {} });
    registrationForm.reset();
    registrationForm.hidden = false;
    registrationProgress.hidden = false;
    registrationSuccess.hidden = true;
    registrationVerification.hidden = true;
    subdivisionList.replaceChildren();
    createSubdivisionCard();
    updateRequiredDocumentHints();
    setRegistrationStep(1);
  } catch (error) {
    showRegistrationError(error.message);
  } finally {
    button.disabled = false;
  }
});

document.querySelector('.menu-toggle').addEventListener('click', (event) => {
  const nav = document.querySelector('.primary-nav');
  const open = nav.classList.toggle('is-open');
  event.currentTarget.setAttribute('aria-expanded', String(open));
});

const demoDialog = document.querySelector('#demo-dialog');
document.querySelector('#watch-demo').addEventListener('click', () => demoDialog.showModal());
demoDialog.querySelectorAll('[data-demo-close]').forEach((button) => {
  button.addEventListener('click', () => demoDialog.close());
});
demoDialog.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    demoDialog.close();
  }
});
demoDialog.addEventListener('click', (event) => {
  if (event.target === demoDialog) {
    demoDialog.close();
  }
});

window.addEventListener('hashchange', renderRoute);

createSubdivisionCard();
updateRequiredDocumentHints();
renderRoute();

async function initializeOwnerRegistration() {
  try {
    const response = await fetch('api/owner-registration.php?action=csrf', {
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    const payload = await registrationJson(
      response,
      'Could not read the secure registration session response.'
    );
    if (!response.ok || !payload.csrf_token) {
      throw new Error(payload.error || 'Could not start a secure registration session.');
    }
    registrationCsrfToken = payload.csrf_token;
    if (payload.registration_state?.status === 'verification_pending') {
      showRegistrationVerification(payload.registration_state);
    } else if (payload.registration_state?.status === 'complete') {
      showRegistrationComplete(payload.registration_state);
    } else if (payload.registration_state?.status === 'expired') {
      showRegistrationError(payload.registration_state.message);
    }
  } catch (error) {
    showRegistrationError(error.message);
  }
}

