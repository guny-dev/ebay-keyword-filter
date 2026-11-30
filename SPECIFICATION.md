# eBay Keyword Filter — Product & Technical Specification

**Specification version:** 1.1  
**Target application version:** 1.3.0  
**Platform:** Google Chrome Extension, Manifest V3  
**Interface language:** English

## 1. Product purpose

Reduce irrelevant eBay search results by hiding listing cards whose titles do not satisfy every token in the current search phrase. The extension is especially useful for exact product names, model identifiers, and electronic-component part numbers.

Version 1.3.0 adds optional seller-reliability filters based on seller feedback information already displayed in eBay search-result cards.

## 2. Core behavior

- Title filtering is enabled by default.
- Every query token is mandatory in both matching modes.
- Matching is case-insensitive.
- Title matching uses listing titles only.
- Listings are hidden with CSS; cards are not removed from the DOM.
- The user can disable title filtering from the popup.
- New or updated result cards are processed automatically.
- Seller filters are independent of title filtering and of each other.
- All active filtering criteria are combined: a listing is hidden if it fails title filtering, or if it fails either enabled seller criterion.
- Missing or unparseable seller information must not by itself cause a listing to be hidden.

## 3. Matching modes

### 3.1 Standard

Every query token must occur as a substring in the normalized listing title. A token does not have to be a complete title token.

Example: query `Meta Quest 3` matches `Meta Quest 3S`.

### 3.2 Strict

Every query token must equal a complete token in the normalized listing title.

Example: query `Meta Quest 3` matches `Meta Quest 3 512GB`, but does not match `Meta Quest 3S 128GB`.

### 3.3 Removed behavior

There is no “Match any keyword” mode. All query tokens are required in both supported modes. Stop-word filtering and minimum token length restrictions are not used.

## 4. Text normalization and tokenization

1. Convert input to a string.
2. Apply Unicode NFKD normalization.
3. Remove combining diacritical marks.
4. Convert to lowercase.
5. Replace every character that is not a Unicode letter or digit with a space.
6. Trim and split on whitespace.
7. Keep all resulting tokens, including short words, numbers, and alphanumeric fragments.

Punctuation is a separator. Therefore these query forms are equivalent:

- `10122859-009LF`
- `10122859 009LF`
- `10122859_009LF`

The suffix is still significant: `10122859-010LF` must not match a query for `10122859-009LF` in either mode.

## 5. Search query source

Read the query from URL parameter `_nkw`, then `_q`. If neither is populated, use the page search field as a fallback. Trim surrounding whitespace.

When the query changes, clear the temporary “show all” state and apply the new query.

## 6. Listing detection

Candidate card selectors:
- `li.s-item`
- `li.s-card`
- `[data-testid="item-card"]`
- `.srp-results .s-item`

Title selectors, searched within each candidate card:
- `.s-item__title`
- `.s-card__title`
- `[role="heading"]`
- `h3`

Cards without a non-empty title are ignored by title matching. Seller filtering may still be applied to a card if seller information can be identified independently.

## 7. Seller reliability filters (version 1.3.0)

### 7.1 Data source

Use the seller information displayed directly in each eBay search-result card. Typical examples include:

- `metaofficial 99.7% positive (31.8K)`
- `profitpilot 100% positive (139)`
- `ni_70572044 0% positive (0)`

Extract these two independent values:
- **Feedback score**: total feedback count in parentheses.
- **Positive feedback**: percentage followed by the word “positive”.

The currently verified eBay markup exposes this information in List view: the seller row is contained in `.su-card-container__attributes__secondary` and `.s-card__attribute-row`. In Gallery view, seller feedback information is not displayed in listing cards. Seller filters therefore cannot evaluate Gallery view cards; their seller metrics remain unknown and the cards stay visible (fail-open). This is expected behavior, not a filtering error.

Do not open seller profiles or make additional network requests to retrieve seller information. No seller-profile scraping, background lookups, or external services are required for this feature. If the values are not available in the listing card, treat them as unknown.

The parser must be resilient to harmless differences in whitespace, punctuation, element nesting, and localized number formatting. It must not mistake listing prices, item quantities, or unrelated numbers elsewhere in the card for seller feedback data. Prefer the seller-information element/container and its associated text rather than searching the entire card indiscriminately.

### 7.2 Independent controls

Provide two separately enabled controls in the extension popup:

1. **Hide sellers with low feedback score**
   - Enable/disable checkbox.
   - Configurable minimum feedback score.
2. **Hide sellers with low positive feedback**
   - Enable/disable checkbox.
   - Configurable minimum positive-feedback percentage.

The controls must be independent. The user can enable either one, both, or neither. Enabling or changing one criterion must not implicitly enable, disable, or modify the other.

Suggested initial threshold values:
- Minimum feedback score: `100`.
- Minimum positive feedback: `98%`.

