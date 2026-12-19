import { categories, locations, messages, depots, retreiveGlobalMsg } from './messages.js';

let currentActiveView = 'categories';
let selectedCategory = '';

const getEl = (id) => document.getElementById(id);

function parseLatLng(str) {
  if (!str) return null;
  const match = String(str).match(/(-?\d{1,2}\.\d+)[\s,]+(-?\d{1,3}\.\d+)/);
  if (!match) return null;
  const lat = parseFloat(match[1]);
  const lng = parseFloat(match[2]);
  return (Number.isNaN(lat) || Number.isNaN(lng)) ? null : [lat, lng];
}

function isSavedDepot(name) {
  if (!name) return false;
  const cleanName = name.trim().toLowerCase();
  const savedDepots = localStorage.getItem('customDepots');
  const activeDepots = savedDepots ? JSON.parse(savedDepots) : depots;
  return activeDepots.some(d => d.name && d.name.trim().toLowerCase() === cleanName);
}

function checkDepotLocation(rawText) {
  if (!rawText) return null;

  const matches = [...rawText.matchAll(/(-?\d{1,2}\.\d+)[\s,]+(-?\d{1,3}\.\d+)/g)];
  if (matches.length === 0) return null;

  const lastMatch = matches[matches.length - 1];
  const lat = parseFloat(lastMatch[1]);
  const lng = parseFloat(lastMatch[2]);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

  const savedDepots = localStorage.getItem('customDepots');
  const activeDepots = savedDepots ? JSON.parse(savedDepots) : depots;

  for (const depot of activeDepots) {
    const polygon = (depot.coords || []).map(parseLatLng).filter(Boolean);
    if (polygon.length < 3) continue;

    let isInside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const [xi, yi] = polygon[i];
      const [xj, yj] = polygon[j];

      const intersects = ((yi > lng) !== (yj > lng)) &&
        (lat < (xj - xi) * (lng - yi) / ((yj - yi) || Number.EPSILON) + xi);

      if (intersects) isInside = !isInside;
    }

    if (isInside && depot.name) {
      return depot.name;
    }
  }

  return null;
}

function updateDepotDisplay() {
  const menuBtn = getEl('menu-dots-btn');
  if (!menuBtn || !menuBtn.parentNode) return;

  let depotEl = getEl('depot-location');

  if (depotEl && depotEl.nextElementSibling !== menuBtn) {
    depotEl.remove();
    depotEl = null;
  }

  let headerRow = getEl('top-nav-header');
  if (!headerRow) {
    headerRow = document.createElement('div');
    headerRow.id = 'top-nav-header';
    menuBtn.parentNode.insertBefore(headerRow, menuBtn);
    headerRow.appendChild(menuBtn);
  }

  headerRow.style.position = 'relative';
  headerRow.style.display = 'flex';
  headerRow.style.alignItems = 'center';
  headerRow.style.justifyContent = 'space-between';
  headerRow.style.width = '100%';
  headerRow.style.minHeight = '28px';
  headerRow.style.marginBottom = '12px';

  if (!depotEl) {
    depotEl = document.createElement('div');
    depotEl.id = 'depot-location';
    menuBtn.parentNode.insertBefore(depotEl, menuBtn);
  }

  const depotStatus = localStorage.getItem('globalDepot');

  if (!depotStatus) {
    depotEl.textContent = '';
    depotEl.style.display = 'none';
    depotEl.setAttribute('hidden', 'true');
    return;
  }

  depotEl.style.cssText = 'position: absolute; left: 50%; transform: translateX(-50%); font-weight: 700; font-size: 12px; white-space: nowrap; pointer-events: none;';
  depotEl.textContent = depotStatus;
  depotEl.style.color = depotStatus !== 'Outside SF/LA depots' ? '#10b981' : '#9ca3af';
  depotEl.style.display = 'block';
  depotEl.removeAttribute('hidden');
}

