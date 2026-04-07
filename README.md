# Synexis BI — Invoice Generator

A static web app for generating monthly invoices as `.docx` files — no backend required. Deploy directly to GitHub Pages.

## Features

- Live invoice preview as you type
- Supports multiple line items (add/remove dynamically)
- Auto-calculates totals
- Generates a properly-formatted `.docx` on download
- All bank/payment details editable in the sidebar
- Client name + company customizable per invoice

## Deploy to GitHub Pages

1. **Fork or push** this repo to your GitHub account.
2. Go to **Settings → Pages**.
3. Set **Source** to `Deploy from a branch`, branch `main`, folder `/ (root)`.
4. Click **Save** — your app will be live at `https://<your-username>.github.io/<repo-name>/`.

## Local Development

Just open `index.html` directly in a browser — no build step needed.

```bash
# Or use any static server:
npx serve .
python3 -m http.server 8080
```

## File Structure

```
index.html   — App shell and form
style.css    — All styling
app.js       — Form logic, preview renderer, docx generator
README.md    — This file
```

## Dependencies (CDN, no install needed)

- [docx.js 8.5](https://docxjs.com) — Word document generation in the browser
- [Google Fonts](https://fonts.google.com) — DM Serif Display + DM Sans

## Customizing

All static text (company name, address, contact details, bank info) is pre-filled from your template. Change defaults in `app.js` inside the `lineItems` array and the default input values in `index.html`.
