/* 本地持久化與跨裝置同步層：localStorage + IndexedDB + 跨裝置同步碼 + 選配 GitHub Gist 免費雲端同步 */
window.AkamiStorage = (() => {
  const STATE_KEY = 'akami_jlpt_state_v1';
  const CLOUD_KEY = 'akami_jlpt_cloud_cfg_v1';
  const DB_NAME = 'akami_jlpt_idb';
  const DB_VERSION = 1;
  const VOCAB_STORE = 'imported_vocab';

  const DEFAULT_STATE = {
    theme: 'dark',
    showFurigana: true,
    kanaOnly: false,      // 關閉漢字模式（純平假名＋片假名，存於本機快取）
    autoSpeak: true,
    speechRate: 0.95,
    levelFilter: 'N1-N3',
    cards: {},            // key: `v:<id>` or `g:<id>`
    episodeProgress: {},  // epId -> { sceneIndex, completed, bestRecall }
    customEpisodes: [],   // 使用者匯入的新短劇 JSON
    daily: {},            // YYYY-MM-DD -> { reviews, seconds, dramas }
    streak: { count: 0, lastDate: '' },
    importedStats: { total: 0, byLevel: {} },
    goal: {
      baselineHours: 1050, // 預設已考過 N2 的漢字圈起點（48%）
      targetHours: 2200,   // 大終點：熟記 N1-N5 + 靈活閱讀 + 靈活運用 + 自由說寫
      dailyMin: 60,        // 每日目標分鐘
      extraMinutes: 0      // 手動記錄的日常閱讀／聽力／說寫分鐘
    },
    notes: [],             // 隨手記筆記（同步至本機、同步碼與 GitHub Gist 雲端）
    aiEpisodeCache: {},    // AI 導演重寫的專屬萬詞連貫劇本快取（epId -> episode）
    updatedAt: 0
  };

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function normalizeState(parsed) {
    const base = cloneDefault();
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      ...base,
      ...parsed,
      streak: { ...base.streak, ...(parsed.streak || {}) },
      importedStats: { ...base.importedStats, ...(parsed.importedStats || {}) },
      goal: { ...base.goal, ...(parsed.goal || {}) }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return cloneDefault();
      return normalizeState(JSON.parse(raw));
    } catch {
      return cloneDefault();
    }
  }

  function saveState(state) {
    try {
      state.updatedAt = Date.now();
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('localStorage 寫入失敗:', e);
    }
  }

  function bumpDaily(state, { reviews = 0, seconds = 0, dramas = 0 }) {
    const today = todayStr();
    if (!state.daily[today]) state.daily[today] = { reviews: 0, seconds: 0, dramas: 0 };
    state.daily[today].reviews += reviews;
    state.daily[today].seconds += seconds;
    state.daily[today].dramas += dramas;

    if (state.streak.lastDate !== today) {
      const yesterday = new Date(Date.now() - 86400000);
      const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
      state.streak.count = state.streak.lastDate === yStr ? state.streak.count + 1 : 1;
      state.streak.lastDate = today;
    }
  }

  /* === 跨裝置同步碼（Base64 UTF-8，零伺服器即可手機 ↔ 電腦 1 秒同步）=== */
  function exportSyncCode(state) {
    const payload = JSON.stringify(state);
    const bytes = new TextEncoder().encode(payload);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return 'AKAMI1:' + btoa(bin);
  }

  function importSyncCode(code) {
    const trimmed = String(code || '').trim();
    if (!trimmed) throw new Error('請貼上同步碼或 JSON 備份內容');
    if (trimmed.startsWith('{')) {
      return normalizeState(JSON.parse(trimmed));
    }
    const raw = trimmed.startsWith('AKAMI1:') ? trimmed.slice(7) : trimmed;
    const bin = atob(raw);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const jsonStr = new TextDecoder().decode(bytes);
    return normalizeState(JSON.parse(jsonStr));
  }

  /* === 選配：免費 GitHub Gist 雲端同步（Token 僅存於本機裝置，零後端伺服器）=== */
  function loadCloudConfig() {
    try {
      const raw = localStorage.getItem(CLOUD_KEY);
      return raw ? JSON.parse(raw) : { token: '', gistId: '', lastSync: '' };
    } catch {
      return { token: '', gistId: '', lastSync: '' };
    }
  }

  function saveCloudConfig(cfg) {
    try {
      localStorage.setItem(CLOUD_KEY, JSON.stringify(cfg));
    } catch {}
  }

  async function pushToGist(state, token, gistId) {
    const cleanToken = String(token || '').trim();
    if (!cleanToken) throw new Error('請先填入具有 gist 權限的 GitHub Token');
    const headers = {
      'Authorization': `Bearer ${cleanToken}`,
      'Accept': 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };
    const body = {
      description: '紅果日劇記憶劇場 — 跨裝置學習進度同步檔（自動建立，請勿手動刪除）',
      public: false,
      files: {
        'akami-jlpt-progress.json': {
          content: JSON.stringify(state, null, 2)
        }
      }
    };
    const url = gistId
      ? `https://api.github.com/gists/${encodeURIComponent(gistId.trim())}`
      : 'https://api.github.com/gists';
    const method = gistId ? 'PATCH' : 'POST';
    const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => '');
      throw new Error(`GitHub Gist 上傳失敗 (HTTP ${res.status}) ${errTxt.slice(0, 80)}`);
    }
    const data = await res.json();
    const nextCfg = { token: cleanToken, gistId: data.id, lastSync: new Date().toLocaleString('zh-TW') };
    saveCloudConfig(nextCfg);
    return nextCfg;
  }

  async function pullFromGist(token, gistId) {
    const cleanToken = String(token || '').trim();
    const cleanId = String(gistId || '').trim();
    if (!cleanToken || !cleanId) throw new Error('請填入 GitHub Token 與 Gist ID');
    const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(cleanId)}`, {
      headers: {
        'Authorization': `Bearer ${cleanToken}`,
        'Accept': 'application/vnd.github+json'
      }
    });
    if (!res.ok) throw new Error(`GitHub Gist 讀取失敗 (HTTP ${res.status})`);
    const data = await res.json();
    const file = data.files && data.files['akami-jlpt-progress.json'];
    if (!file || !file.content) throw new Error('此 Gist 中找不到 akami-jlpt-progress.json');
    const restored = normalizeState(JSON.parse(file.content));
    const nextCfg = { token: cleanToken, gistId: cleanId, lastSync: new Date().toLocaleString('zh-TW') };
    saveCloudConfig(nextCfg);
    return { state: restored, cfg: nextCfg };
  }

  /* === IndexedDB（大量匯入 wynick27 萬詞 CSV ＋ 按 Tag 分批載入 GitHub 劇包快取）=== */
  const PACK_STORE = 'story_packs';

  function openDB() {
    return new Promise((resolve) => {
      let settled = false;
      const done = (val) => { if (!settled) { settled = true; resolve(val); } };
      setTimeout(() => done(null), 1500);
      try {
        if (!window.indexedDB) return done(null);
        const req = indexedDB.open(DB_NAME, 2);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(VOCAB_STORE)) {
            const store = db.createObjectStore(VOCAB_STORE, { keyPath: 'id' });
            store.createIndex('level', 'level', { unique: false });
          }
          if (!db.objectStoreNames.contains(PACK_STORE)) {
            db.createObjectStore(PACK_STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => done(req.result);
        req.onerror = () => done(null);
        req.onblocked = () => done(null);
      } catch {
        done(null);
      }
    });
  }

  let memImported = [];
  let memPacks = new Map();

  async function saveStoryPack(pack) {
    if (!pack || !pack.id) return;
    memPacks.set(pack.id, pack);
    const db = await openDB();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(PACK_STORE, 'readwrite');
        tx.objectStore(PACK_STORE).put(pack);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  async function getStoryPacks() {
    const db = await openDB();
    if (!db) return Array.from(memPacks.values());
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(PACK_STORE, 'readonly');
        const req = tx.objectStore(PACK_STORE).getAll();
        req.onsuccess = () => {
          const rows = req.result || [];
          rows.forEach((p) => memPacks.set(p.id, p));
          resolve(rows);
        };
        req.onerror = () => resolve(Array.from(memPacks.values()));
      } catch {
        resolve(Array.from(memPacks.values()));
      }
    });
  }

  async function deleteStoryPack(packId) {
    memPacks.delete(packId);
    const db = await openDB();
    if (!db) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(PACK_STORE, 'readwrite');
        tx.objectStore(PACK_STORE).delete(packId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  async function saveImportedVocab(items) {
    const db = await openDB();
    if (!db) {
      const map = new Map(memImported.map((x) => [x.id, x]));
      for (const item of items) map.set(item.id, item);
      memImported = Array.from(map.values());
      return items.length;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(VOCAB_STORE, 'readwrite');
      const store = tx.objectStore(VOCAB_STORE);
      for (const item of items) store.put(item);
      tx.oncomplete = () => resolve(items.length);
      tx.onerror = () => reject(tx.error);
    });
  }

  const GEMINI_KEY = 'akami_jlpt_gemini_key_v1';

  function loadGeminiKey() {
    try { return localStorage.getItem(GEMINI_KEY) || ''; } catch { return ''; }
  }

  function saveGeminiKey(key) {
    try { localStorage.setItem(GEMINI_KEY, String(key || '').trim()); } catch {}
  }

  async function getImportedVocab(level = 'ALL', limit = 0) {
    const db = await openDB();
    const filterAndSort = (rows) => {
      let out = rows;
      if (level === 'N1-N3') out = out.filter((r) => ['N1', 'N2', 'N3'].includes(r.level));
      else if (level && level !== 'ALL' && level !== 'KEIGO' && level !== 'NOTES') out = out.filter((r) => r.level === level);
      out.sort((a, b) => (a.orderIdx || 0) - (b.orderIdx || 0));
      if (limit && limit > 0 && out.length > limit) {
        return out.slice().sort(() => Math.random() - 0.5).slice(0, limit);
      }
      return out;
    };
    if (!db) {
      return filterAndSort([...memImported]);
    }
    return new Promise((resolve) => {
      const tx = db.transaction(VOCAB_STORE, 'readonly');
      const store = tx.objectStore(VOCAB_STORE);
      const req = (level && level !== 'ALL' && level !== 'N1-N3' && level !== 'KEIGO' && level !== 'NOTES')
        ? store.index('level').getAll(level)
        : store.getAll();
      req.onsuccess = () => resolve(filterAndSort(req.result || []));
      req.onerror = () => resolve([]);
    });
  }

  async function clearImportedVocab() {
    memImported = [];
    const db = await openDB();
    if (!db) return;
    return new Promise((resolve) => {
      const tx = db.transaction(VOCAB_STORE, 'readwrite');
      tx.objectStore(VOCAB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  return {
    DEFAULT_STATE,
    todayStr,
    normalizeState,
    loadState,
    saveState,
    bumpDaily,
    exportSyncCode,
    importSyncCode,
    loadCloudConfig,
    saveCloudConfig,
    pushToGist,
    pullFromGist,
    loadGeminiKey,
    saveGeminiKey,
    saveStoryPack,
    getStoryPacks,
    deleteStoryPack,
    saveImportedVocab,
    getImportedVocab,
    clearImportedVocab
  };
})();

