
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
const phoneInputs = document.querySelectorAll('.numero_celular');

const form = inputNequiPhone?.closest('form');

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
// Social network visibility
// ==========================
const handleRRSSChange = (event) => {
  const selectedValue = event.target.value.trim().toLowerCase();

  const rrssInput = divRRSS
    ? divRRSS.querySelector('.numero_celular')
    : null;

  const whatsappInput = divWhatsapp
    ? divWhatsapp.querySelector('.numero_celular')
    : null;

  // WhatsApp
  if (selectedValue === 'whatsapp') {

    if (divRRSS) divRRSS.style.display = 'none';
    if (divWhatsapp) divWhatsapp.style.display = 'block';

    if (whatsappInput) whatsappInput.required = true;
    if (rrssInput) rrssInput.required = false;

    if (inputURL) {
      inputURL.required = false;
      inputURL.value = 'N/A';
      inputURL.setAttribute('readonly', true);
    }

  } else {

    // Other social networks
    if (divRRSS) divRRSS.style.display = 'block';
    if (divWhatsapp) divWhatsapp.style.display = 'none';

    if (rrssInput) rrssInput.required = true;
    if (whatsappInput) whatsappInput.required = false;

    if (inputURL) {
      inputURL.required = true;
      inputURL.removeAttribute('readonly');
      inputURL.value = '';
    }
  }
};

// ==========================
// CleverTap event properties
// ==========================
const getEventProperties = () => {
  return {
    FullName: inputFullName?.value.trim() || '',
    Phone: inputNequiPhone?.value.trim() || '',
    DocumentNumber: inputDocumentNumber?.value.trim() || '',
    CampaignCode: inputCampaignCode?.value.trim() || '',
    SocialNetwork: selectRRSS?.value.trim() || '',
    WhatsAppPhone: inputWhatsappPhone?.value.trim() || '',
    ProfileURL: inputURL?.value.trim() || '',
    DataAuthorization: inputAuthorization?.checked === true
  };
};

// ==========================
// CleverTap tracking
// ==========================
const handleFormSubmit = (event) => {

  if (!form.checkValidity()) return;

  const properties = getEventProperties();

  // Validate Identity
  if (!/^\d{10}$/.test(properties.Phone)) return;

  // Validate required phone inputs
  const hasInvalidPhone = [...phoneInputs].some((input) => {
    return input.required && !/^\d{10}$/.test(input.value.trim());
  });

  if (hasInvalidPhone) return;

  // Track only authorized submissions
  if (!properties.DataAuthorization) return;

  try {
    sendCleverTapEventEventOnly(
      EVENT_NAME,
      properties
    );

    console.info('[CleverTap] Event queued:', EVENT_NAME);

  } catch (error) {
    console.warn('[CleverTap] Event tracking failed.');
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
    selectRRSS.addEventListener('change', handleRRSSChange);
  }

  if (divRRSS) divRRSS.style.display = 'block';
  if (divWhatsapp) divWhatsapp.style.display = 'none';
};

// ==========================
// Initialize tracking
// ==========================
const setupCleverTapTracking = () => {

  if (!form) {
    console.warn('[PorLaPlata] Form not found.');
    return;
  }

  if (form.dataset.cleverTapInitialized === 'true') return;

  form.dataset.cleverTapInitialized = 'true';

  form.addEventListener('submit', handleFormSubmit, true);
};

// ==========================
// Main
// ==========================
const main = () => {
  validateInputs();
  setupCleverTapTracking();
};

main();
