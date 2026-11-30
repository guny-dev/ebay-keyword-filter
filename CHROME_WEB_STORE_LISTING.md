# Chrome Web Store — Listing Package

## Product name

eBay Keyword Filter

## Short description

Filter eBay search listings by requiring every search term to match the title.

## Detailed description

**See the eBay results you actually searched for.** eBay Keyword Filter automatically hides search-result listings whose titles do not match every term in your search phrase.

When you are looking for a specific part number, connector, component, or product, broad and loosely related results can make the right item difficult to find. This extension reduces that noise by checking listing titles against your search terms.

**Features**
- **Standard matching:** every search term is required; partial word matches are allowed.
- **Strict matching:** every search term must match a complete title token.
- **Part-number friendly:** punctuation such as hyphens and underscores is normalized as a separator.
- **Live filtering:** newly loaded listings are checked automatically.
- **Temporary reveal:** click the floating hidden-count control to show all filtered listings, then click again to hide them.
- **Local processing:** search phrases and listing titles are checked in your browser and are not sent to a developer server.

**How to use**
1. Search on a supported eBay site.
2. Click the eBay Keyword Filter icon in Chrome.
3. Enable filtering and choose Standard or Strict mode.
4. Use the floating status control to temporarily reveal filtered listings if needed.

**Important:** Filtering is based on listing titles only. The extension does not inspect full descriptions, item specifics, images, or seller details. Matching is literal after normalization; it does not understand synonyms or product compatibility. Hidden listings are not deleted.

Supported search pages: eBay.com, eBay.de, eBay.co.uk, eBay.ca, eBay.com.au, eBay.fr, eBay.it, eBay.es, eBay.nl, eBay.at, and eBay.ch.

## Suggested category

Shopping

## Primary language

English

## Single-purpose description

Filter eBay search-result listings by comparing the search query with each listing title and hiding titles that do not meet the selected matching rule.

## Permission justification

- `storage`: saves the user's enabled/disabled setting and selected matching mode using Chrome Storage Sync.
- Site access / content script matches: required to read the eBay search query and listing titles, then hide non-matching result cards on supported eBay search pages.

## Remote code

No. Executable code is included in the submitted package; the extension does not load or execute remote code.

## Data use disclosure guidance

The extension locally processes the search query and listing titles on supported eBay search pages. It stores only filter preferences in Chrome Storage Sync. Review the current Chrome Web Store data-use definitions carefully before certifying.

## Before submitting

- Add a monitored public support email address and a stable privacy-policy URL.
- Capture genuine screenshots of the tested extension, including the popup and floating status control.
- Confirm the extension works on the eBay domains you intend to support.
- Complete the Privacy practices and Distribution sections in the Developer Dashboard.
- Upload the ZIP from the tested release and submit it for review.

## Suggested release notes (version 1.2.0)

- Added Standard and Strict matching modes; every query term is required in both.
- Improved part-number matching by normalizing punctuation as separators.
- Retained short terms, numbers, and alphanumeric fragments.
- Added a clickable status control to temporarily reveal filtered listings.
- Migrated previous matching-mode settings to Standard.