function filterTemplates(query) {
  const cleanQuery = query.trim().toLowerCase();
  const searchResults = getEl('search-results');

  if (!cleanQuery) {
    if (searchResults) {
      searchResults.innerHTML = '';
      searchResults.setAttribute('hidden', 'true');
    }
    populateCategories();
    return;
  }

  currentActiveView = 'search';

  ['pinned-container', 'category-container', 'msg-buttons', 'geo-buttons', 'depot-buttons', 'misc-fields', 'back'].forEach(id => {
    const el = getEl(id);
    if (el) el.setAttribute('hidden', 'true');
  });

  if (!searchResults) return;
  searchResults.innerHTML = '';
  searchResults.removeAttribute('hidden');

  const savedData = localStorage.getItem('customMessages');
  const activeMessages = savedData ? JSON.parse(savedData) : messages;

  const matches = activeMessages.filter(m =>
    (m.label && m.label.toLowerCase().includes(cleanQuery)) ||
    (m.content && m.content.toLowerCase().includes(cleanQuery))
  );

  if (matches.length === 0) {
    searchResults.innerHTML = `<div style="grid-column: span 2; text-align:center; color: var(--text-secondary); font-size:12px; padding:20px;">No matching templates</div>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  matches.forEach(buttonHash => {
    const button = document.createElement('button');
    button.className = `btn ${buttonHash.className}`;

    const labelSpan = document.createElement('span');
    labelSpan.textContent = buttonHash.label;
    button.appendChild(labelSpan);

    if (buttonHash.hkMod && buttonHash.hkMod !== 'none' && buttonHash.hkKey) {
      const badge = document.createElement('span');
      badge.className = 'hotkey-badge';
      badge.textContent = `${buttonHash.hkMod.toUpperCase()}+${buttonHash.hkKey.toUpperCase()}`;
      button.appendChild(badge);
    }

    button.addEventListener('click', () => {
      searchResults.setAttribute('hidden', 'true');
      const searchContainer = getEl('search-container');
      if (searchContainer) searchContainer.setAttribute('hidden', 'true');
      selectMessageTemplate(buttonHash, false);
    });

    fragment.appendChild(button);
  });

  searchResults.appendChild(fragment);
}

function populateCategories() {
  currentActiveView = 'categories';

  const searchContainer = getEl('search-container');
  const searchResults = getEl('search-results');
  const searchInput = getEl('template-search');

  if (searchContainer) searchContainer.removeAttribute('hidden');
  if (searchResults) searchResults.setAttribute('hidden', 'true');
  if (searchInput) {
    searchInput.value = '';
    searchInput.focus();
  }

  populatePinnedFavorites();

  const catSection = getEl('category-container');
  const msgContainer = getEl('msg-buttons');
  const backContainer = getEl('back');

  if (catSection) catSection.removeAttribute('hidden');
  if (msgContainer) msgContainer.setAttribute('hidden', 'true');
  if (backContainer) backContainer.setAttribute('hidden', 'true');

  const containerButtons = getEl('category-buttons');
  if (!containerButtons) return;
  containerButtons.innerHTML = '';

  const savedCats = localStorage.getItem('customCategories');
  const activeCategories = savedCats ? JSON.parse(savedCats) : categories;

  const fragment = document.createDocumentFragment();

  activeCategories.forEach((cat, idx) => {
    const button = document.createElement('button');
    button.textContent = cat.label;
    button.className = 'btn category-btn-style';
    button.draggable = true;

    button.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', idx);
      button.classList.add('dragging');
    });

    button.addEventListener('dragend', () => {
      button.classList.remove('dragging');
    });

    button.addEventListener('dragover', (e) => {
      e.preventDefault();
    });

    button.addEventListener('drop', (e) => {
      e.preventDefault();
      const originIdx = parseInt(e.dataTransfer.getData('text/plain'), 10);
      const destIdx = idx;

      if (originIdx !== destIdx && !isNaN(originIdx)) {
        const itemToMove = activeCategories[originIdx];
        activeCategories.splice(originIdx, 1);
        activeCategories.splice(destIdx, 0, itemToMove);

        localStorage.setItem('customCategories', JSON.stringify(activeCategories));
        populateCategories();
      }
    });

    button.addEventListener('click', (e) => {
      if (e.target.classList.contains('dragging')) return;

      if (catSection) catSection.setAttribute('hidden', 'true');
      selectedCategory = cat.id;
      populateMsgsFiltered();
    });

    fragment.appendChild(button);
  });

  containerButtons.appendChild(fragment);
}

function populatePinnedFavorites() {
  const pinnedContainer = getEl('pinned-container');
  const pinnedButtons = getEl('pinned-buttons');
  if (!pinnedContainer || !pinnedButtons) return;

  const savedData = localStorage.getItem('customMessages');
  const activeMessages = savedData ? JSON.parse(savedData) : messages;
  const pinnedList = activeMessages.filter(m => m.pinned === true || m.pinned === '1');

  if (pinnedList.length === 0) {
    pinnedContainer.setAttribute('hidden', 'true');
    return;
  }

  pinnedButtons.innerHTML = '';
  pinnedContainer.removeAttribute('hidden');

  const fragment = document.createDocumentFragment();
  pinnedList.forEach(buttonHash => {
    const button = document.createElement('button');
    button.className = `btn ${buttonHash.className}`;

    const labelSpan = document.createElement('span');
    labelSpan.textContent = buttonHash.label;
    button.appendChild(labelSpan);

    if (buttonHash.hkMod && buttonHash.hkMod !== 'none' && buttonHash.hkKey) {
      const badge = document.createElement('span');
      badge.className = 'hotkey-badge';
      badge.textContent = `${buttonHash.hkMod.toUpperCase()}+${buttonHash.hkKey.toUpperCase()}`;
      button.appendChild(badge);
    }

    button.addEventListener('click', () => {
      pinnedContainer.setAttribute('hidden', 'true');
      selectMessageTemplate(buttonHash, false);
    });

    fragment.appendChild(button);
  });

  pinnedButtons.appendChild(fragment);
}

function proceedAfterGeo(autoCopy = false) {
  const depotOn = localStorage.getItem('globalDepot_on') == 1;
  const currentDepot = localStorage.getItem('globalDepot');
  const hasSpecificDepot = isSavedDepot(currentDepot);

  if (depotOn && !hasSpecificDepot) {
    populateDepots(autoCopy);
  } else {
    miscellaneous(true);
    if (autoCopy) performCopy(true);
  }
}

function selectMessageTemplate(buttonHash, autoCopy = false) {
  ['search-container', 'search-results', 'category-container', 'msg-buttons', 'geo-buttons', 'depot-buttons', 'misc-fields', 'pinned-container'].forEach(id => {
    const el = getEl(id);
    if (el) el.setAttribute('hidden', 'true');
  });

  const backBtnContainer = getEl('back');
  if (backBtnContainer) backBtnContainer.removeAttribute('hidden');

  selectedCategory = buttonHash.category;
  localStorage.setItem('globalLabel', buttonHash.label);
  localStorage.setItem('globalMisc', buttonHash.misc);
  localStorage.setItem('globalGeo_on', buttonHash.geo_on || '0');
  localStorage.setItem('globalDepot_on', buttonHash.depot_on || '0');

  const detectedGeo = localStorage.getItem('globalGeo');

  if (buttonHash.geo_on == 1) {
    if (detectedGeo) {
      proceedAfterGeo(autoCopy);
    } else {
      populateGeos(autoCopy);
    }
  } else {
    localStorage.setItem('globalGeo', '');
    proceedAfterGeo(autoCopy);
  }
}

function populateMsgsFiltered() {
  currentActiveView = 'msgs';
  const msgContainer = getEl('msg-buttons');
  if (!msgContainer) return;

  const searchContainer = getEl('search-container');
  const searchResults = getEl('search-results');
  const backBtnContainer = getEl('back');
  const pinnedContainer = getEl('pinned-container');

  if (searchContainer) searchContainer.setAttribute('hidden', 'true');
  if (searchResults) searchResults.setAttribute('hidden', 'true');
  if (backBtnContainer) backBtnContainer.removeAttribute('hidden');
  if (pinnedContainer) pinnedContainer.setAttribute('hidden', 'true');

  msgContainer.innerHTML = '';
  msgContainer.removeAttribute('hidden');

  const savedData = localStorage.getItem('customMessages');
  const activeMessages = savedData ? JSON.parse(savedData) : messages;
  const filtered = activeMessages.filter(m => m.category === selectedCategory);

  if (filtered.length === 0) {
    msgContainer.innerHTML = `<div style="grid-column: span 2; text-align:center; color: var(--text-secondary); font-size:12px; padding:20px;">Empty Category</div>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  filtered.forEach((buttonHash, idx) => {
    const button = document.createElement('button');
    button.className = `btn ${buttonHash.className}`;

    const labelSpan = document.createElement('span');
    labelSpan.textContent = buttonHash.label;
    button.appendChild(labelSpan);

    if (buttonHash.hkMod && buttonHash.hkMod !== 'none' && buttonHash.hkKey) {
      const badge = document.createElement('span');
      badge.className = 'hotkey-badge';
      badge.textContent = `${buttonHash.hkMod.toUpperCase()}+${buttonHash.hkKey.toUpperCase()}`;
      button.appendChild(badge);
    }

    button.draggable = true;

    button.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', idx);
      button.classList.add('dragging');
    });

    button.addEventListener('dragend', () => {
      button.classList.remove('dragging');
    });

    button.addEventListener('dragover', (e) => {
      e.preventDefault();
    });

    button.addEventListener('drop', (e) => {
      e.preventDefault();
      const originFilteredIdx = parseInt(e.dataTransfer.getData('text/plain'), 10);
      const destFilteredIdx = idx;

      if (originFilteredIdx !== destFilteredIdx && !isNaN(originFilteredIdx)) {
        const itemToMove = filtered[originFilteredIdx];
        const globalOriginIdx = activeMessages.indexOf(itemToMove);
        const globalDestIdx = activeMessages.indexOf(filtered[destFilteredIdx]);

        if (globalOriginIdx !== -1 && globalDestIdx !== -1) {
          activeMessages.splice(globalOriginIdx, 1);
          activeMessages.splice(globalDestIdx, 0, itemToMove);

          localStorage.setItem('customMessages', JSON.stringify(activeMessages));
          populateMsgsFiltered();
        }
      }
    });

    button.addEventListener('click', () => {
      selectMessageTemplate(buttonHash, false);
    });
    fragment.appendChild(button);
  });
  msgContainer.appendChild(fragment);
}

