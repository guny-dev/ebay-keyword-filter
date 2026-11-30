const enabled = document.getElementById('enabled');
const radios = [...document.querySelectorAll('input[name="mode"]')];
const sellerFeedbackEnabled = document.getElementById('sellerFeedbackEnabled');
const sellerFeedbackThreshold = document.getElementById('sellerFeedbackThreshold');
const sellerPositiveEnabled = document.getElementById('sellerPositiveEnabled');
const sellerPositiveThreshold = document.getElementById('sellerPositiveThreshold');
const saved = document.getElementById('saved');

function normalizeMode(value) {
  return value === 'strict' ? 'strict' : 'standard';
}

function normalizeFeedbackThreshold(value) {
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 0
    ? number
    : 100;
}

function normalizePositiveThreshold(value) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 && number <= 100
    ? number
    : 98;
}

function updateThresholdAvailability() {
  sellerFeedbackThreshold.disabled = !sellerFeedbackEnabled.checked;
  sellerPositiveThreshold.disabled = !sellerPositiveEnabled.checked;
}

function showSaved() {
  saved.textContent = 'Settings saved';
}

chrome.storage.sync.get({
  enabled: true,
  mode: 'standard',
  sellerFeedbackEnabled: false,
  sellerFeedbackThreshold: 100,
  sellerPositiveEnabled: false,
  sellerPositiveThreshold: 98
}, settings => {
  enabled.checked = settings.enabled !== false;
  const mode = normalizeMode(settings.mode);
  const selected = radios.find(radio => radio.value === mode);
  if (selected) selected.checked = true;

  sellerFeedbackEnabled.checked = settings.sellerFeedbackEnabled === true;
  sellerFeedbackThreshold.value = normalizeFeedbackThreshold(settings.sellerFeedbackThreshold);
  sellerPositiveEnabled.checked = settings.sellerPositiveEnabled === true;
  sellerPositiveThreshold.value = normalizePositiveThreshold(settings.sellerPositiveThreshold);
  updateThresholdAvailability();

  const migrated = {};
  if (settings.mode !== mode) migrated.mode = mode;
  if (settings.sellerFeedbackThreshold !== Number(sellerFeedbackThreshold.value)) {
    migrated.sellerFeedbackThreshold = Number(sellerFeedbackThreshold.value);
  }
  if (settings.sellerPositiveThreshold !== Number(sellerPositiveThreshold.value)) {
    migrated.sellerPositiveThreshold = Number(sellerPositiveThreshold.value);
  }
  if (Object.keys(migrated).length) chrome.storage.sync.set(migrated);
});

enabled.addEventListener('change', () => {
  chrome.storage.sync.set({ enabled: enabled.checked }, showSaved);
});

radios.forEach(radio => radio.addEventListener('change', () => {
  if (radio.checked) chrome.storage.sync.set({ mode: radio.value }, showSaved);
}));

sellerFeedbackEnabled.addEventListener('change', () => {
  updateThresholdAvailability();
  chrome.storage.sync.set({ sellerFeedbackEnabled: sellerFeedbackEnabled.checked }, showSaved);
});

sellerFeedbackThreshold.addEventListener('change', () => {
  const value = normalizeFeedbackThreshold(sellerFeedbackThreshold.value);
  sellerFeedbackThreshold.value = value;
  chrome.storage.sync.set({ sellerFeedbackThreshold: value }, showSaved);
});

sellerPositiveEnabled.addEventListener('change', () => {
  updateThresholdAvailability();
  chrome.storage.sync.set({ sellerPositiveEnabled: sellerPositiveEnabled.checked }, showSaved);
});

sellerPositiveThreshold.addEventListener('change', () => {
  const value = normalizePositiveThreshold(sellerPositiveThreshold.value);
  sellerPositiveThreshold.value = value;
  chrome.storage.sync.set({ sellerPositiveThreshold: value }, showSaved);
});
