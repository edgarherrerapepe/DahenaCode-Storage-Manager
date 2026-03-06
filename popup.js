(() => {
  'use strict';

  const STORAGE_TYPES = {
    local: {
      label: 'LocalStorage',
      area: 'local',
    },
    session: {
      label: 'SessionStorage',
      area: 'session',
    },
  };

  const state = {
    active: 'local',
    data: {
      local: [],
      session: [],
    },
    filter: '',
  };

  const $ = (id) => {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing element: ${id}`);
    return el;
  };

  const setStatus = (msg) => {
    $('status').textContent = msg || '';
  };

  let toastTimeout = null;
  const showToast = (msg, type = 'success') => {
    const toast = $('toast');
    toast.textContent = msg;
    toast.className = `toast ${type}`;
    
    if (toastTimeout) clearTimeout(toastTimeout);
    
    toastTimeout = setTimeout(() => {
      toast.classList.add('hidden');
    }, 3000);
  };

  const setTab = (next) => {
    state.active = next;

    const tabLocal = $('tab-local');
    const tabSession = $('tab-session');
    const panelLocal = $('panel-local');
    const panelSession = $('panel-session');

    const isLocal = next === 'local';

    tabLocal.classList.toggle('active', isLocal);
    tabSession.classList.toggle('active', !isLocal);

    tabLocal.setAttribute('aria-selected', String(isLocal));
    tabSession.setAttribute('aria-selected', String(!isLocal));

    panelLocal.classList.toggle('hidden', !isLocal);
    panelSession.classList.toggle('hidden', isLocal);

    renderActive();
  };

  const escapeForCell = (value) => {
    if (value === null || value === undefined) return '';
    return String(value);
  };

  const getActiveRows = () => {
    const rows = state.data[state.active] || [];
    const q = state.filter.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const k = (r.key || '').toLowerCase();
      const v = (r.value || '').toLowerCase();
      return k.includes(q) || v.includes(q);
    });
  };

  const renderTable = (type) => {
    const tbody = $(type === 'local' ? 'tbody-local' : 'tbody-session');
    while (tbody.firstChild) tbody.removeChild(tbody.firstChild);

    const rows = type === state.active ? getActiveRows() : (state.data[type] || []);

    for (const row of rows) {
      const tr = document.createElement('tr');

      const tdKey = document.createElement('td');
      tdKey.textContent = escapeForCell(row.key);

      const tdVal = document.createElement('td');
      tdVal.textContent = escapeForCell(row.value);

      tr.appendChild(tdKey);
      tr.appendChild(tdVal);
      tbody.appendChild(tr);
    }
  };

  const renderSummary = (type) => {
    const rows = state.data[type] || [];
    const summary = $(type === 'local' ? 'summary-local' : 'summary-session');
    const btnCopy = $(type === 'local' ? 'btn-copy-local' : 'btn-copy-session');
    const btnClear = $(type === 'local' ? 'btn-clear-local' : 'btn-clear-session');

    if (!rows.length) {
      summary.textContent = 'Sin datos cargados.';
      btnCopy.disabled = true;
      btnClear.disabled = true;
      return;
    }

    summary.textContent = `Keys: ${rows.length}`;
    btnCopy.disabled = false;
    btnClear.disabled = false;
  };

  const renderActive = () => {
    renderTable(state.active);
    renderSummary(state.active);
  };

  const withActiveTab = async () => {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const tab = tabs && tabs[0];
    if (!tab || typeof tab.id !== 'number') {
      throw new Error('No se pudo detectar la pestaña activa.');
    }
    return tab;
  };

  const execInTab = async (fn, args = []) => {
    const tab = await withActiveTab();

    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: fn,
      args,
      world: 'MAIN',
    });

    return result;
  };

  const readStorageInPage = (area) => {
    const store = area === 'session' ? window.sessionStorage : window.localStorage;
    const out = [];
    for (let i = 0; i < store.length; i += 1) {
      const key = store.key(i);
      if (key === null) continue;
      out.push({ key, value: store.getItem(key) });
    }
    out.sort((a, b) => a.key.localeCompare(b.key));
    return out;
  };

  const writeStorageInPage = (area, entries) => {
    const store = area === 'session' ? window.sessionStorage : window.localStorage;

    if (!Array.isArray(entries)) {
      throw new Error('Formato inválido: se esperaba un arreglo de {key, value}.');
    }

    for (const item of entries) {
      if (!item || typeof item.key !== 'string') {
        throw new Error('Formato inválido: key debe ser string.');
      }
      const v = item.value === undefined ? null : item.value;
      store.setItem(item.key, v === null ? 'null' : String(v));
    }

    return true;
  };

  const clearStorageInPage = (area) => {
    const store = area === 'session' ? window.sessionStorage : window.localStorage;
    store.clear();
    return true;
  };

  const toJSON = (rows) => {
    // Mantener formato estable y legible
    return JSON.stringify(rows, null, 2);
  };

  const parseClipboardJSON = (text) => {
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error('El portapapeles no contiene JSON válido.');
    }

    if (!Array.isArray(parsed)) {
      throw new Error('Formato inválido: se esperaba un arreglo JSON.');
    }

    const normalized = parsed
      .map((x) => {
        if (!x) return null;
        const key = typeof x.key === 'string' ? x.key : null;
        if (!key) return null;
        const value = x.value === undefined ? null : String(x.value);
        return { key, value };
      })
      .filter(Boolean);

    normalized.sort((a, b) => a.key.localeCompare(b.key));
    return normalized;
  };

  const load = async (type) => {
    const cfg = STORAGE_TYPES[type];
    setStatus(`Leyendo ${cfg.label}...`);
    const rows = await execInTab(readStorageInPage, [cfg.area]);
    state.data[type] = Array.isArray(rows) ? rows : [];

    if (type === state.active) {
      renderActive();
    } else {
      renderTable(type);
      renderSummary(type);
    }

    setStatus(`${cfg.label} cargado.`);
  };

  const loadActive = async () => load(state.active);

  const copyJSON = async (type) => {
    const rows = state.data[type] || [];
    if (!rows.length) return;

    const json = toJSON(rows);
    await navigator.clipboard.writeText(json);
    showToast(`✓ ${rows.length} keys copiadas al portapapeles`, 'success');
    setStatus('');
  };

  const applyPastedData = async (type, text) => {
    const cfg = STORAGE_TYPES[type];
    
    let entries;
    try {
      entries = parseClipboardJSON(text);
    } catch (err) {
      showToast(err?.message || 'JSON inválido', 'error');
      setStatus('');
      return;
    }

    setStatus(`Aplicando ${entries.length} keys...`);
    
    try {
      await execInTab(writeStorageInPage, [cfg.area, entries]);
      await load(type);
      showToast(`✓ ${entries.length} keys aplicadas en ${cfg.label}`, 'success');
      setStatus('');
    } catch (err) {
      showToast(err?.message || 'Error al aplicar', 'error');
      setStatus('');
    }
  };

  const pasteJSON = async (type) => {
    setStatus('Leyendo portapapeles...');
    
    try {
      const text = await navigator.clipboard.readText();
      await applyPastedData(type, text);
    } catch (err) {
      showToast('No se pudo leer el portapapeles. Asegúrate de haber copiado el JSON.', 'error');
      setStatus('');
    }
  };

  const clearStorage = async (type) => {
    const cfg = STORAGE_TYPES[type];
    const rows = state.data[type] || [];
    
    if (!rows.length) return;

    const confirmed = confirm(
      `⚠️ ¿Estás seguro de que deseas eliminar TODAS las ${rows.length} keys de ${cfg.label}?\n\nEsta acción no se puede deshacer.`
    );

    if (!confirmed) {
      setStatus('Limpieza cancelada.');
      return;
    }

    setStatus(`Limpiando ${cfg.label}...`);
    await execInTab(clearStorageInPage, [cfg.area]);

    await load(type);
    setStatus(`${cfg.label} limpiado completamente.`);
  };

  const wireTab = () => {
    $('tab-local').addEventListener('click', () => setTab('local'));
    $('tab-session').addEventListener('click', () => setTab('session'));
  };

  const wireActions = () => {
    $('btn-refresh').addEventListener('click', async () => {
      try {
        await loadActive();
      } catch (e) {
        setStatus(e?.message || 'Error al cargar.');
      }
    });

    $('filter').addEventListener('input', (e) => {
      state.filter = e.target.value || '';
      renderTable(state.active);
    });

    $('btn-copy-local').addEventListener('click', async () => {
      try {
        await copyJSON('local');
      } catch (e) {
        setStatus(e?.message || 'Error al copiar.');
      }
    });

    $('btn-copy-session').addEventListener('click', async () => {
      try {
        await copyJSON('session');
      } catch (e) {
        setStatus(e?.message || 'Error al copiar.');
      }
    });

    $('btn-paste-local').addEventListener('click', async () => {
      try {
        await pasteJSON('local');
      } catch (e) {
        showToast(e?.message || 'Error al pegar', 'error');
        setStatus('');
      }
    });

    $('btn-paste-session').addEventListener('click', async () => {
      try {
        await pasteJSON('session');
      } catch (e) {
        showToast(e?.message || 'Error al pegar', 'error');
        setStatus('');
      }
    });

    $('btn-clear-local').addEventListener('click', async () => {
      try {
        await clearStorage('local');
      } catch (e) {
        setStatus(e?.message || 'Error al limpiar.');
      }
    });

    $('btn-clear-session').addEventListener('click', async () => {
      try {
        await clearStorage('session');
      } catch (e) {
        setStatus(e?.message || 'Error al limpiar.');
      }
    });
  };

  const init = async () => {
    wireTab();
    wireActions();

    try {
      await load('local');
      await load('session');
    } catch (e) {
      setStatus(e?.message || 'No se pudo leer storage.');
    }

    renderTable('local');
    renderSummary('local');
    renderTable('session');
    renderSummary('session');

    setTab('local');
  };

  document.addEventListener('DOMContentLoaded', init);
})();
