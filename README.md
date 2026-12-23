# OK SHOE MATERIAL — static catalogue

A responsive, frontend-only shoe and sandal buckle catalogue. It needs no server or database. Open `index.html` directly or host these files on any static host.

## Catalog storage and setup

- Catalog content, settings, and uploaded image data are stored locally in the browser with IndexedDB. A localStorage fallback is used if IndexedDB is unavailable.
- Four sample categories and six preview designs are included so the storefront is populated on first visit.
- Click **Admin** and use the initial PIN **1234**. Change the PIN in **Contact & Access Settings**.
- Set your WhatsApp number with country code and digits only (for example, `919876543210`), and add your YouTube and Instagram profile URLs in the settings. Until set, links open WhatsApp without a recipient number or the social links remain inactive.
- Export and import catalog JSON from the admin area to back up or transfer the catalog. Keep the exported file somewhere safe. Uploaded images are included in the JSON export as data URLs.

## Files

- `index.html` — storefront structure and dialogs
- `styles.css` — responsive storefront, gallery, and admin styling
- `app.js` — IndexedDB, sample data, rendering, inquiry links, and catalog management
- `assets/hero-sandal.jpg` — optional homepage hero photo. Save the supplied sandal photo here with this exact name to replace the decorative buckle illustration.

Google Fonts are loaded from Google Fonts when online; system font fallbacks keep the site usable offline.


