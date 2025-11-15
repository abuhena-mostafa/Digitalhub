
# DigitalHub – Digital Products Store (Option 5)

## 1. Overview

DigitalHub is a **multi‑page, colorful and interactive e‑commerce website** that implements
**Option 5: Digital Products Store** from the assignment brief.

- Target audience: creators and developers of digital products.
- Product types: e‑books, templates, code/snippet packs, software tools and stock photos.
- Main pages:
  - `index.html` – home page, hero section and product catalogue.
  - `library.html` – digital library with license keys and downloads.
  - `affiliate.html` – affiliate dashboard with referral links and stats.

All pages share a persistent header (with navigation, login/logout and cart), and state
is stored in `localStorage` so that users, cart items and purchased products persist
between page loads.

---

## 2. Technologies Used

- **HTML5**
  - Three separate pages (`index.html`, `library.html`, `affiliate.html`) linked via standard anchors.
  - Reusable header, hero sections, product cards, modal dialogs and cart sidebar.

- **CSS3**
  - Custom responsive layout and dark theme.
  - Gradients, glassmorphism, soft shadows and hover animations.
  - Reusable utility classes (pills, badges, cards, grid layouts, empty states).
  - Smooth transitions for cards, buttons, cart sidebar and toast notifications.

- **Vanilla JavaScript (ES6)**
  - Single shared `script.js` file used by all pages.
  - Product catalogue with filtering and search.
  - Cart management with dynamic totals and slide‑in panel.
  - User authentication (registration and login) with modal tabs.
  - Digital library rendering, license key generation and “Download license” feature.
  - Affiliate program (codes, referral links, referral counting and demo earnings).

- **Browser Local Storage**
  - Acts as a simple database for this assignment:
    - `digitalhub_users` – all registered users.
    - `digitalhub_current_user` – currently logged‑in user.
    - `digitalhub_cart` – cart contents.
  - Each user object stores:
    - `name`, `email`, `password` (plain text for demo only),
    - `library` (array of product + license key pairs),
    - `affiliateCode` and `referrals`.

---

## 3. Features Implemented

### 3.1 Multi‑page Navigation

- The website uses **three distinct HTML pages**:
  - `index.html` (Home / Products)
  - `library.html` (My Library)
  - `affiliate.html` (Affiliate Dashboard)
- The header is consistent on all pages and includes:
  - Logo and navigation links (highlight current page).
  - Login / logout buttons and current user label.
  - Cart button with a live item counter badge.
- JavaScript reads `data-page` on `<body>` to run page‑specific logic.

### 3.2 Digital Product Listings & Filters

- Products are defined in a `PRODUCTS` array in `script.js`.
- The home page renders interactive product cards that show:
  - Icon, title, type and license badges.
  - Description and price.
  - “Add to cart” button with hover + click animations.
- Filters:
  - Category filter (e‑book, software, photo, template).
  - License filter (single‑use vs multi‑use).
  - Text search over title and description.
- The product grid updates instantly as the user types or changes filters.

### 3.3 Shopping Cart & Demo Checkout

- Cart is implemented as a **sliding sidebar**:
  - Opens when the user clicks the Cart button in the header.
  - Shows all items with title, type, license and price.
  - Allows removing individual items.
  - Shows total price at the bottom.
- Cart data persists in `localStorage` so that refreshing the page does not lose content.
- Checkout button:
  - Requires the user to be logged in.
  - Converts all cart items into library entries with generated license keys.
  - Clears the cart, updates totals and shows feedback messages.
- A global **toast notification** component appears at the bottom for key actions
  (added to cart, checkout complete, copied key, etc.).

### 3.4 User Registration & Login (Modal)

- A shared **Auth modal** is present on all pages:
  - Two tabs: Login and Register.
  - Users can switch tabs with a pill‑style tab bar.
- Register:
  - Fields: name, email, password, optional referral code.
  - Creates a new user entry stored in `localStorage`.
  - Generates a unique affiliate code for the new user.
  - If a valid referral code is provided, the referrer’s `referrals` count is incremented.
- Login:
  - Validates email and password against stored users.
- After login / registration:
  - Current user is stored in `digitalhub_current_user`.
  - Header updates with “Signed in as …”.
  - Cart, library and affiliate sections update their state.

> Security note: storing passwords in plain text is acceptable here only because this is
> a local, front‑end only assignment demo. In real systems passwords must be hashed and
> stored on a secure backend server.

### 3.5 Digital Library & License Management

