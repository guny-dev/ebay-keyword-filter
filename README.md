# eBay Keyword Filter

A Chrome extension that hides eBay search-result cards when their titles do not contain the keywords from your search query.

## Install locally

1. Download and extract the ZIP archive.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select the extracted `ebay-keyword-filter` folder.
6. Open or refresh an eBay search results page.

## How it works

- The extension reads the search phrase from eBay's `_nkw` or `_q` URL parameter.
- In the default **Match all keywords** mode, a listing remains visible only if its title contains every meaningful keyword from the query.
- **Match any keyword** keeps a listing when its title contains at least one keyword.
- Filtering is reapplied when eBay dynamically loads more listings.
- Listings are hidden, not deleted. Turning filtering off restores them.
- Your settings are stored with Chrome Sync Storage.

## Privacy

The extension processes the search phrase and listing titles locally in the browser. It does not send this information to a developer-controlled server, use analytics, or include advertising. See `PRIVACY_POLICY.md`.

## Supported eBay sites

The content script currently runs on search-result pages on eBay.com, eBay.de, eBay.co.uk, eBay.ca, eBay.com.au, eBay.fr, eBay.it, eBay.es, eBay.nl, eBay.at, and eBay.ch.

## Limitations

- Matching is based on the listing title, not the full description, item specifics, or seller information.
- Keyword matching is normalized and case-insensitive; it is not semantic search and does not understand synonyms.
- eBay may change its page structure. If listing cards are not detected on a future site layout, the extension may need an update.
