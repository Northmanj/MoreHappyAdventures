const CURRENCY_RATES = Object.freeze({
  USD: { rate: 1, symbol: '$', locale: 'en-US' },
  KES: { rate: 130, symbol: 'Ksh ', locale: 'en-KE' },
  EUR: { rate: 0.92, symbol: '€', locale: 'de-DE' },
});

const FORM_SUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/johngregory@gmail.com';

const PACKAGES = Object.freeze([
  {
    id: 'masai-mara',
    name: 'Masai Mara Great Migration',
    location: 'Maasai Mara National Reserve',
    duration: '5 days · 4 nights',
    price: 1250,
    category: 'safari',
    image: 'MoreHappy/Cheater.jpeg',
    alt: 'A pair of cheetahs resting together in the Kenyan savannah',
    summary: 'Big skies, expert-guided game drives and an intimate camp stay in Kenya’s most celebrated reserve.',
  },
  {
    id: 'diani-beach',
    name: 'Diani Beach Escape',
    location: 'Diani Beach, South Coast',
    duration: '4 days · 3 nights',
    price: 850,
    category: 'coast',
    image: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1000&q=85',
    alt: 'Turquoise Indian Ocean waves reaching a tropical shore',
    summary: 'A restorative Indian Ocean stay with a considered mix of barefoot luxury and coastal discovery.',
  },
  {
    id: 'mount-kenya',
    name: 'Mount Kenya Highland Trail',
    location: 'Nanyuki · Mount Kenya',
    duration: '4 days · 3 nights',
    price: 980,
    category: 'adventure',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85',
    alt: 'Dramatic mountain peaks rising above the clouds',
    summary: 'A guided highland escape through forest, alpine scenery and exceptional lodge country.',
  },
]);

function currentCurrency() {
  const selector = document.querySelector('#currency-selector');
  return CURRENCY_RATES[selector?.value] ? selector.value : 'USD';
}

function formatPrice(usdAmount, currency = currentCurrency()) {
  const config = CURRENCY_RATES[currency];
  if (!config || !Number.isFinite(Number(usdAmount))) return '';
  const amount = Number(usdAmount) * config.rate;
  const formatted = new Intl.NumberFormat(config.locale, {
    maximumFractionDigits: currency === 'KES' ? 0 : 2,
    minimumFractionDigits: 0,
  }).format(amount);
  return currency === 'KES' ? `Ksh ${formatted}` : `${config.symbol}${formatted}`;
}

function updatePrices() {
  document.querySelectorAll('[data-price-usd]').forEach((element) => {
    const amount = Number(element.dataset.priceUsd);
    if (!Number.isFinite(amount)) return;
    element.textContent = formatPrice(amount);
  });
  document.querySelectorAll('[data-booking-estimate]').forEach((element) => {
    const selected = document.querySelector('#booking-package')?.selectedOptions[0];
    const rawAmount = selected?.dataset.packagePriceUsd;
    const amount = rawAmount ? Number(rawAmount) : NaN;
    element.textContent = Number.isFinite(amount) ? formatPrice(amount) : 'Select a package to see an estimate';
  });
}

function renderPackageCard(packageInfo) {
  const article = document.createElement('article');
  article.className = 'card-lift overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm';
  article.dataset.packageCard = '';
  article.dataset.category = packageInfo.category;
  article.dataset.search = `${packageInfo.name} ${packageInfo.location} ${packageInfo.category}`.toLowerCase();
  article.innerHTML = `
    <div class="relative h-60 overflow-hidden">
      <img class="h-full w-full object-cover" src="${packageInfo.image}" alt="${packageInfo.alt}" loading="lazy">
      <span class="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-[#0A3622]">${packageInfo.category}</span>
    </div>
    <div class="p-6">
      <p class="text-sm font-medium text-stone-500">${packageInfo.location}</p>
      <h3 class="mt-2 text-xl font-bold text-[#212529]">${packageInfo.name}</h3>
      <p class="mt-3 min-h-14 text-sm leading-6 text-stone-600">${packageInfo.summary}</p>
      <div class="mt-5 flex items-end justify-between gap-4 border-t border-stone-100 pt-4">
        <div><span class="block text-xs text-stone-500">From · ${packageInfo.duration}</span><strong class="mt-1 block text-lg text-[#0A3622]" data-price-usd="${packageInfo.price}">${formatPrice(packageInfo.price)}</strong><span class="text-xs text-stone-500">per person</span></div>
        <button class="package-details rounded-lg border border-[#0A3622] px-4 py-2.5 text-sm font-semibold text-[#0A3622] transition hover:bg-[#0A3622] hover:text-white" type="button" data-package-id="${packageInfo.id}">Explore</button>
      </div>
    </div>`;
  return article;
}

