(() => {
  const HIDDEN = 'ekf-hidden';
  const CARD_SELECTORS = [
    'li.su-item-card',
    'li.s-item-card',
    'li.s-item',
    'li.s-card',
    '[data-testid="item-card"]',
    '.srp-results .s-item'
  ];
  const SELLER_INFO_SELECTORS = [
    '.s-item__seller-info-text',
    '.s-item__seller-info',
    '.s-item__seller-info-list',
    '.s-card__seller-info',
    // Current eBay search-result cards expose seller metrics in this attributes row.
    '.su-card-container__attributes__secondary .s-card__attribute-row',
    '[data-testid*="seller"]',
    '[class*="seller-info"]',
    '[class*="sellerInfo"]'
  ];
  const DEFAULT_SETTINGS = {
    enabled: true,
    mode: 'standard',
    sellerFeedbackEnabled: false,
    sellerFeedbackThreshold: 100,
    sellerPositiveEnabled: false,
    sellerPositiveThreshold: 98
  };

  let settings = { ...DEFAULT_SETTINGS };
  let lastQuery = null;
  let scheduled = false;
  let statusNode = null;
  let showingAll = false;

  function getQuery() {
    const params = new URLSearchParams(location.search);
    let query = params.get('_nkw') || params.get('_q') || '';
    if (!query) {
      const input = document.querySelector(
        'input[name="_nkw"], input[aria-label*="Search"], input[placeholder*="Search"]'
      );
      query = input?.value || '';
    }
    return query.trim();
  }

  // Punctuation (including hyphens and underscores) becomes a token separator.
  function normalize(value) {
    return String(value || '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  }

  function getTerms(query) {
    const normalized = normalize(query);
    return normalized ? normalized.split(/\s+/) : [];
  }

  function getTitle(card) {
    const el = card.querySelector('.su-item-card__title, .s-item__title, .s-card__title, [role="heading"], h3');
    return el?.innerText || el?.textContent || '';
  }

  function getCards() {
    const found = new Set();
    for (const selector of CARD_SELECTORS) {
      document.querySelectorAll(selector).forEach(card => found.add(card));
    }
    return [...found];
  }

  function matchesQuery(title, terms) {
    const normalizedTitle = normalize(title);
    if (settings.mode === 'strict') {
      const titleTokens = new Set(normalizedTitle ? normalizedTitle.split(/\s+/) : []);
      return terms.every(term => titleTokens.has(term));
    }
    return terms.every(term => normalizedTitle.includes(term));
  }

  function parseFeedbackCount(raw) {
    if (typeof raw !== 'string') return null;
    const value = raw.trim().replace(/[\u00a0\u202f\s]/g, '');
    const compact = value.match(/^([0-9]+(?:[.,][0-9]+)?)\s*([kKmM])?$/);
    if (compact) {
      const suffix = compact[2]?.toLowerCase();
      let numeric;
      if (suffix) {
        // With K/M suffixes, comma or period is a decimal separator (e.g. 31,8K).
        numeric = Number(compact[1].replace(',', '.'));
        numeric *= suffix === 'k' ? 1000 : 1000000;
      } else {
        numeric = Number(compact[1]);
      }
      if (!Number.isFinite(numeric) || numeric < 0) return null;
      return Math.round(numeric);
    }

    // Unsuffixed grouped counts such as 1,070,043 or 1.070.043.
    if (!/^[0-9]{1,3}(?:[.,][0-9]{3})+$/.test(value)) return null;
    const numeric = Number(value.replace(/[.,]/g, ''));
    return Number.isSafeInteger(numeric) && numeric >= 0 ? numeric : null;
  }

  function parsePositivePercent(raw) {
    if (typeof raw !== 'string') return null;
    const value = raw.trim().replace(/\s/g, '').replace(',', '.');
    if (!/^\d+(?:\.\d+)?$/.test(value)) return null;
    const numeric = Number(value);
    return Number.isFinite(numeric) && numeric >= 0 && numeric <= 100
      ? numeric
      : null;
  }

  function parseSellerInfoText(text) {
    if (!text || !/positive/i.test(text)) return null;

    const percentMatch = text.match(/(\d+(?:[.,]\d+)?)\s*%\s*positive/i);
    const countMatches = [...text.matchAll(/\(([^()]*)\)/g)];
    if (!percentMatch || !countMatches.length) return null;

    const positiveFeedback = parsePositivePercent(percentMatch[1]);
    // The parenthesized number is the feedback count in eBay's seller summary.
    const feedbackScore = parseFeedbackCount(countMatches[countMatches.length - 1][1]);
    if (positiveFeedback === null && feedbackScore === null) return null;

    return { positiveFeedback, feedbackScore };
  }

  function getSellerMetrics(card) {
    for (const selector of SELLER_INFO_SELECTORS) {
      const elements = card.querySelectorAll(selector);
      for (const element of elements) {
        const metrics = parseSellerInfoText(element.innerText || element.textContent || '');
        if (metrics) return metrics;
      }
    }
    return null;
  }

  function passesSellerFilters(card) {
    if (!settings.sellerFeedbackEnabled && !settings.sellerPositiveEnabled) return true;

    const metrics = getSellerMetrics(card);
    if (!metrics) return true;

    if (
      settings.sellerFeedbackEnabled &&
      metrics.feedbackScore !== null &&
      metrics.feedbackScore < settings.sellerFeedbackThreshold
    ) return false;

    if (
      settings.sellerPositiveEnabled &&
      metrics.positiveFeedback !== null &&
      metrics.positiveFeedback < settings.sellerPositiveThreshold
    ) return false;

    return true;
  }

  function ensureStatus() {
    if (!statusNode) {
      statusNode = document.createElement('button');
      statusNode.id = 'ekf-status';
      statusNode.type = 'button';
      statusNode.setAttribute('aria-live', 'polite');
      statusNode.setAttribute('aria-pressed', 'false');
      statusNode.addEventListener('click', () => {
        if (statusNode.disabled) return;
        showingAll = !showingAll;
        apply();
      });
      document.documentElement.appendChild(statusNode);
    }
    return statusNode;
  }

  function apply() {
    scheduled = false;
    const query = getQuery();

    if (lastQuery !== null && query !== lastQuery) showingAll = false;
    lastQuery = query;

    const terms = getTerms(query);
    const titleFilterActive = settings.enabled && terms.length > 0;
    const sellerFilterActive = settings.sellerFeedbackEnabled || settings.sellerPositiveEnabled;
    const filteringActive = titleFilterActive || sellerFilterActive;
    const cards = getCards();
    let hiddenCount = 0;

    for (const card of cards) {
      const title = getTitle(card);
      const failsTitle = titleFilterActive && title.trim() && !matchesQuery(title, terms);
      const failsSeller = sellerFilterActive && !passesSellerFilters(card);
      const shouldHide = Boolean(failsTitle || failsSeller);
      if (shouldHide) hiddenCount++;
      card.classList.toggle(HIDDEN, shouldHide && !showingAll);
    }

    const status = ensureStatus();
    if (!filteringActive) {
      status.textContent = 'eBay Filter: off';
    } else if (showingAll) {
      status.textContent = `eBay Filter: showing all (${hiddenCount} filtered) · click to hide`;
    } else {
      status.textContent = `eBay Filter: hidden ${hiddenCount} of ${cards.length} · click to show all`;
    }
    status.disabled = !filteringActive || hiddenCount === 0;
    status.setAttribute('aria-pressed', String(showingAll));
    status.title = status.disabled
      ? 'eBay Keyword Filter'
      : showingAll
        ? 'Click to hide filtered listings again'
        : 'Click to temporarily show all filtered listings';
    status.style.display = cards.length ? 'block' : 'none';
  }

  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(apply);
  }

  function normalizeMode(value) {
    return value === 'strict' ? 'strict' : 'standard';
  }

  function validFeedbackThreshold(value) {
    const number = Number(value);
    return Number.isSafeInteger(number) && number >= 0 ? number : DEFAULT_SETTINGS.sellerFeedbackThreshold;
  }

  function validPositiveThreshold(value) {
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 && number <= 100
      ? number
      : DEFAULT_SETTINGS.sellerPositiveThreshold;
  }

  function normalizeSettings(raw) {
    return {
      enabled: raw.enabled !== false,
      mode: normalizeMode(raw.mode),
      sellerFeedbackEnabled: raw.sellerFeedbackEnabled === true,
      sellerFeedbackThreshold: validFeedbackThreshold(raw.sellerFeedbackThreshold),
      sellerPositiveEnabled: raw.sellerPositiveEnabled === true,
      sellerPositiveThreshold: validPositiveThreshold(raw.sellerPositiveThreshold)
    };
  }

  chrome.storage.sync.get(DEFAULT_SETTINGS, raw => {
    settings = normalizeSettings(raw);
    const corrected = {};
    for (const key of Object.keys(settings)) {
      if (raw[key] !== settings[key]) corrected[key] = settings[key];
    }
    if (Object.keys(corrected).length) chrome.storage.sync.set(corrected);
    apply();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    const updated = { ...settings };
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      if (changes[key]) updated[key] = changes[key].newValue;
    }
    settings = normalizeSettings(updated);
    scheduleApply();
  });

  const observer = new MutationObserver(records => {
    const relevant = records.some(record =>
      !statusNode || !(record.target === statusNode || statusNode.contains(record.target))
    );
    if (relevant) scheduleApply();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });

  let previousUrl = location.href;
  setInterval(() => {
    if (location.href !== previousUrl) {
      previousUrl = location.href;
      scheduleApply();
    }
  }, 700);
})();
