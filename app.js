/* OK SHOE MATERIAL — live cloud catalogue (paste your Firebase config below) */
const firebaseConfig = {
  apiKey: "AIzaSyB6xzA9rI2REsrndrWhywg7XHyqF016B70",
  authDomain: "okshoe-6e0b5.firebaseapp.com",
  projectId: "okshoe-6e0b5",
  storageBucket: "okshoe-6e0b5.firebasestorage.app",
  messagingSenderId: "935692290292",
  appId: "1:935692290292:web:fd9718a879ec7415cb36a1"
};

const DEFAULT_DATA = {
  pin: '1234',
  whatsappNumber: '',
  youtubeUrl: '',
  instagramUrl: '',
  categories: [
    { id: 'metal', name: 'Metal Buckles' },
    { id: 'designer', name: 'Fancy / Designer Buckles' },
    { id: 'pin', name: 'Pin Buckles' },
    { id: 'adjusters', name: 'Strap Adjusters' }
  ],
  products: [
    { id: 'sample-01', categoryId: 'metal', name: 'Classic Frame Buckle', code: 'OK-MB01', description: 'Antique brass · 25 mm · zinc alloy', image: makeArt('Classic Frame', 'Antique brass', 'metal'), createdAt: 6 },
    { id: 'sample-02', categoryId: 'designer', name: 'Petal Cutout', code: 'OK-DB04', description: 'Polished gold · 20 mm · decorative finish', image: makeArt('Petal Cutout', 'Polished gold', 'designer'), createdAt: 5 },
    { id: 'sample-03', categoryId: 'pin', name: 'Heritage Pin Buckle', code: 'OK-PB12', description: 'Nickel finish · 18 mm · solid metal', image: makeArt('Heritage Pin', 'Nickel finish', 'pin'), createdAt: 4 },
    { id: 'sample-04', categoryId: 'adjusters', name: 'Slim Strap Adjuster', code: 'OK-SA03', description: 'Brushed silver · 15 mm · smooth edges', image: makeArt('Strap Adjuster', 'Brushed silver', 'adjusters'), createdAt: 3 },
    { id: 'sample-05', categoryId: 'metal', name: 'Square Edge Buckle', code: 'OK-MB08', description: 'Matte black · 22 mm · modern profile', image: makeArt('Square Edge', 'Matte black', 'metal'), createdAt: 2 },
    { id: 'sample-06', categoryId: 'designer', name: 'Floral Crest Buckle', code: 'OK-DB09', description: 'Warm brass · 24 mm · embossed detail', image: makeArt('Floral Crest', 'Warm brass', 'designer'), createdAt: 1 }
  ]
};

const SYNONYMS = {
  egg: ['anda', 'oval'],
  anda: ['egg', 'oval'],
  gold: ['golden', 'sona'],
  silver: ['chandi', 'nickel'],
  black: ['kala', 'matte'],
  flower: ['floral', 'phool'],
  stone: ['diamond', 'crystal', 'nag'],
  buckle: ['buckel', 'bakal', 'kadi']
};

