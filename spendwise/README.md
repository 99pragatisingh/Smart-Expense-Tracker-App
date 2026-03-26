# 💸 Spendwise — Smart Expense Tracker

A fully-featured, zero-dependency expense tracker built with **vanilla HTML, CSS, and JavaScript**. No frameworks, no build tools — open `index.html` and it works.

![Spendwise Preview](assets/preview.png)

---

## ✨ Features

| Feature | Details |
|---|---|
| 📊 **Charts** | Bar, Pie/Doughnut, and 7-day Trend line (Chart.js) |
| 🗄️ **Persistent Storage** | LocalStorage as Room DB equivalent — survives page refresh |
| 📷 **OCR / Bill Scanner** | Drag & drop a receipt image for auto-filled form fields |
| ⬇️ **Export PDF** | Styled dark-themed PDF report via jsPDF |
| ⬇️ **Export Excel** | Full `.xlsx` with summary rows via SheetJS |
| 🗂️ **Category Breakdown** | Animated progress bars per category |
| 🔍 **Search & Filter** | Live search + category dropdown filter |
| 📅 **Month Navigation** | Browse any past or future month |
| 📱 **Responsive** | Works on mobile, tablet, and desktop |

---

## 🚀 Getting Started

### Option 1 – Open directly
```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/spendwise.git
cd spendwise

# Open in browser (no server needed)
open index.html          # macOS
xdg-open index.html      # Linux
start index.html         # Windows
```

### Option 2 – Local dev server
```bash
# Using Python
python3 -m http.server 3000

# Using Node.js
npx serve .

# Then open http://localhost:3000
```

---

## 📁 Project Structure

```
spendwise/
├── index.html          ← Main HTML (layout & markup)
├── css/
│   └── style.css       ← All styles (dark theme, responsive)
├── js/
│   ├── data.js         ← Storage layer (CRUD + seed data)
│   ├── chart.js        ← Chart rendering (Bar/Pie/Trend)
│   ├── ocr.js          ← Bill scanner (OCR simulation)
│   ├── export.js       ← PDF & Excel export
│   └── app.js          ← Main controller (UI, forms, state)
├── assets/
│   └── favicon.svg     ← App icon
└── README.md
```

---

## 🛠️ Third-party Libraries (CDN)

| Library | Version | Purpose |
|---|---|---|
| [Chart.js](https://www.chartjs.org/) | 4.4.1 | Analytics charts |
| [jsPDF](https://github.com/parallax/jsPDF) | 2.5.1 | PDF export |
| [SheetJS](https://sheetjs.com/) | 0.18.5 | Excel export |

All libraries are loaded from **Cloudflare CDN** — no npm install needed.

---

## 🔌 Real OCR Integration

The `js/ocr.js` file contains a `simulateExtraction()` function.
To plug in real OCR, replace the function body with an API call:

```js
// Example: Google Vision API
async function simulateExtraction(dataUrl, filename) {
  const response = await fetch('https://vision.googleapis.com/v1/images:annotate?key=YOUR_KEY', {
    method: 'POST',
    body: JSON.stringify({
      requests: [{
        image: { content: dataUrl.split(',')[1] },
        features: [{ type: 'TEXT_DETECTION' }]
      }]
    })
  });
  const data = await response.json();
  const text = data.responses[0].fullTextAnnotation.text;
  // Parse text → { desc, amount, category }
  return parseReceiptText(text);
}
```

---

## 📱 Android / React Native Port

The architecture maps directly to Android development:

| Web | Android Equivalent |
|---|---|
| `localStorage` | Room Database |
| Chart.js | MPAndroidChart |
| Drag-drop file input | ML Kit TextRecognition |
| jsPDF | iTextPDF / PDFDocument |
| SheetJS | Apache POI |

---

## 🎨 Customisation

All design tokens are CSS variables in `css/style.css`:

```css
:root {
  --accent:  #f0c060;   /* Primary highlight colour */
  --accent2: #60c0f0;   /* Secondary (blue) */
  --accent3: #f06090;   /* Tertiary (pink) */
  --green:   #60f0a0;   /* Income / positive */
  --bg:      #0a0a0f;   /* Page background */
  --surface: #12121a;   /* Card background */
}
```

---

## 📄 License

MIT © 2024 — free to use, modify, and distribute.
