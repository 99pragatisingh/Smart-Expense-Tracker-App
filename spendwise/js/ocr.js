/**
 * ocr.js
 * ─────────────────────────────────────────────────────────
 * Bill / Receipt scanner.
 *
 * In a production Android app this would use ML Kit's
 * TextRecognition API.  Here we simulate the OCR pipeline:
 *   1. User drops / selects an image.
 *   2. A short "processing" delay mimics on-device inference.
 *   3. Extracted fields are pre-filled into the add-form.
 *
 * To wire in real OCR, replace the `simulateExtraction()`
 * function body with a fetch() call to your OCR endpoint
 * (e.g. Google Vision API, Tesseract WASM, etc.).
 */

'use strict';

/* ── DOM refs (resolved lazily to avoid load-order issues) */
let _zone      = null;
let _fileInput = null;
let _resultEl  = null;

function getZone()      { return _zone      || (_zone      = document.getElementById('ocrZone'));    }
function getFileInput() { return _fileInput || (_fileInput = document.getElementById('billFile'));   }
function getResultEl()  { return _resultEl  || (_resultEl  = document.getElementById('ocrResult')); }

/* ── Drag-and-drop setup (called from app.js after DOM ready) */
function initOCR() {
  const zone = getZone();

  zone.addEventListener('dragover', e => {
    e.preventDefault();
    zone.classList.add('drag-over');
  });

  zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));

  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleOCRFile(file);
    }
  });
}

/* ── Public: triggered by <input onchange> ─────────────── */
function processOCR(event) {
  const file = event.target.files[0];
  if (!file) return;
  handleOCRFile(file);
}

/* ── Core pipeline ─────────────────────────────────────── */
function handleOCRFile(file) {
  const zone = getZone();

  // Show "scanning" state
  zone.querySelector('.ocr-text').innerHTML =
    '<span style="color:var(--accent2)">⏳ Scanning receipt…</span>';

  // Read file as data URL (allows preview if desired)
  const reader = new FileReader();
  reader.onload = () => {
    // Pass the base64 image to the extractor
    simulateExtraction(reader.result, file.name)
      .then(result => applyOCRResult(result))
      .catch(() => {
        zone.querySelector('.ocr-text').textContent = '⚠ Scan failed. Try again.';
        toast('OCR failed – please enter details manually', 'error');
      });
  };
  reader.readAsDataURL(file);
}

/**
 * simulateExtraction()
 * ─────────────────────────────────────────────────────────
 * Mocked OCR: returns a random plausible receipt after a
 * short delay.  Replace this with your real API call.
 *
 * @param {string} _dataUrl  – base64 image (unused in mock)
 * @param {string} _filename – original filename (unused)
 * @returns {Promise<{desc, amount, category}>}
 */
function simulateExtraction(_dataUrl, _filename) {
  const mockReceipts = [
    { desc: 'BigBazaar Groceries',   amount: 1240, category: 'Food'          },
    { desc: 'Swiggy Order',          amount:  385, category: 'Food'          },
    { desc: 'HP Petrol Pump',        amount: 2000, category: 'Transport'     },
    { desc: 'Amazon Purchase',       amount:  899, category: 'Shopping'      },
    { desc: 'BESCOM Electricity',    amount: 1560, category: 'Bills'         },
    { desc: 'Apollo Pharmacy',       amount:  420, category: 'Health'        },
    { desc: 'BookMyShow Tickets',    amount:  700, category: 'Entertainment' },
    { desc: 'Ola Cab Fare',          amount:  250, category: 'Transport'     },
    { desc: 'Zomato Delivery',       amount:  340, category: 'Food'          },
    { desc: 'Reliance Fresh',        amount:  890, category: 'Food'          },
  ];

  return new Promise(resolve => {
    setTimeout(() => {
      const pick = mockReceipts[Math.floor(Math.random() * mockReceipts.length)];
      resolve(pick);
    }, 1200);
  });
}

/**
 * Fills the add-transaction form with extracted data.
 * @param {{desc:string, amount:number, category:string}} result
 */
function applyOCRResult(result) {
  const zone = getZone();

  // Update OCR result banner
  const resultEl = getResultEl();
  resultEl.style.display = 'block';
  resultEl.innerHTML =
    `📋 OCR Detected: <strong>${result.desc}</strong> — ₹${result.amount}<br>
     <span style="color:var(--muted);font-size:.65rem;">
       Category suggestion: ${result.category} · Edit fields below before adding
     </span>`;

  // Pre-fill form
  document.getElementById('amtInput').value  = result.amount;
  document.getElementById('descInput').value = result.desc;
  document.getElementById('catInput').value  = result.category;

  // Update zone label
  zone.querySelector('.ocr-text').innerHTML =
    '✓ Scanned — review the pre-filled details below';

  toast('Bill scanned! Review details before submitting.');
}

/** Clears the OCR result banner (called after adding transaction). */
function clearOCRResult() {
  const resultEl = getResultEl();
  resultEl.style.display = 'none';
  resultEl.innerHTML = '';

  const zone = getZone();
  zone.querySelector('.ocr-text').innerHTML =
    'Scan bill / receipt<br><span>Click or drag an image</span>';

  // Reset file input so the same file can be chosen again
  getFileInput().value = '';
}
