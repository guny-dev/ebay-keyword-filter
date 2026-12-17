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
  const DEFAULT_SETTINGS = { enabled: true, mode: 'standard' };

  let enabled = DEFAULT_SETTINGS.enabled;
  let mode = DEFAULT_SETTINGS.mode;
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
  // Thus 10122859-009LF, 10122859 009LF and 10122859_009LF normalize identically.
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
    return [...found].filter(card => getTitle(card).trim());
  }

  function matchesQuery(title, terms) {
    const normalizedTitle = normalize(title);
    if (mode === 'strict') {
      const titleTokens = new Set(normalizedTitle ? normalizedTitle.split(/\s+/) : []);
      return terms.every(term => titleTokens.has(term));
    }
    // Standard mode intentionally allows a query token to match part of a title token.
    return terms.every(term => normalizedTitle.includes(term));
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

    if (lastQuery !== null && query !== lastQuery) {
      // Revealing results is temporary and scoped to the current search phrase.
      showingAll = false;
    }
    lastQuery = query;

    const terms = getTerms(query);
    const cards = getCards();
    let hiddenCount = 0;

    for (const card of cards) {
      const shouldHide = enabled && terms.length > 0 && !matchesQuery(getTitle(card), terms);
      if (shouldHide) hiddenCount++;
      card.classList.toggle(HIDDEN, shouldHide && !showingAll);
    }

    const status = ensureStatus();
    if (!enabled) {
      status.textContent = 'eBay Filter: off';
    } else if (showingAll) {
      status.textContent = `eBay Filter: showing all (${hiddenCount} filtered) · click to hide`;
    } else {
      status.textContent = `eBay Filter: hidden ${hiddenCount} of ${cards.length} · click to show all`;
    }
    status.disabled = !enabled || terms.length === 0 || hiddenCount === 0;
    status.setAttribute('aria-pressed', String(showingAll));
    status.title = status.disabled
      ? 'eBay Keyword Filter'
      : showingAll
        ? 'Click to hide non-matching listings again'
        : 'Click to temporarily show all listings';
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

  chrome.storage.sync.get(DEFAULT_SETTINGS, settings => {
    enabled = settings.enabled !== false;
    mode = normalizeMode(settings.mode);
    if (settings.mode !== mode) chrome.storage.sync.set({ mode });
    apply();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    if (changes.enabled) enabled = changes.enabled.newValue !== false;
    if (changes.mode) mode = normalizeMode(changes.mode.newValue);
    scheduleApply();
  });

  const observer = new MutationObserver(records => {
    // Ignore text changes made by our own floating button to avoid an observer loop.
    const relevant = records.some(record =>
      !statusNode || !(record.target === statusNode || statusNode.contains(record.target))
    );
    if (relevant) scheduleApply();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  // eBay may change the URL without a full page navigation.
  let previousUrl = location.href;
  setInterval(() => {
    if (location.href !== previousUrl) {
      previousUrl = location.href;
      scheduleApply();
    }
  }, 700);
})();
