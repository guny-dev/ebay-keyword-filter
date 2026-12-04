# eBay Keyword Filter

A Chrome Manifest V3 extension that filters eBay search results by title keywords and optional seller feedback thresholds.

## Install locally

1. Download and extract the ZIP archive.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select the extracted `ebay-keyword-filter` folder.
6. Open or refresh an eBay search-results page.

## Title matching

Both modes require **every** search term to match the listing title:

- **Standard** — each normalized query term may match part of a title token. For example, `Meta Quest 3` also matches `Meta Quest 3S`.
- **Strict** — each normalized query term must match a complete title token. For example, `Meta Quest 3` matches `Meta Quest 3 512GB`, but not `Meta Quest 3S 128GB`.

Matching is case-insensitive. Punctuation is normalized as a separator, so `10122859-009LF`, `10122859 009LF`, and `10122859_009LF` are equivalent. Short terms, numbers, and alphanumeric part-number fragments are retained.

## Seller reliability filters

Two independent optional filters are available:

- **Hide sellers with low feedback score** — hides a listing when the seller's displayed feedback count is strictly below the configured minimum. Default minimum: 100.
- **Hide sellers with low positive feedback** — hides a listing when the displayed positive-feedback percentage is strictly below the configured minimum. Default minimum: 98%.

Both filters are disabled by default. You can enable either one or both. When both are enabled, failing either known threshold is enough to hide a listing. A value exactly equal to its threshold passes.

Seller data is read from the seller-information area in the listing card. The extension does not open seller profiles or make extra network requests. Counts such as `31.8K` and `1,070,043` are normalized before comparison. If a value is missing or cannot be parsed, that criterion does not hide the listing.

**View-mode note:** seller reliability filters currently work in **List view**. In **Gallery view**, eBay does not display seller feedback information in the listing cards, so the extension cannot evaluate seller thresholds there. Those listings remain visible by design; the extension does not guess missing values or fetch seller profiles.

## Floating status control

The status control in the lower-right corner shows how many listings are hidden by any active filter. Click it to temporarily reveal all filtered listings; click again to hide them. This does not disable filtering or change preferences. Newly loaded listings are still evaluated. Changing the search phrase resets the temporary reveal state.

## Privacy

Search phrases, listing titles, and seller feedback text are processed locally in your browser. The extension stores only filter preferences using Chrome Sync Storage. It does not send this information to a developer-controlled server, use analytics, or include advertising. See [PRIVACY_POLICY.md](PRIVACY_POLICY.md).

## Supported eBay sites

Search-result pages on eBay.com, eBay.de, eBay.co.uk, eBay.ca, eBay.com.au, eBay.fr, eBay.it, eBay.es, eBay.nl, eBay.at, and eBay.ch.

## Limitations

- Title matching is literal after normalization; it does not understand synonyms, semantics, or product compatibility.
- Seller filtering depends on eBay exposing feedback information in the result card and on the extension recognizing the relevant markup. It is currently supported in List view; Gallery view omits seller feedback information, so seller filters have no effect there. Unknown seller data is not treated as zero.
- eBay may change its page structure or localized text, requiring selector and parser maintenance.