function populateGeos(autoCopyAfterGeo = false) {
  currentActiveView = 'geos';
  const geoContainer = getEl('geo-buttons');
  if (!geoContainer) return;

  geoContainer.innerHTML = '';
  geoContainer.removeAttribute('hidden');

  const savedLocs = localStorage.getItem('customLocations');
  const activeLocations = savedLocs ? JSON.parse(savedLocs) : locations;

  const fragment = document.createDocumentFragment();
  activeLocations.forEach((buttonHash, idx) => {
    const button = document.createElement('button');
    button.textContent = buttonHash.label;
    button.className = `btn ${buttonHash.className}`;
    button.draggable = true;

    button.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', idx);
      button.classList.add('dragging');
    });

    button.addEventListener('dragend', () => {
      button.classList.remove('dragging');
    });

    button.addEventListener('dragover', (e) => {
      e.preventDefault();
    });

    button.addEventListener('drop', (e) => {
      e.preventDefault();
      const originIdx = parseInt(e.dataTransfer.getData('text/plain'), 10);
      const destIdx = idx;

      if (originIdx !== destIdx && !isNaN(originIdx)) {
        const itemToMove = activeLocations[originIdx];
        activeLocations.splice(originIdx, 1);
        activeLocations.splice(destIdx, 0, itemToMove);

        localStorage.setItem('customLocations', JSON.stringify(activeLocations));
        populateGeos(autoCopyAfterGeo);
      }
    });

    button.addEventListener('click', () => {
      geoContainer.setAttribute('hidden', 'true');
      localStorage.setItem('globalGeo', buttonHash.content);
      proceedAfterGeo(autoCopyAfterGeo);
    });
    fragment.appendChild(button);
  });
  geoContainer.appendChild(fragment);
}

