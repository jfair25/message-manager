import { categories, locations, messages, depots } from './messages.js';

let runtimeCategories = [];
let runtimeCollection = [];
let runtimeLocations = [];
let runtimeDepots = [];

let activeCatIndex = 0;
let activeMsgIndex = 0;
let activeLocIndex = 0;
let activeDepotIndex = 0;

function bindDragLifecycleHandlers(element, index, dataArray, storageKey, rebuildCallback) {
  element.draggable = true;

  element.addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('text/plain', index);
    element.classList.add('dragging-state');
  });

  element.addEventListener('dragend', () => element.classList.remove('dragging-state'));
  element.addEventListener('dragover', (e) => e.preventDefault());

  element.addEventListener('drop', (e) => {
    e.preventDefault();
    const sourceIdx = parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (sourceIdx !== index && !isNaN(sourceIdx)) {
      const movedItem = dataArray[sourceIdx];
      dataArray.splice(sourceIdx, 1);
      dataArray.splice(index, 0, movedItem);
      localStorage.setItem(storageKey, JSON.stringify(dataArray));
      rebuildCallback();
    }
  });
}

function renderSidebarRowContent(rowElement, item, fallbackIndex) {
  rowElement.innerHTML = '';

  const labelSpan = document.createElement('span');
  labelSpan.className = 'drag-row-label';
  labelSpan.textContent = item.label || item.name || `[Blank Entry #${fallbackIndex + 1}]`;
  rowElement.appendChild(labelSpan);

  const badgesWrap = document.createElement('span');
  badgesWrap.className = 'drag-row-badges';

  if (item.pinned === true || item.pinned === '1') {
    const star = document.createElement('span');
    star.className = 'sidebar-star';
    star.title = 'Pinned Favorite';
    star.textContent = '⭐';
    badgesWrap.appendChild(star);
  }

  if ('category' in item && (!item.category || item.category === 'none')) {
    const hiddenBadge = document.createElement('span');
    hiddenBadge.className = 'sidebar-badge';
    hiddenBadge.title = 'Hidden from Category Menus';
    hiddenBadge.textContent = 'Hidden';
    badgesWrap.appendChild(hiddenBadge);
  }

  if (item.hkMod && item.hkMod !== 'none' && item.hkKey) {
    const hkBadge = document.createElement('span');
    hkBadge.className = 'sidebar-badge';
    hkBadge.title = 'Popup Hotkey';
    hkBadge.textContent = `${item.hkMod.toUpperCase()}+${item.hkKey.toUpperCase()}`;
    badgesWrap.appendChild(hkBadge);
  }

  if (badgesWrap.children.length > 0) {
    rowElement.appendChild(badgesWrap);
  }
}

function buildListDOM(containerId, dataArray, activeIndex, storageKey, onRowClick, rebuildCallback) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';

  const fragment = document.createDocumentFragment();
  dataArray.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = `drag-item-row ${idx === activeIndex ? 'selected-active' : ''}`;
    renderSidebarRowContent(row, item, idx);

    row.addEventListener('click', () => onRowClick(idx));
    bindDragLifecycleHandlers(row, idx, dataArray, storageKey, rebuildCallback);
    fragment.appendChild(row);
  });
  container.appendChild(fragment);
}

function setupRichEditor(element, onUpdateCallback, singleLine = false) {
  if (!element) return;

  element.addEventListener('input', () => {
    onUpdateCallback(element.innerHTML);
  });

  element.addEventListener('keydown', (e) => {
    if (singleLine && e.key === 'Enter') {
      e.preventDefault();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      document.execCommand('bold', false, null);
      onUpdateCallback(element.innerHTML);
    }
  });

  element.addEventListener('paste', (e) => {
    e.preventDefault();
    const plainText = (e.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, plainText);
  });
}

function populateCatList() {
  buildListDOM('custom-cat-list', runtimeCategories, activeCatIndex, 'customCategories', (idx) => {
    activeCatIndex = idx;
    populateCatList();
    refreshCatForm();
  }, () => {
    populateCatList();
    refreshCatForm();
  });
}

function refreshCatForm() {
  const container = document.getElementById('modal-cat-editor-fields');
  if (!container) return;
  if (runtimeCategories.length === 0) {
    container.innerHTML = `<div style="font-size:12px; color:#9ca3af; text-align:center; padding:20px;">No categories found.</div>`;
    return;
  }
  container.innerHTML = `
    <div style="margin-bottom: 12px;">
      <label>Category Label Name</label>
      <input type="text" id="c-field-lbl">
    </div>
    <button type="button" id="modal-cat-delete-btn" style="background-color:#ef4444; color:white; border:none; padding:8px 14px; border-radius:6px; margin-top:12px; cursor:pointer;">🗑️ Delete Category</button>
  `;

  const catInput = document.getElementById('c-field-lbl');
  catInput.value = runtimeCategories[activeCatIndex].label || '';

  catInput.addEventListener('input', (e) => {
    const newName = e.target.value.trim();
    runtimeCategories[activeCatIndex].label = newName;
    const activeRow = document.querySelector('#custom-cat-list .selected-active');
    if (activeRow) renderSidebarRowContent(activeRow, runtimeCategories[activeCatIndex], activeCatIndex);
  });

  document.getElementById('modal-cat-delete-btn').addEventListener('click', () => {
    const deletedCatId = runtimeCategories[activeCatIndex].id;
    runtimeCategories.splice(activeCatIndex, 1);

    runtimeCollection.forEach(msg => {
      if (msg.category === deletedCatId) {
        msg.category = '';
      }
    });

    activeCatIndex = Math.max(0, activeCatIndex - 1);
    populateCatList();
    refreshCatForm();
  });
}