function populatePackages() {
  document.querySelectorAll('[data-package-grid]').forEach((grid) => {
    grid.replaceChildren(...PACKAGES.map(renderPackageCard));
  });
}

function setupCurrencySelector() {
  const selector = document.querySelector('#currency-selector');
  if (!selector) return;
  const savedCurrency = localStorage.getItem('more-happy-currency');
  if (savedCurrency && CURRENCY_RATES[savedCurrency]) selector.value = savedCurrency;
  selector.addEventListener('change', () => {
    localStorage.setItem('more-happy-currency', selector.value);
    const bookingCurrency = document.querySelector('#booking-currency');
    if (bookingCurrency) bookingCurrency.value = selector.value;
    updatePrices();
  });
}

function setupMobileMenu() {
  const toggle = document.querySelector('#mobile-menu-toggle');
  const menu = document.querySelector('#mobile-menu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    const opening = menu.hidden;
    menu.hidden = !opening;
    toggle.setAttribute('aria-expanded', String(opening));
  });
}

function setupPackageFilters() {
  const form = document.querySelector('#package-filter-form');
  if (!form) return;
  const search = form.querySelector('[name="search"]');
  const category = form.querySelector('[name="category"]');
  const emptyState = document.querySelector('#package-empty-state');
  const params = new URLSearchParams(window.location.search);
  search.value = params.get('search') || '';
  const requestedCategory = params.get('category');
  if (requestedCategory && [...category.options].some((option) => option.value === requestedCategory)) {
    category.value = requestedCategory;
  }
  const applyFilters = () => {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    document.querySelectorAll('[data-package-card]').forEach((card) => {
      const matches = (category.value === 'all' || card.dataset.category === category.value)
        && card.dataset.search.includes(query);
      card.hidden = !matches;
      if (matches) visible += 1;
    });
    if (emptyState) emptyState.hidden = visible !== 0;
  };
  form.addEventListener('input', applyFilters);
  form.addEventListener('change', applyFilters);
  form.addEventListener('reset', () => window.setTimeout(applyFilters, 0));
}

function setupPackageDialog() {
  const dialog = document.querySelector('#package-dialog');
  if (!dialog) return;
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-package-id]');
    if (!button) return;
    const packageInfo = PACKAGES.find((item) => item.id === button.dataset.packageId);
    if (!packageInfo) return;
    dialog.querySelector('[data-dialog-image]').src = packageInfo.image;
    dialog.querySelector('[data-dialog-image]').alt = packageInfo.alt;
    dialog.querySelector('[data-dialog-title]').textContent = packageInfo.name;
    dialog.querySelector('[data-dialog-location]').textContent = packageInfo.location;
    dialog.querySelector('[data-dialog-duration]').textContent = packageInfo.duration;
    dialog.querySelector('[data-dialog-summary]').textContent = packageInfo.summary;
    dialog.querySelector('[data-dialog-price]').dataset.priceUsd = String(packageInfo.price);
    dialog.querySelector('[data-dialog-price]').textContent = formatPrice(packageInfo.price);
    dialog.querySelector('[data-dialog-booking]').href = `booking.html?package=${encodeURIComponent(packageInfo.id)}`;
    dialog.showModal();
  });
  dialog.querySelector('[data-dialog-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

async function sendEmailForm(form, data = new FormData(form)) {
  const response = await fetch(FORM_SUBMIT_ENDPOINT, {
    method: 'POST',
    body: data,
    headers: { Accept: 'application/json' },
  });
  const result = await response.json();
  if (!response.ok || String(result.success).toLowerCase() !== 'true') {
    throw new Error(result.message || 'The email service rejected the submission.');
  }
}

function setupContactForm() {
  const form = document.querySelector('#contact-form');
  if (!form) return;
  const submitButton = form.querySelector('[type="submit"]');
  const status = form.querySelector('[data-form-status]');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    submitButton.disabled = true;
    status.textContent = 'Sending your message…';
    try {
      await sendEmailForm(form);
      form.reset();
      status.textContent = 'Thanks for your message. Our team will be in touch.';
    } catch (error) {
      console.error('Unable to send contact message:', error);
      status.textContent = 'We could not send your message. Please try again or email morehappyadventures@gmail.com.';
    } finally {
      submitButton.disabled = false;
    }
  });
}