function makeArt(title, finish, style) {
  const colors = {
    metal: ['#c8b58e', '#897755'],
    designer: ['#d5bb80', '#957546'],
    pin: ['#c2c4c0', '#777b78'],
    adjusters: ['#c5c8c3', '#858b88']
  }[style] || ['#c8b58e', '#897755'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="700" height="700" viewBox="0 0 700 700"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#efede7"/><stop offset="1" stop-color="#ddd9cf"/></linearGradient><linearGradient id="m" x2=".9" y2="1"><stop stop-color="${colors[0]}"/><stop offset=".45" stop-color="#eee5d0"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient><filter id="s"><feGaussianBlur stdDeviation="12"/></filter></defs><rect width="700" height="700" fill="url(#bg)"/><circle cx="350" cy="350" r="250" fill="none" stroke="#d2cec4"/><circle cx="350" cy="350" r="210" fill="none" stroke="#d9d5cb"/><ellipse cx="350" cy="400" rx="185" ry="35" fill="#555" opacity=".18" filter="url(#s)"/><g transform="rotate(-16 350 350)"><rect x="190" y="270" width="320" height="190" rx="52" fill="url(#m)" stroke="${colors[1]}" stroke-width="12"/><rect x="227" y="306" width="246" height="118" rx="30" fill="#e5e1d7" stroke="#f6f3eb" stroke-width="7"/><path d="M350 364 L410 300" stroke="url(#m)" stroke-width="19" stroke-linecap="round"/><circle cx="350" cy="364" r="14" fill="${colors[1]}"/></g><text x="350" y="575" text-anchor="middle" font-family="Arial,sans-serif" font-size="23" fill="#68685f" letter-spacing="4">${title.toUpperCase()}</text><text x="350" y="608" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" fill="#88877f" letter-spacing="3">${finish.toUpperCase()} · PRODUCT PREVIEW</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const clone = o => JSON.parse(JSON.stringify(o));
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let db, fsApi;
let state = clone(DEFAULT_DATA), selectedCategory = 'all', query = '', editingProduct = null, toastTimer;

async function initFirebase() {
  const [{ initializeApp }, firestore] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js')
  ]);
  const app = initializeApp(firebaseConfig);
  db = firestore.getFirestore(app);
  fsApi = firestore;
}

async function readCloudData() {
  const settingsSnap = await fsApi.getDoc(fsApi.doc(db, 'catalog', 'settings'));
  if (!settingsSnap.exists()) {
    const seeded = clone(DEFAULT_DATA);
    await saveSettings(seeded);
    await Promise.all(seeded.products.map(p => fsApi.setDoc(fsApi.doc(db, 'products', p.id), p)));
    return seeded;
  }
  const prodSnap = await fsApi.getDocs(fsApi.collection(db, 'products'));
  const products = prodSnap.docs
    .map(d => d.data())
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return { ...settingsSnap.data(), products };
}

async function saveSettings(data = state) {
  await fsApi.setDoc(fsApi.doc(db, 'catalog', 'settings'), {
    pin: data.pin,
    whatsappNumber: data.whatsappNumber,
    youtubeUrl: data.youtubeUrl,
    instagramUrl: data.instagramUrl,
    categories: data.categories
  });
}

async function saveProductDoc(item) {
  await fsApi.setDoc(fsApi.doc(db, 'products', item.id), item);
}

async function deleteProductDoc(id) {
  await fsApi.deleteDoc(fsApi.doc(db, 'products', id));
}