function populateDepots(autoCopyAfterDepot = false) {
  currentActiveView = 'depots';
  let depotContainer = getEl('depot-buttons');

  if (!depotContainer) {
    depotContainer = document.createElement('div');
    depotContainer.id = 'depot-buttons';
    const geoContainer = getEl('geo-buttons');
    if (geoContainer && geoContainer.parentNode) {
      geoContainer.parentNode.insertBefore(depotContainer, geoContainer.nextSibling);
    } else {
      document.body.appendChild(depotContainer);
    }
  }

  depotContainer.innerHTML = '';
  depotContainer.removeAttribute('hidden');

  const savedDepots = localStorage.getItem('customDepots');
  const activeDepots = savedDepots ? JSON.parse(savedDepots) : depots;

  const fragment = document.createDocumentFragment();
  activeDepots.forEach((depotObj, idx) => {
    const button = document.createElement('button');
    button.textContent = depotObj.name;
    button.className = 'btn';
    button.draggable = true;

    button.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', idx);
      button.classList.add('dragging');
    });

    button.addEventListener('dragend', () => {
      button.classList.remove('dragging');
    });

    button.addEventListener('dragover', (e) => {
      e.preventDefault();
    });

    button.addEventListener('drop', (e) => {
      e.preventDefault();
      const originIdx = parseInt(e.dataTransfer.getData('text/plain'), 10);
      const destIdx = idx;

      if (originIdx !== destIdx && !isNaN(originIdx)) {
        const itemToMove = activeDepots[originIdx];
        activeDepots.splice(originIdx, 1);
        activeDepots.splice(destIdx, 0, itemToMove);

        localStorage.setItem('customDepots', JSON.stringify(activeDepots));
        populateDepots(autoCopyAfterDepot);
      }
    });

    button.addEventListener('click', () => {
      depotContainer.setAttribute('hidden', 'true');
      localStorage.setItem('globalDepot', depotObj.name);
      updateDepotDisplay();
      miscellaneous(false);
      if (autoCopyAfterDepot) performCopy(true);
    });
    fragment.appendChild(button);
  });

  depotContainer.appendChild(fragment);
}