function populateMsgList() {
  buildListDOM('custom-msg-list', runtimeCollection, activeMsgIndex, 'customMessages', (idx) => {
    activeMsgIndex = idx;
    populateMsgList();
    refreshMsgForm();
  }, () => {
    populateMsgList();
    refreshMsgForm();
  });
}

function findDuplicateHotkeyMessage(mod, key, currentIdx) {
  if (!mod || mod === 'none' || !key) return null;
  return runtimeCollection.find((m, idx) =>
    idx !== currentIdx &&
    m.hkMod === mod &&
    m.hkKey &&
    m.hkKey.toLowerCase() === key.toLowerCase()
  );
}

function refreshMsgForm() {
  const container = document.getElementById('modal-editor-fields');
  if (!container) return;
  if (runtimeCollection.length === 0) {
    container.innerHTML = `<div style="font-size:12px; color:#9ca3af; text-align:center; padding:20px;">No messages found.</div>`;
    return;
  }

  const item = runtimeCollection[activeMsgIndex];
  const currentMod = item.hkMod || 'none';
  const currentKey = item.hkKey || '';

  container.innerHTML = `
    <div style="margin-bottom: 12px;">
      <label>Button Name</label>
      <input type="text" id="m-field-lbl">
    </div>
    <div style="margin-bottom: 14px;">
      <label>Assigned Category Group</label>
      <select id="m-field-category">
        <option value="" ${!item.category || item.category === 'none' ? 'selected' : ''}>None (Hidden from Popup)</option>
        ${runtimeCategories.map(c => `<option value="${c.id}" ${item.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
      </select>
    </div>
    <div style="margin-bottom: 14px;">
      <label>Keyboard Shortcut (Popup Hotkey)</label>
      <div style="display: grid; grid-template-columns: 1fr 1fr auto; gap: 8px; align-items: center;">
        <select id="m-field-hkmod">
          <option value="none" ${currentMod === 'none' ? 'selected' : ''}>None (Disabled)</option>
          <option value="ctrl" ${currentMod === 'ctrl' ? 'selected' : ''}>Ctrl +</option>
          <option value="alt" ${currentMod === 'alt' ? 'selected' : ''}>Alt +</option>
          <option value="shift" ${currentMod === 'shift' ? 'selected' : ''}>Shift +</option>
        </select>
        <input type="text" id="m-field-hkkey" maxlength="1" placeholder="Key (e.g. 2)" ${currentMod === 'none' ? 'disabled' : ''}>
        <button type="button" id="m-clear-hk-btn" title="Remove Hotkey" style="background-color: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-secondary); padding: 0 12px; height: 38px;">Clear</button>
      </div>
      <div id="hk-conflict-warning" style="display:none; color:#ef4444; font-size:11px; margin-top:6px; font-weight:600;"></div>
    </div>
    <div style="margin-bottom: 12px;">
      <label>Pin to Popup Favorites</label>
      <div class="switch-wrapper">
        <span class="switch-label-text" id="pin-status-text">${item.pinned ? 'Pinned' : 'Not Pinned'}</span>
        <button type="button" class="toggle-switch-btn" id="m-toggle-pin" data-state="${item.pinned ? '1' : '0'}"></button>
      </div>
    </div>
    <div style="margin-bottom: 12px;">
      <label>Geographic Panel Step</label>
      <div class="switch-wrapper">
        <span class="switch-label-text" id="switch-status-text">Skipped</span>
        <button type="button" class="toggle-switch-btn" id="m-toggle-geo" data-state="${item.geo_on == '1' ? '1' : '0'}"></button>
      </div>
    </div>
    <div style="margin-bottom: 14px;">
      <label>Conditional Input Fields</label>
      <select id="m-field-misc">
        <option value="0" ${item.misc == "0" ? 'selected' : ''}>None (Copy Immediately)</option>
        <option value="1" ${item.misc == "1" ? 'selected' : ''}>Car Number Only</option>
        <option value="2" ${item.misc == "2" ? 'selected' : ''}>Car Number + Charge %</option>
        <option value="3" ${item.misc == "3" ? 'selected' : ''}>Car Number + Driver LDAP</option>
        <option value="4" ${item.misc == "4" ? 'selected' : ''}>Car Number + Driver LDAP + Charge %</option>
      </select>
    </div>
    <div style="margin-bottom: 14px;">
      <label>Template Content Text (Highlight & press Ctrl + B to bold)</label>
      <div style="font-size: 11px; color: var(--text-secondary); margin-bottom: 6px;">{geo} for Location, {car} for Car #, {ldap} for LDAP, {charge} for Charge %, {date} for Today's Date, {name} for Your Name</div>
      <div id="m-field-cnt" class="rich-editor rich-editor-area" contenteditable="true" data-placeholder="Enter message template..."></div>
    </div>
    <div style="display: flex; gap: 10px; margin-top: 8px;">
      <button type="button" id="modal-duplicate-btn" style="background-color: var(--bg-card); color: var(--text-primary); border: 1px solid var(--border-color); padding: 8px 14px; border-radius: 6px; cursor: pointer;">📋 Duplicate Message</button>
      <button type="button" id="modal-delete-btn" style="background-color:#ef4444; color:white; border:none; padding:8px 14px; border-radius:6px; cursor:pointer;">🗑️ Delete Message</button>
    </div>
  `;

  const labelInput = document.getElementById('m-field-lbl');
  const hkKeyInput = document.getElementById('m-field-hkkey');
  labelInput.value = item.label || '';
  hkKeyInput.value = currentKey;

  const syncActiveSidebarRow = () => {
    const activeRow = document.querySelector('#custom-msg-list .selected-active');
    if (activeRow) {
      renderSidebarRowContent(activeRow, runtimeCollection[activeMsgIndex], activeMsgIndex);
    }
  };

  labelInput.addEventListener('input', (e) => {
    runtimeCollection[activeMsgIndex].label = e.target.value.trim();
    syncActiveSidebarRow();
  });

  const liveFields = { category: 'm-field-category', misc: 'm-field-misc' };
  Object.keys(liveFields).forEach(key => {
    document.getElementById(liveFields[key]).addEventListener('change', (e) => {
      runtimeCollection[activeMsgIndex][key] = e.target.value;
      if (key === 'category') {
        syncActiveSidebarRow();
      }
    });
  });

  const hkModSelect = document.getElementById('m-field-hkmod');
  const clearHkBtn = document.getElementById('m-clear-hk-btn');
  const conflictBanner = document.getElementById('hk-conflict-warning');

  const checkHotkeyConflict = () => {
    const conflict = findDuplicateHotkeyMessage(
      runtimeCollection[activeMsgIndex].hkMod,
      runtimeCollection[activeMsgIndex].hkKey,
      activeMsgIndex
    );
    if (conflict && conflictBanner) {
      conflictBanner.textContent = `⚠️ Conflict: Already assigned to "${conflict.label}"`;
      conflictBanner.style.display = 'block';
    } else if (conflictBanner) {
      conflictBanner.style.display = 'none';
    }
  };

  checkHotkeyConflict();

  hkModSelect.addEventListener('change', (e) => {
    const mod = e.target.value;
    runtimeCollection[activeMsgIndex].hkMod = mod;
    if (mod === 'none') {
      runtimeCollection[activeMsgIndex].hkKey = '';
      hkKeyInput.value = '';
      hkKeyInput.disabled = true;
    } else {
      hkKeyInput.disabled = false;
      hkKeyInput.focus();
    }
    checkHotkeyConflict();
    syncActiveSidebarRow();
  });

  hkKeyInput.addEventListener('input', (e) => {
    const cleanKey = e.target.value.trim().toLowerCase();
    e.target.value = cleanKey;
    runtimeCollection[activeMsgIndex].hkKey = cleanKey;
    checkHotkeyConflict();
    syncActiveSidebarRow();
  });

  clearHkBtn.addEventListener('click', () => {
    runtimeCollection[activeMsgIndex].hkMod = 'none';
    runtimeCollection[activeMsgIndex].hkKey = '';
    hkModSelect.value = 'none';
    hkKeyInput.value = '';
    hkKeyInput.disabled = true;
    checkHotkeyConflict();
    syncActiveSidebarRow();
  });

  const pinToggleBtn = document.getElementById('m-toggle-pin');
  const pinStatusText = document.getElementById('pin-status-text');

  if (pinToggleBtn) {
    pinStatusText.style.color = item.pinned ? '#10b981' : '#9ca3af';
    pinToggleBtn.addEventListener('click', () => {
      const isNowPinned = pinToggleBtn.dataset.state !== '1';
      pinToggleBtn.dataset.state = isNowPinned ? '1' : '0';
      pinStatusText.textContent = isNowPinned ? 'Pinned' : 'Not Pinned';
      pinStatusText.style.color = isNowPinned ? '#10b981' : '#9ca3af';
      runtimeCollection[activeMsgIndex].pinned = isNowPinned;
      syncActiveSidebarRow();
    });
  }

  const geoToggleBtn = document.getElementById('m-toggle-geo');
  const switchStatusText = document.getElementById('switch-status-text');

  const updateToggleUI = (state) => {
    const isEnabled = state === "1";
    geoToggleBtn.dataset.state = isEnabled ? "1" : "0";
    switchStatusText.textContent = isEnabled ? "Enabled" : "Skipped";
    switchStatusText.style.color = isEnabled ? "#10b981" : "#9ca3af";
  };

  if (geoToggleBtn) {
    updateToggleUI(item.geo_on);
    geoToggleBtn.addEventListener('click', () => {
      const newState = geoToggleBtn.dataset.state === "1" ? "0" : "1";
      updateToggleUI(newState);
      runtimeCollection[activeMsgIndex].geo_on = newState;
    });
  }

  const msgEditor = document.getElementById('m-field-cnt');
  msgEditor.innerHTML = (item.content || '').replace(/\n/g, '<br>');
  setupRichEditor(msgEditor, (updatedHtml) => {
    runtimeCollection[activeMsgIndex].content = updatedHtml;
  }, false);

  document.getElementById('modal-duplicate-btn').addEventListener('click', () => {
    const original = runtimeCollection[activeMsgIndex];
    const cloned = {
      ...original,
      label: `${original.label} (Copy)`,
      hkMod: 'none',
      hkKey: ''
    };
    runtimeCollection.splice(activeMsgIndex + 1, 0, cloned);
    activeMsgIndex = activeMsgIndex + 1;
    populateMsgList();
    refreshMsgForm();
  });

  document.getElementById('modal-delete-btn').addEventListener('click', () => {
    runtimeCollection.splice(activeMsgIndex, 1);
    activeMsgIndex = Math.max(0, activeMsgIndex - 1);
    populateMsgList();
    refreshMsgForm();
  });
}

function populateLocList() {
  buildListDOM('custom-loc-list', runtimeLocations, activeLocIndex, 'customLocations', (idx) => {
    activeLocIndex = idx;
    populateLocList();
    refreshLocForm();
  }, () => {
    populateLocList();
    refreshLocForm();
  });
}

function refreshLocForm() {
  const container = document.getElementById('modal-loc-editor-fields');
  if (!container) return;
  if (runtimeLocations.length === 0) {
    container.innerHTML = `<div style="font-size:12px; color:#9ca3af; text-align:center; padding:20px;">No locations found.</div>`;
    return;
  }
  container.innerHTML = `
    <div style="margin-bottom: 12px;">
      <label>Location Label Name</label>
      <input type="text" id="l-field-lbl">
    </div>
    <div style="margin-bottom: 14px;">
      <label>Macro Replacement Value (Press Ctrl + B to bold)</label>
      <div id="l-field-cnt" class="rich-editor rich-editor-single" contenteditable="true" data-placeholder="e.g. 🍑 ATL AVOS- "></div>
    </div>
    <button type="button" id="modal-loc-delete-btn" style="background-color:#ef4444; color:white; border:none; padding:8px 14px; border-radius:6px; cursor:pointer;">🗑️ Delete Location</button>
  `;

  const locInput = document.getElementById('l-field-lbl');
  locInput.value = runtimeLocations[activeLocIndex].label || '';

  locInput.addEventListener('input', (e) => {
    const newName = e.target.value.trim();
    runtimeLocations[activeLocIndex].label = newName;
    const activeRow = document.querySelector('#custom-loc-list .selected-active');
    if (activeRow) renderSidebarRowContent(activeRow, runtimeLocations[activeLocIndex], activeLocIndex);
  });

  const locEditor = document.getElementById('l-field-cnt');
  locEditor.innerHTML = runtimeLocations[activeLocIndex].content || '';
  setupRichEditor(locEditor, (updatedHtml) => {
    runtimeLocations[activeLocIndex].content = updatedHtml;
  }, true);

  document.getElementById('modal-loc-delete-btn').addEventListener('click', () => {
    runtimeLocations.splice(activeLocIndex, 1);
    activeLocIndex = Math.max(0, activeLocIndex - 1);
    populateLocList();
    refreshLocForm();
  });
}

function populateDepotList() {
  buildListDOM('custom-depot-list', runtimeDepots, activeDepotIndex, 'customDepots', (idx) => {
    activeDepotIndex = idx;
    populateDepotList();
    refreshDepotForm();
  }, () => {
    populateDepotList();
    refreshDepotForm();
  });
}

function refreshDepotForm() {
  const container = document.getElementById('modal-depot-editor-fields');
  if (!container) return;
  if (runtimeDepots.length === 0) {
    container.innerHTML = `<div style="font-size:12px; color:#9ca3af; text-align:center; padding:20px;">No depots found. Click ➕ Add to create one.</div>`;
    return;
  }

  const item = runtimeDepots[activeDepotIndex];
  const coords = Array.isArray(item.coords) ? item.coords : ['', '', '', ''];

  container.innerHTML = `
    <div style="margin-bottom: 14px;">
      <label>Depot Name (Displayed in Green Above Copy Button)</label>
      <input type="text" id="d-field-name" placeholder="e.g. Toland Depot">
    </div>
    <div style="margin-bottom: 14px;">
      <label>Boundary Coordinates (4 Corners: Latitude, Longitude)</label>
      <div style="font-size: 11px; color: var(--text-secondary); margin-bottom: 8px;">Enter the 4 boundary corners in clockwise or counter-clockwise order.</div>
      <div style="display: flex; flex-direction: column; gap: 8px;">
        <input type="text" id="d-coord-0" placeholder="Corner 1 (e.g. 37.745067, -122.395189)">
        <input type="text" id="d-coord-1" placeholder="Corner 2 (e.g. 37.746008, -122.396938)">
        <input type="text" id="d-coord-2" placeholder="Corner 3 (e.g. 37.745228, -122.397589)">
        <input type="text" id="d-coord-3" placeholder="Corner 4 (e.g. 37.744293, -122.395919)">
      </div>
    </div>
    <button type="button" id="modal-depot-delete-btn" style="background-color:#ef4444; color:white; border:none; padding:8px 14px; border-radius:6px; cursor:pointer;">🗑️ Delete Depot</button>
  `;

  const nameInput = document.getElementById('d-field-name');
  nameInput.value = item.name || '';
  nameInput.addEventListener('input', (e) => {
    runtimeDepots[activeDepotIndex].name = e.target.van-bottom: 14px;">
      <label>Conditional Input Fields</label>
      <select id="m-field-misc">
        <option value="0" ${item.misc == "0" ? 'selected' : ''}>None (Copy Immediately)</option>
        <option value="1" ${item.misc == "1" ? 'selected' : ''}>Car Number Only</option>
        <option value="2" ${item.misc == "2" ? 'selected' : ''}>Car Number + Charge %</option>
        <option value="3" ${item.misc == "3" ? 'selected' : ''}>Car Number + Driver LDAP</option>
        <option value="4" ${item.misc == "4" ? 'selected' : ''}>Car Number + Driver LDAP + Charge %</option>
      </select>
    </div>
    <div style="margin-bottom: 14px;">
      <label>Template Content Text (Highlight & press Ctrl + B to bold)</label>
      <div style="font-size: 11px; color: var(--text-secondary); margin-bottom: 6px;">{geo} for Location, {car} for Car #, {ldap} for LDAP, {charge} for Charge %, {date} for Today's Date, {name} for Your Name</div>
      <div id="m-field-cnt" class="rich-editor rich-editor-area" contenteditable="true" data-placeholder="Enter message template..."></div>
    </div>
    <div style="display: flex; gap: 10px; margin-top: 8px;">
      <button type="button" id="modal-duplicate-btn" style="background-color: var(--bg-card); color: var(--text-primary); border: 1px solid var(--border-color); padding: 8px 14px; border-radius: 6px; cursor: pointer;">📋 Duplicate Message</button>
      <button type="button" id="modal-delete-btn" style="background-color:#ef4444; color:white; border:none; padding:8px 14px; border-radius:6px; cursor:pointer;">🗑️ Delete Message</button>
    </div>
  `;

  // Assign text input values safely via DOM properties (prevents double-quote HTML attribute breakage)
  const labelInput = document.getElementById('m-field-lbl');
  const hkKeyInput = document.getElementById('m-field-hkkey');
  labelInput.value = item.label || '';
  hkKeyInput.value = currentKey;

  // Helper to re-render the active row's title and status badges in the sidebar
  const syncActiveSidebarRow = () => {
    const activeRow = document.querySelector('#custom-msg-list .selected-active');
    if (activeRow) {
      renderSidebarRowContent(activeRow, runtimeCollection[activeMsgIndex], activeMsgIndex);
    }
  };

  // 1. Button Name listener
  labelInput.addEventListener('input', (e) => {
    runtimeCollection[activeMsgIndex].label = e.target.value.trim();
    syncActiveSidebarRow();
  });

  // 2. Category & Misc dropdown listeners
  const liveFields = { category: 'm-field-category', misc: 'm-field-misc' };
  Object.keys(liveFields).forEach(key => {
    document.getElementById(liveFields[key]).addEventListener('change', (e) => {
      runtimeCollection[activeMsgIndex][key] = e.target.value;
      if (key === 'category') {
        syncActiveSidebarRow();
      }
    });
  });

  // 3. Hotkey listeners & duplicate hotkey conflict check
  const hkModSelect = document.getElementById('m-field-hkmod');
  const clearHkBtn = document.getElementById('m-clear-hk-btn');
  const conflictBanner = document.getElementById('hk-conflict-warning');

  const checkHotkeyConflict = () => {
    const conflict = findDuplicateHotkeyMessage(
      runtimeCollection[activeMsgIndex].hkMod,
      runtimeCollection[activeMsgIndex].hkKey,
      activeMsgIndex
    );
    if (conflict && conflictBanner) {
      conflictBanner.textContent = `⚠️ Conflict: Already assigned to "${conflict.label}"`;
      conflictBanner.style.display = 'block';
    } else if (conflictBanner) {
      conflictBanner.style.display = 'none';
    }
  };

  checkHotkeyConflict();

  hkModSelect.addEventListener('change', (e) => {
    const mod = e.target.value;
    runtimeCollection[activeMsgIndex].hkMod = mod;
    if (mod === 'none') {
      runtimeCollection[activeMsgIndex].hkKey = '';
      hkKeyInput.value = '';
      hkKeyInput.disabled = true;
    } else {
      hkKeyInput.disabled = false;
      hkKeyInput.focus();
    }
    checkHotkeyConflict();
    syncActiveSidebarRow();
  });

  hkKeyInput.addEventListener('input', (e) => {
    const cleanKey = e.target.value.trim().toLowerCase();
    e.target.value = cleanKey;
    runtimeCollection[activeMsgIndex].hkKey = cleanKey;
    checkHotkeyConflict();
    syncActiveSidebarRow();
  });

  clearHkBtn.addEventListener('click', () => {
    runtimeCollection[activeMsgIndex].hkMod = 'none';
    runtimeCollection[activeMsgIndex].hkKey = '';
    hkModSelect.value = 'none';
    hkKeyInput.value = '';
    hkKeyInput.disabled = true;
    checkHotkeyConflict();
    syncActiveSidebarRow();
  });

  // 4. Pin to Popup Favorites toggle listener
  const pinToggleBtn = document.getElementById('m-toggle-pin');
  const pinStatusText = document.getElementById('pin-status-text');

  if (pinToggleBtn) {
    pinStatusText.style.color = item.pinned ? '#10b981' : '#9ca3af';
    pinToggleBtn.addEventListener('click', () => {
      const isNowPinned = pinToggleBtn.dataset.state !== '1';
      pinToggleBtn.dataset.state = isNowPinned ? '1' : '0';
      pinStatusText.textContent = isNowPinned ? 'Pinned' : 'Not Pinned';
      pinStatusText.style.color = isNowPinned ? '#10b981' : '#9ca3af';
      runtimeCollection[activeMsgIndex].pinned = isNowPinned;
      syncActiveSidebarRow();
    });
  }

  // 5. Geographic Panel Step toggle listener
  const geoToggleBtn = document.getElementById('m-toggle-geo');
  const switchStatusText = document.getElementById('switch-status-text');

  const updateToggleUI = (state) => {
    const isEnabled = state === "1";
    geoToggleBtn.dataset.state = isEnabled ? "1" : "0";
    switchStatusText.textContent = isEnabled ? "Enabled" : "Skipped";
    switchStatusText.style.color = isEnabled ? "#10b981" : "#9ca3af";
  };

  if (geoToggleBtn) {
    updateToggleUI(item.geo_on);
    geoToggleBtn.addEventListener('click', () => {
      const newState = geoToggleBtn.dataset.state === "1" ? "0" : "1";
      updateToggleUI(newState);
      runtimeCollection[activeMsgIndex].geo_on = newState;
    });
  }

  // 6. Visual Rich-Text Editor for Template Content
  const msgEditor = document.getElementById('m-field-cnt');
  msgEditor.innerHTML = (item.content || '').replace(/\n/g, '<br>');
  setupRichEditor(msgEditor, (updatedHtml) => {
    runtimeCollection[activeMsgIndex].content = updatedHtml;
  }, false);

  // 7. Duplicate & Delete action buttons
  document.getElementById('modal-duplicate-btn').addEventListener('click', () => {
    const original = runtimeCollection[activeMsgIndex];
    const cloned = {
      ...original,
      label: `${original.label} (Copy)`,
      hkMod: 'none',
      hkKey: ''
    };
    runtimeCollection.splice(activeMsgIndex + 1, 0, cloned);
    activeMsgIndex = activeMsgIndex + 1;
    populateMsgList();
    refreshMsgForm();
  });

  document.getElementById('modal-delete-btn').addEventListener('click', () => {
    runtimeCollection.splice(activeMsgIndex, 1);
    activeMsgIndex = Math.max(0, activeMsgIndex - 1);
    populateMsgList();
    refreshMsgForm();
  });
}

// --------------------------------------------------------
// LOCATIONS HUB
// --------------------------------------------------------
function populateLocList() {
  buildListDOM('custom-loc-list', runtimeLocations, activeLocIndex, 'customLocations', (idx) => {
    activeLocIndex = idx;
    populateLocList();
    refreshLocForm();
  }, () => {
    populateLocList();
    refreshLocForm();
  });
}

function refreshLocForm() {
  const container = document.getElementById('modal-loc-editor-fields');
  if (!container) return;
  if (runtimeLocations.length === 0) {
    container.innerHTML = `<div style="font-size:12px; color:#9ca3af; text-align:center; padding:20px;">No locations found.</div>`;
    return;
  }
  container.innerHTML = `
    <div style="margin-bottom: 12px;">
      <label>Location Label Name</label>
      <input type="text" id="l-field-lbl">
    </div>
    <div style="margin-bottom: 14px;">
      <label>Macro Replacement Value (Press Ctrl + B to bold)</label>
      <div id="l-field-cnt" class="rich-editor rich-editor-single" contenteditable="true" data-placeholder="e.g. 🍑 ATL AVOS- "></div>
    </div>
    <button type="button" id="modal-loc-delete-btn" style="background-color:#ef4444; color:white; border:none; padding:8px 14px; border-radius:6px; cursor:pointer;">🗑️ Delete Location</button>
  `;

  const locInput = document.getElementById('l-field-lbl');
  locInput.value = runtimeLocations[activeLocIndex].label || '';

  locInput.addEventListener('input', (e) => {
    const newName = e.target.value.trim();
    runtimeLocations[activeLocIndex].label = newName;
    const activeRow = document.querySelector('#custom-loc-list .selected-active');
    if (activeRow) renderSidebarRowContent(activeRow, runtimeLocations[activeLocIndex], activeLocIndex);
  });

  const locEditor = document.getElementById('l-field-cnt');
  locEditor.innerHTML = runtimeLocations[activeLocIndex].content || '';
  setupRichEditor(locEditor, (updatedHtml) => {
    runtimeLocations[activeLocIndex].content = updatedHtml;
  }, true);

  document.getElementById('modal-loc-delete-btn').addEventListener('click', () => {
    runtimeLocations.splice(activeLocIndex, 1);
    activeLocIndex = Math.max(0, activeLocIndex - 1);
    populateLocList();
    refreshLocForm();
  });
}

// ==========================================================================
// OPTIMIZED BACKUP & RESTORE PROCESSORS (settings.js)
// ==========================================================================
function triggerJSONDataExport() {
  const payload = {
    categories: runtimeCategories,
    messages: runtimeCollection,
    locations: runtimeLocations
  };

  const dataBlob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const downloadLink = document.createElement('a');

  downloadLink.href = URL.createObjectURL(dataBlob);
  downloadLink.download = 'message_manager_comprehensive_backup.json';
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
}

function processJSONDataUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const parsedData = JSON.parse(e.target.result);

      if (parsedData && Array.isArray(parsedData.messages) && Array.isArray(parsedData.categories)) {
        runtimeCategories = parsedData.categories;
        runtimeCollection = parsedData.messages;

        if (Array.isArray(parsedData.locations)) {
          runtimeLocations = parsedData.locations;
        }

        localStorage.setItem('customCategories', JSON.stringify(runtimeCategories));
        localStorage.setItem('customMessages', JSON.stringify(runtimeCollection));
        localStorage.setItem('customLocations', JSON.stringify(runtimeLocations));

        activeCatIndex = 0;
        activeMsgIndex = 0;
        activeLocIndex = 0;

        populateCatList();
        populateMsgList();
        populateLocList();
        refreshMsgForm();

        alert('📦 System database package updated and parsed successfully!');
      } else {
        alert('Invalid schema profile structure. Make sure your file contains both "categories" and "messages" arrays.');
      }
    } catch (err) {
      console.error('Import processor exception encountered:', err);
      alert('Failed to process text tracking file format. Check syntax formatting and retry.');
    }
  };
  reader.readAsText(file);
}