- On `library.html`, the **My Library** section shows all purchased products.
- For each entry, the code displays:
  - Icon, title, description.
  - Type and license badges.
  - Ownership badge (“Owned”).
  - Visible license key in a green badge.
  - Buttons:
    - **Download license** – generates a text file with title + key.
    - **Copy key** – copies the license key to the clipboard.
- Filtering in the library page allows users to show only certain product types.
- If the user has no items yet, an animated empty state card is shown with a button
  linking back to the home page.

### 3.6 Secure Digital Downloads (Assignment Demo)

- For each library item, clicking **Download license**:
  - Uses the `Blob` API to create a small text file.
  - The file includes:
    - Product name.
    - License key.
    - Short message explaining that this is a demo file.
  - The browser automatically downloads this file with a unique filename.
- This simulates secure digital delivery without requiring any backend infrastructure.

### 3.7 Affiliate Program & Referral Flow

- Every user receives an `affiliateCode` (derived from their email + random digits).
- On `affiliate.html`:
  - The code and a referral link (current URL + `?ref=CODE`) are displayed.
  - A “Copy” button copies the referral link to the clipboard.
  - Total referrals and estimated demo earnings are shown.
- Referral simulation:
  1. User copies their referral link.
  2. A friend opens the link in another browser or incognito window.
  3. The `ref` parameter is detected and auto‑filled into the Register form.
  4. When the friend registers, the referrer’s `referrals` counter increases.
- Estimated earnings are calculated as `referrals × 3` (for example, $3 per referral)
  and shown on the dashboard (demo only).

### 3.8 Colorful & Interactive UI

- Visual style:
  - Dark background with gradient heroes and glowing cards.
  - Glassmorphism header and modals.
  - Soft, colorful shadows on cards and buttons.
  - Hover effects on navigation, cards and buttons.
- Interactions:
  - Floating animation on hero cards.
  - Smooth slide‑in / slide‑out animations for the cart panel.
  - Toast notifications for important user actions.
  - Live counters (cart items, library count, referrals) updating based on state.

---

## 4. Challenges Faced & Solutions

1. **Requirement: “Different pages, all linked together”**
   - Challenge: Original design was a single‑page app.
   - Solution: Split the interface into three standalone HTML files sharing a common
     header and script. Used a `data-page` attribute on `<body>` so `script.js` can
     decide which page‑specific logic to run.

2. **Providing “secure” downloads without a backend**
   - Challenge: Real secure downloads require protected server endpoints.
   - Solution: For this assignment, generate per‑user license files in the browser
     using `Blob`. Only products in the logged‑in user’s library show a Download button.

3. **Keeping state in sync across multiple pages**
   - Challenge: Cart contents, users, library and affiliate stats must persist between pages.
   - Solution: Centralised state in `localStorage` and a single `script.js` that:
     - Loads state on `DOMContentLoaded`.
     - Renders cart, user header, library and affiliate sections as needed.

4. **Designing a colorful yet readable UI**
   - Challenge: Make the site “very interactive and colorful” without sacrificing usability.
   - Solution: Used a dark base with bright accent colors, strong contrast for text,
     and subtle gradients. Hover and motion effects are kept small and smooth.

---

## 5. Future Improvements

If this prototype is extended, possible enhancements include:

1. **Real backend & database**
   - Implement REST API (Node.js/Express, Django, etc.).
   - Store users, purchases, files and affiliate stats in a secure database.

2. **Production‑grade authentication**
   - Hashed passwords, JWT or session auth, email verification and password reset.

3. **Real digital asset storage & delivery**
   - Store files in cloud storage (e.g. S3) and use signed URLs for secure delivery.

4. **Payment gateway integration**
   - Integrate Stripe / PayPal test mode for realistic checkouts and receipts.

5. **Advanced license management**
   - Seat counts, expiry dates, device activation, verification endpoints for desktop apps.

6. **Richer analytics & affiliate dashboards**
   - Track clicks, conversion rates and revenue per affiliate.

7. **Accessibility & internationalization**
   - Keyboard navigation, ARIA roles, language switcher and localization support.

---

## 6. How to Run

1. Place all project files in a single folder.
2. Double‑click `index.html` to open it in a modern browser.
3. Optional: serve via a simple local web server (e.g. `npx serve`) to get proper URLs.
4. Use the site:
   - Browse and filter products on the home page.
   - Add items to the cart and complete a demo checkout.
   - Visit **My Library** to download license files and copy keys.
   - Visit **Affiliate** to copy your referral link and simulate new sign‑ups.