function miscellaneous(geoAutoSkipped = false) {
  const geo_on = localStorage.getItem('globalGeo_on');
  const depot_on = localStorage.getItem('globalDepot_on');
  currentActiveView = (geo_on == 1 || depot_on == 1) ? 'misc' : 'misc_skipped_geos';

  ['ldap', 'car', 'charge'].forEach(id => {
    const el = getEl(id);
    if (el) el.setAttribute('hidden', 'true');
  });

  const misc = parseInt(localStorage.getItem('globalMisc'), 10) || 0;

  if (misc === 1 || misc === 2 || misc === 3 || misc === 4) {
    const carEl = getEl('car');
    if (carEl) carEl.removeAttribute('hidden');
  }
  if (misc === 2 || misc === 4) {
    const chargeEl = getEl('charge');
    if (chargeEl) chargeEl.removeAttribute('hidden');
  }
  if (misc === 3 || misc === 4) {
    const ldapEl = getEl('ldap');
    if (ldapEl) ldapEl.removeAttribute('hidden');
  }

  ['ldap', 'car', 'charge'].forEach(fieldId => {
    const wrapper = getEl(fieldId);
    if (!wrapper) return;
    const inputElement = wrapper.querySelector('input');
    const storageKey = `global${fieldId.charAt(0).toUpperCase() + fieldId.slice(1)}`;

    if (inputElement) {
      inputElement.value = localStorage.getItem(storageKey) || '';
      if (!inputElement.dataset.hasListener) {
        inputElement.addEventListener('input', (e) => localStorage.setItem(storageKey, e.target.value));
        inputElement.dataset.hasListener = 'true';
      }
    }
  });

  updateDepotDisplay();

  const miscFields = getEl('misc-fields');
  if (miscFields) miscFields.removeAttribute('hidden');
}

function resolveLocationMacro(rawLoc) {
  if (!rawLoc) return { content: '', label: '' };
  const normalize = (str) => str.toLowerCase().replace(/\./g, '').trim();
  const cleanLoc = normalize(rawLoc);

  const savedLocs = localStorage.getItem('customLocations');
  const activeLocations = savedLocs ? JSON.parse(savedLocs) : locations;

  const matchedLoc = activeLocations.find(loc =>
    (loc.label && normalize(loc.label) === cleanLoc) ||
    (loc.className && normalize(loc.className) === cleanLoc)
  );

  return matchedLoc
    ? { content: matchedLoc.content, label: matchedLoc.label }
    : { content: `${rawLoc.trim()} `, label: rawLoc.trim() };
}

