# AXIPAYS – Payment Platform

A full-featured payment checkout and dashboard built with **React 18 + Tailwind CSS v3**.

---

## Project Structure

```
axipays/
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── package.json
└── src/
    ├── main.jsx              # App entry point
    ├── App.jsx               # Root component, page routing
    ├── index.css             # Tailwind + custom global styles
    ├── components/
    │   ├── Navbar.jsx        # Top navigation with page switcher
    │   ├── CardPreview.jsx   # Animated live card preview
    │   ├── FormField.jsx     # Reusable labelled field wrapper
    │   ├── StatCard.jsx      # Dashboard metric card
    │   ├── StatusModal.jsx   # Success / Failed / Pending modal
    │   ├── RedirectModal.jsx # iframe + new-tab redirect handler
    │   └── ToastContainer.jsx
    ├── pages/
    │   ├── CheckoutPage.jsx  # Full checkout form + submission flow
    │   └── DashboardPage.jsx # Stats, charts, transaction table
    ├── utils/
    │   ├── helpers.js        # Luhn, HMAC, masking, validation
    │   └── api.js            # Fetch wrappers for backend endpoints
    └── hooks/
        └── useToast.js       # Lightweight toast notification hook
```

---

## Quick Start

```bash
npm install
npm run dev
```

Then open `http://localhost:5173`.

---

## Key Features

### Section 1 – Checkout Page
- All required fields: cardholder name, email, card number, expiry month/year, CVV, amount, currency, country, phone, address
- **Live card preview** — updates in real time as you type
- **Card network detection** from first digit (Visa / Mastercard / Amex / Discover)
- **CVV always masked** (password input)

### Section 2 – API Integration
- **HMAC-SHA256 hash** generated client-side using Web Crypto API
  - Steps: extract first6+last4 → reverse → reverse email → build message → uppercase → sign with `AXI2026`
- **Luhn algorithm** validates card number before any API call
- On success, opens a **dual-mode redirect**:
  - **In-Page** (iframe with sandbox attributes)
  - **New Tab** (window.open)
- Listens for `postMessage` from the iframe to receive final status
- **StatusModal** shows Success / Failed / Pending with distinct icons

### Section 3 – Dashboard
- Fetches from `/transactions?page=1&limit=100`
- **4 summary cards**: Total, Success Volume, Success Count, Failed+Pending
- **3 charts** (Chart.js via react-chartjs-2):
  - Line chart: volume over time (last 14 days)
  - Doughnut: status breakdown
  - Doughnut: currency distribution
- **Transaction table**: paginated (15/page), with search/filter
- Card numbers masked (first 6 + last 4), CVC always `***`
- Colour-coded status badges

### Security
- No raw card data ever rendered to the DOM
- HMAC hash computed in-browser (no secret in API headers)
- Luhn check prevents invalid cards from reaching the server
- iframe sandboxed with minimal permissions

---

## Tech Stack

- **React 18** with hooks (useState, useEffect, useMemo)
- **Tailwind CSS v3** with custom theme tokens
- **Chart.js 4** + react-chartjs-2
- **Vite** build tool
- **Lucide React** for icons
- **Web Crypto API** for HMAC-SHA256

---

## Deployment

```bash
npm run build
# Upload dist/ to Vercel / Netlify / any static host
```