function processJSONDataMerge(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const parsedData = JSON.parse(e.target.result);

      if (!parsedData || (!Array.isArray(parsedData.messages) && !Array.isArray(parsedData.categories) && !Array.isArray(parsedData.locations))) {
        alert('Invalid schema structure. JSON must contain "categories", "messages", or "locations" arrays.');
        return;
      }

      // 1. Pre-scan for any duplicate labels/IDs across categories, messages, and locations
      let duplicateCount = 0;

      if (Array.isArray(parsedData.categories)) {
        parsedData.categories.forEach(incomingCat => {
          const exists = runtimeCategories.some(
            c => c.id === incomingCat.id || (c.label && incomingCat.label && c.label.toLowerCase() === incomingCat.label.toLowerCase())
          );
          if (exists) duplicateCount++;
        });
      }

      if (Array.isArray(parsedData.messages)) {
        parsedData.messages.forEach(incomingMsg => {
          const exists = runtimeCollection.some(
            m => m.label && incomingMsg.label && m.label.toLowerCase() === incomingMsg.label.toLowerCase()
          );
          if (exists) duplicateCount++;
        });
      }

      if (Array.isArray(parsedData.locations)) {
        parsedData.locations.forEach(incomingLoc => {
          const exists = runtimeLocations.some(
            l => l.label && incomingLoc.label && l.label.toLowerCase() === incomingLoc.label.toLowerCase()
          );
          if (exists) duplicateCount++;
        });
      }

      // 2. Ask the user how to handle duplicates if any were detected
      let overwriteDuplicates = false;
      if (duplicateCount > 0) {
        overwriteDuplicates = confirm(
          `Found ${duplicateCount} matching item(s) that already exist in your settings.\n\n` +
          `• Click OK to OVERWRITE existing items with the imported ones.\n` +
          `• Click Cancel to SKIP duplicates and only add brand-new items.`
        );
      }

      let addedCount = { cats: 0, msgs: 0, locs: 0 };
      let updatedCount = { cats: 0, msgs: 0, locs: 0 };
      let skippedCount = 0;

      // 3. Merge Categories
      if (Array.isArray(parsedData.categories)) {
        parsedData.categories.forEach(incomingCat => {
          const existingIdx = runtimeCategories.findIndex(
            c => c.id === incomingCat.id || (c.label && incomingCat.label && c.label.toLowerCase() === incomingCat.label.toLowerCase())
          );
          if (existingIdx !== -1) {
            if (overwriteDuplicates) {
              runtimeCategories[existingIdx] = { ...runtimeCategories[existingIdx], ...incomingCat };
              updatedCount.cats++;
            } else {
              skippedCount++;
            }
          } else {
            runtimeCategories.push(incomingCat);
            addedCount.cats++;
          }
        });
      }

      // 4. Merge Messages
      if (Array.isArray(parsedData.messages)) {
        parsedData.messages.forEach(incomingMsg => {
          const existingIdx = runtimeCollection.findIndex(
            m => m.label && incomingMsg.label && m.label.toLowerCase() === incomingMsg.label.toLowerCase()
          );
          if (existingIdx !== -1) {
            if (overwriteDuplicates) {
              runtimeCollection[existingIdx] = { ...runtimeCollection[existingIdx], ...incomingMsg };
              updatedCount.msgs++;
            } else {
              skippedCount++;
            }
          } else {
            runtimeCollection.push(incomingMsg);
            addedCount.msgs++;
          }
        });
      }

      // 5. Merge Locations
      if (Array.isArray(parsedData.locations)) {
        parsedData.locations.forEach(incomingLoc => {
          const existingIdx = runtimeLocations.findIndex(
            l => l.label && incomingLoc.label && l.label.toLowerCase() === incomingLoc.label.toLowerCase()
          );
          if (existingIdx !== -1) {
            if (overwriteDuplicates) {
              runtimeLocations[existingIdx] = { ...runtimeLocations[existingIdx], ...incomingLoc };
              updatedCount.locs++;
            } else {
              skippedCount++;
            }
          } else {
            runtimeLocations.push(incomingLoc);
            addedCount.locs++;
          }
        });
      }

      // Persist merged data to localStorage
      localStorage.setItem('customCategories', JSON.stringify(runtimeCategories));
      localStorage.setItem('customMessages', JSON.stringify(runtimeCollection));
      localStorage.setItem('customLocations', JSON.stringify(runtimeLocations));

      // Refresh UI lists & active forms
      populateCatList();
      populateMsgList();
      populateLocList();
      refreshCatForm();
      refreshMsgForm();
      refreshLocForm();

      alert(
        `🔀 Merge complete!\n` +
        `• Added: ${addedCount.cats} categories, ${addedCount.msgs} messages, ${addedCount.locs} locations\n` +
        `• Updated: ${updatedCount.cats} categories, ${updatedCount.msgs} messages, ${updatedCount.locs} locations\n` +
        `• Skipped: ${skippedCount} duplicate(s)`
      );
    } catch (err) {
      console.error('Merge processor exception encountered:', err);
      alert('Failed to parse JSON file. Check syntax formatting and retry.');
    } finally {
      event.target.value = '';
    }
  };
  reader.readAsText(file);
}