function autoExtractClipboardData() {
  ['globalLdap', 'globalCar', 'globalCharge', 'globalGeo', 'globalAutoTemplate', 'globalDepot'].forEach(k => {
    localStorage.removeItem(k);
  });
  ['ldap', 'car', 'charge'].forEach(id => {
    const field = getEl(id)?.querySelector('input');
    if (field) field.value = '';
  });
  updateDepotDisplay();

  try {
    const scraper = document.createElement('textarea');
    scraper.style.position = 'fixed';
    scraper.style.opacity = '0';
    document.body.appendChild(scraper);

    scraper.focus();
    const pasteSuccess = document.execCommand('paste');
    const text = scraper.value ? scraper.value.trim() : '';

    document.body.removeChild(scraper);

    if (!pasteSuccess || !text) return;

    let d = '';
    let c = '';
    let p = '';
    let l = '';
    let m = '';
    let coords = '';

    if (text.includes('|')) {
      const parts = text.split('|');
      d = parts.at(0) ? parts.at(0).trim() : '';
      c = parts.at(1) ? parts.at(1).trim() : '';
      p = parts.at(2) ? parts.at(2).trim() : '';
      l = parts.at(3) ? parts.at(3).trim() : '';
      m = parts.at(4) ? parts.at(4).replace(/_/g, ' ').trim() : '';
      coords = parts.at(-1) ? parts.at(-1).trim() : '';
    } else {
      const driverMatch = text.match(/Drivers\b\s*[:\-]?\s*([\w\d]+(?:\s*[\/\-]\s*[\w\d]+)*)/i);
      const carMatch = text.match(/Car\s+(\d+)/i);
      const percentMatch = text.match(/(\d{1,3})%/);
      const locMatch = text.match(/Fleet\b\s*[:\-]?\s*([^_\r\n]+)_/i);

      d = driverMatch && driverMatch.at(1) ? driverMatch.at(1).trim() : '';
      c = carMatch && carMatch.at(1) ? carMatch.at(1).trim() : '';
      p = percentMatch && percentMatch.at(1) ? percentMatch.at(1).trim() : '';
      l = locMatch && locMatch.at(1) ? locMatch.at(1).trim() : '';
    }

    if (/^[\s\-\/]+$/.test(d)) d = '';

    const depotStatus = checkDepotLocation(coords || text);
    if (depotStatus) {
      const mtvDepots = ['rails depot', 'seaport depot', '700 1st ave. depot'];
      if (mtvDepots.includes(depotStatus.toLowerCase())) {
        l = 'Mountain View';
      }
    }

    const resolvedGeo = l ? resolveLocationMacro(l) : { content: '', label: '' };
    if (resolvedGeo.content) {
      localStorage.setItem('globalGeo', resolvedGeo.content);
    }

    const displayLocation = depotStatus || resolvedGeo.label;
    if (displayLocation) {
      localStorage.setItem('globalDepot', displayLocation);
    } else if (parseLatLng(coords || text)) {
      localStorage.setItem('globalDepot', 'Outside SF/LA depots');
    } else {
      localStorage.removeItem('globalDepot');
    }
    updateDepotDisplay();

    const alertAliases = {
      'liberty charge too high': 'Charge Too High',
      'parked in production mission': 'Parked in Production',
      'extremely low energy': 'Charge Too Low'
    };

    if (m && alertAliases[m.toLowerCase()]) {
      m = alertAliases[m.toLowerCase()];
    }

    const driverPingMap = {
      'parked in production': 'Parked in Production Ping',
      'very long break': 'Very Long Break Ping',
      'still at shift start location': 'Still at Shift Start Location Ping',
    };

    if (d !== '' && driverPingMap[m.toLowerCase()]) {
      m = driverPingMap[m.toLowerCase()];
    }

    const inputsMap = { ldap: d, car: c, charge: p };
    const storageKeys = { ldap: 'globalLdap', car: 'globalCar', charge: 'globalCharge' };

    Object.keys(inputsMap).forEach(key => {
      const val = inputsMap[key];
      if (val) {
        const wrapper = getEl(key);
        if (wrapper) {
          const field = wrapper.querySelector('input');
          if (field) field.value = val;
        }
        localStorage.setItem(storageKeys[key], val);
      }
    });

    if (m) {
      localStorage.setItem('globalAutoTemplate', m);
    } else {
      localStorage.removeItem('globalAutoTemplate');
    }
  } catch (err) {
    console.warn('Silent auto-extraction omitted or blocked by host permissions:', err);
  }
}