function setupBookingForm() {
  const form = document.querySelector('#booking-form');
  if (!form) return;
  const packageSelect = form.querySelector('#booking-package');
  const currencySelect = form.querySelector('#booking-currency');
  const dateInput = form.querySelector('#start-date');
  const submitButton = form.querySelector('[type="submit"]');
  const status = form.querySelector('[data-booking-status]');
  const whatsappLink = form.querySelector('[data-booking-whatsapp]');
  const today = new Date();
  dateInput.min = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  const params = new URLSearchParams(window.location.search);
  const requestedPackage = params.get('package');
  if (requestedPackage && [...packageSelect.options].some((option) => option.value === requestedPackage)) {
    packageSelect.value = requestedPackage;
  }
  currencySelect.value = currentCurrency();
  packageSelect.addEventListener('change', updatePrices);
  currencySelect.addEventListener('change', () => {
    const globalSelector = document.querySelector('#currency-selector');
    if (globalSelector) globalSelector.value = currencySelect.value;
    localStorage.setItem('more-happy-currency', currencySelect.value);
    updatePrices();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const chosenPackage = packageSelect.selectedOptions[0];
    const currency = currencySelect.value;
    const estimate = formatPrice(Number(chosenPackage.dataset.packagePriceUsd), currency);
    const submission = new FormData(form);
    submission.set('package', chosenPackage.textContent.trim());
    submission.set('estimate', `${estimate} per person`);
    const message = [
      'Hello More Happy Adventures Booking Desk, I would like to reserve a customized trip.',
      `- Client Name: ${String(data.get('fullName')).trim()}`,
      `- Client Email: ${String(data.get('email')).trim()}`,
      `- Package Selected: ${chosenPackage.textContent.trim()}`,
      `- Group Size: ${data.get('guests')} Guests`,
      `- Target Date: ${data.get('startDate')}`,
      `- Quoted Estimate: ${estimate} per person`,
      `- Special Instructions: ${String(data.get('specialInstructions') || '').trim() || 'None'}`,
    ].join('\n');
    const whatsappNumber = '254721158703';
    whatsappLink.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    whatsappLink.target = '_blank';
    whatsappLink.rel = 'noopener noreferrer';
    whatsappLink.hidden = true;
    submitButton.disabled = true;
    status.textContent = 'Sending your trip enquiry…';
    try {
      await sendEmailForm(form, submission);
      form.reset();
      updatePrices();
      status.textContent = 'Your trip enquiry was sent. You can also continue on WhatsApp.';
      whatsappLink.hidden = false;
    } catch (error) {
      console.error('Unable to send booking enquiry:', error);
      status.textContent = 'We could not send your enquiry. Please try again or email morehappyadventures@gmail.com.';
      submitButton.disabled = false;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  populatePackages();
  setupCurrencySelector();
  setupMobileMenu();
  setupPackageFilters();
  setupPackageDialog();
  setupContactForm();
  setupBookingForm();
  updatePrices();
});
