# Chrome Web Store — Listing Package

## Product name

 eBay Keyword Filter

## Short description

Hide eBay search listings whose titles do not contain the keywords in your search.

## Detailed description (paste into the Store listing)

**See the eBay results you actually searched for.** eBay Keyword Filter automatically hides search-result listings whose titles do not match the keywords in your search phrase.

When you are looking for a specific part number, connector, component, or product, broad and loosely related results can make the right item difficult to find. This extension helps reduce that noise by checking listing titles against your search terms.

**Features**
- **Strict matching:** keep a listing only when its title contains every meaningful keyword from your search.
- **Flexible matching:** switch to “Match any keyword” when you want a broader result set.
- **Live filtering:** newly loaded listings are checked automatically as you scroll.
- **One-click control:** turn filtering on or off from the extension popup.
- **Local processing:** search phrases and listing titles are checked in your browser and are not sent to a developer server.

**How to use**
1. Search on a supported eBay site as usual.
2. Click the eBay Keyword Filter icon in Chrome.
3. Enable filtering and choose a matching rule.
4. Continue browsing; matching listings remain visible and non-matching listings are hidden.

**Important:** Filtering is based on listing titles only. The extension does not inspect full descriptions, item specifics, images, or seller details. Keyword matching is literal after basic text normalization; it does not understand synonyms or product compatibility. Hidden listings are not deleted and return when filtering is disabled.

Supported search pages: eBay.com, eBay.de, eBay.co.uk, eBay.ca, eBay.com.au, eBay.fr, eBay.it, eBay.es, eBay.nl, eBay.at, and eBay.ch.

## Suggested category

Shopping

## Primary language

English

## Single-purpose description (Privacy practices)

Filter eBay search-result listings by comparing the search query with each listing title and hiding titles that do not meet the selected keyword-matching rule.

## Permission justification

- `storage`: saves the user's enabled/disabled setting and selected matching mode using Chrome Storage Sync.
- Site access / content script matches: required to read the eBay search query and visible listing titles, then hide non-matching result cards on supported eBay search pages.

## Remote code

No. The extension's executable code is included in the submitted package. It does not load or execute remote code.

## Data use disclosure guidance

Based on the current implementation, the extension does not collect or transmit user data to the developer or third parties. It locally processes the search query and listing titles on supported eBay search pages. It stores only the user's filter preferences in Chrome Storage Sync. In the dashboard, answer the data-use questions to match this behavior and review the current Chrome Web Store definitions carefully before certifying.

## Privacy policy URL

Host `PRIVACY_POLICY.md` at a stable public HTTPS URL (for example, on a website or GitHub Pages repository you control), then paste that URL into the Developer Dashboard. Do not submit the placeholder contact address in the policy; replace it with a monitored public support email first.

## Support URL

Add a public support page or issue tracker that you control. Do not enter a made-up URL.

## Screenshots and graphics to upload

Chrome Web Store listing requires a 128×128 store icon and at least one 1280×800 screenshot. The package includes extension icons in `icons/`. Capture genuine screenshots from the tested extension for the listing; do not use a fabricated eBay page or imply unimplemented features. Recommended screenshots:

1. The extension popup showing “Match all keywords” selected.
2. A real eBay search-results page before and after filtering, with the extension's hidden-count indicator visible.
3. The popup showing “Match any keyword” and the enable/disable control.

Optional promotional tiles: 440×280 and 1400×560 PNG/JPEG.

## Suggested release notes (version 1.1.0)

- English interface and documentation.
- Added extension icons.
- Refined keyword handling for product terms such as “new” and “used”.

## Before submitting

- Replace the privacy-policy contact placeholder.
- Publish the privacy policy at a stable public HTTPS URL.
- Add a real support URL or support email.
- Capture at least one genuine 1280×800 screenshot after testing on current eBay pages.
- Confirm the extension works on each eBay domain you intend to support.
- Complete the Privacy practices and Distribution tabs in the Developer Dashboard.
- Upload the ZIP from this release and submit it for review.
