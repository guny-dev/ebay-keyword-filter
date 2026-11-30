# Chrome Web Store — Listing Package

## Product name

eBay Keyword Filter

## Short description

Filter eBay search listings by title keywords and optional seller feedback thresholds.

## Detailed description

**See the eBay results you actually searched for.** eBay Keyword Filter automatically hides search-result listings whose titles do not match every term in your search phrase. Optional seller filters let you hide sellers with too few feedback entries or a low positive-feedback percentage.

**Features**
- **Standard matching:** every search term is required; partial word matches are allowed.
- **Strict matching:** every search term must match a complete title token.
- **Part-number friendly:** punctuation such as hyphens and underscores is normalized as a separator.
- **Seller feedback score filter:** optionally hide sellers below a configurable feedback-count threshold (default 100).
- **Positive feedback filter:** independently hide sellers below a configurable positive-feedback percentage (default 98%).
- **Independent controls:** enable either seller criterion, both, or neither.
- **Live filtering:** newly loaded listings are checked automatically.
- **Temporary reveal:** click the floating hidden-count control to show all filtered listings, then click again to hide them.
- **Local processing:** search phrases, listing titles, and seller feedback text are checked in your browser and are not sent to a developer server.

**How to use**
1. Search on a supported eBay site.
2. Click the eBay Keyword Filter icon in Chrome.
3. Enable title filtering and choose Standard or Strict mode.
4. Optionally enable either or both seller filters and set their minimum thresholds.
5. Use the floating status control to temporarily reveal filtered listings if needed.

Seller feedback is read only from information displayed in each search-result card. The extension does not open seller profiles or make additional network requests. If seller information is missing or unrecognized, that seller is not hidden by the unknown criterion.

Supported search pages: eBay.com, eBay.de, eBay.co.uk, eBay.ca, eBay.com.au, eBay.fr, eBay.it, eBay.es, eBay.nl, eBay.at, and eBay.ch.

## Suggested category

Shopping

## Primary language

English

## Single-purpose description

Filter eBay search-result listings by comparing search terms with listing titles and optionally applying seller feedback thresholds.

## Permission justification

- `storage`: saves the user's filter preferences using Chrome Storage Sync.
- Site access / content script matches: required to read the eBay search query, listing titles, and seller feedback information displayed on supported eBay search pages.

## Remote code

No. Executable code is included in the submitted package; the extension does not load or execute remote code.

## Before submitting

- Add a monitored public support email address and a stable privacy-policy URL.
- Capture genuine screenshots of the tested extension, including the popup and floating status control.
- Confirm the extension works on the eBay domains you intend to support.
- Complete the Privacy practices and Distribution sections in the Developer Dashboard.
- Upload the ZIP from the tested release and submit it for review.

## Suggested release notes (version 1.3.0)

- Added independent seller feedback-count and positive-feedback filters.
- Added configurable minimum thresholds (default 100 feedback entries and 98% positive).
- Added local parsing for compact feedback counts such as 31.8K.
- Integrated seller filtering with the floating show-all control.
- Seller data remains local; no seller-profile requests are made.