function compressImage(file, maxDim = 800, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = err => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function fuzzyMatch(word, target) {
  if (!word) return true;
  if (target.includes(word)) return true;
  const compactTarget = target.replace(/\s+/g, '');
  const compactWord = word.replace(/\s+/g, '');
  if (compactWord.length >= 3 && compactTarget.includes(compactWord)) return true;
  if (word.length < 4) return false;
  return target.split(/\s+/).some(t => {
    if (!t) return false;
    if (t.startsWith(word) || word.startsWith(t)) return true;
    if (Math.abs(t.length - word.length) > 2) return false;
    let m = Array.from({ length: word.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= t.length; j++) m[0][j] = j;
    for (let i = 1; i <= word.length; i++)
      for (let j = 1; j <= t.length; j++)
        m[i][j] = word[i - 1] === t[j - 1] ? m[i - 1][j - 1] : 1 + Math.min(m[i - 1][j], m[i][j - 1], m[i - 1][j - 1]);
    return m[word.length][t.length] <= (word.length > 5 ? 2 : 1);
  });
}

const waUrl = (message) => {
  const number = (state.whatsappNumber || '').replace(/\D/g, '');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
};
function validSocial(url) { return /^https?:\/\//i.test(url || '') ? url : '#'; }

function updateLinks() {
  const link = waUrl('Hello, I am interested in your shoe and sandal buckles.');
  ['contactWhatsApp', 'footerWhatsApp', 'floatingWhatsApp'].forEach(id => {
    const el = $('#' + id);
    if (el) el.href = link;
  });
  const yt = $('#youtubeLink');
  const ig = $('#instagramLink');
  if (yt) yt.href = validSocial(state.youtubeUrl);
  if (ig) ig.href = validSocial(state.instagramUrl);
}

function getFilteredProducts() {
  const terms = query ? query.split(/\s+/).filter(Boolean) : [];
  return state.products.filter(p => {
    const catName = state.categories.find(c => c.id === p.categoryId)?.name || '';
    const matchesCategory = terms.length > 0 || selectedCategory === 'all' || p.categoryId === selectedCategory;
    if (!terms.length) return matchesCategory;
    if (selectedCategory !== 'all' && p.categoryId !== selectedCategory && terms.every(w => !fuzzyMatch(w, normalizeText(`${p.name} ${p.code} ${p.description} ${catName}`)))) {
      return false;
    }
    const text = normalizeText(`${p.name} ${p.code} ${p.description} ${catName}`);
    return terms.every(w => {
      const expanded = [w, ...(SYNONYMS[w] || [])].map(normalizeText);
      return expanded.some(term => fuzzyMatch(term, text));
    });
  });
}

function render() {
  updateLinks();
  const cats = [{ id: 'all', name: 'All designs' }, ...state.categories];
  const nav = $('#categoryNav');
  if (nav) {
    nav.innerHTML = cats.map(c =>
      `<button class="category-chip ${selectedCategory === c.id ? 'active' : ''}" data-category="${esc(c.id)}"><span>${esc(c.name)}</span><small>${c.id === 'all' ? state.products.length : state.products.filter(p => p.categoryId === c.id).length} DESIGNS</small></button>`
    ).join('');
  }

  const list = getFilteredProducts();
  const grid = $('#productGrid');
  if (grid) {
    grid.innerHTML = list.map(p =>
      `<article class="product-card"><button class="product-image" data-zoom="${esc(p.id)}" aria-label="Zoom image of ${esc(p.name)}"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy"></button><div class="product-info"><div class="product-meta"><h3>${esc(p.name)}</h3><span class="model-code">${esc(p.code)}</span></div><p>${esc(p.description)}</p><a class="inquire" href="${esc(waUrl(`Hello, I am interested in the ${p.name} (${p.code}).`))}" target="_blank" rel="noopener">INQUIRE ON WHATSAPP <span>↗</span></a></div></article>`
    ).join('');
  }

  const countEl = $('#resultsCount');
  const labelEl = $('#activeLabel');
  const emptyEl = $('#emptyState');
  if (countEl) countEl.textContent = `${list.length} ${list.length === 1 ? 'DESIGN' : 'DESIGNS'}`;
  if (labelEl) {
    const catLabel = (cats.find(c => c.id === selectedCategory)?.name || 'All designs').toUpperCase();
    labelEl.textContent = query ? `${catLabel} · "${query.toUpperCase()}"` : catLabel;
  }
  if (emptyEl) emptyEl.hidden = list.length !== 0;
}

function showToast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

function openModal() { editingProduct = null; $('#adminModal').hidden = false; renderAdmin(); }
function closeModal() { $('#adminModal').hidden = true; }

function renderAdmin() {
  const root = $('#adminContent');
  if (!sessionStorage.getItem('okshoe-admin')) {
    root.innerHTML = `<p class="eyebrow">CATALOG MANAGEMENT</p><h2 id="adminTitle">Admin sign in</h2><p class="admin-subtitle">Enter your admin PIN to manage your live collection.</p><form id="loginForm" class="admin-form"><label>ADMIN PIN<input name="pin" type="password" inputmode="numeric" autocomplete="current-password" required autofocus></label><button class="primary-button">Unlock admin</button></form>`;
    $('#loginForm').onsubmit = e => {
      e.preventDefault();
      if (e.currentTarget.pin.value === state.pin) {
        sessionStorage.setItem('okshoe-admin', '1');
        renderAdmin();
      } else showToast('That PIN did not match.');
    };
    return;
  }

  const edit = editingProduct ? state.products.find(p => p.id === editingProduct) : null;
  root.innerHTML = `<p class="eyebrow">LIVE CLOUD CATALOGUE</p><h2 id="adminTitle">Manage your collection</h2><p class="admin-subtitle">Changes save to the cloud and go live for all visitors immediately.</p><div class="admin-actions"><button class="secondary-button" id="exportBtn">Export data (JSON)</button><button class="secondary-button" id="importBtn">Import data (JSON)</button><input id="importFile" type="file" accept=".json,application/json" hidden></div><h3 class="admin-section-title">${edit ? 'EDIT DESIGN' : 'ADD A DESIGN'}</h3><form id="productForm" class="admin-form"><div class="form-row"><label>DESIGN NAME<input name="name" required maxlength="70" value="${esc(edit?.name || '')}"></label><label>MODEL CODE<input name="code" required maxlength="40" value="${esc(edit?.code || '')}"></label></div><label>CATEGORY<select name="category" required>${state.categories.map(c => `<option value="${esc(c.id)}" ${edit?.categoryId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label><label>SHORT DESCRIPTION<textarea name="description" maxlength="220">${esc(edit?.description || '')}</textarea></label><label>IMAGE URL (OPTIONAL)<input name="imageUrl" type="url" placeholder="https://…" value="${esc(edit?.image?.startsWith('http') ? edit.image : '')}"></label><label>OR UPLOAD AN IMAGE<input name="imageFile" type="file" accept="image/*"><span class="file-note">Images are auto-compressed and synced to the cloud.</span></label><div class="form-row"><button class="primary-button">${edit ? 'Save design' : 'Add design'}</button>${edit ? '<button class="secondary-button" type="button" id="cancelEdit">Cancel</button>' : ''}</div></form><h3 class="admin-section-title">CATEGORIES</h3><form id="categoryForm" class="form-row"><label>NEW CATEGORY<input name="name" required maxlength="45" placeholder="e.g. Decorative Rings"></label><button class="primary-button">Add category</button></form><div class="admin-list">${state.categories.map(c => `<div class="admin-list-row"><span>${esc(c.name)}<small>${state.products.filter(p => p.categoryId === c.id).length} designs</small></span><span class="row-actions"><button data-rename-category="${esc(c.id)}">Rename</button><button class="remove-btn" data-delete-category="${esc(c.id)}">Delete</button></span></div>`).join('') || '<p class="admin-subtitle">No categories yet.</p>'}</div><h3 class="admin-section-title">DESIGNS</h3><div class="admin-list">${state.products.map(p => `<div class="admin-list-row"><span>${esc(p.name)}<small>${esc(p.code)} · ${esc(state.categories.find(c => c.id === p.categoryId)?.name || 'Uncategorised')}</small></span><span class="row-actions"><button data-edit-product="${esc(p.id)}">Edit</button><button class="remove-btn" data-delete-product="${esc(p.id)}">Delete</button></span></div>`).join('') || '<p class="admin-subtitle">No designs yet.</p>'}</div><div class="setting-line"><h3 class="admin-section-title">CONTACT & ACCESS SETTINGS</h3><form id="settingsForm" class="admin-form"><label>WHATSAPP NUMBER <input name="whatsapp" inputmode="tel" placeholder="Country code + number, e.g. 919876543210" value="${esc(state.whatsappNumber)}"></label><div class="form-row"><label>YOUTUBE URL<input name="youtube" type="url" placeholder="https://youtube.com/@yourchannel" value="${esc(state.youtubeUrl)}"></label><label>INSTAGRAM URL<input name="instagram" type="url" placeholder="https://instagram.com/yourprofile" value="${esc(state.instagramUrl)}"></label></div><label>CHANGE ADMIN PIN<input name="pin" type="password" inputmode="numeric" minlength="4" placeholder="Leave blank to keep current PIN"></label><button class="primary-button">Save settings</button></form></div>`;

  $('#exportBtn').onclick = exportJson;
  $('#importBtn').onclick = () => $('#importFile').click();
  $('#importFile').onchange = importJson;
  $('#cancelEdit')?.addEventListener('click', () => { editingProduct = null; renderAdmin(); });

  $('#productForm').onsubmit = async e => {
    e.preventDefault();
    try {
      const fd = new FormData(e.currentTarget);
      const id = editingProduct || crypto.randomUUID();
      let image = edit?.image || makeArt(fd.get('name'), fd.get('description') || 'Product preview', 'metal');
      const file = fd.get('imageFile');
      if (file?.size) {
        if (!file.type.startsWith('image/')) return showToast('Choose an image file.');
        image = await compressImage(file);
      } else if (fd.get('imageUrl')) {
        image = fd.get('imageUrl').trim();
      }
      const item = {
        id,
        categoryId: fd.get('category'),
        name: fd.get('name').trim(),
        code: fd.get('code').trim(),
        description: fd.get('description').trim(),
        image,
        createdAt: edit ? (edit.createdAt || Date.now()) : Date.now()
      };
      await saveProductDoc(item);
      if (edit) state.products = state.products.map(p => p.id === id ? item : p);
      else state.products.unshift(item);
      editingProduct = null;
      selectedCategory = 'all';
      render();
      renderAdmin();
      showToast(edit ? 'Design updated.' : 'Design added.');
    } catch (err) {
      showToast('Failed to save design: ' + err.message);
    }
  };

  $('#categoryForm').onsubmit = async e => {
    e.preventDefault();
    const name = new FormData(e.currentTarget).get('name').trim();
    if (state.categories.some(c => c.name.toLowerCase() === name.toLowerCase())) return showToast('That category already exists.');
    state.categories.push({ id: crypto.randomUUID(), name });
    await saveSettings();
    render();
    renderAdmin();
    showToast('Category added.');
  };

  $('#adminContent').onclick = async e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.editProduct) { editingProduct = b.dataset.editProduct; renderAdmin(); }
    if (b.dataset.deleteProduct) {
      const p = state.products.find(x => x.id === b.dataset.deleteProduct);
      if (confirm(`Delete “${p.name}” from the catalogue?`)) {
        await deleteProductDoc(p.id);
        state.products = state.products.filter(x => x.id !== p.id);
        render();
        renderAdmin();
      }
    }
    if (b.dataset.renameCategory) {
      const c = state.categories.find(x => x.id === b.dataset.renameCategory);
      const name = prompt('Rename category:', c.name)?.trim();
      if (name && name !== c.name) {
        if (state.categories.some(x => x.id !== c.id && x.name.toLowerCase() === name.toLowerCase())) return showToast('That category already exists.');
        c.name = name;
        await saveSettings();
        render();
        renderAdmin();
      }
    }
    if (b.dataset.deleteCategory) {
      const c = state.categories.find(x => x.id === b.dataset.deleteCategory);
      const toDelete = state.products.filter(p => p.categoryId === c.id);
      if (confirm(`Delete “${c.name}”${toDelete.length ? ` and its ${toDelete.length} design${toDelete.length === 1 ? '' : 's'}` : ''}?`)) {
        await Promise.all(toDelete.map(p => deleteProductDoc(p.id)));
        state.categories = state.categories.filter(x => x.id !== c.id);
        state.products = state.products.filter(x => x.categoryId !== c.id);
        if (selectedCategory === c.id) selectedCategory = 'all';
        await saveSettings();
        render();
        renderAdmin();
      }
    }
  };

  $('#settingsForm').onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    state.whatsappNumber = fd.get('whatsapp').trim();
    state.youtubeUrl = fd.get('youtube').trim();
    state.instagramUrl = fd.get('instagram').trim();
    if (fd.get('pin').trim()) state.pin = fd.get('pin').trim();
    await saveSettings();
    render();
    renderAdmin();
    showToast('Settings saved globally.');
  };
}

function exportJson() {
  const blob = new Blob([JSON.stringify({ format: 'ok-shoe-material-catalog', version: 1, ...state }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `ok-shoe-material-catalog-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function importJson(e) {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.categories) || !Array.isArray(data.products)) throw Error('This JSON does not contain categories and products.');
    if (!confirm('Replace the live cloud catalogue and settings with the imported data?')) return;

    const imported = {
      pin: String(data.pin || '1234'),
      whatsappNumber: String(data.whatsappNumber || ''),
      youtubeUrl: String(data.youtubeUrl || ''),
      instagramUrl: String(data.instagramUrl || ''),
      categories: data.categories.map(c => ({ id: String(c.id || crypto.randomUUID()), name: String(c.name || 'Category') })),
      products: data.products.map((p, i) => ({
        id: String(p.id || crypto.randomUUID()),
        categoryId: String(p.categoryId || ''),
        name: String(p.name || 'Design'),
        code: String(p.code || ''),
        description: String(p.description || ''),
        image: String(p.image || ''),
        createdAt: p.createdAt || (Date.now() - i)
      }))
    };

    await Promise.all(state.products.map(p => deleteProductDoc(p.id)));
    await saveSettings(imported);
    await Promise.all(imported.products.map(p => saveProductDoc(p)));
    state = imported;
    editingProduct = null;
    selectedCategory = 'all';
    render();
    renderAdmin();
    showToast('Catalogue imported to cloud.');
  } catch (err) {
    showToast(err.message || 'Could not import JSON.');
  } finally {
    e.target.value = '';
  }
}

$('#categoryNav')?.addEventListener('click', e => {
  const b = e.target.closest('[data-category]');
  if (b) {
    selectedCategory = b.dataset.category;
    render();
  }
});

function bindSearchInput() {
  const el = $('#searchInput');
  if (!el || el.dataset.bound === '1') return;
  el.dataset.bound = '1';
  const applySearch = e => {
    query = normalizeText(e.target.value);
    render();
  };
  el.addEventListener('input', applySearch);
  el.addEventListener('keyup', applySearch);
  el.addEventListener('change', applySearch);
  el.addEventListener('search', applySearch);
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applySearch(e);
      $('#productGrid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
}

bindSearchInput();

$('#productGrid')?.addEventListener('click', e => {
  const b = e.target.closest('[data-zoom]');
  if (!b) return;
  const p = state.products.find(x => x.id === b.dataset.zoom);
  if (!p) return;
  $('#lightboxImage').src = p.image;
  $('#lightboxImage').alt = p.name;
  $('#lightboxCaption').textContent = `${p.name} · ${p.code}`;
  $('#lightbox').hidden = false;
});
$('#lightboxClose')?.addEventListener('click', () => { $('#lightbox').hidden = true; });
$('#lightbox')?.addEventListener('click', e => { if (e.target === $('#lightbox')) $('#lightbox').hidden = true; });
$('#adminOpen')?.addEventListener('click', openModal);
$('#adminClose')?.addEventListener('click', closeModal);
$('#adminModal')?.addEventListener('click', e => { if (e.target === $('#adminModal')) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('#lightbox').hidden = true; closeModal(); } });
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

(async () => {
  try {
    await initFirebase();
    state = await readCloudData();
  } catch (e) {
    state = clone(DEFAULT_DATA);
    showToast('Cloud sync offline. Check Firebase config.');
  }
  bindSearchInput();
  render();
})();
