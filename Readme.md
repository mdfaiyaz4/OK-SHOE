# OK SHOE MATERIAL — Digital Buckle Catalogue

A responsive, catalogue-first web platform for discovering shoe and sandal buckles and connecting customers directly with the seller via WhatsApp. Built as a lightweight static frontend powered by **Firebase Firestore**—no custom backend server required.

---

## 📌 About the Project

**OK SHOE MATERIAL** provides customers with a fast, mobile-friendly digital catalogue where they can:

* Browse available shoe and sandal buckle designs
* Filter products by category with live design counts
* Search by design name, model code, description, or category—with typo tolerance and Hindi/English synonym support
* Inspect designs in a full-screen image zoom (lightbox) view
* Send a direct WhatsApp inquiry pre-filled with the exact buckle name and model code
* Connect via WhatsApp, YouTube, and Instagram

The platform is intentionally **not** a traditional e-commerce store. The focus is simple and direct:

```text
Discover → Filter / Search → View Design → Inquire on WhatsApp → Seller Responds
```

---

## 🚫 What This Project Is NOT

The current release intentionally excludes:

* ❌ Shopping cart & automated checkout
* ❌ Online payment gateway
* ❌ Automated order processing or shipping calculation
* ❌ Complex inventory management or automated quotations

---

## 🛍️ Customer Experience

* **Category Navigation:** Filter designs by category (e.g., Metal Buckles, Fancy / Designer Buckles, Pin Buckles, Strap Adjusters) with live item counts.
* **Smart Search:** Supports partial matches, minor spelling mistakes (e.g., `buckel` → `buckle`), and local/Hindi synonyms (e.g., `egg` ↔ `anda` / `oval`, `gold` ↔ `sona`, `silver` ↔ `chandi`, `black` ↔ `kala`, `flower` ↔ `phool`, `stone` ↔ `diamond` / `crystal` / `nag`, `buckle` ↔ `bakal` / `kadi`). Pressing **Enter** scrolls directly to the results.
* **Image Lightbox:** Clicking any product image opens a full-screen preview with the design name and model code.
* **Direct WhatsApp Inquiry:** Every product card includes an **Inquire on WhatsApp** button that opens WhatsApp with a pre-filled message containing the selected design's name and model code, alongside a floating WhatsApp button and footer contact links.

---

## 👨‍💼 Admin Panel (Live Cloud Management)

Accessible directly from the storefront via a PIN-protected modal (default PIN: `1234`). Changes sync directly to **Firebase Firestore** and appear for all visitors without editing code.

### Product / Design Management
* Add new buckle designs with Name, Model Code, Category, Short Description, and Image (via direct file upload or image URL).
* **Automatic Image Compression:** Uploaded images are automatically resized (max 800×800 px) and compressed to JPEG client-side to keep documents fast and under Firestore's 1 MiB document size limit.
* Edit existing designs or delete them from the live catalogue.

### Category Management
* Create new categories.
* Rename existing categories.
* Delete categories (with confirmation for associated designs).

### Contact & Access Settings
* Update WhatsApp number (country code + digits, e.g., `919876543210`).
* Update YouTube and Instagram profile URLs.
* Change the Admin PIN.

### Backup & Restore
* **Export Data (JSON):** Download the entire catalogue, settings, and images as a single JSON backup file.
* **Import Data (JSON):** Restore or bulk-replace the live cloud catalogue from a JSON file.

---

## 🏗️ System Architecture & Tech Stack

```text
┌──────────────────────────────────────┐
│    Static Frontend (HTML/CSS/JS)     │
│  Customer Storefront + Admin Modal   │
└──────────────────┬───────────────────┘
                   │ Firebase Web SDK (v10.12.2)
                   ▼
┌──────────────────────────────────────┐
│          Firebase Firestore          │
│                                      │
│  • catalog/settings (PIN, links,     │
│    categories)                       │
│  • products/{id} (designs & images)  │
└──────────────────────────────────────┘
```

* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES Modules / dynamic imports)
* **Database & Image Storage:** Firebase Firestore (Spark Plan)
* **Hosting:** Static hosting (Netlify, Vercel, or GitHub Pages)

---

## 📁 Project Structure

```text
okshoe-material/
│
├── index.html      # Storefront layout, lightbox, and admin modal
├── styles.css      # Responsive UI, gallery, and admin styling
├── app.js          # Firebase sync, fuzzy search, rendering, and admin logic
└── README.md       # Project documentation
```

---

## 🚀 Setup & Deployment

1. **Create a Firebase Project:**
   * Go to [Firebase Console](https://console.firebase.google.com/) and create a project.
   * Enable **Firestore Database** and register a **Web App (`</>`)**.
2. **Configure `app.js`:**
   * Copy your `firebaseConfig` object from Firebase Project Settings and replace the placeholder object at the top of `app.js`.
3. **Set Firestore Rules:**
   * In **Firestore Database → Rules**, publish rules permitting catalogue reads and writes (for stronger security on public deployments, move admin writes behind Firebase Authentication):
     ```javascript
     rules_version = '2';
     service cloud.firestore {
       match /databases/{database}/documents {
         match /{document=**} {
           allow read, write: if true;
         }
       }
     }
     ```
4. **Deploy:**
   * Upload `index.html`, `styles.css`, and `app.js` to any static host (Netlify Drop, Vercel, or GitHub Pages).
5. **Initial Admin Setup:**
   * Open your live site → click **Admin** → enter default PIN `1234` → update your WhatsApp number, social links, and Admin PIN under **Contact & Access Settings**.

---

## 🔮 Future Possibilities

Features considered for future releases as business needs grow:

* Firebase Authentication (email/password login for stronger admin security)
* Product availability toggles (`AVAILABLE` / `NOT_AVAILABLE`)
* Custom "Request a Product" form with customer reference image uploads
* Dedicated Inquiry & Custom Request dashboard (`NEW → IN_PROGRESS → RESPONDED → CLOSED`)
* Full-stack migration (React + Spring Boot + MySQL) if complex order or inventory workflows are required

---

**OK SHOE MATERIAL**  
*Digital Catalogue • Product Discovery • Direct WhatsApp Inquiry*
