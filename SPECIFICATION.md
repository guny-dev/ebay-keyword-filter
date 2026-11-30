# eBay Keyword Filter — Product & Technical Specification

**Specification version:** 1.0  
**Application version:** 1.2.0  
**Platform:** Google Chrome Extension, Manifest V3  
**Interface language:** English

## 1. Product purpose

Reduce irrelevant eBay search results by hiding listing cards whose titles do not satisfy every token in the current search phrase. The extension is especially useful for exact product names, model identifiers, and electronic-component part numbers.

## 2. Core behavior

- Filtering is enabled by default.
- Every query token is mandatory in both matching modes.
- Matching is case-insensitive.
- Matching uses listing titles only.
- Listings are hidden with CSS; cards are not removed from the DOM.
- The user can disable filtering from the popup.
- New or updated result cards are processed automatically.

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

Cards without a non-empty title are ignored.

## 7. Hiding and status control

Use CSS class `ekf-hidden` with `display: none !important`. Do not delete cards or alter their content.

A fixed floating button at the bottom-right displays the number of listings that currently fail the filter:
- Normal state: “hidden N of M · click to show all”.
- Revealed state: “showing all (N filtered) · click to hide”.

Clicking toggles temporary reveal/hide. This does not disable filtering or change stored preferences. Newly loaded listings are still evaluated while reveal mode is active. The count continues to reflect how many cards fail the filter. If the search phrase changes, reveal mode resets. The control is disabled when filtering is off, there are no query tokens, or no cards fail the filter.

## 8. Dynamic page behavior

Use a MutationObserver to reapply filtering when result cards are inserted or updated. Ignore mutations caused only by updating the extension's own status button to avoid an observer loop. Schedule work through requestAnimationFrame to coalesce rapid mutations.

Detect URL changes during eBay in-page navigation and reapply the filter. The implementation polls the URL because eBay may update it without a full document navigation.

## 9. Popup and settings

Popup controls:
- Enable filtering checkbox.
- Standard radio option.
- Strict radio option.

Persist preferences using `chrome.storage.sync`:
- `enabled`: boolean, default `true`.
- `mode`: `"standard"` or `"strict"`, default `"standard"`.

Migrate legacy mode values `"all"` and `"any"` to `"standard"`. Unknown mode values also fall back to Standard.

## 10. Supported sites

Content scripts are configured for search-result paths on:
`ebay.com`, `ebay.de`, `ebay.co.uk`, `ebay.ca`, `ebay.com.au`, `ebay.fr`, `ebay.it`, `ebay.es`, `ebay.nl`, `ebay.at`, and `ebay.ch`.

## 11. Permissions and privacy

The only declared extension permission is `storage`. Content scripts run on the listed eBay search pages. Search phrases and listing titles are processed locally; only preferences are stored through Chrome Sync Storage. No analytics, advertising, or developer-controlled data transmission is implemented.

## 12. Project structure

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

## 13. Acceptance tests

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
13. Disabling filtering restores all cards.
14. Settings persist after reopening the popup.
15. Legacy `all` and `any` settings migrate to Standard.

## 14. Known limitations

- Title-only matching; no descriptions, item specifics, image text, or seller data.
- No semantic matching, synonyms, compatibility inference, ranking, or sorting.
- eBay DOM changes may require selector maintenance.
- The behavior depends on eBay exposing the search phrase in the supported URL parameters or search field.
