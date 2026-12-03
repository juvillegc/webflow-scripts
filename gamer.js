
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
const inputWhatsappPhone = document.getElementById('whatsapp-phone');
const inputURL = document.getElementById('url-rrss');
const inputAuthorization = document.getElementById('data-authorization-');

const divRRSS = document.getElementById('div-rrss');
const divWhatsapp = document.getElementById('div-whatsaap');

const form = inputNequiPhone?.closest('form');

const phoneInputs = form
  ? form.querySelectorAll('.numero_celular')
  : [];

// ==========================
// Phone validation
// ==========================
const setupPhoneValidation = (input) => {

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

  input.addEventListener('input', () => {

    const phoneError = input.parentNode.querySelector('.error-message');
    const phone = input.value.trim();

    if (phone.length === 0) {

      phoneError.textContent = '';
      input.classList.remove('input-error');

      return;
    }

    if (!/^\d{10}$/.test(phone)) {

      phoneError.textContent = 'Debe tener exactamente 10 dígitos.';
      input.classList.add('input-error');

    } else {

      phoneError.textContent = '';
      input.classList.remove('input-error');
    }
  });

  input.onkeypress = validPhoneNumber;
};

// ==========================
// Clear validation errors
// ==========================
const clearInputError = (input) => {

  if (!input) return;

  input.classList.remove('input-error');

  const errorMessage = input.parentNode.querySelector('.error-message');

  if (errorMessage) {
    errorMessage.textContent = '';
  }
};

// ==========================
// Social network visibility
// ==========================
const handleRRSSChange = (event) => {

  const selectedValue = event.target.value.trim().toLowerCase();

  const isWhatsapp = selectedValue === 'whatsapp';

  const rrssInput = divRRSS?.querySelector('.numero_celular');

  const whatsappInput = divWhatsapp?.querySelector('.numero_celular');

  // ==========================
  // Container visibility
  // ==========================
  if (divRRSS) {
    divRRSS.style.display = isWhatsapp ? 'none' : 'block';
  }

  if (divWhatsapp) {
    divWhatsapp.style.display = isWhatsapp ? 'block' : 'none';
  }

  // ==========================
  // Social network phone
  // ==========================
  if (rrssInput) {

    rrssInput.required = !isWhatsapp;
    rrssInput.disabled = isWhatsapp;

    if (isWhatsapp) {
      clearInputError(rrssInput);
    }
  }

  // ==========================
  // WhatsApp phone
  // ==========================
  if (whatsappInput) {

    whatsappInput.required = isWhatsapp;
    whatsappInput.disabled = !isWhatsapp;

    if (!isWhatsapp) {
      clearInputError(whatsappInput);
    }
  }

  // ==========================
  // Profile URL
  // ==========================
  if (inputURL) {

    inputURL.required = !isWhatsapp;
    inputURL.disabled = isWhatsapp;
    inputURL.readOnly = isWhatsapp;

    if (isWhatsapp) {

      inputURL.value = 'N/A';
      clearInputError(inputURL);

    } else {

      if (inputURL.value === 'N/A') {
        inputURL.value = '';
      }
    }
  }
};

// ==========================
// Get active WhatsApp phone
// ==========================
const getWhatsappPhone = () => {

  const selectedValue = selectRRSS?.value.trim().toLowerCase();

  const isWhatsapp = selectedValue === 'whatsapp';

  const activeInput = isWhatsapp
    ? divWhatsapp?.querySelector('.numero_celular')
    : divRRSS?.querySelector('.numero_celular');

  const phone = activeInput?.value.trim()
    || (!inputWhatsappPhone?.disabled
      ? inputWhatsappPhone?.value.trim()
      : '')
    || '';

  return phone;
};

// ==========================
// CleverTap event properties
// ==========================
const getEventProperties = () => {

  const socialNetwork = selectRRSS?.value.trim() || '';

  const isWhatsapp = socialNetwork.toLowerCase() === 'whatsapp';

  return {
    FullName: inputFullName?.value.trim() || '',
    Phone: inputNequiPhone?.value.trim() || '',
    DocumentNumber: inputDocumentNumber?.value.trim() || '',
    CampaignCode: inputCampaignCode?.value.trim() || '',
    SocialNetwork: socialNetwork,
    WhatsAppPhone: getWhatsappPhone(),
    ProfileURL: isWhatsapp
      ? 'N/A'
      : inputURL?.value.trim() || '',
    DataAuthorization: inputAuthorization?.checked === true
  };
};

// ==========================
// CleverTap tracking
// ==========================
const handleFormSubmit = () => {

  // Validate active form fields
  if (!form.checkValidity()) return;

  const properties = getEventProperties();

  // Validate Nequi Identity
  if (!/^\d{10}$/.test(properties.Phone)) return;

  // Validate only enabled and required phones
  const hasInvalidPhone = [...phoneInputs].some((input) => {

    return (
      !input.disabled &&
      input.required &&
      !/^\d{10}$/.test(input.value.trim())
    );
  });

  if (hasInvalidPhone) return;

  // Track only authorized submissions
  if (!properties.DataAuthorization) return;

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
      '[CleverTap] Event tracking failed.'
    );
  }
};

// ==========================
// Initialize validations
// ==========================
const validateInputs = () => {

  if (inputDocumentNumber) {
    inputDocumentNumber.onkeypress = validDocumentNumber;
  }

  phoneInputs.forEach((input) => {
    setupPhoneValidation(input);
  });

  if (selectRRSS) {

    selectRRSS.addEventListener(
      'change',
      handleRRSSChange
    );

    // Apply initial state
    handleRRSSChange({
      target: selectRRSS
    });
  }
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

    console.warn('[PorLaPlata] Form not found.');

    return;
  }

  // Prevent duplicate initialization
  if (form.dataset.cleverTapInitialized === 'true') return;

  form.dataset.cleverTapInitialized = 'true';

  validateInputs();

  setupCleverTapTracking();
};

main();