// --------------------------------------------------------
// PROCESSORS & LIFECYCLE
// --------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const hardcodedDefaults = [
    { id: "cat-onr", label: "ONR" },
    { id: "cat-mc", label: "Mission Control Alerts" },
    { id: "cat-gc", label: "Ground Control" },
    { id: "cat-misc", label: "Miscellaneous" }
  ];

  const storedCats = localStorage.getItem('customCategories');
  runtimeCategories = storedCats ? JSON.parse(storedCats) : [...hardcodedDefaults];
  if (runtimeCategories.length === 0) runtimeCategories = [...hardcodedDefaults];

  runtimeCollection = localStorage.getItem('customMessages') ? JSON.parse(localStorage.getItem('customMessages')) : [...messages];
  runtimeLocations = localStorage.getItem('customLocations') ? JSON.parse(localStorage.getItem('customLocations')) : [...locations];

  const tabs = {
    cats: { btn: document.getElementById('tab-btn-cats'), panel: document.getElementById('settings-panel-cats'), form: 'modal-cat-editor-fields', init: () => { populateCatList(); refreshCatForm(); } },
    msgs: { btn: document.getElementById('tab-btn-msgs'), panel: document.getElementById('settings-panel-msgs'), form: 'modal-editor-fields', init: () => { populateMsgList(); refreshMsgForm(); } },
    locs: { btn: document.getElementById('tab-btn-locs'), panel: document.getElementById('settings-panel-locs'), form: 'modal-loc-editor-fields', init: () => { populateLocList(); refreshLocForm(); } }
  };

  Object.keys(tabs).forEach(key => {
    const current = tabs[key];
    if (!current.btn) return;
    current.btn.addEventListener('click', () => {
      Object.keys(tabs).forEach(k => {
        tabs[k].btn.style.background = 'transparent'; tabs[k].btn.style.color = '#9ca3af';
        tabs[k].panel.style.display = 'none';
        const form = document.getElementById(tabs[k].form);
        if (form) form.style.display = 'none';
      });
      current.btn.style.background = '#4f46e5'; current.btn.style.color = 'white';
      current.panel.style.display = 'flex';
      const formActive = document.getElementById(current.form);
      if (formActive) formActive.style.display = 'block';
      current.init();
    });
  });

  const picker = document.getElementById('hidden-file-picker');
  const mergePicker = document.getElementById('hidden-merge-picker');
  const exportBtn = document.getElementById('export-json-btn');
  const importBtn = document.getElementById('import-json-btn');
  const mergeBtn = document.getElementById('merge-json-btn');

  if (exportBtn) exportBtn.addEventListener('click', triggerJSONDataExport);
  if (importBtn && picker) {
    importBtn.addEventListener('click', () => picker.click());
    picker.addEventListener('change', processJSONDataUpload);
  }
  if (mergeBtn && mergePicker) {
    mergeBtn.addEventListener('click', () => mergePicker.click());
    mergePicker.addEventListener('change', processJSONDataMerge);
  }


  document.getElementById('modal-cat-create-btn').addEventListener('click', () => {
    runtimeCategories.push({ id: 'cat-' + Date.now(), label: 'New Category' });
    activeCatIndex = runtimeCategories.length - 1;
    populateCatList(); refreshCatForm();
  });

  document.getElementById('modal-create-btn').addEventListener('click', () => {
    runtimeCollection.push({
      label: 'New Template',
      category: 'cat-mc',
      misc: '0',
      geo_on: '0',
      content: '',
      hkMod: 'none',
      hkKey: ''
    });
    activeMsgIndex = runtimeCollection.length - 1;
    populateMsgList(); refreshMsgForm();
  });

  document.getElementById('modal-loc-create-btn').addEventListener('click', () => {
    runtimeLocations.push({ label: 'New Location', content: '' });
    activeLocIndex = runtimeLocations.length - 1;
    populateLocList(); refreshLocForm();
  });

  document.getElementById('modal-save-btn').addEventListener('click', () => {
    localStorage.setItem('customCategories', JSON.stringify(runtimeCategories));
    localStorage.setItem('customMessages', JSON.stringify(runtimeCollection));
    localStorage.setItem('customLocations', JSON.stringify(runtimeLocations));
    window.close();
  });

  const resetDefaultsBtn = document.getElementById('reset-defaults-btn');
  if (resetDefaultsBtn) {
    resetDefaultsBtn.addEventListener('click', () => {
      const confirmed = confirm(
        'Reset all categories, messages, and locations back to the built-in defaults?\n\n' +
        'Any custom templates or edits that have not been exported will be lost.'
      );
      if (!confirmed) return;

      localStorage.removeItem('customCategories');
      localStorage.removeItem('customMessages');
      localStorage.removeItem('customLocations');

      runtimeCategories = [...hardcodedDefaults];
      runtimeCollection = JSON.parse(JSON.stringify(messages));
      runtimeLocations = JSON.parse(JSON.stringify(locations));

      activeCatIndex = 0;
      activeMsgIndex = 0;
      activeLocIndex = 0;

      populateCatList();
      populateMsgList();
      populateLocList();
      refreshCatForm();
      refreshMsgForm();
      refreshLocForm();

      alert('✅ Restored to factory defaults!');
    });
  }


  document.getElementById('modal-cancel-btn').addEventListener('click', () => window.close());

  populateMsgList(); refreshMsgForm();
});
