(() => {
  const HIDDEN = 'ekf-hidden';
  const CARD_SELECTORS = [
    'li.s-item',
    'li.s-card',
    '[data-testid="item-card"]',
    '.srp-results .s-item'
  ];
  const STOP_WORDS = new Set([
    'a','an','and','or','the','for','with','from','to','of','in','on','at','by',
  ]);

  let enabled = true;
  let mode = 'all';
  let lastQuery = '';
  let scheduled = false;
  let statusNode;

  function getQuery() {
    const params = new URLSearchParams(location.search);
    let query = params.get('_nkw') || params.get('_q') || '';
    if (!query) {
      const input = document.querySelector('input[name="_nkw"], input[aria-label*="Search"], input[placeholder*="Search"]');
      query = input?.value || '';
    }
    return query.trim();
  }

  function normalize(value) {
    return String(value || '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  }

  function keywords(query) {
    return normalize(query).split(/\s+/).filter(word => word.length > 1 && !STOP_WORDS.has(word));
  }

  function getTitle(card) {
    const el = card.querySelector('.s-item__title, .s-card__title, [role="heading"], h3');
    return el?.innerText || el?.textContent || '';
  }

  function getCards() {
    const found = new Set();
    for (const selector of CARD_SELECTORS) {
      document.querySelectorAll(selector).forEach(card => found.add(card));
    }
    return [...found].filter(card => getTitle(card).trim());
  }

  function ensureStatus() {
    if (!statusNode) {
      statusNode = document.createElement('div');
      statusNode.id = 'ekf-status';
      statusNode.setAttribute('aria-live', 'polite');
      document.documentElement.appendChild(statusNode);
    }
    return statusNode;
  }

  function apply() {
    scheduled = false;
    const query = getQuery();
    lastQuery = query;
    const terms = keywords(query);
    const cards = getCards();
    let hidden = 0;

    for (const card of cards) {
      const title = normalize(getTitle(card));
      const matches = !terms.length || (mode === 'any'
        ? terms.some(term => title.includes(term))
        : terms.every(term => title.includes(term)));
      const shouldHide = enabled && terms.length > 0 && !matches;
      card.classList.toggle(HIDDEN, shouldHide);
      if (shouldHide) hidden++;
    }

    const status = ensureStatus();
    status.textContent = enabled
      ? `eBay Filter: hidden ${hidden} of ${cards.length} · ${terms.length} keywords.`
      : 'eBay Filter: off';
    status.style.display = cards.length ? 'block' : 'none';
  }

  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(apply);
  }

  chrome.storage.sync.get({ enabled: true, mode: 'all' }, settings => {
    enabled = settings.enabled;
    mode = settings.mode;
    apply();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    if (changes.enabled) enabled = changes.enabled.newValue;
    if (changes.mode) mode = changes.mode.newValue;
    scheduleApply();
  });

  const observer = new MutationObserver(scheduleApply);
  observer.observe(document.documentElement, { childList: true, subtree: true });

  // Обновляем фильтр при изменении адреса страницы в рамках SPA-навигации.
  let previousUrl = location.href;
  setInterval(() => {
    if (location.href !== previousUrl) {
      previousUrl = location.href;
      scheduleApply();
    }
  }, 700);
})();