Both seller filters are disabled by default so an upgrade does not unexpectedly change existing search results. The suggested thresholds are retained even while their corresponding filters are disabled.

### 7.3 Comparison semantics

The configured threshold is the minimum acceptable value. Comparison is strictly less-than:

- Hide when `feedbackScore < minFeedbackScore`.
- Hide when `positiveFeedback < minPositiveFeedback`.
- A value exactly equal to the threshold passes that criterion.

Example with a minimum feedback score of 100:
- 0 and 99 are below the threshold and are hidden when this criterion is enabled.
- 100 and 101 meet the threshold and pass.

Example with a minimum positive feedback of 98%:
- 97.2% is below the threshold and is hidden when this criterion is enabled.
- 98% and 100% meet the threshold and pass.

If both criteria are enabled, failing either one is sufficient to hide the listing. A listing is hidden by seller filtering only when at least one enabled criterion has a known, successfully parsed value below its threshold.

### 7.4 Unknown or malformed values

- If feedback score is missing or cannot be parsed, do not hide the listing because of the feedback-score criterion.
- If positive feedback is missing or cannot be parsed, do not hide the listing because of the positive-feedback criterion.
- An unknown value for one criterion does not prevent the other criterion from being evaluated.
- Do not interpret missing data as zero.
- Do not infer a seller's feedback score from the number of listings or other unrelated card text.

This fail-open behavior avoids hiding potentially good listings because eBay changed its markup or omitted a value.

### 7.5 Number parsing

Feedback score examples that must be supported include:
- `0`
- `139`
- `1,070,043`
- `31.8K`
- `1.07M`

Support common thousands separators (comma, period, regular space, non-breaking space) and K/M suffixes. Normalize parsed feedback scores to numeric counts before comparison. For values with K/M suffixes, support decimal fractions and multiply by the corresponding magnitude.

Positive-feedback examples that must be supported include:
- `0%`
- `97.2%`
- `99.7%`
- `100%`

Support either a period or comma as the decimal separator in percentages. Normalize percentages to numeric values in the range 0–100 before comparison. Reject malformed or out-of-range values as unknown rather than coercing them to zero.

### 7.6 Re-evaluation and interaction

- Apply seller filters to initial cards and cards inserted or updated later.
- Re-evaluate a card when its seller-information content changes.
- Changing seller-filter settings must re-evaluate existing cards without requiring a page reload.
- The floating status control must count cards hidden by any active criterion, including seller filters.
- “Show all” must temporarily reveal cards hidden by title filtering or seller filtering. It must not disable filters or change saved settings.
- Newly inserted or updated cards must still be evaluated while “Show all” is active.
- Changing the search query resets temporary reveal mode, as in the existing behavior.

## 8. Hiding and status control

Use CSS class `ekf-hidden` with `display: none !important`. Do not delete cards or alter their content.

A fixed floating button at the bottom-right displays the number of listings that currently fail the active filters:
- Normal state: “hidden N of M · click to show all”.
- Revealed state: “showing all (N filtered) · click to hide”.

Clicking toggles temporary reveal/hide. This does not disable filtering or change stored preferences. Newly loaded listings are still evaluated while reveal mode is active. The count continues to reflect how many cards fail the filters. If the search phrase changes, reveal mode resets. The control is disabled when all filtering is off, there are no applicable query tokens, or no cards fail the active filters.

## 9. Dynamic page behavior

Use a MutationObserver to reapply filtering when result cards are inserted or updated. Ignore mutations caused only by updating the extension's own status button to avoid an observer loop. Schedule work through requestAnimationFrame to coalesce rapid mutations.

Detect URL changes during eBay in-page navigation and reapply the filter. The implementation polls the URL because eBay may update it without a full document navigation.

## 10. Popup and settings

Popup controls:
- Enable title filtering checkbox.
- Standard radio option.
- Strict radio option.
- Hide sellers with low feedback score checkbox and minimum-score input.
- Hide sellers with low positive feedback checkbox and minimum-percentage input.

Persist preferences using `chrome.storage.sync`:
- `enabled`: boolean, default `true`.
- `mode`: `"standard"` or `"strict"`, default `"standard"`.
- `sellerFeedbackEnabled`: boolean, default `false`.
- `sellerFeedbackThreshold`: number, suggested default `100`.
- `sellerPositiveEnabled`: boolean, default `false`.
- `sellerPositiveThreshold`: number, suggested default `98`.

Validate and clamp user-entered thresholds to their supported ranges. The feedback-score threshold must be a non-negative integer. The positive-feedback threshold must be a percentage from 0 to 100. Invalid stored values must fall back to defaults without breaking the popup or content script.

Migrate legacy mode values `"all"` and `"any"` to `"standard"`. Unknown mode values also fall back to Standard. Existing users' title-filter preferences must remain intact when seller settings are introduced.

