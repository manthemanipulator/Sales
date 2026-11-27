# Fundraiser Payment Landing Page

A free, zero-backend static landing page for GitHub Pages. Print **one** permanent QR code pointing to your GitHub Pages URL, and update your menu from your phone using **Google Sheets** (or `config.js`).

## 1. Configure Your Payment Handles (`config.js`)

Open `config.js` once and fill in your payment details:

- **Cash App**: Your `$cashtag` (e.g. `"$YourCashtag"`). Opens Cash App with the exact total pre-filled.
- **Venmo**: Your Venmo username without `@` (e.g. `"YourVenmoUsername"`). Opens Venmo with the amount and order note pre-filled.
- **PayPal**: Your `paypal.me` handle (e.g. `"YourPayPalMeName"`). Opens PayPal with the exact total pre-filled.
- **Card (Square)**: Create a free **Payment Link** in your Square Dashboard for each item and paste it into `squareUrl`.
  - Leave any payment handle blank (`""`) in `config.js` to hide that button.
- **Zelle**: Your Zelle email or phone number. Clicking Zelle opens a popup with the exact total, a **Copy** button, and the order memo.

## 2. Manage Menus from Your Phone with Google Sheets (Recommended)

1. Create a new Google Sheet and import `sheet-template.csv` (**File → Import → Upload**).
2. In Google Sheets, go to **File → Share → Publish to web**:
   - Select your sheet tab and choose **Comma-separated values (.csv)**.
   - Click **Publish** and copy the generated URL.
3. Paste that URL into `sheetCsvUrl` in `config.js`.

Before any sale, just open the **Google Sheets app** on your phone:
- Edit the `event` row to change the fundraiser title and subtitle.
- Toggle `active` between `TRUE` and `FALSE` to show or hide items, or update prices on the fly.
- *(Note: Google's published CSV can take 1–5 minutes to reflect edits.)*

## 3. Host for Free on GitHub Pages

1. Create a new public GitHub repository (e.g. `fundraiser`).
2. Push `index.html`, `styles.css`, `app.js`, and `config.js` to the `main` branch.
3. In the repo, go to **Settings → Pages → Build and deployment**:
   - Source: **Deploy from a branch**
   - Branch: `main` / `/ (root)`
4. Generate one permanent QR code for `https://<your-username>.github.io/fundraiser/`.