async function copyRichContent(rawHtmlMsg, plainTextMsg) {
  try {
    const htmlBlob = new Blob([rawHtmlMsg], { type: 'text/html' });
    const textBlob = new Blob([plainTextMsg], { type: 'text/plain' });

    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': htmlBlob,
        'text/plain': textBlob
      })
    ]);
  } catch (err) {
    const listener = (e) => {
      e.preventDefault();
      if (e.clipboardData) {
        e.clipboardData.setData('text/html', rawHtmlMsg);
        e.clipboardData.setData('text/plain', plainTextMsg);
      }
    };

    document.addEventListener('copy', listener);
    const tempInput = document.createElement('textarea');
    tempInput.value = plainTextMsg;
    tempInput.style.position = 'fixed';
    tempInput.style.opacity = '0';
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    document.removeEventListener('copy', listener);
  }
}

async function performCopy(isAutoCopy = false) {
  try {
    ['ldap', 'car', 'charge'].forEach(fieldId => {
      const inputEl = getEl(fieldId)?.querySelector('input');
      const storageKey = `global${fieldId.charAt(0).toUpperCase() + fieldId.slice(1)}`;
      if (inputEl && inputEl.value.trim() !== '') {
        localStorage.setItem(storageKey, inputEl.value.trim());
      }
    });

    await retreiveGlobalMsg();
    const rawHtmlMsg = localStorage.getItem('globalMsg') || '';

    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = rawHtmlMsg;
    const plainTextMsg = tempDiv.textContent || tempDiv.innerText || '';

    if (plainTextMsg.trim() !== '') {
      await copyRichContent(rawHtmlMsg, plainTextMsg);
    }

    const successMsg = getEl('message');
    if (successMsg) {
      successMsg.removeAttribute('hidden');
      successMsg.textContent = 'Copied!';
    }

    const keysToClean = ['globalLabel', 'globalMisc', 'globalGeo_on', 'globalDepot_on', 'globalGeo', 'globalLdap', 'globalCar', 'globalCharge', 'globalMsg'];
    keysToClean.forEach(k => localStorage.removeItem(k));
    updateDepotDisplay();

    if (!isAutoCopy) {
      ['ldap', 'car', 'charge'].forEach(key => {
        const wrapper = getEl(key);
        if (wrapper) {
          const el = wrapper.querySelector('input');
          if (el) el.value = '';
        }
      });
    }

    setTimeout(() => {
      if (successMsg) successMsg.setAttribute('hidden', 'true');
    }, 2500);
  } catch (err) {
    console.error('Copy metrics compilation loop interrupted:', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateDepotDisplay();

  const backBtn = document.querySelector('.backBtn');
  const menuDotsBtn = getEl('menu-dots-btn');
  const copyBtn = getEl('copyBtn');
  const searchInput = getEl('template-search');

  autoExtractClipboardData();

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      filterTemplates(e.target.value);
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const firstResult = getEl('search-results')?.querySelector('button');
        if (firstResult) {
          e.preventDefault();
          firstResult.click();
        }
      } else if (e.key === 'Escape' && searchInput.value !== '') {
        e.preventDefault();
        filterTemplates('');
      }
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', () => performCopy(false));
  }

  if (menuDotsBtn) {
    menuDotsBtn.addEventListener('click', () => {
      chrome.windows.create({
        url: chrome.runtime.getURL('settings.html'),
        type: 'popup', width: 920, height: 650, focused: true
      });
    });
  }

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      const activeSearch = searchInput ? searchInput.value.trim() : '';

      if (currentActiveView === 'msgs') {
        populateCategories();
      } else if (currentActiveView === 'geos') {
        const geoContainer = getEl('geo-buttons');
        if (geoContainer) geoContainer.setAttribute('hidden', 'true');
        if (activeSearch) {
          const searchContainer = getEl('search-container');
          if (searchContainer) searchContainer.removeAttribute('hidden');
          filterTemplates(activeSearch);
        } else {
          populateMsgsFiltered();
        }
      } else if (currentActiveView === 'depots') {
        const depotContainer = getEl('depot-buttons');
        if (depotContainer) depotContainer.setAttribute('hidden', 'true');
        if (localStorage.getItem('globalGeo_on') == 1) {
          populateGeos();
        } else if (activeSearch) {
          const searchContainer = getEl('search-container');
          if (searchContainer) searchContainer.removeAttribute('hidden');
          filterTemplates(activeSearch);
        } else {
          populateMsgsFiltered();
        }
      } else if (currentActiveView === 'misc') {
        const miscFields = getEl('misc-fields');
        if (miscFields) miscFields.setAttribute('hidden', 'true');
        if (localStorage.getItem('globalDepot_on') == 1) {
          populateDepots();
        } else {
          populateGeos();
        }
      } else if (currentActiveView === 'misc_skipped_geos') {
        const miscFields = getEl('misc-fields');
        if (miscFields) miscFields.setAttribute('hidden', 'true');
        if (activeSearch) {
          const searchContainer = getEl('search-container');
          if (searchContainer) searchContainer.removeAttribute('hidden');
          filterTemplates(activeSearch);
        } else {
          populateMsgsFiltered();
        }
      }
    });
  }

  ['ldap', 'car', 'charge'].forEach(fieldId => {
    const inputEl = getEl(fieldId)?.querySelector('input');
    if (inputEl) {
      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          performCopy(false);
        }
      });
    }
  });

  document.addEventListener('keydown', (e) => {
    let normalizedKey = e.key.toLowerCase();
    if (e.code.startsWith('Digit')) {
      normalizedKey = e.code.replace('Digit', '');
    } else if (e.code.startsWith('Key')) {
      normalizedKey = e.code.replace('Key', '').toLowerCase();
    }

    const savedData = localStorage.getItem('customMessages');
    const activeMessages = savedData ? JSON.parse(savedData) : messages;

    const matched = activeMessages.find(m => {
      if (!m.hkMod || m.hkMod === 'none' || !m.hkKey) return false;
      if (m.hkKey.toLowerCase() !== normalizedKey) return false;

      if (m.hkMod === 'ctrl') return e.ctrlKey && !e.altKey && !e.shiftKey;
      if (m.hkMod === 'alt') return e.altKey && !e.ctrlKey && !e.shiftKey;
      if (m.hkMod === 'shift') return e.shiftKey && !e.ctrlKey && !e.altKey;
      return false;
    });

    if (matched) {
      e.preventDefault();
      if (!localStorage.getItem('globalCar') && !localStorage.getItem('globalLdap') && !localStorage.getItem('globalCharge') && !localStorage.getItem('globalGeo')) {
        autoExtractClipboardData();
      }
      selectMessageTemplate(matched, true);
    }
  });

  const autoTemplateLabel = localStorage.getItem('globalAutoTemplate');
  const hasCar = Boolean(localStorage.getItem('globalCar'));
  const hasGeo = Boolean(localStorage.getItem('globalGeo'));
  const currentDepot = localStorage.getItem('globalDepot');
  const hasSpecificDepot = isSavedDepot(currentDepot);

  if (autoTemplateLabel) {
    localStorage.removeItem('globalAutoTemplate');
    const savedData = localStorage.getItem('customMessages');
    const activeMessages = savedData ? JSON.parse(savedData) : messages;
    const matchedTemplate = activeMessages.find(
      msg => msg.label.toLowerCase() === autoTemplateLabel.toLowerCase()
    );
    if (matchedTemplate) {
      const canAutoCopy = hasCar && (hasGeo || matchedTemplate.geo_on == 0) && (hasSpecificDepot || matchedTemplate.depot_on != 1);
      selectMessageTemplate(matchedTemplate, canAutoCopy);
    } else {
      populateCategories();
    }
  } else {
    populateCategories();
  }
});
