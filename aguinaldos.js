
import {
  validPhoneNumber,
  validDocumentNumber
} from './shared/utils.js';

import {
  sendCleverTapEventEventOnly
} from './services/event.clevertap.eventOnly.js';

// ==========================
// Constants
// ==========================
const EVENT_NAME = 'form_codigos_PorLaPlata';

// ==========================
// Form fields
// ==========================
const inputFullName = document.getElementById('full-name');
const inputNequiPhone = document.getElementById('nequi-phone');
const inputDocumentNumber = document.getElementById('DocumentNumber');
const inputCampaignCode = document.getElementById('campaign-code');
const selectRRSS = document.getElementById('select-rrss');
const inputURL = document.getElementById('url-rrss');
const inputAuthorization = document.getElementById('data-authorization');

const form = inputNequiPhone?.closest('form');

// ==========================
// Phone validation
// ==========================
const setupPhoneValidation = (input) => {

  if (!input) return;

  if (!input.parentNode.querySelector('.error-message')) {

    const phoneError = document.createElement('small');

    phoneError.classList.add('error-message');
    phoneError.textContent = '';

    const wrapper = document.createElement('div');

    wrapper.classList.add('input-wrapper');

    input.parentNode.insertBefore(wrapper, input);

    wrapper.appendChild(input);
    wrapper.appendChild(phoneError);
  }

  const phoneError = input.parentNode.querySelector('.error-message');

  const validatePhone = () => {

    const phone = input.value.trim();
    const isValid = /^\d{10}$/.test(phone);

    const errorMessage = phone.length > 0 && !isValid
      ? 'Debe tener exactamente 10 dígitos.'
      : '';

    phoneError.textContent = errorMessage;

    input.classList.toggle('input-error', !!errorMessage);

    input.setCustomValidity(errorMessage);
  };

  input.addEventListener('input', validatePhone);

  input.onkeypress = validPhoneNumber;

  validatePhone();
};

// ==========================
// CleverTap event properties
// ==========================
const getEventProperties = () => {

  return {
    FullName: inputFullName.value.trim(),
    Phone: inputNequiPhone.value.trim(),
    DocumentNumber: inputDocumentNumber.value.trim(),
    CampaignCode: inputCampaignCode.value.trim(),
    SocialNetwork: selectRRSS.value.trim(),
    ProfileURL: inputURL.value.trim(),
    DataAuthorization: inputAuthorization.checked === true,
    CampaignVersion: 'Aguinaldos'
  };
};

// ==========================
// CleverTap tracking
// ==========================
const handleFormSubmit = () => {

  if (!form.checkValidity()) return;

  const properties = getEventProperties();

  // Validate Nequi Identity
  if (!/^\d{10}$/.test(properties.Phone)) return;

  // Validate data authorization
  if (!properties.DataAuthorization) return;

  // Validate CleverTap SDK
  if (
    typeof window.clevertap?.event?.push !== 'function' ||
    typeof window.clevertap?.onUserLogin?.push !== 'function'
  ) {
    console.warn('[Aguinaldos] CleverTap SDK unavailable.');
    return;
  }

  try {

    sendCleverTapEventEventOnly(
      EVENT_NAME,
      properties
    );

    console.info(
      '[CleverTap] Event queued:',
      EVENT_NAME
    );

  } catch (error) {

    console.warn(
      '[Aguinaldos] Event tracking failed.'
    );
  }
};

// ==========================
// Initialize validations
// ==========================
const validateInputs = () => {

  // Document validation
  inputDocumentNumber.onkeypress = validDocumentNumber;

  // Nequi phone validation
  inputNequiPhone.required = true;

  setupPhoneValidation(inputNequiPhone);

  // Profile URL is always required
  inputURL.required = true;
  inputURL.disabled = false;
  inputURL.readOnly = false;
};

// ==========================
// Initialize CleverTap
// ==========================
const setupCleverTapTracking = () => {

  form.addEventListener(
    'submit',
    handleFormSubmit,
    true
  );
};

// ==========================
// Main
// ==========================
const main = () => {

  if (!form) {

    console.warn('[Aguinaldos] Form not found.');
    return;
  }

  const requiredFields = {
    inputFullName,
    inputNequiPhone,
    inputDocumentNumber,
    inputCampaignCode,
    selectRRSS,
    inputURL,
    inputAuthorization
  };

  const missingFields = Object.entries(requiredFields)
    .filter(([, field]) => !field)
    .map(([name]) => name);

  if (missingFields.length > 0) {

    console.warn(
      '[Aguinaldos] Missing fields:',
      missingFields
    );

    return;
  }

  // Prevent duplicate initialization
  if (form.dataset.aguinaldosInitialized === 'true') return;

  validateInputs();

  setupCleverTapTracking();

  form.dataset.aguinaldosInitialized = 'true';

  console.info('[Aguinaldos] Form initialized.');
};

main();
