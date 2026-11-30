# eBay Keyword Filter

A Chrome Manifest V3 extension that filters eBay search results by checking every search term against each listing title.

## Install locally

1. Download and extract the ZIP archive.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select the extracted `ebay-keyword-filter` folder.
6. Open or refresh an eBay search-results page.

## Matching modes

Both modes require **every** search term to match the listing title:

- **Standard** — each normalized query term may match part of a title token. For example, `Meta Quest 3` also matches `Meta Quest 3S`.
- **Strict** — each normalized query term must match a complete title token. For example, `Meta Quest 3` matches `Meta Quest 3 512GB`, but not `Meta Quest 3S 128GB`.

Matching is case-insensitive. Punctuation is normalized as a separator, so `10122859-009LF`, `10122859 009LF`, and `10122859_009LF` are equivalent. A different suffix such as `010LF` does not match `009LF`. Short terms, numbers, and alphanumeric part-number fragments are retained; there are no stop words or minimum token length.

## Floating status control

The status control in the lower-right corner shows how many listings are filtered out. Click it to temporarily reveal all filtered listings; click again to hide them. This does not disable filtering or change preferences. Newly loaded listings are still evaluated. Changing the search phrase resets the temporary reveal state.

## How it works

- Reads the search phrase from the eBay `_nkw` or `_q` URL parameter, with the page search field as a fallback.
- Checks listing titles only; it does not inspect descriptions, item specifics, images, or seller information.
- Keeps listing cards in the DOM and hides non-matching cards with CSS.
- Reapplies filtering when eBay dynamically loads or updates listings and when the URL changes during in-page navigation.
- Stores the enabled state and matching mode with Chrome Sync Storage. Previous mode values are migrated to Standard.

## Privacy

The search phrase and listing titles are processed locally in your browser. The extension does not send this information to a developer-controlled server, use analytics, or include advertising. Preferences are stored with Chrome Sync Storage. See [PRIVACY_POLICY.md](PRIVACY_POLICY.md).

## Supported eBay sites

Search-result pages on eBay.com, eBay.de, eBay.co.uk, eBay.ca, eBay.com.au, eBay.fr, eBay.it, eBay.es, eBay.nl, eBay.at, and eBay.ch.

## Limitations

- Matching is based on listing titles, not descriptions, item specifics, images, or seller information.
- Matching is literal after text normalization; it does not understand synonyms, semantics, or product compatibility.
- eBay may change its page structure, requiring selector updates.