## 11. Supported sites

Content scripts are configured for search-result paths on:
`ebay.com`, `ebay.de`, `ebay.co.uk`, `ebay.ca`, `ebay.com.au`, `ebay.fr`, `ebay.it`, `ebay.es`, `ebay.nl`, `ebay.at`, and `ebay.ch`.

Seller parsing must be tolerant of markup and locale differences across these supported eBay sites. If the expected seller feedback data cannot be identified reliably on a particular page or view mode, treat it as unknown rather than guessing. The currently verified markup supports seller filtering in List view; Gallery view does not expose seller feedback information in its listing cards and is therefore not supported for seller filtering unless eBay changes that markup.

## 12. Permissions and privacy

The only declared extension permission is `storage`. Content scripts run on the listed eBay search pages. Search phrases, listing titles, and seller feedback text are processed locally; only preferences are stored through Chrome Sync Storage. No analytics, advertising, seller-profile requests, or developer-controlled data transmission is implemented.

## 13. Project structure

```
ebay-keyword-filter/
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
├── content.js
├── content.css
├── README.md
├── PRIVACY_POLICY.md
├── CHROME_WEB_STORE_LISTING.md
├── SPECIFICATION.md
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## 14. Acceptance tests

### Existing title-filter behavior

1. Standard query `Meta Quest 3` keeps a title `Meta Quest 3S 128GB`.
2. Strict query `Meta Quest 3` hides `Meta Quest 3S 128GB`.
3. Strict query `Meta Quest 3` keeps `Meta Quest 3 512GB`.
4. Query `10122859-009LF` matches title/query variants using spaces or underscores in place of punctuation.
5. Query `10122859-009LF` does not match `10122859-010LF`.
6. Short terms and numeric tokens are not discarded.
7. Every query token is required in both modes.
8. Clicking the status button reveals all filtered cards; clicking again hides them.
9. Revealing cards does not change enabled/mode preferences.
10. Cards inserted after initial page load are filtered.
11. New cards are still evaluated while temporary reveal is active.
12. Changing the query resets temporary reveal.
13. Disabling title filtering restores cards that fail only title matching.
14. Settings persist after reopening the popup.
15. Legacy `all` and `any` settings migrate to Standard.

### Seller-filter behavior

16. Seller filters are disabled by default and do not change existing results after upgrade.
17. The two seller filters can be enabled and configured independently.
18. With minimum feedback score 100, a seller with 99 feedback is hidden when the score filter is enabled; a seller with exactly 100 is not hidden by that criterion.
19. With minimum positive feedback 98%, a seller with 97.2% is hidden when the percentage filter is enabled; sellers with exactly 98% or 100% pass that criterion.
20. With both seller filters enabled, failing either known criterion hides the listing.
21. With only one seller filter enabled, the disabled criterion has no effect.
22. A seller with 1,070,043 feedback and 97.2% positive is not hidden by the score filter when its minimum is 100; it is hidden by the percentage filter only if that filter is enabled with a threshold greater than 97.2%.
23. Feedback counts `31.8K`, `1,070,043`, `139`, and `0` are parsed correctly.
24. Percentages `99.7%`, `97.2%`, `100%`, and `0%` are parsed correctly.
25. Missing or malformed feedback score does not cause score-based hiding and does not prevent percentage filtering.
26. Missing or malformed percentage does not cause percentage-based hiding and does not prevent score filtering.
27. Seller data is extracted only from the seller-information area, not from arbitrary numbers elsewhere in the card.
28. Seller information updates and dynamically inserted cards are re-evaluated.
29. Changing either seller setting re-evaluates existing cards without a page reload.
30. The floating control counts and temporarily reveals cards hidden by seller filters as well as title filters.
31. No seller-profile requests or additional network lookups are made.
32. Existing title-filter preferences are preserved during upgrade.
33. In List view, seller feedback data exposed in the seller-information area is parsed and enabled seller thresholds are applied.
34. In Gallery view, where seller feedback information is not displayed in listing cards, seller metrics remain unknown and seller filters do not hide listings.

## 15. Known limitations

- Title matching uses listing titles only; it does not inspect descriptions, item specifics, or image text.
- Seller filtering depends on eBay displaying seller feedback information in the search-result card and on the extension recognizing the relevant markup.
- Missing or unrecognized seller information is treated as unknown and does not trigger hiding.
- No seller-profile lookup, reputation history analysis, semantic matching, synonyms, compatibility inference, ranking, or sorting is performed.
- Seller reliability filtering currently works in List view. Gallery view does not display seller feedback information in listing cards, so seller filters cannot evaluate those listings and leave them visible (fail-open).
- eBay DOM and localized text changes may require selector/parser maintenance.
- The behavior depends on eBay exposing the search phrase in the supported URL parameters or search field.
