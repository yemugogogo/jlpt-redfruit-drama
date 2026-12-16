/* 紅果日劇記憶劇場 — 主程式控制器 */
(() => {
  const FSRS = window.AkamiFSRS;
  const Store = window.AkamiStorage;
  const Speech = window.AkamiSpeech;
  const CSV = window.AkamiCSV;
  const Kana = window.AkamiKana;
  const PackLoader = window.AkamiPackLoader;
  const DramaEngine = window.AkamiDramaEngine;

  let state = Store.loadState();
  let activeTab = 'drama'; // 'drama' | 'blitz' | 'forge' | 'studio'
  let dramaFilter = state.levelFilter || 'N1-N3';
  let dramaSearch = '';
  let blitzFilter = 'N1-N3';
  let dramaMode = 'flagship'; // 'flagship' | 'director'
  let selectedPackTag = 'ALL'; // 'ALL' | 'magic_world' | 'narnia' | 'duke_romance' | 'ancient_myth' | 'FULL_BANK'
  let loadingPackId = '';
  let loadingVocabLevel = '';
  let selectedGrammarLevel = 'N1';
  let vocabVolPage = {}; // { N1: 0, N2: 0, ... }
  let directorCategory = 'dogblood'; // 'dogblood' | 'folklore' | 'magic_world' | 'narnia' | 'custom'
  let directorBlueprintId = 'bp_villainess';
  let directorCustomTitle = '';
  let directorCustomSynopsis = '';
  let directorGenre = 'romance';
  let directorLevel = 'N2';
  let directorSceneCount = 20; // 20 | 10 | 12 | 6
  let directorContinueEpId = '';
  let directorPreferUncovered = true;
  let directorMatchedCache = null; // { key, vocab, grammar }
  let directorGenerating = false;
  let peekKanjiThisScene = false; // 純假名模式下暫時偷看本幕漢字
  let peekZhThisScene = false; // 隱藏中文模式下暫時偷看本幕台詞情境翻譯
  let oneClickLoading = null; // null | { step, total, status }
  let grammarSearch = '';
  let grammarLevelFilter = 'N1-N3';

  // 進行中的劇場狀態
  let dramaRun = null;
  // 進行中的閃擊狀態
  let blitzRun = null;
  // 進行中的構文鍊金台狀態
  let forgeRun = null;
  let importedCache = [];
  // 懸浮隨手記抽屜狀態
  let memoOpen = false;
  let memoView = 'write'; // 'write' | 'list'
  let memoFilter = 'pending'; // 'pending' | 'resolved' | 'all'
  let memoTag = '待查疑問';

  const $ = (sel, root = document) => root.querySelector(sel);

  function getGrammarBank() {
    return window.AKAMI_GRAMMAR_BANK || [];
  }

  function getSceneSlotOrder(s) {
    if (s && Array.isArray(s.slotOrder) && s.slotOrder.length >= 1) {
      return s.slotOrder;
    }
    if (s && s.vocab2) {
      return ['vocab', 'vocab2', 'grammar'];
    }
    return s && s.swapOrder ? ['grammar', 'vocab'] : ['vocab', 'grammar'];
  }

  function getSceneSegments(s) {
    const order = getSceneSlotOrder(s);
    if (s && Array.isArray(s.segments) && s.segments.length === order.length + 1) {
      return s.segments;
    }
    return [s?.before || '', s?.mid || '', s?.after || ''];
  }

  function getSceneTarget(s, track) {
    if (track === 'vocab') return s.vocab;
    if (track === 'vocab2') return s.vocab2;
    return s.grammar;
  }

  async function runOneClickFullLoad() {
    if (oneClickLoading) return;
    oneClickLoading = { step: 0, total: 5, status: '正在連線抓取 N1–N5 完整 6,731 單字庫...' };
    render();
    try {
      const result = await CSV.fetchAllWynickCSVs((prog) => {
        oneClickLoading = prog;
        const msgEl = $('#oneclick-status-msg');
        if (msgEl) msgEl.textContent = `(${prog.step}/${prog.total}) ${prog.status}`;
      });
      await Store.saveImportedVocab(result.items);
      importedCache = result.items;
      state.importedStats = { total: result.total, byLevel: result.byLevel };
      Store.saveState(state);
      directorMatchedCache = null;
      oneClickLoading = null;
      showToast(`🎉 一鍵載入完成！共 ${result.total.toLocaleString()} 單字 ＋ ${getGrammarBank().length} 文法！已解鎖「萬詞原句閃擊」與「西幻長卷導演室」自動配詞！`);
      render();
    } catch (err) {
      oneClickLoading = null;
      showToast(`載入失敗（可改於擴充頁手動匯入 CSV）：${err.message}`);
      render();
    }
  }

  function getAllEpisodes() {
    const packEps = PackLoader ? PackLoader.getLoadedEpisodes() : [];
    const seen = new Set();
    const out = [];
    for (const ep of [...(window.AKAMI_EPISODES || []), ...packEps, ...(state.customEpisodes || [])]) {
      if (ep && ep.id && !seen.has(ep.id)) {
        seen.add(ep.id);
        out.push(ep);
      }
    }
    return out;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function ensureCard(track, item) {
    const normTrack = (track === 'vocab' || track === 'vocab2') ? 'vocab' : 'grammar';
    const key = `${normTrack === 'vocab' ? 'v' : 'g'}:${item.id}`;
    if (!state.cards[key]) {
      state.cards[key] = FSRS.createCard(item.id, normTrack, {
        level: item.level,
        isKeigo: item.isKeigo,
        label: normTrack === 'vocab' ? `${item.word}（${item.reading}）` : item.pattern,
        meaning: item.meaning
      });
    }
    return { key, card: state.cards[key] };
  }

  function recordFSRS(track, item, rating) {
    const { key, card } = ensureCard(track, item);
    state.cards[key] = FSRS.review(card, rating);
    Store.saveState(state);
    return state.cards[key];
  }

  function getStatsSummary() {
    const allEps = getAllEpisodes();
    const vocabMap = new Map();
    const grammarMap = new Map();
    allEps.forEach((ep) => {
      ep.scenes.forEach((s) => {
        if (s.vocab) vocabMap.set(s.vocab.id, s.vocab);
        if (s.vocab2) vocabMap.set(s.vocab2.id, s.vocab2);
        if (s.grammar) grammarMap.set(s.grammar.id, s.grammar);
      });
    });
    // 納入完整 523 個 JLPT N1–N5 文法庫
    getGrammarBank().forEach((g) => {
      if (!grammarMap.has(g.id)) grammarMap.set(g.id, g);
    });
    // 納入已載入的 6,731 萬詞庫
    importedCache.forEach((w) => {
      if (!vocabMap.has(w.id)) vocabMap.set(w.id, w);
    });

    const now = Date.now();
    let vLearned = 0, vMastered = 0, gLearned = 0, gMastered = 0, kLearned = 0, kTotal = 0, dueCount = 0;

    vocabMap.forEach((v, id) => {
      if (v.isKeigo) kTotal++;
      const c = state.cards[`v:${id}`];
      if (c && c.reps > 0) {
        vLearned++;
        if (v.isKeigo) kLearned++;
        if (FSRS.stageOf(c) === 'mastered') vMastered++;
        if (c.due <= now) dueCount++;
      }
    });
    grammarMap.forEach((g, id) => {
      if (g.isKeigo) kTotal++;
      const c = state.cards[`g:${id}`];
      if (c && c.reps > 0) {
        gLearned++;
        if (g.isKeigo) kLearned++;
        if (FSRS.stageOf(c) === 'mastered') gMastered++;
        if (c.due <= now) dueCount++;
      }
    });

    const pnBank = window.AKAMI_PERSONAL_NOTES || [];
    let pnLearned = 0, pnMastered = 0;
    pnBank.forEach((p) => {
      const c = state.cards[`v:${p.id}`];
      if (c && c.reps > 0) {
        pnLearned++;
        if (FSRS.stageOf(c) === 'mastered') pnMastered++;
        if (c.due <= now) dueCount++;
      }
    });

    const today = state.daily[Store.todayStr()] || { reviews: 0, seconds: 0, dramas: 0 };
    return {
      vTotal: vocabMap.size,
      vLearned,
      vMastered,
      gTotal: grammarMap.size,
      gLearned,
      gMastered,
      kTotal,
      kLearned,
      pnTotal: pnBank.length,
      pnLearned,
      pnMastered,
      dueCount,
      todayReviews: today.reviews,
      todayMins: Math.max(0, Math.round(today.seconds / 60)),
      streak: state.streak.count || 0
    };
  }

  function applyBodyPrefs() {
    document.body.classList.toggle('light', state.theme === 'light');
    document.body.classList.toggle('hide-furigana', !state.showFurigana);
  }

  /* ===================== 主畫面渲染 ===================== */
  function render() {
    applyBodyPrefs();
    const stats = getStatsSummary();
    const root = $('#app');

    root.innerHTML = `
      <header class="topbar">
        <div class="brand">
          <div class="brand-mark">紅果</div>
          <div>
            <h1 class="brand-title">紅果日劇記憶劇場</h1>
            <div class="brand-sub">JLPT N1–N5 單字 × 文法 × 敬語｜雙軌 FSRS 記憶引擎</div>
          </div>
        </div>
        <div class="top-actions">
          <button class="icon-btn ${state.kanaOnly ? 'active' : ''}" id="btn-kana-only" title="關閉漢字模式：劇場台詞與選項全面改為平假名／片假名（設定自動存在本機快取）">
            ${state.kanaOnly ? 'あ 純假名(漢字已關)' : '漢 關閉漢字'}
          </button>
          <button class="icon-btn ${state.hideZh ? 'active' : ''}" id="btn-hide-zh" title="關閉台詞情境中文翻譯：鍛鍊全日文語境理解（設定自動存在本機快取）">
            ${state.hideZh ? '中 中文已關' : '中 隱藏中文'}
          </button>
          ${!state.kanaOnly ? `
            <button class="icon-btn ${state.showFurigana ? 'active' : ''}" id="btn-furigana" title="開關振假名注音（關閉可練漢字讀音）">
              ${state.showFurigana ? '振假名開' : '振假名關'}
            </button>
          ` : ''}
          <button class="icon-btn ${state.autoSpeak ? 'active' : ''}" id="btn-speak-toggle" title="自動日文朗讀">
            ${state.autoSpeak ? '🔊 朗讀開' : '🔇 靜音'}
          </button>
          <button class="icon-btn" id="btn-theme" title="切換深淺色主題">
            ${state.theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </header>

      <nav class="nav-tabs" role="tablist">
        <button class="nav-tab ${activeTab === 'drama' ? 'active' : ''}" data-tab="drama">🎬 紅果微劇場</button>
        <button class="nav-tab ${activeTab === 'blitz' ? 'active' : ''}" data-tab="blitz">⚡ 5秒閃擊</button>
        <button class="nav-tab ${activeTab === 'forge' ? 'active' : ''}" data-tab="forge">🔨 構文鍊金台</button>
        <button class="nav-tab ${activeTab === 'studio' ? 'active' : ''}" data-tab="studio">📊 雙軌進度與擴充</button>
      </nav>

      <section class="quick-strip">
        <div class="mini-stat">
          <div class="mini-stat-label">今日檢索次數</div>
          <div class="mini-stat-val">${stats.todayReviews} <span style="font-size:12px;color:var(--muted)">次</span></div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">單字 × 文法已啟動</div>
          <div class="mini-stat-val">${stats.vLearned}<span style="font-size:12px;color:var(--muted)">/${stats.vTotal}</span> · ${stats.gLearned}<span style="font-size:12px;color:var(--muted)">/${stats.gTotal}</span></div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">🙇 敬語專精</div>
          <div class="mini-stat-val" style="color:var(--keigo)">${stats.kLearned}<span style="font-size:12px;color:var(--muted)">/${stats.kTotal}</span></div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">到期複習 / 連勝</div>
          <div class="mini-stat-val">${stats.dueCount} <span style="font-size:12px;color:var(--muted)">項 · 🔥${stats.streak}天</span></div>
        </div>
      </section>

      <main id="view-container"></main>
    `;

    $('#btn-kana-only').onclick = () => {
      state.kanaOnly = !state.kanaOnly;
      peekKanjiThisScene = false;
      Store.saveState(state);
      applyBodyPrefs();
      render();
      showToast(state.kanaOnly
        ? 'あ 已關閉漢字（純假名模式・已存快取）：劇場全面改以平假名＋片假名顯示！'
        : '漢 已恢復顯示漢字！');
    };
    $('#btn-hide-zh').onclick = () => {
      state.hideZh = !state.hideZh;
      peekZhThisScene = false;
      Store.saveState(state);
      render();
      showToast(state.hideZh
        ? '中 已隱藏台詞情境中文（已存快取）：點擊「偷看中文」可單幕對照！'
        : '中 已恢復顯示台詞情境中文翻譯！');
    };
    const furiBtn = $('#btn-furigana');
    if (furiBtn) {
      furiBtn.onclick = () => {
        state.showFurigana = !state.showFurigana;
        Store.saveState(state);
        applyBodyPrefs();
        render();
        showToast(state.showFurigana ? '已顯示振假名注音' : '已隱藏假名：漢字讀音強化模式');
      };
    }
    $('#btn-speak-toggle').onclick = () => {
      state.autoSpeak = !state.autoSpeak;
      if (!state.autoSpeak) Speech.stop();
      Store.saveState(state);
      render();
    };
    $('#btn-theme').onclick = () => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      Store.saveState(state);
      render();
    };
    root.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.onclick = () => {
        if (blitzRun && blitzRun.timerId) clearInterval(blitzRun.timerId);
        activeTab = btn.dataset.tab;
        render();
      };
    });

    const container = $('#view-container');
    if (activeTab === 'drama') renderDramaTab(container);
    else if (activeTab === 'blitz') renderBlitzTab(container);
    else if (activeTab === 'forge') renderForgeTab(container);
    else renderStudioTab(container);
    if (!memoOpen) renderMemoWidget();
  }

  /* ===================== TAB 1: 紅果微劇場 ===================== */
  function getActiveDirectorSource() {
    const blueprints = (DramaEngine && DramaEngine.STORY_BLUEPRINTS) || [];
    if (directorCategory === 'custom' || directorBlueprintId === 'custom') {
      return {
        id: 'custom',
        category: 'custom',
        title: directorCustomTitle.trim() || '自訂長篇故事改編',
        sourceTag: directorGenre === 'horror' ? '👻 自訂民俗恐怖長篇' : '💘 自訂狗血戀愛長篇',
        genre: directorGenre,
        levelHint: directorLevel,
        keywords: [],
        synopsis: directorCustomSynopsis.trim()
      };
    }
    return blueprints.find((b) => b.id === directorBlueprintId) || blueprints[0] || {
      id: 'custom',
      category: 'custom',
      title: '自訂故事',
      sourceTag: '✍️ 自訂故事',
      genre: 'romance',
      levelHint: 'N2',
      keywords: [],
      synopsis: ''
    };
  }

  function getDirectorCandidates(src, coverage, forceRefresh = false) {
    if (!DramaEngine) return { vocab: [], grammar: [] };
    const cacheKey = `${src.id}|${directorLevel}|${directorSceneCount}|${directorPreferUncovered}|${importedCache.length}|${coverage.vocabCovered}|${coverage.grammarCovered}|${(src.synopsis || '').slice(0, 50)}`;
    if (!forceRefresh && directorMatchedCache && directorMatchedCache.key === cacheKey) {
      return directorMatchedCache;
    }
    const matched = DramaEngine.matchCandidatesForStory(
      src.synopsis,
      src.keywords,
      directorLevel,
      importedCache,
      getGrammarBank(),
      state.cards,
      {
        coveredWordSet: coverage.coveredWordSet,
        coveredVocabIdSet: coverage.coveredVocabIdSet,
        coveredGrammarIdSet: coverage.coveredGrammarIdSet,
        coveredPatternSet: coverage.coveredPatternSet,
        preferUncovered: directorPreferUncovered,
        sceneCount: directorSceneCount
      }
    );
    directorMatchedCache = { key: cacheKey, ...matched };
    return directorMatchedCache;
  }

  function renderDramaTab(container) {
    if (dramaRun) {
      renderDramaPlayer(container);
      return;
    }

    const allEps = getAllEpisodes();
    const gTotal = getGrammarBank().length;
    const loadedVocab = importedCache.length;
    const coverage = DramaEngine
      ? DramaEngine.getCoverageStats(allEps, importedCache, getGrammarBank())
      : { vocabCovered: 0, vocabTotal: 6731, grammarCovered: 0, grammarTotal: gTotal, coveredWordSet: new Set(), coveredVocabIdSet: new Set(), coveredGrammarIdSet: new Set(), coveredPatternSet: new Set() };

    const heroBanner = '';
    const modeSwitcher = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <button class="secondary-btn" data-dmode="flagship">← 返回長篇書櫃</button>
        <span style="font-size:12px;color:var(--muted)">已載入詞庫：<strong>${loadedVocab.toLocaleString()}</strong> / 6,731 詞 ｜ 文法庫：<strong>${gTotal}</strong> 條</span>
      </div>
    `;

    if (dramaMode === 'director') {
      const blueprints = (DramaEngine && DramaEngine.STORY_BLUEPRINTS) || [];
      const catBlueprints = blueprints.filter((b) => b.category === directorCategory);
      const src = getActiveDirectorSource();
      const matched = getDirectorCandidates(src, coverage, false);
      const prevEp = directorContinueEpId ? allEps.find((e) => e.id === directorContinueEpId) : null;
      const vCovPct = Math.min(100, Math.round((coverage.vocabCovered / Math.max(1, coverage.vocabTotal)) * 100));
      const gCovPct = Math.min(100, Math.round((coverage.grammarCovered / Math.max(1, coverage.grammarTotal)) * 100));

      container.innerHTML = `
        ${heroBanner}
        ${modeSwitcher}

        <section class="panel" style="margin-bottom:12px;border-color:rgba(234,179,8,0.35)">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
            <strong style="font-size:14px">📊 全量資料庫「西幻長卷故事化」入戲進度</strong>
            <span class="badge badge-keigo">每卷 10–20 幕零重複推進整套詞庫</span>
          </div>
          <div class="panel-grid">
            <div>
              <div class="bar-head" style="font-size:12px"><span>單字已入戲</span><strong>${coverage.vocabCovered.toLocaleString()} / ${coverage.vocabTotal.toLocaleString()}（剩 ${(coverage.vocabTotal - coverage.vocabCovered).toLocaleString()} 詞）</strong></div>
              <div class="progress-track"><div class="progress-fill" style="width:${Math.max(2, vCovPct)}%;background:var(--scarlet)"></div></div>
            </div>
            <div>
              <div class="bar-head" style="font-size:12px"><span>文法已入戲</span><strong>${coverage.grammarCovered} / ${coverage.grammarTotal}（剩 ${Math.max(0, coverage.grammarTotal - coverage.grammarCovered)} 個）</strong></div>
              <div class="progress-track"><div class="progress-fill" style="width:${Math.max(2, gCovPct)}%;background:var(--teal)"></div></div>
            </div>
          </div>
        </section>

        <section class="panel" style="margin-bottom:12px">
          <div class="ep-badges" style="margin-bottom:6px">
            <span class="badge badge-keigo">🏰 西幻長卷・3槽雙單字引擎 v7.0</span>
            <span class="badge badge-level">每幕 2 個 N1–N3 單字 ＋ 1 個文法 × 20 幕長卷</span>
          </div>
          <h2 style="margin:0 0 6px;font-size:17px">客製你的專屬西幻長卷：魔法世界／納尼亞奇幻 × 公爵火葬場 × 古神恐怖</h2>
          <p style="margin:0 0 12px;font-size:12.5px;color:var(--muted);line-height:1.6">
            挑選你最愛的西幻題材（或貼上自訂故事大綱），系統會優先從你<strong>「還沒入戲過的全新 N1–N3 單字與文法」</strong>裡挑出 2 倍詞量（每幕 2 詞＋1 文法），以 20 幕細膩拉扯篇幅串成追不完的西幻長卷！
          </p>

          <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px">1. 選擇西幻主打題材專區</div>
          <div class="filter-row" style="margin-bottom:8px">
            <button class="chip ${directorCategory === 'magic_world' ? 'active' : ''}" data-dcat="magic_world">🪄 魔法世界・魔導學院 (${blueprints.filter((b) => b.category === 'magic_world').length})</button>
            <button class="chip ${directorCategory === 'narnia' ? 'active' : ''}" data-dcat="narnia">🦁 納尼亞奇幻・冰雪魔境 (${blueprints.filter((b) => b.category === 'narnia').length})</button>
            <button class="chip ${directorCategory === 'dogblood' ? 'active' : ''}" data-dcat="dogblood">💘 西幻惡役／公爵火葬場 (${blueprints.filter((b) => b.category === 'dogblood').length})</button>
            <button class="chip ${directorCategory === 'folklore' ? 'active' : ''}" data-dcat="folklore">👻 西幻古神神話恐怖 (${blueprints.filter((b) => b.category === 'folklore').length})</button>
            <button class="chip keigo-chip ${directorCategory === 'custom' ? 'active' : ''}" data-dcat="custom">✍️ 貼上自訂西幻大綱</button>
          </div>

          ${directorCategory !== 'custom' ? `
            <div class="filter-row" style="margin-bottom:10px">
              ${catBlueprints.map((bp) => `
                <button class="chip ${directorBlueprintId === bp.id ? 'active' : ''}" data-bpid="${bp.id}">
                  ${escapeHtml(bp.sourceTag.split(' ')[0])} ${escapeHtml(bp.title.replace(/^《|》.*$/g, '').slice(0, 18))}
                </button>
              `).join('')}
            </div>
            <div style="padding:12px 14px;border-radius:12px;background:var(--bg);border:1px solid var(--border);margin-bottom:12px">
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:5px">
                <span class="badge badge-keigo">${escapeHtml(src.sourceTag)}</span>
                <span class="badge badge-level">建議級別：${escapeHtml(src.levelHint)}</span>
                <strong>${escapeHtml(src.title)}</strong>
              </div>
              <div style="font-size:13px;line-height:1.65;color:var(--text)">${escapeHtml(src.synopsis)}</div>
            </div>
          ` : `
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
              <input type="text" id="dir-custom-title" class="code-box" style="min-height:38px;height:38px;resize:none;flex:2;min-width:200px" value="${escapeHtml(directorCustomTitle)}" placeholder="故事標題（例如：北境冰龍大公退婚火葬場／古林妖精花嫁...）" />
              <select id="dir-custom-genre" class="secondary-btn" style="flex:1;min-width:140px">
                <option value="romance" ${directorGenre === 'romance' ? 'selected' : ''}>💘 西幻狗血戀愛／火葬場／惡役千金</option>
                <option value="horror" ${directorGenre === 'horror' ? 'selected' : ''}>👻 西幻古神神話／禁忌民俗恐怖</option>
                <option value="revenge" ${directorGenre === 'revenge' ? 'selected' : ''}>⚡ 西幻宮廷打臉／魔石商戰</option>
                <option value="comedy" ${directorGenre === 'comedy' ? 'selected' : ''}>🤣 西幻魔王城搞笑整頓</option>
              </select>
            </div>
            <textarea id="dir-custom-synopsis" class="code-box" style="min-height:92px;margin-bottom:10px" placeholder="把你想演的西幻故事情節、起承轉合直接貼在這裡（中文即可，越具體改編出來越飽滿！）">${escapeHtml(directorCustomSynopsis)}</textarea>
          `}

          <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px">2. 選擇卷數飽滿度 ＆ 跨卷無縫續寫</div>
          <div class="filter-row" style="margin-bottom:8px">
            <button class="chip keigo-chip ${directorSceneCount === 20 ? 'active' : ''}" data-dsc="20">📖 20 幕西幻言情長卷（推薦・約 14 分鐘）</button>
            <button class="chip ${directorSceneCount === 12 ? 'active' : ''}" data-dsc="12">🎬 12 幕西幻電影篇（約 9 分鐘）</button>
            <button class="chip ${directorSceneCount === 10 ? 'active' : ''}" data-dsc="10">📚 10 幕西幻連載（約 7 分鐘）</button>
            <button class="chip ${directorSceneCount === 6 ? 'active' : ''}" data-dsc="6">⚡ 6 幕快節奏（約 4 分鐘）</button>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px">
            <label style="font-size:12px;font-weight:700;color:var(--muted)">🔗 承接哪一卷的結尾續寫（選配）：</label>
            <select id="dir-continue-sel" class="secondary-btn" style="flex:1;min-width:220px;text-align:left">
              <option value="">（開新西幻故事第 1 卷，不承接舊劇）</option>
              ${allEps.filter((e) => e.isViralAdapted || e.isLongForm).map((e) => `
                <option value="${e.id}" ${directorContinueEpId === e.id ? 'selected' : ''}>接續 ${escapeHtml(e.number)}｜${escapeHtml(e.title.slice(0, 34))}</option>
              `).join('')}
            </select>
          </div>
          ${prevEp ? `
            <div style="padding:9px 12px;border-radius:10px;background:rgba(217,56,41,0.08);border:1px solid rgba(217,56,41,0.25);font-size:12px;margin-bottom:12px">
              <strong>🔗 本話第 1 幕將無縫銜接上一話懸念斷章：</strong><br>
              <span style="color:var(--muted)">「${escapeHtml(prevEp.cliffhanger || prevEp.hook)}」</span>
            </div>
          ` : ''}

          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
            <div style="font-size:12px;font-weight:700;color:var(--muted)">3. 目標級別 ＆ 語意配對候選池（將從中自然挑 ${directorSceneCount} 詞 × ${directorSceneCount} 文法入戲）</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button class="icon-btn ${directorPreferUncovered ? 'active' : ''}" id="btn-dir-uncovered" style="font-size:11.5px">${directorPreferUncovered ? '🎯 零重複新詞優先：開' : '🎯 零重複新詞優先：關'}</button>
              <button class="icon-btn" id="btn-dir-reshuffle" style="font-size:11.5px">🔄 換一批候選詞</button>
            </div>
          </div>
          <div class="filter-row" style="margin-bottom:10px">
            ${['N1-N3', 'N1', 'N2', 'N3', 'N4', 'N5', 'ALL'].map((lv) => `
              <button class="chip ${directorLevel === lv ? 'active' : ''}" data-dlv="${lv}">${lv === 'N1-N3' ? '🔥 N1–N3 主力' : lv === 'ALL' ? '全部 N1–N5' : lv}</button>
            `).join('')}
          </div>

          <div class="panel-grid" style="margin-bottom:12px">
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--border)">
              <div style="font-size:12px;font-weight:800;color:var(--scarlet);margin-bottom:6px">
                🧩 候選單字池（${matched.vocab.length ? `來自你的 ${loadedVocab.toLocaleString()} 詞庫` : '尚未載入 CSV，AI 將依級別自挑'}）
              </div>
              ${matched.vocab.length ? `
                <div style="display:flex;gap:5px;flex-wrap:wrap">
                  ${matched.vocab.slice(0, 18).map((w) => `<span class="badge badge-genre" title="${escapeHtml(w.meaning)}">${w._isUncovered ? '✨' : ''}${escapeHtml(w.word)}（${escapeHtml(w.meaning.slice(0, 7))}）</span>`).join('')}
                </div>
              ` : `
                <div style="font-size:12px;color:var(--muted);line-height:1.5">
                  尚未一鍵載入 6,731 詞庫；你仍可直接生成 ${directorSceneCount} 幕長篇，或點上方按鈕先載入 6,731 詞讓系統自動消化未入戲單字！
                </div>
              `}
            </div>
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--border)">
              <div style="font-size:12px;font-weight:800;color:var(--teal);margin-bottom:6px">
                📖 候選文法池（來自內建 ${gTotal} 文法庫，✨＝尚未入戲新文法）
              </div>
              <div style="display:flex;gap:5px;flex-wrap:wrap">
                ${matched.grammar.slice(0, 14).map((g) => `<span class="badge badge-level" title="${escapeHtml(g.meaning)}">${g._isUncovered ? '✨' : ''}${escapeHtml(g.level)} ${escapeHtml(g.pattern)}</span>`).join('')}
              </div>
            </div>
          </div>

          <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px">4. 一鍵生成 ${directorSceneCount} 幕飽滿長篇劇本並永久收錄</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
            <button class="primary-btn" id="btn-dir-gemini" style="flex:1;min-width:220px" ${directorGenerating ? 'disabled' : ''}>
              ${directorGenerating ? '⏳ AI 長篇執筆中（約 15–25 秒）...' : `✨ 用 Gemini AI 生成 ${directorSceneCount} 幕長篇並開演`}
            </button>
            <button class="secondary-btn" id="btn-dir-copy-prompt" style="flex:1;min-width:220px">
              📋 複製 ${directorSceneCount} 幕長篇編劇 Prompt（免費貼給任一 AI）
            </button>
          </div>

          <details class="gist-guide">
            <summary>📥 沒有 API Key？貼上免費 AI（ChatGPT / Claude / Gemini 網頁版）回傳的 JSON 立刻上架開演</summary>
            <div style="margin-top:8px">
              <textarea id="dir-paste-json" class="code-box" style="min-height:90px" placeholder="1. 點上方「📋 複製長篇編劇 Prompt」貼到任意 AI 網頁版&#10;2. 把 AI 回傳的 JSON 貼在這裡，按下方按鈕即可永久上架並馬上開追！"></textarea>
              <button class="primary-btn" id="btn-dir-publish-json" style="margin-top:8px">🎬 上架這話長篇連載並立刻開演</button>
            </div>
          </details>
        </section>
      `;

      bindDramaModeCommon(container);
      container.querySelectorAll('[data-dcat]').forEach((btn) => {
        btn.onclick = () => {
          directorCategory = btn.dataset.dcat;
          if (directorCategory === 'custom') {
            directorBlueprintId = 'custom';
          } else {
            const firstInCat = blueprints.find((b) => b.category === directorCategory);
            if (firstInCat) {
              directorBlueprintId = firstInCat.id;
              if (firstInCat.levelHint) directorLevel = firstInCat.levelHint;
            }
          }
          directorMatchedCache = null;
          renderDramaTab(container);
        };
      });
      container.querySelectorAll('[data-bpid]').forEach((btn) => {
        btn.onclick = () => {
          directorBlueprintId = btn.dataset.bpid;
          const found = blueprints.find((b) => b.id === directorBlueprintId);
          if (found && found.levelHint) directorLevel = found.levelHint;
          directorMatchedCache = null;
          renderDramaTab(container);
        };
      });
      container.querySelectorAll('[data-dsc]').forEach((btn) => {
        btn.onclick = () => {
          directorSceneCount = Number(btn.dataset.dsc) || 10;
          directorMatchedCache = null;
          renderDramaTab(container);
        };
      });
      const contSel = $('#dir-continue-sel');
      if (contSel) {
        contSel.onchange = (e) => {
          directorContinueEpId = e.target.value;
          renderDramaTab(container);
        };
      }
      container.querySelectorAll('[data-dlv]').forEach((btn) => {
        btn.onclick = () => {
          directorLevel = btn.dataset.dlv;
          directorMatchedCache = null;
          renderDramaTab(container);
        };
      });
      const titleIn = $('#dir-custom-title');
      if (titleIn) titleIn.oninput = (e) => { directorCustomTitle = e.target.value; };
      const genreSel = $('#dir-custom-genre');
      if (genreSel) genreSel.onchange = (e) => { directorGenre = e.target.value; };
      const synIn = $('#dir-custom-synopsis');
      if (synIn) synIn.oninput = (e) => { directorCustomSynopsis = e.target.value; };

      const uncovBtn = $('#btn-dir-uncovered');
      if (uncovBtn) {
        uncovBtn.onclick = () => {
          directorPreferUncovered = !directorPreferUncovered;
          directorMatchedCache = null;
          renderDramaTab(container);
        };
      }
      const reshuffleBtn = $('#btn-dir-reshuffle');
      if (reshuffleBtn) {
        reshuffleBtn.onclick = () => {
          getDirectorCandidates(getActiveDirectorSource(), coverage, true);
          renderDramaTab(container);
          showToast('🔄 已重新語意配對一批全新候選單字與文法！');
        };
      }

      const copyPromptBtn = $('#btn-dir-copy-prompt');
      if (copyPromptBtn) {
        copyPromptBtn.onclick = () => {
          const curSrc = getActiveDirectorSource();
          if (!curSrc.synopsis) {
            showToast('請先貼上一段故事大綱，或選擇上方任一篇長篇藍圖！');
            return;
          }
          const curMatched = getDirectorCandidates(curSrc, coverage, false);
          const prompt = DramaEngine.buildStoryFirstPrompt({
            title: curSrc.title,
            synopsis: curSrc.synopsis,
            genre: curSrc.genre,
            level: directorLevel,
            sceneCount: directorSceneCount,
            candidateVocab: curMatched.vocab,
            candidateGrammar: curMatched.grammar,
            previousEpisode: prevEp
          });
          if (navigator.clipboard) {
            navigator.clipboard.writeText(prompt).then(() => showToast(`📋 已複製 ${directorSceneCount} 幕長篇連載 Prompt！貼給任一 AI 即可產出連貫劇本`));
          } else {
            const box = $('#dir-paste-json');
            if (box) box.value = prompt;
            showToast('已填入下方文字框，請全選複製！');
          }
        };
      }

      const geminiBtn = $('#btn-dir-gemini');
      if (geminiBtn) {
        geminiBtn.onclick = async () => {
          const curSrc = getActiveDirectorSource();
          if (!curSrc.synopsis) {
            showToast('請先貼上一段故事大綱，或挑選一篇長篇藍圖！');
            return;
          }
          let key = Store.loadGeminiKey();
          if (!key) {
            const input = window.prompt('請輸入免費 Google AI Studio Gemini API Key（僅存於本機瀏覽器，或改按右方免費複製 Prompt）：', '');
            if (!input || !input.trim()) return;
            key = input.trim();
            Store.saveGeminiKey(key);
          }
          directorGenerating = true;
          renderDramaTab(container);
          showToast(`🎬 Gemini 編劇正在執筆 ${directorSceneCount} 幕飽滿長篇連載...`);
          try {
            const curMatched = getDirectorCandidates(curSrc, coverage, false);
            const ep = await DramaEngine.generateStoryEpisodeWithGemini({
              title: curSrc.title,
              synopsis: curSrc.synopsis,
              genre: curSrc.genre,
              level: directorLevel,
              sceneCount: directorSceneCount,
              candidateVocab: curMatched.vocab,
              candidateGrammar: curMatched.grammar,
              previousEpisode: prevEp
            }, key);
            ep.seriesTag = curSrc.sourceTag || ep.seriesTag;
            state.customEpisodes = state.customEpisodes.filter((x) => x.id !== ep.id);
            state.customEpisodes.unshift(ep);
            Store.saveState(state);
            directorGenerating = false;
            directorMatchedCache = null;
            dramaMode = 'flagship';
            dramaRun = createSceneState(ep, 0);
            showToast(`🎉 《${ep.title}》（${ep.scenes.length} 幕）殺青上架，立刻開演！`);
            render();
          } catch (err) {
            directorGenerating = false;
            showToast(`AI 生成失敗：${err.message}`);
            renderDramaTab(container);
          }
        };
      }

      const pubBtn = $('#btn-dir-publish-json');
      if (pubBtn) {
        pubBtn.onclick = () => {
          try {
            const rawText = ($('#dir-paste-json')?.value || '').trim().replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
            const parsed = JSON.parse(rawText);
            const list = Array.isArray(parsed) ? parsed : [parsed];
            let firstEp = null;
            for (const rawEp of list) {
              if (!rawEp.title || !Array.isArray(rawEp.scenes) || !rawEp.scenes.length) {
                throw new Error('缺少 title 或 scenes 陣列');
              }
              const ep = DramaEngine.normalizeEpisode(rawEp, getActiveDirectorSource().genre);
              state.customEpisodes = state.customEpisodes.filter((x) => x.id !== ep.id);
              state.customEpisodes.unshift(ep);
              if (!firstEp) firstEp = ep;
            }
            Store.saveState(state);
            directorMatchedCache = null;
            dramaMode = 'flagship';
            dramaRun = createSceneState(firstEp, 0);
            showToast(`🎬 成功上架《${firstEp.title}》（${firstEp.scenes.length} 幕）並立刻開演！`);
            render();
          } catch (err) {
            showToast(`JSON 解析失敗：${err.message}`);
          }
        };
      }
      return;
    }

    // v8.0.0 極簡統一長篇書櫃：唯一一排題材 Tag ＋ 20 幕多卷連載（上／中／下卷）＋ 全量 6,731 詞 × 523 文法分卷實戰
    const manifest = PackLoader ? PackLoader.getManifest() : { tags: [], packs: [], vocabPacks: [] };
    const loadedPackIds = PackLoader ? PackLoader.getLoadedPackIds() : [];
    const loadedVocabLevels = PackLoader ? PackLoader.getLoadedVocabLevels() : [];
    const loadedVocabCount = loadedVocabLevels.reduce((sum, lv) => sum + (PackLoader.getVocabLevelItems(lv).length || 0), 0);

    // 1. 唯一一排乾淨的題材 Tag 篩選列
    const topTagBar = `
      <div class="library-bar" id="library-tag-bar">
        <div class="filter-row" style="margin:0;flex:1">
          <button class="chip ${selectedPackTag === 'ALL' ? 'active' : ''}" data-ptag="ALL">✨ 全部大長篇</button>
          ${(manifest.tags || []).map((t) => `
            <button class="chip ${selectedPackTag === t.id ? 'active' : ''}" data-ptag="${t.id}">${t.icon} ${escapeHtml(t.label)}</button>
          `).join('')}
          <button class="chip keigo-chip ${selectedPackTag === 'FULL_BANK' ? 'active' : ''}" data-ptag="FULL_BANK">📚 全量 6,731 詞 × ${gTotal} 文法</button>
        </div>
        <button class="icon-btn" data-dmode="director" style="font-size:12px" title="用 AI 編劇室自訂新長篇">🎬 AI 編劇</button>
      </div>
    `;

    let mainBodyHtml = '';

    if (selectedPackTag === 'FULL_BANK') {
      // 全量 6,731 單字（按級別從 GitHub 分批載入）＋ 全量 523 文法（20 幕實戰分卷）
      const vPacks = manifest.vocabPacks || [];
      const gBank = getGrammarBank();
      const gLevels = ['N1', 'N2', 'N3', 'N4', 'N5'];
      const gFiltered = gBank.filter((g) => g.level === selectedGrammarLevel);
      const gVolCount = Math.ceil(gFiltered.length / 20);

      mainBodyHtml = `
        <section class="series-section" id="full-vocab-hub">
          <div class="series-header">
            <div>
              <h2 class="series-title">📚 全量 6,731 單字庫（按級別從 GitHub 逐步載入・每卷 20 幕原句實戰）</h2>
              <p class="series-desc">收錄完整 N1–N5 單字（共 6,731 詞，全台灣繁中釋義＋原書自然例句）。載入後即自動離線快取，並同步支援純假名、隱藏中文、5 秒閃擊與 FSRS 記憶排程！</p>
            </div>
            <span class="badge badge-done">已載入 ${loadedVocabCount.toLocaleString()} / 6,731 詞</span>
          </div>

          <div class="volume-grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">
            ${vPacks.map((vp) => {
              const isLoaded = PackLoader.isVocabLevelLoaded(vp.level);
              const isLoading = loadingVocabLevel === vp.level;
              const page = vocabVolPage[vp.level] || 0;
              const perPage = 10;
              const totalPages = Math.ceil(vp.volumesCount / perPage);
              const startV = page * perPage;
              const endV = Math.min(vp.volumesCount, startV + perPage);
              return `
                <div class="volume-card ${isLoaded ? 'loaded' : ''}" data-vocab-level-card="${vp.level}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                    <span class="badge badge-level">${vp.level} · ${vp.count.toLocaleString()} 詞</span>
                    ${isLoaded ? '<span class="badge badge-done">✅ 已載入</span>' : `<span style="font-size:11.5px;color:var(--muted)">共 ${vp.volumesCount} 卷（每卷 20 幕）</span>`}
                  </div>
                  <div class="volume-title">${escapeHtml(vp.label)}</div>
                  ${isLoaded ? `
                    <div class="vol-pill-row">
                      ${Array.from({ length: endV - startV }, (_, idx) => {
                        const vIdx = startV + idx;
                        const epId = `ep-vocab-${vp.level.toLowerCase()}-v${vIdx + 1}`;
                        const done = Boolean(state.episodeProgress[epId]?.completed);
                        return `<button class="vol-pill-btn ${done ? 'done' : ''}" data-play-vvol="${vp.level}:${vIdx}">${done ? '✓' : ''}第${vIdx + 1}卷</button>`;
                      }).join('')}
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:8px">
                      <div style="display:flex;gap:4px">
                        <button class="icon-btn" style="font-size:11px;padding:4px 8px" data-vpage="${vp.level}:${Math.max(0, page - 1)}" ${page <= 0 ? 'disabled' : ''}>← 上頁</button>
                        <span style="font-size:11px;color:var(--muted);align-self:center">${page + 1}/${totalPages}</span>
                        <button class="icon-btn" style="font-size:11px;padding:4px 8px" data-vpage="${vp.level}:${Math.min(totalPages - 1, page + 1)}" ${page >= totalPages - 1 ? 'disabled' : ''}>下頁 →</button>
                      </div>
                      <button class="icon-btn" style="font-size:11px;padding:4px 8px" data-unload-vlevel="${vp.level}" title="僅清詞包快取，保留進度">🗑️</button>
                    </div>
                  ` : `
                    <div class="volume-actions">
                      <button class="primary-btn" style="padding:8px 12px;font-size:12.5px;flex:1" data-load-vlevel="${vp.level}" ${isLoading ? 'disabled' : ''}>
                        ${isLoading ? '⏳ 載入中...' : `☁️ 載入 ${vp.level}（${vp.count.toLocaleString()} 詞）`}
                      </button>
                    </div>
                  `}
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <section class="series-section" id="full-grammar-hub">
          <div class="series-header">
            <div>
              <h2 class="series-title">🧩 全量 ${gTotal} 文法庫（已全數內建・每卷 20 幕專攻實戰）</h2>
              <p class="series-desc">涵蓋完整 N1–N5 共 ${gTotal} 條文法，點選級別與卷數立刻進入劇場實戰（同步支援純假名、隱藏中文與 FSRS）！</p>
            </div>
            <span class="badge badge-done">✅ ${gTotal} / ${gTotal} 已收錄</span>
          </div>
          <div class="filter-row" style="margin-bottom:8px">
            ${gLevels.map((lv) => {
              const cnt = gBank.filter((g) => g.level === lv).length;
              return `<button class="chip ${selectedGrammarLevel === lv ? 'active' : ''}" data-glv="${lv}">${lv}（${cnt} 條）</button>`;
            }).join('')}
          </div>
          <div class="vol-pill-row">
            ${Array.from({ length: gVolCount }, (_, vIdx) => {
              const epId = `ep-grammar-${selectedGrammarLevel.toLowerCase()}-v${vIdx + 1}`;
              const done = Boolean(state.episodeProgress[epId]?.completed);
              const from = vIdx * 20 + 1;
              const to = Math.min(gFiltered.length, (vIdx + 1) * 20);
              return `<button class="vol-pill-btn ${done ? 'done' : ''}" data-play-gvol="${selectedGrammarLevel}:${vIdx}">${done ? '✓ ' : ''}第 ${vIdx + 1} 卷（${from}–${to}）</button>`;
            }).join('')}
          </div>
        </section>
      `;
    } else {
      // 4 大長篇三部曲系列書櫃（每卷皆為 20 幕 × 3 槽雙單字，原地一鍵載入與開追）
      const visibleTags = (manifest.tags || []).filter((t) => selectedPackTag === 'ALL' || t.id === selectedPackTag);
      const seriesSections = visibleTags.map((tag) => {
        const vols = (manifest.packs || []).filter((p) => p.tag === tag.id).sort((a, b) => (a.volume || 0) - (b.volume || 0));
        const totalScenes = vols.reduce((sum, v) => sum + (v.scenesCount || 20), 0);
        const loadedInSeries = vols.filter((v) => PackLoader && PackLoader.isPackLoaded(v.id)).length;
        return `
          <section class="series-section" data-series-tag="${tag.id}">
            <div class="series-header">
              <div>
                <h2 class="series-title">${tag.icon} ${escapeHtml(tag.seriesTitle || tag.label)}</h2>
                <p class="series-desc">${escapeHtml(tag.desc || '')}</p>
              </div>
              <span class="badge badge-keigo">共 ${vols.length} 卷・${totalScenes} 幕（已載入 ${loadedInSeries}/${vols.length}）</span>
            </div>
            <div class="volume-grid">
              ${vols.map((pk) => {
                const isLoaded = PackLoader && PackLoader.isPackLoaded(pk.id);
                const isLoading = loadingPackId === pk.id;
                const loadedEp = isLoaded ? allEps.find((e) => e._packId === pk.id) : null;
                const prog = loadedEp ? (state.episodeProgress[loadedEp.id] || { sceneIndex: 0, completed: false }) : null;
                const pct = prog ? (prog.completed ? 100 : Math.min(100, Math.round((prog.sceneIndex / (loadedEp.scenes.length || 20)) * 100))) : 0;
                return `
                  <article class="volume-card ${isLoaded ? 'loaded' : ''}" data-pack-card="${pk.id}">
                    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
                      <span class="badge badge-keigo">${escapeHtml(pk.badge || pk.volumeLabel)}</span>
                      <span class="badge badge-level">${escapeHtml(pk.levels)}</span>
                      ${prog?.completed ? '<span class="badge badge-done">✓ 已追完</span>' : (isLoaded ? '<span class="badge badge-done">✅ 已載入</span>' : '')}
                    </div>
                    <div class="volume-title">${escapeHtml(pk.title)}</div>
                    <div class="volume-sub">${escapeHtml(pk.subtitle)}</div>
                    <div style="font-size:11.5px;color:var(--muted)">
                      📖 ${pk.scenesCount} 幕 ｜ 🔴🟡 ${pk.vocabCount} 詞 × 🟢 ${pk.grammarCount} 文法
                    </div>
                    ${isLoaded ? `<div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>` : ''}
                    <div class="volume-actions">
                      ${isLoaded ? `
                        <button class="primary-btn" style="padding:8px 12px;font-size:12.5px;flex:1" data-play-pack="${pk.id}">
                          ${prog?.completed ? '↺ 重溫本卷' : prog?.sceneIndex > 0 ? `▶ 續追第 ${prog.sceneIndex + 1} 幕` : '▶ 開始追劇'}
                        </button>
                        <button class="icon-btn" style="font-size:11.5px;padding:7px 9px" data-unload-pack="${pk.id}" title="僅清除劇包本機快取，保留你的學習進度與 FSRS 卡">🗑️</button>
                      ` : `
                        <button class="primary-btn" style="padding:8px 12px;font-size:12.5px;flex:1" data-load-pack="${pk.id}" ${isLoading ? 'disabled' : ''}>
                          ${isLoading ? '⏳ 載入中...' : `☁️ 載入${pk.volumeLabel || '此卷'}（${pk.scenesCount} 幕）`}
                        </button>
                      `}
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          </section>
        `;
      }).join('');

      // 內建 20 幕西幻長卷《薔薇與霜雪之誓》＋ 自創劇集 ＋ 收合的經典舊番（100% 保留歷史進度！）
      const customEps = state.customEpisodes || [];
      const classicEps = (window.AKAMI_EPISODES || []);
      const classicDoneCount = classicEps.filter((e) => state.episodeProgress[e.id]?.completed).length;

      mainBodyHtml = `
        ${seriesSections}
        ${customEps.length ? `
          <section class="series-section">
            <div class="series-header">
              <h2 class="series-title">✨ 我的 AI 自創連載（${customEps.length} 卷）</h2>
            </div>
            <div class="episode-grid">
              ${customEps.map((ep) => {
                const prog = state.episodeProgress[ep.id] || { sceneIndex: 0, completed: false };
                const pct = prog.completed ? 100 : Math.min(100, Math.round((prog.sceneIndex / ep.scenes.length) * 100));
                return `
                  <article class="ep-card" data-genre="${ep.genre}" data-ep="${ep.id}">
                    <div class="ep-badges"><span class="badge badge-level">${ep.number} · ${ep.level}</span><span class="badge badge-done">${ep.scenes.length} 幕</span></div>
                    <h3 class="ep-title">${escapeHtml(ep.title)}</h3>
                    <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                  </article>
                `;
              }).join('')}
            </div>
          </section>
        ` : ''}
        <details class="classic-drawer" id="classic-episodes-drawer">
          <summary>📂 展開經典舊番與《薔薇與霜雪之誓》（共 ${classicEps.length} 部・已追完 ${classicDoneCount} 部｜完整保留歷史進度）</summary>
          <div class="episode-grid">
            ${classicEps.map((ep) => {
              const prog = state.episodeProgress[ep.id] || { sceneIndex: 0, completed: false };
              const pct = prog.completed ? 100 : Math.min(100, Math.round((prog.sceneIndex / ep.scenes.length) * 100));
              return `
                <article class="ep-card" data-genre="${ep.genre}" data-ep="${ep.id}">
                  <div class="ep-badges">
                    <span class="badge badge-level">${ep.number} · ${ep.level}</span>
                    <span class="badge badge-genre">${ep.scenes.length} 幕</span>
                    ${prog.completed ? '<span class="badge badge-done">✓ 已追完</span>' : ''}
                  </div>
                  <h3 class="ep-title">${escapeHtml(ep.title)}</h3>
                  <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                  <div class="ep-meta">
                    <span>⏱ ${ep.duration}</span>
                    <strong style="color:var(--scarlet)">${prog.completed ? '重溫 →' : prog.sceneIndex > 0 ? `續追第 ${prog.sceneIndex + 1} 幕 →` : '開始 →'}</strong>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </details>
      `;
    }

    container.innerHTML = `
      ${topTagBar}
      ${mainBodyHtml}
    `;

    bindDramaModeCommon(container);
    container.querySelectorAll('[data-ptag]').forEach((btn) => {
      btn.onclick = () => {
        selectedPackTag = btn.dataset.ptag;
        renderDramaTab(container);
      };
    });
    container.querySelectorAll('[data-load-pack]').forEach((btn) => {
      btn.onclick = async () => {
        const pid = btn.dataset.loadPack;
        if (loadingPackId) return;
        loadingPackId = pid;
        renderDramaTab(container);
        try {
          const loaded = await PackLoader.loadPack(pid);
          loadingPackId = '';
          directorMatchedCache = null;
          const firstEp = loaded.episodes && loaded.episodes[0];
          showToast(`🎉 已載入 ${loaded.title}（${firstEp ? firstEp.scenes.length : 20} 幕・3 槽雙單字），隨時開追！`);
          render();
        } catch (err) {
          loadingPackId = '';
          showToast(`載入失敗：${err.message}`);
          renderDramaTab(container);
        }
      };
    });
    container.querySelectorAll('[data-play-pack]').forEach((btn) => {
      btn.onclick = () => {
        const pid = btn.dataset.playPack;
        const ep = getAllEpisodes().find((e) => e._packId === pid);
        if (ep) startEpisode(ep.id);
      };
    });
    container.querySelectorAll('[data-unload-pack]').forEach((btn) => {
      btn.onclick = async () => {
        const pid = btn.dataset.unloadPack;
        await PackLoader.unloadPack(pid);
        directorMatchedCache = null;
        showToast('🗑️ 已清除本卷快取（你的追劇進度與 FSRS 卡片 100% 保留！）');
        render();
      };
    });
    // 全量 6,731 單字級別包載入 / 翻頁 / 開演 / 移除快取
    container.querySelectorAll('[data-load-vlevel]').forEach((btn) => {
      btn.onclick = async () => {
        const lv = btn.dataset.loadVlevel;
        if (loadingVocabLevel) return;
        loadingVocabLevel = lv;
        renderDramaTab(container);
        try {
          const stored = await PackLoader.loadVocabLevel(lv);
          loadingVocabLevel = '';
          syncLoadedVocabIntoCache();
          showToast(`🎉 已載入 ${lv} 全量單字庫（${stored.count.toLocaleString()} 詞），可點選 20 幕分卷立刻實戰！`);
          render();
        } catch (err) {
          loadingVocabLevel = '';
          showToast(`載入 ${lv} 失敗：${err.message}`);
          renderDramaTab(container);
        }
      };
    });
    container.querySelectorAll('[data-unload-vlevel]').forEach((btn) => {
      btn.onclick = async () => {
        const lv = btn.dataset.unloadVlevel;
        await PackLoader.unloadVocabLevel(lv);
        syncLoadedVocabIntoCache();
        showToast(`🗑️ 已清除 ${lv} 詞包快取（你的 FSRS 記憶卡完整保留！）`);
        render();
      };
    });
    container.querySelectorAll('[data-vpage]').forEach((btn) => {
      btn.onclick = () => {
        const [lv, pg] = btn.dataset.vpage.split(':');
        vocabVolPage[lv] = Number(pg) || 0;
        renderDramaTab(container);
      };
    });
    container.querySelectorAll('[data-play-vvol]').forEach((btn) => {
      btn.onclick = () => {
        const [lv, vIdx] = btn.dataset.playVvol.split(':');
        const ep = PackLoader.buildVocabVolumeEpisode(lv, Number(vIdx));
        if (ep) startEpisodeObject(ep);
      };
    });
    container.querySelectorAll('[data-glv]').forEach((btn) => {
      btn.onclick = () => {
        selectedGrammarLevel = btn.dataset.glv;
        renderDramaTab(container);
      };
    });
    container.querySelectorAll('[data-play-gvol]').forEach((btn) => {
      btn.onclick = () => {
        const [lv, vIdx] = btn.dataset.playGvol.split(':');
        const ep = PackLoader.buildGrammarVolumeEpisode(lv, Number(vIdx));
        if (ep) startEpisodeObject(ep);
      };
    });
    container.querySelectorAll('.ep-card[data-ep]').forEach((card) => {
      card.onclick = () => startEpisode(card.dataset.ep);
    });
  }

  function bindDramaModeCommon(container) {
    const loadBtn = $('#btn-oneclick-load');
    if (loadBtn) loadBtn.onclick = runOneClickFullLoad;
    const jumpCsvBtn = $('#btn-jump-csv-blitz');
    if (jumpCsvBtn) {
      jumpCsvBtn.onclick = () => {
        activeTab = 'blitz';
        blitzFilter = 'CSV_VOCAB';
        startBlitz(0, 'CSV_VOCAB');
      };
    }
    container.querySelectorAll('[data-dmode]').forEach((btn) => {
      btn.onclick = () => {
        dramaMode = btn.dataset.dmode;
        renderDramaTab(container);
      };
    });
  }

  function syncLoadedVocabIntoCache() {
    if (!PackLoader || !PackLoader.getAllLoadedVocabItemsAsBank) return;
    const packVocab = PackLoader.getAllLoadedVocabItemsAsBank();
    if (!packVocab.length) return;
    const seen = new Set();
    const merged = [];
    for (const item of [...packVocab, ...importedCache]) {
      if (item && item.id && !seen.has(item.id)) {
        seen.add(item.id);
        merged.push(item);
      }
    }
    importedCache = merged;
    const byLevel = {};
    for (const it of importedCache) byLevel[it.level] = (byLevel[it.level] || 0) + 1;
    state.importedStats = { total: importedCache.length, byLevel };
    Store.saveState(state);
    directorMatchedCache = null;
  }

  function startEpisodeObject(ep, restart = false) {
    if (!ep || !ep.scenes || !ep.scenes.length) return;
    const saved = state.episodeProgress[ep.id];
    const startIdx = (!restart && saved && !saved.completed && saved.sceneIndex < ep.scenes.length) ? saved.sceneIndex : 0;
    dramaRun = createSceneState(ep, startIdx);
    render();
  }

  function startEpisode(epId, restart = false) {
    const ep = getAllEpisodes().find((e) => e.id === epId);
    if (!ep) return;
    startEpisodeObject(ep, restart);
  }

  function createSceneState(ep, sceneIdx) {
    peekKanjiThisScene = false;
    peekZhThisScene = false;
    const scene = ep.scenes[sceneIdx];
    const slotOrder = getSceneSlotOrder(scene);
    const choicesCache = {};
    if (scene.vocab) {
      choicesCache.vocab = shuffle([scene.vocab.answer, ...scene.vocab.distractors]);
    }
    if (scene.vocab2) {
      choicesCache.vocab2 = shuffle([scene.vocab2.answer, ...scene.vocab2.distractors]);
    }
    if (scene.grammar) {
      choicesCache.grammar = shuffle([scene.grammar.answer, ...scene.grammar.distractors]);
    }
    return {
      ep,
      sceneIdx,
      step: 0, // 0..slotOrder.length-1 填槽, slotOrder.length 完成解析
      hintLevel: 0,
      mistakes: 0,
      slotOrder,
      filled: {},
      ngMsg: '',
      recapMode: false,
      recapIdx: 0,
      recapScore: 0,
      recapAnswered: false,
      recapSelected: null,
      finished: false,
      sceneStart: Date.now(),
      choicesCache
    };
  }

  function renderDramaPlayer(container) {
    const run = dramaRun;
    const ep = run.ep;

    // 結算＋懸念斷章畫面
    if (run.finished) {
      const allList = getAllEpisodes();
      const curIdx = allList.findIndex((e) => e.id === ep.id);
      const nextSequential = (curIdx >= 0 && curIdx + 1 < allList.length) ? allList[curIdx + 1] : null;
      const nextEp = (nextSequential && !(state.episodeProgress[nextSequential.id]?.completed))
        ? nextSequential
        : allList.find((e) => e.id !== ep.id && !(state.episodeProgress[e.id]?.completed));
      const nextId = nextEp ? nextEp.id : null;
      const nextLabel = nextEp ? `${nextEp.number}（${nextEp.level} ${nextEp.genreLabel}）` : '';

      container.innerHTML = `
        <div class="theater-wrap">
          <div class="stage-card genre-${ep.genre}">
            <div class="ep-badges" style="margin-bottom:10px">
              <span class="badge badge-done">🎬 本話追完！</span>
              <span class="badge badge-level">${ep.number} · ${ep.level}</span>
              ${ep.hasKeigo ? '<span class="badge badge-keigo">🙇 敬語解鎖</span>' : ''}
            </div>
            <h2 style="margin:0 0 8px;font-size:20px">${escapeHtml(ep.title)}</h2>
            <p style="margin:0;color:var(--muted);font-size:14px">
              名場面閃回快考得分：<strong>${run.recapScore} / ${ep.recap.length}</strong> ｜ 單字與文法已同步寫入雙軌 FSRS 排程！
            </p>
            <div class="cliffhanger-box">
              <div style="font-size:12px;font-weight:800;color:var(--scarlet);margin-bottom:4px">🔥 下集預告・懸念卡點（Cliffhanger）</div>
              <div style="font-size:15px;font-weight:700;line-height:1.6">${escapeHtml(ep.cliffhanger)}</div>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              ${nextId ? `<button class="primary-btn" id="btn-next-ep">▶ 續追下一話：${escapeHtml(nextLabel)}</button>` : ''}
              <button class="secondary-btn" id="btn-write-sequel" style="flex:1;min-width:200px">✍️ 用西幻導演室無縫續寫下一卷</button>
              <button class="secondary-btn" id="btn-replay-ep" style="flex:1">↺ 再刷一次本話</button>
              <button class="secondary-btn" id="btn-back-list" style="flex:1">← 返回片單</button>
            </div>
          </div>
        </div>
      `;
      if (nextId) $('#btn-next-ep').onclick = () => startEpisode(nextId, true);
      $('#btn-write-sequel').onclick = () => {
        dramaRun = null;
        dramaMode = 'director';
        directorContinueEpId = ep.id;
        directorCategory = ep._packTag === 'magic_world' ? 'magic_world' : ep._packTag === 'narnia' ? 'narnia' : (ep.genre === 'horror' ? 'folklore' : 'dogblood');
        directorGenre = ep.genre || 'romance';
        directorLevel = ep.level || 'N2';
        directorSceneCount = ep.isNovelLength ? 20 : 10;
        directorMatchedCache = null;
        render();
        showToast(`🎬 已自動帶入上一卷斷章，直接點生成即可無縫續追 ${directorSceneCount} 幕 3 槽下一卷！`);
      };
      $('#btn-replay-ep').onclick = () => startEpisode(ep.id, true);
      $('#btn-back-list').onclick = () => { dramaRun = null; render(); };
      return;
    }

    // 集末 20 秒閃回快考
    if (run.recapMode) {
      const rq = ep.recap[run.recapIdx];
      if (!run._recapOpts || run._recapOptsIdx !== run.recapIdx) {
        run._recapOpts = shuffle(rq.options);
        run._recapOptsIdx = run.recapIdx;
      }
      container.innerHTML = `
        <div class="theater-wrap">
          <div class="theater-header">
            <button class="secondary-btn" id="btn-exit-drama">← 返回片單</button>
            <span class="badge badge-level">⚡ 集末 20 秒名場面閃回 ${run.recapIdx + 1}/${ep.recap.length}</span>
          </div>
          <div class="stage-card genre-${ep.genre}">
            <div style="font-size:12px;color:var(--gold);font-weight:800;margin-bottom:6px">記憶固化（Intra-Session Retrieval）</div>
            <h3 style="margin:0 0 14px;font-size:17px;line-height:1.5">${escapeHtml(rq.q)}</h3>
            <div class="choices-grid" style="grid-template-columns:1fr">
              ${run._recapOpts.map((opt, idx) => {
                let cls = '';
                if (run.recapAnswered) {
                  if (opt === rq.answer) cls = 'correct';
                  else if (opt === run.recapSelected) cls = 'wrong';
                }
                return `
                  <button class="choice-btn ${cls}" data-ropt="${escapeHtml(opt)}" ${run.recapAnswered ? 'disabled' : ''}>
                    <span class="choice-key">${idx + 1}</span>
                    <span>${escapeHtml(opt)}</span>
                  </button>
                `;
              }).join('')}
            </div>
            ${run.recapAnswered ? `
              <div class="breakdown-card">
                <strong>${run.recapSelected === rq.answer ? '✅ 記憶鎖定成功！' : '💡 趁熱再記一次：'}</strong>
                <div style="font-size:13px;margin-top:4px;color:var(--muted)">${escapeHtml(rq.explain)}</div>
                <button class="primary-btn" id="btn-recap-next" style="margin-top:12px">
                  ${run.recapIdx + 1 < ep.recap.length ? '下一題閃回 →' : '解鎖本集懸念斷章 🔥'}
                </button>
              </div>
            ` : ''}
          </div>
        </div>
      `;

      $('#btn-exit-drama').onclick = () => { dramaRun = null; render(); };
      container.querySelectorAll('[data-ropt]').forEach((btn) => {
        btn.onclick = () => {
          const picked = btn.dataset.ropt;
          run.recapAnswered = true;
          run.recapSelected = picked;
          if (picked === rq.answer) run.recapScore += 1;
          Store.bumpDaily(state, { reviews: 1, seconds: 6 });
          Store.saveState(state);
          renderDramaPlayer(container);
        };
      });
      const nextBtn = $('#btn-recap-next');
      if (nextBtn) {
        nextBtn.onclick = () => {
          if (run.recapIdx + 1 < ep.recap.length) {
            run.recapIdx += 1;
            run.recapAnswered = false;
            run.recapSelected = null;
            renderDramaPlayer(container);
          } else {
            run.finished = true;
            state.episodeProgress[ep.id] = { sceneIndex: ep.scenes.length, completed: true, bestRecall: run.recapScore };
            Store.bumpDaily(state, { dramas: 1 });
            Store.saveState(state);
            render();
          }
        };
      }
      return;
    }

    // 單幕演出與 2 槽 / 3 槽（2 單字＋1 文法）解碼
    const scene = ep.scenes[run.sceneIdx];
    const totalSlots = run.slotOrder.length;
    const is3Slot = totalSlots === 3;
    const isDone = run.step >= totalSlots;
    const currentTrack = !isDone ? run.slotOrder[run.step] : null;
    const useKana = Boolean(state.kanaOnly && !peekKanjiThisScene && Kana);
    const kanaParts = useKana ? Kana.extractSceneKanaParts(scene) : null;
    const rawSegs = getSceneSegments(scene);
    const dispSegs = useKana ? kanaParts.segments : rawSegs;

    function renderSlot(track) {
      const isFilled = Boolean(run.filled[track]);
      const isActive = currentTrack === track;
      const label = track === 'vocab'
        ? (is3Slot ? '① 單字 1' : totalSlots === 1 ? '單字填入' : '① 單字／活用')
        : track === 'vocab2'
          ? '② 單字 2'
          : (scene.grammar?.isKeigo ? (is3Slot ? '③ 敬語／文法' : totalSlots === 1 ? '敬語／文法' : '② 敬語／文法') : (is3Slot ? '③ 文法骨幹' : totalSlots === 1 ? '文法填入' : '② 文法骨幹'));
      const slotCls = track === 'vocab' ? 'vocab' : track === 'vocab2' ? 'vocab2' : 'grammar';
      const cls = isFilled
        ? `filled-${slotCls}`
        : `slot-${slotCls}` + (isActive ? ' active-slot' : '');
      const filledText = isFilled
        ? (useKana ? (kanaParts.answers[track] || Kana.toPureKana(run.filled[track], scene)) : run.filled[track])
        : label;
      return `<span class="slot-pill ${cls}">${escapeHtml(filledText)}</span>`;
    }

    const hintTexts = [];
    if (currentTrack === 'vocab' || currentTrack === 'vocab2') {
      const vObj = getSceneTarget(scene, currentTrack);
      if (vObj) {
        if (run.hintLevel >= 1) hintTexts.push(`讀音／詞性：<strong>${escapeHtml(vObj.reading)}</strong>（${escapeHtml(vObj.pos)}）`);
        if (run.hintLevel >= 2) hintTexts.push(`活用提示：${escapeHtml(vObj.conjHint)}`);
        if (run.hintLevel >= 3) hintTexts.push(`中文意思：<strong>${escapeHtml(vObj.meaning)}</strong>`);
      }
    } else if (currentTrack === 'grammar' && scene.grammar) {
      if (run.hintLevel >= 1) hintTexts.push(`文法家族：<strong>${escapeHtml(scene.grammar.family)}</strong>（${scene.grammar.level}${scene.grammar.isKeigo ? '・敬語' : ''}）`);
      if (run.hintLevel >= 2) hintTexts.push(`接續公式：<code>${escapeHtml(scene.grammar.connection)}</code>`);
      if (run.hintLevel >= 3) hintTexts.push(`中文語氣：<strong>${escapeHtml(scene.grammar.meaning)}</strong>`);
    }

    const choices = currentTrack ? (run.choicesCache[currentTrack] || []) : [];
    let dialogueInner = '';
    if (isDone) {
      dialogueInner = useKana ? `<span style="letter-spacing:0.04em">${escapeHtml(kanaParts.full)}</span>` : scene.fullRuby;
    } else {
      let built = '';
      for (let i = 0; i < totalSlots; i++) {
        built += escapeHtml(dispSegs[i] || '') + renderSlot(run.slotOrder[i]);
      }
      built += escapeHtml(dispSegs[totalSlots] || '');
      dialogueInner = useKana ? `<span style="letter-spacing:0.04em">${built}</span>` : built;
    }

    const hideZhNow = Boolean(state.hideZh && !peekZhThisScene);
    const activeTarget = currentTrack ? getSceneTarget(scene, currentTrack) : null;
    const beatPromptHtml = currentTrack === 'vocab' && activeTarget
      ? `<span style="color:var(--scarlet)">●</span> 第 ${run.step + 1}/${totalSlots} 拍：填入單字${is3Slot ? '①' : ''}（${escapeHtml(activeTarget.meaning)}）`
      : currentTrack === 'vocab2' && activeTarget
        ? `<span style="color:var(--gold)">●</span> 第 ${run.step + 1}/${totalSlots} 拍：填入單字②（${escapeHtml(activeTarget.meaning)}）`
        : currentTrack === 'grammar' && scene.grammar
          ? `<span style="color:var(--teal)">●</span> 第 ${run.step + 1}/${totalSlots} 拍：填入${scene.grammar.isKeigo ? '敬語' : '文法'}句型（${escapeHtml(scene.grammar.family)}）`
          : '';

    const hasRecap = Array.isArray(ep.recap) && ep.recap.length > 0;

    container.innerHTML = `
      <div class="theater-wrap">
        <div class="theater-header">
          <button class="secondary-btn" id="btn-exit-drama">← 片單（已自動存檔）</button>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <span class="badge badge-level">${ep.number} · ${ep.level}</span>
            <span class="badge badge-genre">第 ${run.sceneIdx + 1}/${ep.scenes.length} 幕</span>
            ${is3Slot ? '<span class="badge badge-keigo">⚡ 3槽(2詞+1文法)</span>' : ''}
            ${state.kanaOnly ? `<span class="badge badge-keigo">${useKana ? 'あ 純假名' : '👁️ 暫看漢字'}</span>` : ''}
            ${state.hideZh ? `<span class="badge badge-keigo">${hideZhNow ? '中 中文已關' : '👁️ 暫看中文'}</span>` : ''}
          </div>
        </div>

        <div class="stage-card genre-${ep.genre}">
          <div class="scene-dots">
            ${ep.scenes.map((_, i) => `<div class="scene-dot ${i < run.sceneIdx ? 'done' : i === run.sceneIdx ? 'current' : ''}"></div>`).join('')}
          </div>

          <div class="stage-direction">${escapeHtml(scene.stage)}</div>

          <div class="speaker-row">
            <div class="avatar-chip">${scene.avatar}</div>
            <div>
              <div class="speaker-name">${escapeHtml(scene.speaker)}</div>
              <div class="speaker-role">${escapeHtml(scene.role)}</div>
            </div>
            <div style="margin-left:auto;display:flex;gap:6px;flex-wrap:wrap">
              ${state.kanaOnly ? `<button class="icon-btn" id="btn-peek-kanji" style="font-size:12px">${peekKanjiThisScene ? 'あ 回純假名' : '👁️ 偷看漢字'}</button>` : ''}
              ${state.hideZh ? `<button class="icon-btn" id="btn-peek-zh-top" style="font-size:12px">${peekZhThisScene ? '🙈 隱藏中文' : '👁️ 偷看中文'}</button>` : ''}
              ${isDone ? `<button class="icon-btn" id="btn-speak-scene">🔊 朗讀台詞</button>` : ''}
            </div>
          </div>

          <div class="dialogue-box">
            <div class="jp-line">${dialogueInner}</div>
            ${hideZhNow ? `
              <div class="zh-hidden-bar" id="zh-hidden-bar">
                <span>🙈 台詞情境中文已隱藏（全日文語境挑戰）</span>
                <button class="icon-btn" id="btn-peek-zh" style="font-size:11.5px;padding:4px 10px">👁️ 偷看中文</button>
              </div>
            ` : `
              <div class="zh-sub">台詞情境：${escapeHtml(scene.zh)}</div>
            `}
          </div>

          ${!isDone ? `
            <div class="beat-header">
              <div class="beat-title">${beatPromptHtml}</div>
              <button class="icon-btn" id="btn-hint" ${run.hintLevel >= 3 ? 'disabled' : ''}>
                💡 提示 (${run.hintLevel}/3)
              </button>
            </div>

            ${hintTexts.length ? `<div class="hint-box">${hintTexts.join('<br>')}</div>` : ''}

            <div class="choices-grid">
              ${choices.map((opt, idx) => {
                const displayOpt = useKana ? Kana.formatChoice(opt, currentTrack, scene) : opt;
                return `
                  <button class="choice-btn" data-opt="${escapeHtml(opt)}">
                    <span class="choice-key">${idx + 1}</span>
                    <span>${escapeHtml(displayOpt)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            ${run.ngMsg ? `<div class="ng-banner">🎬 <strong>NG 重拍！</strong> ${escapeHtml(run.ngMsg)}</div>` : ''}
          ` : `
            <div class="breakdown-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                <strong style="color:var(--ok)">✨ 演出成功！${is3Slot ? '3 槽（2 單字＋1 文法）' : totalSlots === 1 ? '原句實戰' : '雙軌'}記憶已同步強化</strong>
                <span style="font-size:12px;color:var(--muted)">FSRS 已更新下次複習間隔</span>
              </div>
              <div class="breakdown-grid ${is3Slot ? 'cols-3' : ''}">
                ${scene.vocab ? `
                  <div class="track-pill">
                    <span style="color:var(--scarlet);font-weight:800">單字${is3Slot ? '①' : ''} · ${scene.vocab.level}${scene.vocab.isKeigo ? ' · 敬語' : ''}</span>
                    <strong>${useKana ? escapeHtml(scene.vocab.reading) : `${escapeHtml(scene.vocab.word)}（${escapeHtml(scene.vocab.reading)}）`}</strong>
                    <div>${escapeHtml(scene.vocab.meaning)}｜${escapeHtml(scene.vocab.pos)}</div>
                    <div style="color:var(--muted);margin-top:4px">${escapeHtml(useKana ? Kana.toPureKana(scene.vocab.conjHint, scene) : scene.vocab.conjHint)}</div>
                  </div>
                ` : ''}
                ${is3Slot && scene.vocab2 ? `
                  <div class="track-pill">
                    <span style="color:var(--gold);font-weight:800">單字② · ${scene.vocab2.level}${scene.vocab2.isKeigo ? ' · 敬語' : ''}</span>
                    <strong>${useKana ? escapeHtml(scene.vocab2.reading) : `${escapeHtml(scene.vocab2.word)}（${escapeHtml(scene.vocab2.reading)}）`}</strong>
                    <div>${escapeHtml(scene.vocab2.meaning)}｜${escapeHtml(scene.vocab2.pos)}</div>
                    <div style="color:var(--muted);margin-top:4px">${escapeHtml(useKana ? Kana.toPureKana(scene.vocab2.conjHint, scene) : scene.vocab2.conjHint)}</div>
                  </div>
                ` : ''}
                ${scene.grammar ? `
                  <div class="track-pill">
                    <span style="color:var(--teal);font-weight:800">文法軌道 · ${scene.grammar.level}${scene.grammar.isKeigo ? ' · 敬語' : ''}</span>
                    <strong>${escapeHtml(useKana ? Kana.toPureKana(scene.grammar.pattern, scene) : scene.grammar.pattern)}</strong>
                    <div>${escapeHtml(scene.grammar.meaning)}</div>
                    <div style="color:var(--muted);margin-top:4px">接續：${escapeHtml(scene.grammar.connection)}<br>${escapeHtml(scene.grammar.nuance)}</div>
                  </div>
                ` : ''}
              </div>
              <button class="primary-btn" id="btn-next-scene" style="margin-top:14px">
                ${run.sceneIdx + 1 < ep.scenes.length ? `下一幕反轉（第 ${run.sceneIdx + 2}/${ep.scenes.length} 幕）→` : (hasRecap ? '進入 20 秒名場面閃回快考 ⚡' : '完成本卷 20 幕實戰結算 🎉')}
              </button>
            </div>
          `}
        </div>
      </div>
    `;

    $('#btn-exit-drama').onclick = () => { Speech.stop(); dramaRun = null; render(); };

    const peekBtn = $('#btn-peek-kanji');
    if (peekBtn) {
      peekBtn.onclick = () => {
        peekKanjiThisScene = !peekKanjiThisScene;
        renderDramaPlayer(container);
      };
    }

    const togglePeekZh = () => {
      peekZhThisScene = !peekZhThisScene;
      renderDramaPlayer(container);
    };
    const peekZhBtn = $('#btn-peek-zh');
    if (peekZhBtn) peekZhBtn.onclick = togglePeekZh;
    const peekZhTopBtn = $('#btn-peek-zh-top');
    if (peekZhTopBtn) peekZhTopBtn.onclick = togglePeekZh;

    const hintBtn = $('#btn-hint');
    if (hintBtn) {
      hintBtn.onclick = () => {
        run.hintLevel = Math.min(3, run.hintLevel + 1);
        renderDramaPlayer(container);
      };
    }

    const speakBtn = $('#btn-speak-scene');
    if (speakBtn) speakBtn.onclick = () => Speech.speak(scene.fullPlain, state.speechRate);

    container.querySelectorAll('[data-opt]').forEach((btn) => {
      btn.onclick = () => handleDramaChoice(btn.dataset.opt, btn, container);
    });

    const nextSceneBtn = $('#btn-next-scene');
    if (nextSceneBtn) {
      nextSceneBtn.onclick = () => {
        Speech.stop();
        if (run.sceneIdx + 1 < ep.scenes.length) {
          dramaRun = createSceneState(ep, run.sceneIdx + 1);
          renderDramaPlayer(container);
        } else if (hasRecap) {
          run.recapMode = true;
          run.recapIdx = 0;
          renderDramaPlayer(container);
        } else {
          run.finished = true;
          state.episodeProgress[ep.id] = { sceneIndex: ep.scenes.length, completed: true, bestRecall: 0 };
          Store.bumpDaily(state, { dramas: 1 });
          Store.saveState(state);
          render();
        }
      };
    }
  }

  function handleDramaChoice(picked, btnEl, container) {
    const run = dramaRun;
    const scene = run.ep.scenes[run.sceneIdx];
    const track = run.slotOrder[run.step];
    const target = getSceneTarget(scene, track);

    if (picked === target.answer) {
      run.filled[track] = picked;
      run.ngMsg = '';
      const rating = run.mistakes > 0 ? 1 : (run.hintLevel >= 2 ? 2 : (run.hintLevel === 0 ? 4 : 3));
      recordFSRS(track, target, rating);

      run.step += 1;
      run.hintLevel = 0;
      run.mistakes = 0;

      if (run.step >= run.slotOrder.length) {
        const elapsedSec = Math.max(4, Math.min(90, Math.round((Date.now() - run.sceneStart) / 1000)));
        Store.bumpDaily(state, { reviews: run.slotOrder.length, seconds: elapsedSec });
        const prev = state.episodeProgress[run.ep.id] || { sceneIndex: 0, completed: false };
        state.episodeProgress[run.ep.id] = {
          ...prev,
          sceneIndex: Math.max(prev.sceneIndex, run.sceneIdx + 1)
        };
        Store.saveState(state);
        if (state.autoSpeak) Speech.speak(scene.fullPlain, state.speechRate);
      }
      renderDramaPlayer(container);
    } else {
      run.mistakes += 1;
      run.ngMsg = scene.ng;
      btnEl.classList.add('wrong');
      recordFSRS(track, target, 1);
      setTimeout(() => renderDramaPlayer(container), 260);
    }
  }

  /* ===================== TAB 2: 5 秒閃擊 ===================== */
  function pickPersonalNoteQuestion(pool) {
    const now = Date.now();
    const scored = pool.map((p) => {
      const c = state.cards[`v:${p.id}`];
      const dueBoost = (c && c.due <= now) ? 60 : (!c ? 20 : 0);
      const freqBoost = Math.min(24, (p.freq || 1) * 2.5);
      const diffBoost = (c?.difficulty || 5) * 2;
      return { p, score: dueBoost + freqBoost + diffBoost + Math.random() * 35 };
    }).sort((a, b) => b.score - a.score);
    const target = scored[0].p;
    const allNotes = window.AKAMI_PERSONAL_NOTES || pool;
    const sameCat = allNotes.filter((x) => x.id !== target.id && x.category === target.category);
    const otherCat = allNotes.filter((x) => x.id !== target.id && x.category !== target.category);
    const distractors = [
      ...shuffle(sameCat).slice(0, 2),
      ...shuffle(otherCat)
    ].filter((x) => x.meaning !== target.meaning).slice(0, 3).map((x) => x.meaning);
    return {
      type: 'note',
      target,
      options: shuffle([target.meaning, ...distractors])
    };
  }

  function pickGrammarBankQuestion(pool) {
    const now = Date.now();
    const scored = pool.map((g) => {
      const c = state.cards[`g:${g.id}`];
      const dueBoost = (c && c.due <= now) ? 65 : (!c ? 25 : 0);
      const diffBoost = (c?.difficulty || 5) * 2;
      return { g, score: dueBoost + diffBoost + Math.random() * 40 };
    }).sort((a, b) => b.score - a.score);
    const target = scored[0].g;
    return {
      type: 'gbank',
      target,
      options: shuffle([target.answer, ...target.distractors])
    };
  }

  function pickCsvVocabQuestion(pool) {
    const now = Date.now();
    // 從 6,731 詞中抽樣 80 筆做 FSRS 優先度排序（確保 < 1ms 零延遲）
    const sample = pool.length > 80
      ? Array.from({ length: 80 }, () => pool[Math.floor(Math.random() * pool.length)])
      : pool;
    const scored = sample.map((w) => {
      const c = state.cards[`v:${w.id}`];
      const dueBoost = (c && c.due <= now) ? 70 : (!c ? 25 : 0);
      const diffBoost = (c?.difficulty || 5) * 2;
      return { w, score: dueBoost + diffBoost + Math.random() * 30 };
    }).sort((a, b) => b.score - a.score);
    const target = scored[0].w;
    const others = [];
    const seenMeaning = new Set([target.meaning]);
    let tries = 0;
    while (others.length < 3 && tries < 60) {
      tries++;
      const cand = pool[Math.floor(Math.random() * pool.length)];
      if (cand && cand.id !== target.id && cand.meaning && !seenMeaning.has(cand.meaning)) {
        seenMeaning.add(cand.meaning);
        others.push(cand.meaning);
      }
    }
    return {
      type: 'csv',
      target,
      options: shuffle([target.meaning, ...others])
    };
  }

  function buildBlitzQuestion(filter) {
    const allEps = getAllEpisodes();
    const scenes = [];
    allEps.forEach((ep) => {
      ep.scenes.forEach((s) => scenes.push({ ep, s }));
    });
    const noteBank = window.AKAMI_PERSONAL_NOTES || [];
    const gBank = getGrammarBank();

    const matchLevel = (lv, isKeigo) => {
      if (filter === 'ALL' || filter === 'DUE' || filter === 'NOTES' || filter === 'GRAMMAR' || filter === 'CSV_VOCAB') return true;
      if (filter === 'N1-N3') return ['N1', 'N2', 'N3'].includes(lv);
      if (filter === 'KEIGO') return Boolean(isKeigo);
      return lv === filter;
    };

    const gBankPool = gBank.filter((g) => matchLevel(g.level, g.isKeigo));
    const tfPool = (window.AKAMI_TF_BANK || []).filter((t) =>
      filter === 'NOTES' ? Boolean(t.isPersonalNote) : matchLevel(t.level, t.isKeigo)
    );
    const scenePool = scenes.filter(({ ep, s }) =>
      filter === 'NOTES'
        ? Boolean(ep.isPersonalNote)
        : (matchLevel(s.grammar.level, s.grammar.isKeigo || s.vocab.isKeigo) || matchLevel(ep.level, ep.hasKeigo))
    );
    const notePool = noteBank.filter((p) => {
      if (filter === 'NOTES' || filter === 'ALL' || filter === 'DUE') return true;
      if (filter === 'KEIGO') return p.category === '自他動詞・敬語修正';
      if (filter === 'N1-N3') return ['N1', 'N2', 'N3'].includes(p.level);
      return p.level === filter;
    });
    const csvPool = importedCache.filter((w) => matchLevel(w.level, false));

    const roll = Math.random();

    // 專屬「📚 萬詞原句 (6,731)」模式：100% 抽 wynick27 原汁原味單字＋原書例句！
    if (filter === 'CSV_VOCAB' && csvPool.length >= 4) {
      return pickCsvVocabQuestion(csvPool);
    }

    // 專屬「📖 全量文法 (523)」模式：100% 抽完整 523 N1–N5 文法紅果句型！
    if (filter === 'GRAMMAR' && gBankPool.length > 0) {
      return pickGrammarBankQuestion(gBankPool);
    }

    // 專屬「📓 歷年筆記」模式：55% 個人筆記閃卡 + 20% 筆記錯題是非排雷 + 25% EP.08/EP.09 劇集抽題
    if (filter === 'NOTES') {
      if (notePool.length >= 4 && roll < 0.55) {
        return pickPersonalNoteQuestion(notePool);
      }
      if (tfPool.length && roll < 0.75) {
        const item = tfPool[Math.floor(Math.random() * tfPool.length)];
        return { type: 'tf', item };
      }
    } else {
      // 38% 抽 523 全量文法庫紅果填空題！
      if (gBankPool.length > 0 && roll < 0.38) {
        return pickGrammarBankQuestion(gBankPool);
      }
      // 18% 是非快判（含敬語地雷與筆記錯題）
      if (tfPool.length && roll < 0.56) {
        const item = tfPool[Math.floor(Math.random() * tfPool.length)];
        return { type: 'tf', item };
      }
      // 16% 穿插使用者歷年課堂筆記閃卡
      if (notePool.length >= 4 && roll < 0.72) {
        return pickPersonalNoteQuestion(notePool);
      }
      // 若使用者載入了 wynick27 6,731 萬詞庫，20% 機率穿插萬詞題！
      if (csvPool.length >= 4 && roll > 0.80) {
        return pickCsvVocabQuestion(csvPool);
      }
    }

    const pool = scenePool.length ? scenePool : scenes;
    // FSRS 優先挑到期或難度高的題目
    const now = Date.now();
    const scored = pool.map((entry) => {
      const vc = state.cards[`v:${entry.s.vocab.id}`];
      const gc = state.cards[`g:${entry.s.grammar.id}`];
      const dueBoost = ((vc && vc.due <= now) || (gc && gc.due <= now)) ? 50 : 0;
      const diffBoost = ((vc?.difficulty || 5) + (gc?.difficulty || 5)) * 2;
      return { entry, score: dueBoost + diffBoost + Math.random() * 25 };
    }).sort((a, b) => b.score - a.score);

    const pick = scored[0].entry;
    const askGrammar = Math.random() < 0.55;
    const target = askGrammar ? pick.s.grammar : pick.s.vocab;
    return {
      type: askGrammar ? 'grammar' : 'vocab',
      ep: pick.ep,
      scene: pick.s,
      target,
      options: shuffle([target.answer, ...target.distractors])
    };
  }

  function renderBlitzTab(container) {
    if (!blitzRun) {
      const noteCount = (window.AKAMI_PERSONAL_NOTES || []).length;
      const gBankCount = getGrammarBank().length;
      const csvCount = importedCache.length;
      const filters = [
        { id: 'N1-N3', label: '🔥 N1–N3 衝刺' },
        { id: 'CSV_VOCAB', label: csvCount > 0 ? `📚 萬詞原句 (${csvCount.toLocaleString()})` : '📚 萬詞原句 (先一鍵載入)' },
        { id: 'GRAMMAR', label: `📖 全量文法 (${gBankCount})` },
        { id: 'NOTES', label: `📓 歷年筆記 (${noteCount})`, keigo: true },
        { id: 'KEIGO', label: '🙇 敬語排雷', keigo: true },
        { id: 'ALL', label: '全部 N1–N5' },
        { id: 'DUE', label: '⏰ 到期複習優先' },
        { id: 'N1', label: 'N1' },
        { id: 'N2', label: 'N2' },
        { id: 'N3', label: 'N3' },
        { id: 'N4', label: 'N4' },
        { id: 'N5', label: 'N5' }
      ];
      container.innerHTML = `
        <div class="mode-card">
          <div class="ep-badges" style="margin-bottom:8px">
            <span class="badge badge-level">⚡ 5 秒微反應模式</span>
            <span class="badge badge-keigo">${gBankCount} 文法 × ${csvCount > 0 ? csvCount.toLocaleString() : '6,731'} 萬詞原句 × 敬語 × 歷年筆記</span>
          </div>
          <h2 style="margin:0 0 6px;font-size:19px">等紅燈 5 秒就能練 1 題</h2>
          <p style="margin:0 0 14px;font-size:13px;color:var(--muted)">
            已全量整合 <strong>${gBankCount} 個 JLPT N1–N5 紅果劇風文法</strong>、敬語與錯題是非快判、以及你的 <strong>${noteCount} 筆歷年筆記核心詞</strong>。隨時做完 1 題就能收工，進度即刻寫入 FSRS。
            ${csvCount > 0 ? `<br><strong style="color:var(--ok)">✓ 已載入 ${csvCount.toLocaleString()} 筆 N1–N5 萬詞庫，可選「📚 萬詞原句」專刷乾淨原書例句！</strong>` : ''}
          </p>

          <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px">1. 挑選範圍</div>
          <div class="filter-row" id="blitz-filters">
            ${filters.map((f) => `<button class="chip ${f.keigo ? 'keigo-chip' : ''} ${blitzFilter === f.id ? 'active' : ''}" data-bf="${f.id}">${f.label}</button>`).join('')}
          </div>

          ${blitzFilter === 'CSV_VOCAB' && csvCount < 4 ? `
            <div style="margin:12px 0;padding:12px;border-radius:12px;background:rgba(217,56,41,0.08);border:1px solid rgba(217,56,41,0.3);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
              <div style="font-size:12.5px">尚未載入 6,731 萬詞庫，點右側一鍵抓取後即可專刷 N1–N5 原句單字！</div>
              <button class="primary-btn" id="btn-blitz-load-csv" style="width:auto;padding:8px 14px" ${oneClickLoading ? 'disabled' : ''}>
                ${oneClickLoading ? '⏳ 載入中...' : '🌐 一鍵載入 6,731 單字'}
              </button>
            </div>
          ` : ''}

          <div style="font-size:12px;font-weight:700;color:var(--muted);margin:12px 0 6px">2. 選擇時長（直接開戰）</div>
          <div class="choices-grid">
            <button class="primary-btn" data-bsec="0">⚡ 自由快刷（5 秒 1 題起）</button>
            <button class="secondary-btn" data-bsec="30">⏱ 30 秒極限連擊</button>
            <button class="secondary-btn" data-bsec="60">⏱ 1 分鐘通勤快閃</button>
            <button class="secondary-btn" data-bsec="180">🔥 3 分鐘專注衝刺</button>
          </div>
        </div>
      `;

      const bLoadBtn = $('#btn-blitz-load-csv');
      if (bLoadBtn) bLoadBtn.onclick = runOneClickFullLoad;

      container.querySelectorAll('[data-bf]').forEach((btn) => {
        btn.onclick = () => {
          blitzFilter = btn.dataset.bf;
          renderBlitzTab(container);
        };
      });
      container.querySelectorAll('[data-bsec]').forEach((btn) => {
        btn.onclick = () => {
          if (blitzFilter === 'CSV_VOCAB' && importedCache.length < 4) {
            showToast('請先點上方「🌐 一鍵載入 6,731 單字」即可專刷萬詞原句！');
            return;
          }
          startBlitz(Number(btn.dataset.bsec), blitzFilter);
        };
      });
      return;
    }

    // 限時結束結算
    if (blitzRun.ended) {
      const acc = blitzRun.total ? Math.round((blitzRun.score / blitzRun.total) * 100) : 0;
      container.innerHTML = `
        <div class="mode-card" style="text-align:center">
          <div style="font-size:32px;margin-bottom:6px">⚡</div>
          <h2 style="margin:0 0 8px">閃擊回合完成！</h2>
          <p style="color:var(--muted);font-size:14px">
            共答 <strong>${blitzRun.total}</strong> 題｜答對 <strong>${blitzRun.score}</strong> 題（正確率 <strong>${acc}%</strong>）｜最高連擊 <strong>${blitzRun.maxCombo}</strong> 🔥
          </p>
          <div style="display:flex;gap:10px;margin-top:16px">
            <button class="primary-btn" id="btn-blitz-again">再來一局 ⚡</button>
            <button class="secondary-btn" id="btn-blitz-menu">回設定</button>
          </div>
        </div>
      `;
      $('#btn-blitz-again').onclick = () => startBlitz(blitzRun.modeSeconds, blitzRun.filter);
      $('#btn-blitz-menu').onclick = () => { blitzRun = null; render(); };
      return;
    }

    const q = blitzRun.current;
    const pct = blitzRun.modeSeconds > 0 ? Math.max(0, (blitzRun.timeLeft / blitzRun.modeSeconds) * 100) : 100;

    let bodyHtml = '';
    if (q.type === 'gbank') {
      const g = q.target;
      bodyHtml = `
        <div class="ep-badges" style="margin-bottom:10px">
          <span class="badge badge-level">📖 全量文法庫 · ${g.level}</span>
          ${g.isKeigo ? '<span class="badge badge-keigo">🙇 敬語</span>' : ''}
          <span class="badge badge-genre">${escapeHtml(g.family)}</span>
        </div>
        <div class="dialogue-box">
          <div class="jp-line">
            ${blitzRun.answered
              ? `${escapeHtml(g.before)}<span class="slot-pill filled-grammar">${escapeHtml(g.answer)}</span>${escapeHtml(g.after)}`
              : `${escapeHtml(g.before)}<span class="slot-pill slot-grammar active-slot">？文法</span>${escapeHtml(g.after)}`}
          </div>
          <div class="zh-sub">${escapeHtml(g.zh)}</div>
        </div>
        <div class="choices-grid">
          ${q.options.map((opt, idx) => {
            let cls = '';
            if (blitzRun.answered) {
              if (opt === g.answer) cls = 'correct';
              else if (opt === blitzRun.selected) cls = 'wrong';
            }
            return `<button class="choice-btn ${cls}" data-bopt="${escapeHtml(opt)}" ${blitzRun.answered ? 'disabled' : ''}><span class="choice-key">${idx + 1}</span><span>${escapeHtml(opt)}</span></button>`;
          }).join('')}
        </div>
        ${blitzRun.answered ? `
          <div class="breakdown-card">
            <strong>${escapeHtml(g.pattern)}｜${escapeHtml(g.meaning)}</strong>
            <div style="font-size:12px;color:var(--muted);margin-top:4px">接續：${escapeHtml(g.connection)} — ${escapeHtml(g.nuance)}</div>
            <div style="display:flex;gap:8px;margin-top:10px">
              <button class="secondary-btn" id="btn-blitz-speak">🔊 朗讀</button>
              <button class="primary-btn" id="btn-blitz-next">下一題（Enter）→</button>
            </div>
          </div>
        ` : ''}
      `;
    } else if (q.type === 'tf') {
      bodyHtml = `
        <div class="ep-badges" style="margin-bottom:10px">
          <span class="badge badge-keigo">${q.item.isPersonalNote ? '📓 筆記錯題排雷' : (q.item.isKeigo ? '🙇 敬語排雷' : '⚠️ 接續是非快判')}</span>
          <span class="badge badge-level">${q.item.level}</span>
        </div>
        <div class="dialogue-box">
          <div style="font-size:16px;font-weight:700;white-space:pre-line;line-height:1.7">${escapeHtml(q.item.prompt)}</div>
        </div>
        <div class="tf-actions">
          <button class="tf-btn yes ${blitzRun.answered && q.item.isValid ? 'correct' : blitzRun.answered && blitzRun.selected === true && !q.item.isValid ? 'wrong' : ''}" data-tf="true" ${blitzRun.answered ? 'disabled' : ''}>✅ 正確自然（←）</button>
          <button class="tf-btn no ${blitzRun.answered && !q.item.isValid ? 'correct' : blitzRun.answered && blitzRun.selected === false && q.item.isValid ? 'wrong' : ''}" data-tf="false" ${blitzRun.answered ? 'disabled' : ''}>❌ 有文法／敬語地雷（→）</button>
        </div>
        ${blitzRun.answered ? `
          <div class="breakdown-card">
            <div>${escapeHtml(q.item.correction)}</div>
            <button class="primary-btn" id="btn-blitz-next" style="margin-top:10px">下一題（Enter）→</button>
          </div>
        ` : ''}
      `;
    } else if (q.type === 'note') {
      const showRead = state.showFurigana || blitzRun.answered;
      bodyHtml = `
        <div class="ep-badges" style="margin-bottom:10px">
          <span class="badge badge-keigo">📓 歷年筆記 · ${escapeHtml(q.target.category)}</span>
          <span class="badge badge-level">${q.target.level} · 記過 ${q.target.freq} 次（${escapeHtml(q.target.years)}）</span>
        </div>
        <div class="dialogue-box">
          <div class="jp-line">${escapeHtml(q.target.word)} ${showRead ? `<span style="font-size:15px;color:var(--muted)">（${escapeHtml(q.target.reading)}）</span>` : `<span style="font-size:12px;color:var(--muted)">（假名已隱藏：憑漢字提取讀音）</span>`}</div>
          <div class="zh-sub">請選出最精準的中文釋義或核心對照：</div>
        </div>
        <div class="choices-grid">
          ${q.options.map((opt, idx) => {
            let cls = '';
            if (blitzRun.answered) {
              if (opt === q.target.meaning) cls = 'correct';
              else if (opt === blitzRun.selected) cls = 'wrong';
            }
            return `<button class="choice-btn ${cls}" data-bopt="${escapeHtml(opt)}" ${blitzRun.answered ? 'disabled' : ''}><span class="choice-key">${idx + 1}</span><span>${escapeHtml(opt)}</span></button>`;
          }).join('')}
        </div>
        ${blitzRun.answered ? `
          <div class="breakdown-card">
            <strong>${escapeHtml(q.target.word)}（${escapeHtml(q.target.reading)}）＝ ${escapeHtml(q.target.meaning)}</strong>
            <div style="font-size:12.5px;color:var(--muted);margin-top:4px">${escapeHtml(q.target.tip)}</div>
            <div style="display:flex;gap:8px;margin-top:10px">
              <button class="secondary-btn" id="btn-blitz-speak">🔊 朗讀</button>
              <button class="primary-btn" id="btn-blitz-next">下一題（Enter）→</button>
            </div>
          </div>
        ` : ''}
      `;
    } else if (q.type === 'csv') {
      const showRead = state.showFurigana || blitzRun.answered;
      bodyHtml = `
        <div class="ep-badges" style="margin-bottom:10px">
          <span class="badge badge-level">📚 萬詞原句 · ${q.target.level}</span>
          <span class="badge badge-genre">${escapeHtml(q.target.pos || '詞彙')}</span>
          ${q.target.section ? `<span class="badge badge-keigo">${escapeHtml(q.target.section)}</span>` : ''}
        </div>
        <div class="dialogue-box">
          <div class="jp-line">${escapeHtml(q.target.word)} ${showRead ? `<span style="font-size:15px;color:var(--muted)">（${escapeHtml(q.target.reading)}）</span>` : ''}</div>
          ${q.target.example ? `<div class="zh-sub" style="margin-top:6px;color:var(--text)">原書例句：${escapeHtml(q.target.example)}</div>` : (q.target.chapter ? `<div class="zh-sub">${escapeHtml(q.target.chapter)}</div>` : '')}
        </div>
        <div class="choices-grid">
          ${q.options.map((opt, idx) => {
            let cls = '';
            if (blitzRun.answered) {
              if (opt === q.target.meaning) cls = 'correct';
              else if (opt === blitzRun.selected) cls = 'wrong';
            }
            return `<button class="choice-btn ${cls}" data-bopt="${escapeHtml(opt)}" ${blitzRun.answered ? 'disabled' : ''}><span class="choice-key">${idx + 1}</span><span>${escapeHtml(opt)}</span></button>`;
          }).join('')}
        </div>
        ${blitzRun.answered ? `
          <div class="breakdown-card">
            <strong>${escapeHtml(q.target.word)}（${escapeHtml(q.target.reading)}）＝ ${escapeHtml(q.target.meaning)}</strong>
            ${q.target.example ? `<div style="font-size:12.5px;color:var(--muted);margin-top:4px">${escapeHtml(q.target.example)}${q.target.exampleZh ? '｜' + escapeHtml(q.target.exampleZh) : ''}</div>` : ''}
            <div style="display:flex;gap:8px;margin-top:10px">
              <button class="secondary-btn" id="btn-blitz-speak">🔊 朗讀原句</button>
              <button class="primary-btn" id="btn-blitz-next">下一題（Enter）→</button>
            </div>
          </div>
        ` : ''}
      `;
    } else {
      const s = q.scene;
      const isGram = q.type === 'grammar';
      const order = getSceneSlotOrder(s);
      const segs = getSceneSegments(s);
      const renderBlitzPart = (t) => {
        const tgt = getSceneTarget(s, t);
        const isAsk = (isGram && t === 'grammar') || (!isGram && t === (q.track || 'vocab'));
        const cls = t === 'vocab' ? 'vocab' : t === 'vocab2' ? 'vocab2' : 'grammar';
        if (isAsk) return `<span class="slot-pill slot-${cls} active-slot">${t === 'grammar' ? '？文法' : '？單字'}</span>`;
        return `<span class="slot-pill filled-${cls}">${escapeHtml(tgt?.answer || '')}</span>`;
      };
      let blitzLine = '';
      for (let i = 0; i < order.length; i++) blitzLine += escapeHtml(segs[i] || '') + renderBlitzPart(order[i]);
      blitzLine += escapeHtml(segs[order.length] || '');

      bodyHtml = `
        <div class="ep-badges" style="margin-bottom:10px">
          <span class="badge badge-level">${q.target.level} · ${isGram ? '文法辨析' : '語境單字'}</span>
          ${q.target.isKeigo ? '<span class="badge badge-keigo">🙇 敬語</span>' : ''}
          <span class="badge badge-genre">${q.ep.genreLabel}</span>
        </div>
        <div class="dialogue-box">
          <div class="jp-line">${blitzRun.answered ? s.fullRuby : blitzLine}</div>
          <div class="zh-sub">${escapeHtml(s.zh)}</div>
        </div>
        <div class="choices-grid">
          ${q.options.map((opt, idx) => {
            let cls = '';
            if (blitzRun.answered) {
              if (opt === q.target.answer) cls = 'correct';
              else if (opt === blitzRun.selected) cls = 'wrong';
            }
            return `<button class="choice-btn ${cls}" data-bopt="${escapeHtml(opt)}" ${blitzRun.answered ? 'disabled' : ''}><span class="choice-key">${idx + 1}</span><span>${escapeHtml(opt)}</span></button>`;
          }).join('')}
        </div>
        ${blitzRun.answered ? `
          <div class="breakdown-card">
            <strong>${isGram ? `${escapeHtml(s.grammar.pattern)}｜${escapeHtml(s.grammar.meaning)}` : `${escapeHtml(s.vocab.word)}（${escapeHtml(s.vocab.reading)}）｜${escapeHtml(s.vocab.meaning)}`}</strong>
            <div style="font-size:12px;color:var(--muted);margin-top:4px">${isGram ? `接續：${escapeHtml(s.grammar.connection)} — ${escapeHtml(s.grammar.nuance)}` : escapeHtml(s.vocab.conjHint)}</div>
            <div style="display:flex;gap:8px;margin-top:10px">
              <button class="secondary-btn" id="btn-blitz-speak">🔊 朗讀</button>
              <button class="primary-btn" id="btn-blitz-next">下一題（Enter）→</button>
            </div>
          </div>
        ` : ''}
      `;
    }

    container.innerHTML = `
      <div class="mode-card">
        <div class="theater-header" style="margin-bottom:8px">
          <button class="secondary-btn" id="btn-blitz-stop">■ 結束收工</button>
          <div style="font-size:13px;font-weight:800">
            🔥 ${blitzRun.combo} 連擊 ｜ ✅ ${blitzRun.score}/${blitzRun.total}
            ${blitzRun.modeSeconds > 0 ? ` ｜ ⏱ ${blitzRun.timeLeft}s` : ''}
          </div>
        </div>
        ${blitzRun.modeSeconds > 0 ? `<div class="timer-bar"><div class="timer-fill" style="width:${pct}%"></div></div>` : ''}
        ${bodyHtml}
      </div>
    `;

    $('#btn-blitz-stop').onclick = () => {
      if (blitzRun.timerId) clearInterval(blitzRun.timerId);
      blitzRun.ended = true;
      renderBlitzTab(container);
    };

    container.querySelectorAll('[data-tf]').forEach((btn) => {
      btn.onclick = () => submitBlitzAnswer(btn.dataset.tf === 'true', container);
    });
    container.querySelectorAll('[data-bopt]').forEach((btn) => {
      btn.onclick = () => submitBlitzAnswer(btn.dataset.bopt, container);
    });
    const speakBtn = $('#btn-blitz-speak');
    if (speakBtn) {
      if (q.scene) speakBtn.onclick = () => Speech.speak(q.scene.fullPlain, state.speechRate);
      else if (q.type === 'gbank') speakBtn.onclick = () => Speech.speak(q.target.fullPlain, state.speechRate);
      else if (q.type === 'note') speakBtn.onclick = () => Speech.speak(q.target.word.replace(/\s*vs\s*/g, '、'), state.speechRate);
      else if (q.type === 'csv') speakBtn.onclick = () => Speech.speak(q.target.example || q.target.word, state.speechRate);
    }
    const nextBtn = $('#btn-blitz-next');
    if (nextBtn) nextBtn.onclick = () => nextBlitzQuestion(container);
  }

  function startBlitz(seconds, filter) {
    if (blitzRun && blitzRun.timerId) clearInterval(blitzRun.timerId);
    blitzRun = {
      modeSeconds: seconds,
      filter,
      timeLeft: seconds,
      timerId: null,
      score: 0,
      combo: 0,
      maxCombo: 0,
      total: 0,
      answered: false,
      selected: null,
      ended: false,
      current: buildBlitzQuestion(filter),
      qStart: Date.now()
    };
    if (seconds > 0) {
      blitzRun.timerId = setInterval(() => {
        if (!blitzRun || blitzRun.ended || memoOpen) return;
        blitzRun.timeLeft -= 1;
        if (blitzRun.timeLeft <= 0) {
          clearInterval(blitzRun.timerId);
          blitzRun.ended = true;
        }
        if (activeTab === 'blitz') renderBlitzTab($('#view-container'));
      }, 1000);
    }
    render();
  }

  function submitBlitzAnswer(val, container) {
    if (!blitzRun || blitzRun.answered) return;
    const q = blitzRun.current;
    blitzRun.answered = true;
    blitzRun.selected = val;
    blitzRun.total += 1;

    let isCorrect = false;
    if (q.type === 'tf') isCorrect = (val === q.item.isValid);
    else if (q.type === 'csv' || q.type === 'note') isCorrect = (val === q.target.meaning);
    else isCorrect = (val === q.target.answer);

    if (isCorrect) {
      blitzRun.score += 1;
      blitzRun.combo += 1;
      blitzRun.maxCombo = Math.max(blitzRun.maxCombo, blitzRun.combo);
    } else {
      blitzRun.combo = 0;
    }

    const speedSec = (Date.now() - blitzRun.qStart) / 1000;
    const rating = isCorrect ? (speedSec <= 4.5 ? 4 : 3) : 1;

    if (q.type === 'grammar' || q.type === 'vocab') {
      recordFSRS(q.type, q.target, rating);
      if (state.autoSpeak && q.scene) Speech.speak(q.scene.fullPlain, state.speechRate);
    } else if (q.type === 'gbank') {
      recordFSRS('grammar', q.target, rating);
      if (state.autoSpeak) Speech.speak(q.target.fullPlain, state.speechRate);
    } else if (q.type === 'note') {
      recordFSRS('vocab', {
        id: q.target.id,
        word: q.target.word,
        reading: q.target.reading,
        level: q.target.level,
        meaning: q.target.meaning,
        isKeigo: q.target.category === '自他動詞・敬語修正'
      }, rating);
      if (state.autoSpeak) Speech.speak(q.target.word.replace(/\s*vs\s*/g, '、'), state.speechRate);
    } else if (q.type === 'csv') {
      recordFSRS('vocab', { id: q.target.id, word: q.target.word, reading: q.target.reading, level: q.target.level, meaning: q.target.meaning, isKeigo: false }, rating);
      if (state.autoSpeak) Speech.speak(q.target.example || q.target.word, state.speechRate);
    }

    Store.bumpDaily(state, { reviews: 1, seconds: Math.max(3, Math.min(30, Math.round(speedSec))) });
    Store.saveState(state);
    renderBlitzTab(container);
  }

  function nextBlitzQuestion(container) {
    if (!blitzRun) return;
    Speech.stop();
    blitzRun.current = buildBlitzQuestion(blitzRun.filter);
    blitzRun.answered = false;
    blitzRun.selected = null;
    blitzRun.qStart = Date.now();
    renderBlitzTab(container);
  }

  /* ===================== TAB 3: 構文鍊金台（含局末錯題回馬槍） ===================== */
  function startForge(count = 5, filter = dramaFilter) {
    const allScenes = [];
    getAllEpisodes().forEach((ep) => {
      ep.scenes.forEach((s) => {
        const match =
          filter === 'ALL' ||
          (filter === 'N1-N3' && ['N1', 'N2', 'N3'].includes(ep.level)) ||
          (filter === 'KEIGO' && (s.grammar.isKeigo || s.vocab.isKeigo)) ||
          ep.level === filter;
        if (match) allScenes.push({ ep, scene: s });
      });
    });

    const now = Date.now();
    const pool = (allScenes.length ? allScenes : getAllEpisodes().flatMap((ep) => ep.scenes.map((scene) => ({ ep, scene }))))
      .map((x) => {
        const vc = state.cards[`v:${x.scene.vocab.id}`];
        const gc = state.cards[`g:${x.scene.grammar.id}`];
        const prio = ((vc && vc.due <= now) || (gc && gc.due <= now) ? 40 : 0) + ((vc?.lapses || 0) + (gc?.lapses || 0)) * 12 + Math.random() * 20;
        return { ...x, prio };
      })
      .sort((a, b) => b.prio - a.prio)
      .slice(0, count);

    forgeRun = {
      queue: pool,
      retryQueue: [],
      idx: 0,
      step: 0,
      filled: {},
      hadMistakeThisItem: false,
      inRetry: false,
      done: false,
      perfectCount: 0,
      totalOriginal: pool.length,
      optsCache: null
    };
    prepareForgeOpts();
    render();
  }

  function prepareForgeOpts() {
    if (!forgeRun || forgeRun.done) return;
    const item = forgeRun.queue[forgeRun.idx];
    if (!item) return;
    forgeRun.optsCache = {
      vocab: shuffle([item.scene.vocab.answer, ...item.scene.vocab.distractors]),
      grammar: shuffle([item.scene.grammar.answer, ...item.scene.grammar.distractors])
    };
    if (item.scene.vocab2) {
      forgeRun.optsCache.vocab2 = shuffle([item.scene.vocab2.answer, ...item.scene.vocab2.distractors]);
    }
    forgeRun.step = 0;
    forgeRun.filled = {};
    forgeRun.hadMistakeThisItem = false;
  }

  function renderForgeTab(container) {
    if (!forgeRun) {
      container.innerHTML = `
        <div class="mode-card">
          <div class="ep-badges" style="margin-bottom:8px">
            <span class="badge badge-level">🔨 構文鍊金台（方案 A）</span>
            <span class="badge badge-keigo">強生成效應 × 局末錯題回馬槍</span>
          </div>
          <h2 style="margin:0 0 6px;font-size:19px">1–3 分鐘深度組句，徹底打通活用與接續</h2>
          <p style="margin:0 0 14px;font-size:13px;color:var(--muted)">
            先組出「目標單字的正確活用形」，再扣進「易混淆文法／敬語骨架」。凡是本局出錯的句子，結束前會自動觸發<strong>「回馬槍再檢索」</strong>直到鎖死長期記憶！
          </p>
          <div class="choices-grid">
            <button class="primary-btn" id="btn-forge-5">🔨 5 題快鍊（N1–N3 優先・約 2 分鐘）</button>
            <button class="secondary-btn" id="btn-forge-keigo">🙇 敬語專場 5 題</button>
            <button class="secondary-btn" id="btn-forge-all">🔥 全級別混戰 8 題（約 4 分鐘）</button>
            <button class="secondary-btn" id="btn-forge-n1">👹 N1／N2 硬核 5 題</button>
          </div>
        </div>
      `;
      $('#btn-forge-5').onclick = () => startForge(5, 'N1-N3');
      $('#btn-forge-keigo').onclick = () => startForge(5, 'KEIGO');
      $('#btn-forge-all').onclick = () => startForge(8, 'ALL');
      $('#btn-forge-n1').onclick = () => startForge(5, 'N1');
      return;
    }

    if (forgeRun.done) {
      container.innerHTML = `
        <div class="mode-card" style="text-align:center">
          <div style="font-size:32px;margin-bottom:6px">🏆</div>
          <h2 style="margin:0 0 8px">構文鍊金完成！</h2>
          <p style="color:var(--muted);font-size:14px">
            本局 <strong>${forgeRun.totalOriginal}</strong> 組高密度單字×文法皆已通過檢索（一次全對 ${forgeRun.perfectCount} 組）！
          </p>
          <div style="display:flex;gap:10px;margin-top:16px">
            <button class="primary-btn" id="btn-forge-more">再鍊 5 題 🔨</button>
            <button class="secondary-btn" id="btn-forge-back">回主選單</button>
          </div>
        </div>
      `;
      $('#btn-forge-more').onclick = () => startForge(5, dramaFilter);
      $('#btn-forge-back').onclick = () => { forgeRun = null; render(); };
      return;
    }

    const item = forgeRun.queue[forgeRun.idx];
    const s = item.scene;
    const order = getSceneSlotOrder(s);
    const totalSlots = order.length;
    const isDone = forgeRun.step >= totalSlots;
    const curTrack = !isDone ? order[forgeRun.step] : null;
    const opts = curTrack ? forgeRun.optsCache[curTrack] : [];
    const useKana = Boolean(state.kanaOnly && Kana);
    const kp = useKana ? Kana.extractSceneKanaParts(s) : null;
    const dispSegs = useKana ? kp.segments : getSceneSegments(s);

    const slotHtml = (t) => {
      const done = Boolean(forgeRun.filled[t]);
      const act = curTrack === t;
      const slotCls = t === 'vocab' ? 'vocab' : t === 'vocab2' ? 'vocab2' : 'grammar';
      const cls = done ? `filled-${slotCls}` : `slot-${slotCls}` + (act ? ' active-slot' : '');
      const text = done
        ? (useKana ? (kp.answers[t] || Kana.toPureKana(forgeRun.filled[t], s)) : forgeRun.filled[t])
        : (t === 'vocab' ? '單字①' : t === 'vocab2' ? '單字②' : '文法／敬語');
      return `<span class="slot-pill ${cls}">${escapeHtml(text)}</span>`;
    };

    let forgeLine = '';
    if (isDone) {
      forgeLine = useKana ? escapeHtml(kp.full) : s.fullRuby;
    } else {
      for (let i = 0; i < totalSlots; i++) forgeLine += escapeHtml(dispSegs[i] || '') + slotHtml(order[i]);
      forgeLine += escapeHtml(dispSegs[totalSlots] || '');
    }
    const curTarget = curTrack ? getSceneTarget(s, curTrack) : null;

    container.innerHTML = `
      <div class="mode-card">
        <div class="theater-header" style="margin-bottom:10px">
          <button class="secondary-btn" id="btn-forge-exit">← 退出</button>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${forgeRun.inRetry ? '<span class="badge badge-keigo">🔁 局末錯題回馬槍</span>' : `<span class="badge badge-level">第 ${forgeRun.idx + 1} / ${forgeRun.queue.length} 題</span>`}
            <span class="badge badge-genre">${s.grammar.level}${s.grammar.isKeigo ? '・敬語' : ''}</span>
            ${useKana ? '<span class="badge badge-keigo">あ 純假名</span>' : ''}
          </div>
        </div>

        <div class="dialogue-box">
          <div class="jp-line">${forgeLine}</div>
          <div class="zh-sub">目標句意：${escapeHtml(s.zh)}</div>
        </div>

        ${!isDone ? `
          <div class="beat-header">
            <div class="beat-title">
              ${(curTrack === 'vocab' || curTrack === 'vocab2')
                ? `🔨 拍 ${forgeRun.step + 1}/${totalSlots}：選出【${escapeHtml(curTarget.meaning)}】的正確詞形（${escapeHtml(curTarget.pos)}）`
                : `🔨 拍 ${forgeRun.step + 1}/${totalSlots}：選出【${escapeHtml(s.grammar.family)}】對應句型`}
            </div>
          </div>
          <div class="choices-grid">
            ${opts.map((opt, idx) => `<button class="choice-btn" data-fopt="${escapeHtml(opt)}"><span class="choice-key">${idx + 1}</span><span>${escapeHtml(useKana ? Kana.formatChoice(opt, curTrack, s) : opt)}</span></button>`).join('')}
          </div>
        ` : `
          <div class="breakdown-card">
            <strong style="color:var(--ok)">✨ 構文合成完畢！</strong>
            <div style="font-size:13px;margin-top:6px">
              <strong>${escapeHtml(s.vocab.word)}（${escapeHtml(s.vocab.reading)}）</strong>：${escapeHtml(s.vocab.conjHint)}<br>
              ${s.vocab2 ? `<strong>${escapeHtml(s.vocab2.word)}（${escapeHtml(s.vocab2.reading)}）</strong>：${escapeHtml(s.vocab2.conjHint)}<br>` : ''}
              <strong>${escapeHtml(s.grammar.pattern)}</strong>：${escapeHtml(s.grammar.connection)} — ${escapeHtml(s.grammar.nuance)}
            </div>
            <div style="display:flex;gap:8px;margin-top:12px">
              <button class="secondary-btn" id="btn-forge-speak">🔊 朗讀</button>
              <button class="primary-btn" id="btn-forge-next">下一題 →</button>
            </div>
          </div>
        `}
      </div>
    `;

    $('#btn-forge-exit').onclick = () => { forgeRun = null; render(); };
    const speakBtn = $('#btn-forge-speak');
    if (speakBtn) speakBtn.onclick = () => Speech.speak(s.fullPlain, state.speechRate);

    container.querySelectorAll('[data-fopt]').forEach((btn) => {
      btn.onclick = () => {
        const picked = btn.dataset.fopt;
        const target = getSceneTarget(s, curTrack);
        if (picked === target.answer) {
          forgeRun.filled[curTrack] = picked;
          recordFSRS(curTrack, target, forgeRun.hadMistakeThisItem ? 2 : 4);
          forgeRun.step += 1;
          if (forgeRun.step >= totalSlots) {
            Store.bumpDaily(state, { reviews: totalSlots, seconds: 16 });
            Store.saveState(state);
            if (!forgeRun.hadMistakeThisItem && !forgeRun.inRetry) forgeRun.perfectCount += 1;
            if (forgeRun.hadMistakeThisItem && !forgeRun.inRetry) forgeRun.retryQueue.push(item);
            if (state.autoSpeak) Speech.speak(s.fullPlain, state.speechRate);
          }
          renderForgeTab(container);
        } else {
          forgeRun.hadMistakeThisItem = true;
          btn.classList.add('wrong');
          recordFSRS(curTrack, target, 1);
          showToast('這題已加入局末「錯題回馬槍」，等會再強化一次！');
        }
      };
    });

    const nextBtn = $('#btn-forge-next');
    if (nextBtn) {
      nextBtn.onclick = () => {
        Speech.stop();
        if (forgeRun.idx + 1 < forgeRun.queue.length) {
          forgeRun.idx += 1;
          prepareForgeOpts();
        } else if (!forgeRun.inRetry && forgeRun.retryQueue.length > 0) {
          forgeRun.inRetry = true;
          forgeRun.queue = forgeRun.retryQueue;
          forgeRun.retryQueue = [];
          forgeRun.idx = 0;
          prepareForgeOpts();
          showToast('🔁 進入局末錯題回馬槍，趁記憶猶新鎖死它們！');
        } else {
          forgeRun.done = true;
        }
        renderForgeTab(container);
      };
    }
  }

  /* ===================== TAB 4: 雙軌進度儀表板 ＋ 跨裝置同步 ＋ CSV／AI 工坊 ===================== */
  function renderStudioTab(container) {
    const stats = getStatsSummary();
    const cards = Object.values(state.cards);
    const weakCards = cards
      .filter((c) => c.reps > 0)
      .sort((a, b) => (b.lapses * 3 + b.difficulty) - (a.lapses * 3 + a.difficulty))
      .slice(0, 10);

    const vPct = stats.vTotal ? Math.round((stats.vLearned / stats.vTotal) * 100) : 0;
    const gPct = stats.gTotal ? Math.round((stats.gLearned / stats.gTotal) * 100) : 0;
    const kPct = stats.kTotal ? Math.round((stats.kLearned / stats.kTotal) * 100) : 0;
    const pnPct = stats.pnTotal ? Math.round((stats.pnLearned / stats.pnTotal) * 100) : 0;

    // 大終點進度計算（自動累計本 App 練習時間 + 手動記錄的日常聽說讀寫分鐘）
    const goal = state.goal || { baselineHours: 1050, targetHours: 2200, dailyMin: 60, extraMinutes: 0 };
    const appTotalSec = Object.values(state.daily || {}).reduce((acc, d) => acc + (d.seconds || 0), 0);
    const earnedHours = +(appTotalSec / 3600 + (goal.extraMinutes || 0) / 60).toFixed(1);
    const currentHours = +(goal.baselineHours + earnedHours).toFixed(1);
    const grandPct = Math.min(100, +((currentHours / goal.targetHours) * 100).toFixed(1));
    const remainHours = Math.max(0, +(goal.targetHours - currentHours).toFixed(1));
    const remainDays = goal.dailyMin > 0 ? Math.ceil((remainHours * 60) / goal.dailyMin) : 0;
    const cloudCfg = Store.loadCloudConfig();

    container.innerHTML = `
      <section class="panel" style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px">
          <h3 style="margin:0">🏆 大終點進度條：熟記 N1–N5 → 靈活閱讀 → 自由寫作與說話</h3>
          <span class="badge badge-level">總進度 ${grandPct}%（已累計 ${currentHours} / ${goal.targetHours} 小時）</span>
        </div>
        <div class="progress-track" style="height:10px;margin-bottom:10px">
          <div class="progress-fill" style="width:${grandPct}%;background:linear-gradient(90deg,var(--scarlet),var(--gold))"></div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px;color:var(--muted)">
          <span>本裝置累計有效學習 <strong>+${earnedHours} 小時</strong>｜依每日 <strong>${goal.dailyMin} 分鐘</strong>推算，距離大終點約 <strong>${remainDays} 天</strong>（剩 ${remainHours}h）</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="icon-btn" id="btn-log-15">+15分 閱讀/聽力</button>
            <button class="icon-btn" id="btn-log-30">+30分 說寫輸出</button>
            <select id="goal-daily-min" class="icon-btn" title="每日投入目標">
              <option value="30" ${goal.dailyMin === 30 ? 'selected' : ''}>每日 30 分</option>
              <option value="45" ${goal.dailyMin === 45 ? 'selected' : ''}>每日 45 分</option>
              <option value="60" ${goal.dailyMin === 60 ? 'selected' : ''}>每日 60 分</option>
              <option value="90" ${goal.dailyMin === 90 ? 'selected' : ''}>每日 90 分</option>
              <option value="120" ${goal.dailyMin === 120 ? 'selected' : ''}>每日 120 分</option>
            </select>
          </div>
        </div>
      </section>

      <div class="panel-grid">
        <section class="panel">
          <h3>📈 雙軌 FSRS 記憶儀表板</h3>
          <div class="bar-row">
            <div class="bar-head"><span>單字軌道（含活用）</span><strong>${stats.vLearned} / ${stats.vTotal}（精熟 ${stats.vMastered}）</strong></div>
            <div class="progress-track"><div class="progress-fill" style="width:${vPct}%;background:var(--scarlet)"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-head"><span>文法軌道（N1–N5）</span><strong>${stats.gLearned} / ${stats.gTotal}（精熟 ${stats.gMastered}）</strong></div>
            <div class="progress-track"><div class="progress-fill" style="width:${gPct}%;background:var(--teal)"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-head"><span>🙇 敬語專精軌道</span><strong>${stats.kLearned} / ${stats.kTotal}</strong></div>
            <div class="progress-track"><div class="progress-fill" style="width:${kPct}%;background:var(--keigo)"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-head"><span>📓 歷年筆記補充軌道（2021–2026）</span><strong>${stats.pnLearned} / ${stats.pnTotal}（精熟 ${stats.pnMastered}）</strong></div>
            <div class="progress-track"><div class="progress-fill" style="width:${pnPct}%;background:var(--gold)"></div></div>
          </div>

          <h3 style="margin-top:16px">🩹 最易遺忘清單（FSRS 難度排序）</h3>
          <div class="weak-list">
            ${weakCards.length ? weakCards.map((c) => `
              <div class="weak-item">
                <div>
                  <span class="badge ${c.track === 'vocab' ? 'badge-level' : 'badge-genre'}">${c.track === 'vocab' ? '單字' : '文法'}·${c.level}</span>
                  <strong style="margin-left:6px">${escapeHtml(c.label)}</strong>
                  <div style="font-size:11px;color:var(--muted);margin-top:2px">${escapeHtml(c.meaning)}｜錯 ${c.wrong} 次｜穩定度 ${c.stability} 天</div>
                </div>
                <span style="font-size:11px;color:var(--gold);white-space:nowrap">${FSRS.formatDue(c.due)}</span>
              </div>
            `).join('') : '<div style="font-size:13px;color:var(--muted)">先追一幕紅果短劇或玩 5 秒閃擊，這裡就會自動追蹤你的遺忘曲線！</div>'}
          </div>
        </section>

        <section class="panel">
          <h3>📱↔💻 手機／電腦跨裝置進度同步</h3>
          <p style="font-size:12px;color:var(--muted);margin:0 0 8px">
            本機進度會自動保存。換手機或電腦時，可用<strong>「1 秒同步碼」</strong>或下方<strong>「免費 GitHub Gist 雲端同步」</strong>無痛接續！
          </p>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
            <button class="secondary-btn" id="btn-copy-sync" style="flex:1">📋 複製同步碼</button>
            <button class="secondary-btn" id="btn-export-backup">💾 匯出檔</button>
            <label class="secondary-btn" style="cursor:pointer">📂 匯入檔<input type="file" id="backup-file-input" accept=".json,.txt" hidden /></label>
          </div>
          <div style="display:flex;gap:6px;margin-bottom:14px">
            <input type="text" id="sync-code-input" class="code-box" style="min-height:38px;height:38px;resize:none;flex:1" placeholder="貼上別台裝置的 AKAMI1:... 同步碼" />
            <button class="primary-btn" id="btn-apply-sync" style="width:auto;padding:8px 14px">還原</button>
          </div>

          <h3 style="margin-top:4px">☁️ 免費 GitHub Gist 雲端自動同步（選配）</h3>
          <p style="font-size:11.5px;color:var(--muted);margin:0 0 8px">
            於 GitHub 建立僅勾選 <code>gist</code> 權限的 Token（僅存在你自己的瀏覽器本機，不經第三方伺服器）。首次按「上傳雲端」會自動產生 Gist ID，貼到另一台裝置就能雙向同步！
          </p>
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:8px">
            <input type="password" id="gist-token" class="code-box" style="min-height:36px;height:36px;resize:none" value="${escapeHtml(cloudCfg.token || '')}" placeholder="GitHub Personal Access Token (僅需 gist 權限)" />
            <input type="text" id="gist-id" class="code-box" style="min-height:36px;height:36px;resize:none" value="${escapeHtml(cloudCfg.gistId || '')}" placeholder="Gist ID（首次上傳會自動產生，另一台裝置貼上同一個 ID）" />
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">
            <button class="primary-btn" id="btn-cloud-push" style="flex:1">☁️ 上傳進度到雲端</button>
            <button class="secondary-btn" id="btn-cloud-pull" style="flex:1">⬇️ 從雲端拉回進度</button>
          </div>
          <div style="font-size:11px;color:var(--muted);margin-bottom:8px">${cloudCfg.lastSync ? `上次雲端同步：${escapeHtml(cloudCfg.lastSync)}` : '尚未連結雲端 Gist（進度與「隨手記」筆記會一併同步）'}</div>
          <details class="gist-guide">
            <summary>📖 1 分鐘設定教學：怎麼取得 GitHub Gist Token？</summary>
            <ol>
              <li>登入 GitHub → 右上角頭像 → <strong>Settings</strong> → 左側最下方 <strong>Developer settings</strong>。</li>
              <li>點 <strong>Personal access tokens</strong> → <strong>Tokens (classic)</strong> → <strong>Generate new token (classic)</strong>。</li>
              <li>Note 填 <code>jlpt-sync</code>，下方權限<strong>只勾選 <code>gist</code></strong>，按 Generate 並複製 <code>ghp_...</code> 貼到上方。</li>
              <li>首次設定把 <strong>Gist ID 留空</strong>，直接按「☁️ 上傳進度到雲端」，系統會自動建立私密 Gist 並填好 ID。</li>
              <li>在手機／另一台電腦貼上相同的 <strong>Token ＋ Gist ID</strong>，按「⬇️ 從雲端拉回進度」即完成雙向同步！</li>
            </ol>
          </details>
        </section>
      </div>

      <div class="panel-grid" style="margin-top:14px">
        <section class="panel">
          <h3>🌐 一鍵載入《新日檢完勝單語》6,731 詞（wynick27）</h3>
          <p style="font-size:12px;color:var(--muted);margin:0 0 10px">
            點一下由瀏覽器直接抓取 N1–N5 五冊全量 6,731 主詞並存於本機 IndexedDB（不經第三方伺服器），自動修正 N4 錯位與 N5 13 欄，解鎖 <strong>5 秒閃擊「📚 萬詞原句專刷」</strong> 與 <strong>「🎬 故事優先編劇室」自動語意配詞</strong>！
          </p>
          <button class="primary-btn" id="btn-studio-oneclick" style="margin-bottom:10px" ${oneClickLoading ? 'disabled' : ''}>
            ${oneClickLoading ? `⏳ (${oneClickLoading.step}/${oneClickLoading.total}) ${escapeHtml(oneClickLoading.status)}` : '🌐 一鍵線上抓取全部 6,731 單字'}
          </button>
          <div style="font-size:11.5px;color:var(--muted);margin-bottom:6px">或手動選取本機下載的 CSV 檔案：</div>
          <input type="file" id="csv-input" accept=".csv,.txt" multiple style="width:100%;margin-bottom:8px;font-size:12px" />
          <div style="font-size:12px;color:var(--ok)">
            目前已載入：<strong>${importedCache.length || state.importedStats.total}</strong> 筆
            ${Object.entries(state.importedStats.byLevel || {}).map(([k, v]) => `｜${k}: ${v}`).join('')}
          </div>
        </section>

        <section class="panel">
          <h3>✨ AI 編劇導演設定與續集工坊</h3>
          <p style="font-size:12px;color:var(--muted);margin:0 0 8px">
            <strong>（選配）</strong>填入免費 Google AI Studio Gemini API Key（僅存於本機瀏覽器），即可在 TAB 1「🎬 故事優先編劇室」挑選真實故事原型或貼上網路大綱，一鍵生成 100% 通順連貫的 6 幕短劇！
          </p>
          <div style="display:flex;gap:6px;margin-bottom:10px">
            <input type="password" id="gemini-key-input" class="code-box" style="min-height:36px;height:36px;resize:none;flex:1" value="${escapeHtml(Store.loadGeminiKey())}" placeholder="選填：Gemini API Key (AIza...)" />
            <button class="secondary-btn" id="btn-save-gemini" style="width:auto;padding:6px 12px">儲存</button>
          </div>
          <div style="display:flex;gap:6px;margin-bottom:8px">
            <select id="prompt-genre" class="secondary-btn" style="flex:1">
              <option value="霸總打臉／真假千金">💘 霸總打臉</option>
              <option value="深夜規則怪談恐怖">👻 規則怪談恐怖</option>
              <option value="社畜重生復仇">⚡ 重生復仇</option>
              <option value="異世界敬語搞笑系統">🤣 異世界搞笑</option>
            </select>
            <button class="secondary-btn" id="btn-gen-prompt">📋 複製弱點 Prompt</button>
          </div>
          <textarea id="custom-ep-json" class="code-box" placeholder='在此貼上新劇集 JSON（單一物件或陣列）後點擊「上架新劇」'></textarea>
          <button class="primary-btn" id="btn-import-ep" style="margin-top:8px">🎬 上架新劇到片單</button>
        </section>
      </div>

      <section class="panel" style="margin-top:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <h3 style="margin:0">📖 JLPT N1–N5 全量文法圖鑑（共 ${getGrammarBank().length} 個紅果劇風句型）</h3>
          <button class="secondary-btn" id="btn-drill-all-grammar" style="padding:6px 12px;font-size:12px">⚡ 立刻 5 秒閃擊全量文法</button>
        </div>
        <div class="filter-row" style="margin-bottom:8px">
          ${[
            { id: 'N1-N3', label: '🔥 N1–N3' },
            { id: 'ALL', label: '全部' },
            { id: 'KEIGO', label: '🙇 敬語' },
            { id: 'N1', label: 'N1' },
            { id: 'N2', label: 'N2' },
            { id: 'N3', label: 'N3' },
            { id: 'N4', label: 'N4' },
            { id: 'N5', label: 'N5' }
          ].map((f) => `<button class="chip ${grammarLevelFilter === f.id ? 'active' : ''}" data-glv="${f.id}">${f.label}</button>`).join('')}
        </div>
        <input type="text" id="grammar-search-in" class="code-box" style="min-height:36px;height:36px;resize:none;margin-bottom:10px" value="${escapeHtml(grammarSearch)}" placeholder="搜尋文法句型、中文意思、接續（例如：かねない、ざる、敬語、基礎練習...）" />
        <div id="grammar-catalog-list" style="max-height:340px;overflow-y:auto;display:flex;flex-direction:column;gap:7px">
          ${(() => {
            const q = grammarSearch.trim().toLowerCase();
            const list = getGrammarBank().filter((g) => {
              if (grammarLevelFilter === 'N1-N3' && !['N1', 'N2', 'N3'].includes(g.level)) return false;
              else if (grammarLevelFilter === 'KEIGO' && !g.isKeigo) return false;
              else if (!['ALL', 'N1-N3', 'KEIGO'].includes(grammarLevelFilter) && g.level !== grammarLevelFilter) return false;
              if (!q) return true;
              return `${g.pattern} ${g.meaning} ${g.connection} ${g.family} ${g.nuance}`.toLowerCase().includes(q);
            });
            if (!list.length) return '<div style="font-size:13px;color:var(--muted)">找不到符合的文法句型</div>';
            return `<div style="font-size:12px;color:var(--muted);margin-bottom:4px">符合條件：共 <strong>${list.length}</strong> 個句型（顯示前 ${Math.min(60, list.length)} 筆，輸入關鍵字可精準篩選）</div>` +
              list.slice(0, 60).map((g) => {
                const c = state.cards[`g:${g.id}`];
                const badge = c && c.reps > 0 ? `<span class="badge badge-done">已練 ${c.reps} 次</span>` : `<span class="badge badge-genre">${escapeHtml(g.family)}</span>`;
                return `
                  <div class="weak-item" style="align-items:flex-start">
                    <div style="flex:1">
                      <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin-bottom:3px">
                        <span class="badge badge-level">${g.level}</span>
                        ${g.isKeigo ? '<span class="badge badge-keigo">🙇 敬語</span>' : ''}
                        <strong>${escapeHtml(g.pattern)}</strong>
                        ${badge}
                      </div>
                      <div style="font-size:12.5px">${escapeHtml(g.meaning)}</div>
                      <div style="font-size:11.5px;color:var(--muted);margin-top:2px">接續：${escapeHtml(g.connection)}｜例：${escapeHtml(g.fullPlain)}</div>
                    </div>
                  </div>
                `;
              }).join('');
          })()}
        </div>
      </section>
    `;

    // 大終點進度條事件
    const addExtra = (mins) => {
      state.goal = state.goal || { baselineHours: 1050, targetHours: 2200, dailyMin: 60, extraMinutes: 0 };
      state.goal.extraMinutes = (state.goal.extraMinutes || 0) + mins;
      Store.bumpDaily(state, { seconds: mins * 60 });
      Store.saveState(state);
      showToast(`🏆 已記錄 +${mins} 分鐘，距離大終點又近一步！`);
      renderStudioTab(container);
    };
    $('#btn-log-15').onclick = () => addExtra(15);
    $('#btn-log-30').onclick = () => addExtra(30);
    $('#goal-daily-min').onchange = (e) => {
      state.goal.dailyMin = Number(e.target.value) || 60;
      Store.saveState(state);
      renderStudioTab(container);
    };

    // 跨裝置同步碼與檔案備份
    $('#btn-copy-sync').onclick = () => {
      const code = Store.exportSyncCode(state);
      $('#sync-code-input').value = code;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(code).then(() => showToast('📋 已複製同步碼！貼到另一台裝置按「還原」即可'));
      } else {
        showToast('同步碼已填入下方欄位，請全選複製');
      }
    };
    $('#btn-apply-sync').onclick = () => {
      try {
        const restored = Store.importSyncCode($('#sync-code-input').value);
        state = restored;
        Store.saveState(state);
        showToast('✅ 已從同步碼還原所有學習進度！');
        render();
      } catch (err) {
        showToast(`同步碼無效：${err.message}`);
      }
    };
    $('#backup-file-input').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        const restored = Store.importSyncCode(await f.text());
        state = restored;
        Store.saveState(state);
        showToast('✅ 已從備份檔還原全部學習進度！');
        render();
      } catch (err) {
        showToast(`備份檔格式錯誤：${err.message}`);
      }
    };

    // GitHub Gist 免費雲端同步
    $('#btn-cloud-push').onclick = async () => {
      const token = $('#gist-token').value;
      const gistId = $('#gist-id').value;
      showToast('☁️ 正在上傳進度至私人 GitHub Gist...');
      try {
        const cfg = await Store.pushToGist(state, token, gistId);
        showToast(`✅ 雲端上傳成功！Gist ID: ${cfg.gistId.slice(0, 8)}...`);
        renderStudioTab(container);
      } catch (err) {
        showToast(err.message);
      }
    };
    $('#btn-cloud-pull').onclick = async () => {
      const token = $('#gist-token').value;
      const gistId = $('#gist-id').value;
      showToast('⬇️ 正在從雲端 Gist 拉回進度...');
      try {
        const { state: restored } = await Store.pullFromGist(token, gistId);
        state = restored;
        Store.saveState(state);
        showToast('✅ 雲端進度同步完成！');
        render();
      } catch (err) {
        showToast(err.message);
      }
    };

    $('#btn-studio-oneclick').onclick = runOneClickFullLoad;

    $('#btn-save-gemini').onclick = () => {
      Store.saveGeminiKey($('#gemini-key-input').value);
      showToast('🤖 Gemini API Key 已安全保存於本機瀏覽器！');
    };

    $('#btn-drill-all-grammar').onclick = () => {
      activeTab = 'blitz';
      blitzFilter = 'GRAMMAR';
      startBlitz(0, 'GRAMMAR');
    };

    container.querySelectorAll('[data-glv]').forEach((btn) => {
      btn.onclick = () => {
        grammarLevelFilter = btn.dataset.glv;
        renderStudioTab(container);
      };
    });

    const gSearchIn = $('#grammar-search-in');
    if (gSearchIn) {
      gSearchIn.oninput = (e) => {
        grammarSearch = e.target.value;
        const pos = gSearchIn.selectionStart;
        renderStudioTab(container);
        const nextIn = $('#grammar-search-in');
        if (nextIn) { nextIn.focus(); nextIn.setSelectionRange(pos, pos); }
      };
    }

    $('#csv-input').onchange = async (e) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      let added = 0;
      const byLevel = { ...(state.importedStats.byLevel || {}) };
      for (const f of files) {
        const text = await f.text();
        const { level, items } = CSV.parseWynickCSV(text, f.name);
        await Store.saveImportedVocab(items);
        byLevel[level] = items.length;
        added += items.length;
      }
      state.importedStats = {
        total: Object.values(byLevel).reduce((a, b) => a + b, 0),
        byLevel
      };
      Store.saveState(state);
      importedCache = await Store.getImportedVocab('ALL', 0);
      directorMatchedCache = null;
      showToast(`✅ 成功匯入 ${added} 筆萬詞 CSV！已解鎖萬詞原句閃擊與故事優先編劇室配詞！`);
      renderStudioTab(container);
    };

    $('#btn-gen-prompt').onclick = () => {
      const genre = $('#prompt-genre').value;
      const weakV = Object.values(state.cards).filter((c) => c.track === 'vocab').sort((a, b) => b.difficulty - a.difficulty).slice(0, 5).map((c) => `${c.label}:${c.meaning}`);
      const weakG = Object.values(state.cards).filter((c) => c.track === 'grammar').sort((a, b) => b.difficulty - a.difficulty).slice(0, 3).map((c) => `${c.label}:${c.meaning}`);
      const prompt = `請幫我創作一部「紅果短劇風格」的 JLPT 雙軌記憶微短劇 JSON（劇種：${genre}，共 6 幕，節奏超快、每幕有反轉、結尾有懸念斷章，務必融入自然日文敬語）。\n優先塞入這些我容易忘記的單字：${weakV.join('、') || 'N2/N1 高頻職場與生活詞'}\n優先塞入這些文法：${weakG.join('、') || 'N2/N1 易混淆文法＋敬語'}\n請嚴格回傳符合 Akami episodes.js 格式的 JSON 物件（包含 id, number, level, hasKeigo, genre, genreLabel, duration, title, hook, cliffhanger, scenes[6], recap[3]）。`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(prompt).then(() => showToast('📋 已複製弱點劇本 Prompt！'));
      } else {
        $('#custom-ep-json').value = prompt;
        showToast('已將 Prompt 填入下方文字框，請直接複製！');
      }
    };

    $('#btn-import-ep').onclick = () => {
      try {
        const raw = JSON.parse($('#custom-ep-json').value.trim());
        const list = Array.isArray(raw) ? raw : [raw];
        for (const ep of list) {
          if (!ep.id || !ep.title || !Array.isArray(ep.scenes) || !ep.scenes.length) {
            throw new Error('缺少 id / title / scenes 欄位');
          }
          state.customEpisodes = state.customEpisodes.filter((x) => x.id !== ep.id);
          state.customEpisodes.push(ep);
        }
        Store.saveState(state);
        showToast(`🎬 成功上架 ${list.length} 部新短劇！`);
        activeTab = 'drama';
        dramaMode = 'flagship';
        dramaFilter = 'ALL';
        render();
      } catch (err) {
        showToast(`JSON 格式錯誤：${err.message}`);
      }
    };

    $('#btn-export-backup').onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `akami-jlpt-backup-${Store.todayStr()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('💾 已下載學習進度備份檔');
    };
  }

  /* ===================== 懸浮隨手記（任何模式隨時展開、閃擊自動暫停、可慢慢複習） ===================== */
  function captureCurrentContext() {
    if (activeTab === 'drama' && dramaRun && !dramaRun.finished) {
      if (dramaRun.recapMode) {
        const rq = dramaRun.ep.recap[dramaRun.recapIdx];
        return {
          source: `${dramaRun.ep.number} 集末閃回`,
          title: rq.q,
          jp: rq.answer,
          zh: rq.explain,
          detail: `正確答案：${rq.answer}`
        };
      }
      const s = dramaRun.ep.scenes[dramaRun.sceneIdx];
      return {
        source: `${dramaRun.ep.number} 第 ${dramaRun.sceneIdx + 1} 幕（${dramaRun.ep.level}）`,
        title: `${s.vocab.word}（${s.vocab.reading}）× ${s.grammar.pattern}`,
        jp: s.fullPlain,
        zh: s.zh,
        detail: `單字：${s.vocab.meaning}（${s.vocab.conjHint}）｜文法：${s.grammar.meaning}（接續：${s.grammar.connection}）`
      };
    }
    if (activeTab === 'blitz' && blitzRun && !blitzRun.ended && blitzRun.current) {
      const q = blitzRun.current;
      if (q.type === 'gbank') {
        return {
          source: `5 秒閃擊・📖 全量文法庫（${q.target.level}）`,
          title: `${q.target.pattern}（${q.target.family}）`,
          jp: q.target.fullPlain,
          zh: q.target.zh,
          detail: `意思：${q.target.meaning}｜接續：${q.target.connection}｜${q.target.nuance}`
        };
      }
      if (q.type === 'tf') {
        return {
          source: `5 秒閃擊・是非快判（${q.item.level}）`,
          title: q.item.isKeigo ? '敬語排雷題' : '接續是非題',
          jp: q.item.prompt.replace(/\n/g, ' '),
          zh: q.item.correction,
          detail: q.item.correction
        };
      }
      if (q.type === 'note') {
        return {
          source: `5 秒閃擊・📓 歷年筆記（${q.target.category}）`,
          title: `${q.target.word}（${q.target.reading}）`,
          jp: `${q.target.word}（${q.target.reading}）`,
          zh: q.target.meaning,
          detail: `${q.target.tip}（原筆記出現 ${q.target.freq} 次 · ${q.target.years}）`
        };
      }
      if (q.type === 'csv') {
        return {
          source: `5 秒閃擊・匯入萬詞（${q.target.level}）`,
          title: `${q.target.word}（${q.target.reading}）`,
          jp: q.target.example || q.target.word,
          zh: `${q.target.meaning}${q.target.exampleZh ? '｜' + q.target.exampleZh : ''}`,
          detail: `詞性：${q.target.pos || '詞彙'}`
        };
      }
      const s = q.scene;
      return {
        source: `5 秒閃擊（${q.target.level}）`,
        title: `${s.vocab.word}（${s.vocab.reading}）× ${s.grammar.pattern}`,
        jp: s.fullPlain,
        zh: s.zh,
        detail: `單字：${s.vocab.meaning}｜文法：${s.grammar.meaning}（${s.grammar.connection}）`
      };
    }
    if (activeTab === 'forge' && forgeRun && !forgeRun.done) {
      const it = forgeRun.queue[forgeRun.idx];
      if (it && it.scene) {
        const s = it.scene;
        return {
          source: `構文鍊金台（${s.grammar.level}）`,
          title: `${s.vocab.word}（${s.vocab.reading}）× ${s.grammar.pattern}`,
          jp: s.fullPlain,
          zh: s.zh,
          detail: `單字：${s.vocab.meaning}（${s.vocab.conjHint}）｜文法：${s.grammar.connection} — ${s.grammar.nuance}`
        };
      }
    }
    return null;
  }

  function renderMemoWidget() {
    let mount = $('#memo-root');
    if (!mount) {
      mount = document.createElement('div');
      mount.id = 'memo-root';
      document.body.appendChild(mount);
    }
    if (!Array.isArray(state.notes)) state.notes = [];
    const pendingCount = state.notes.filter((n) => !n.resolved).length;
    const ctx = memoOpen ? captureCurrentContext() : null;
    const tags = ['待查疑問', '單字', '文法', '敬語', '金句'];

    let drawerHtml = '';
    if (memoOpen) {
      const filteredNotes = state.notes.filter((n) => {
        if (memoFilter === 'pending') return !n.resolved;
        if (memoFilter === 'resolved') return Boolean(n.resolved);
        return true;
      });
      const pausedHint = (activeTab === 'blitz' && blitzRun && !blitzRun.ended && blitzRun.modeSeconds > 0)
        ? '<span class="badge badge-keigo">⏸ 閃擊計時已暫停</span>'
        : '';

      drawerHtml = `
        <div class="memo-backdrop" id="memo-backdrop">
          <aside class="memo-drawer" role="dialog" aria-label="隨手記與待確認清單">
            <div class="memo-head">
              <div>
                <div style="font-size:15px;font-weight:800;display:flex;align-items:center;gap:6px">📝 隨手記筆記本 ${pausedHint}</div>
                <div style="font-size:11.5px;color:var(--muted)">遇到來不及細看的詞句先記下，之後慢慢確認（支援 Gist 同步）</div>
              </div>
              <button class="icon-btn" id="memo-close" title="關閉 (Esc)">✕</button>
            </div>

            <div style="display:flex;gap:6px;padding:10px 16px;border-bottom:1px solid var(--border)">
              <button class="tab-mini chip ${memoView === 'write' ? 'active' : ''}" id="memo-tab-write" style="flex:1">✏️ 隨手記一筆</button>
              <button class="tab-mini chip ${memoView === 'list' ? 'active' : ''}" id="memo-tab-list" style="flex:1">📚 慢慢看清單（待查 ${pendingCount}）</button>
            </div>

            <div class="memo-body">
              ${memoView === 'write' ? `
                ${ctx ? `
                  <div class="memo-context">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px">
                      <span class="badge badge-level">目前畫面：${escapeHtml(ctx.source)}</span>
                    </div>
                    <strong style="display:block;font-size:14px;margin-bottom:3px">${escapeHtml(ctx.title)}</strong>
                    <div style="color:var(--text);margin-bottom:3px">${escapeHtml(ctx.jp)}</div>
                    <div style="color:var(--muted);font-size:12px">${escapeHtml(ctx.zh)}</div>
                    <button class="primary-btn" id="memo-quick-clip" style="margin-top:9px;padding:9px 12px;font-size:13px">
                      📌 一鍵收錄目前這題（含完整解析，稍後慢慢看）
                    </button>
                  </div>
                ` : ''}

                <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px">分類標籤</div>
                <div class="filter-row" style="margin-bottom:10px">
                  ${tags.map((t) => `<button class="chip ${memoTag === t ? 'active' : ''}" data-mtag="${t}">${t}</button>`).join('')}
                </div>

                <input type="text" id="memo-title-in" class="code-box" style="min-height:38px;height:38px;resize:none;margin-bottom:8px" placeholder="標題／關鍵詞（可留白，有開題目會自動帶入）" />
                <textarea id="memo-text-in" class="code-box" style="min-height:110px" placeholder="寫下你的疑問、想查的近義詞、或剛閃過的記憶筆記…"></textarea>
                <div style="display:flex;gap:8px;margin-top:10px">
                  <button class="primary-btn" id="memo-save-btn">💾 存進隨手記</button>
                </div>
              ` : `
                <div class="filter-row" style="margin-bottom:10px">
                  <button class="chip ${memoFilter === 'pending' ? 'active' : ''}" data-mflt="pending">未確認 (${pendingCount})</button>
                  <button class="chip ${memoFilter === 'resolved' ? 'active' : ''}" data-mflt="resolved">已消化 (${state.notes.length - pendingCount})</button>
                  <button class="chip ${memoFilter === 'all' ? 'active' : ''}" data-mflt="all">全部 (${state.notes.length})</button>
                </div>
                ${filteredNotes.length ? filteredNotes.map((n) => `
                  <article class="memo-card ${n.resolved ? 'resolved' : ''}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap">
                      <div style="display:flex;gap:5px;align-items:center">
                        <span class="badge badge-keigo">${escapeHtml(n.tag || '筆記')}</span>
                        ${n.source ? `<span class="badge badge-genre">${escapeHtml(n.source)}</span>` : ''}
                      </div>
                      <span style="font-size:11px;color:var(--muted)">${escapeHtml(n.createdAt || '')}</span>
                    </div>
                    ${n.title ? `<strong style="display:block;font-size:14px;margin-bottom:4px">${escapeHtml(n.title)}</strong>` : ''}
                    ${n.jp ? `<div style="background:var(--bg);padding:8px 10px;border-radius:8px;margin-bottom:6px;font-weight:700">${escapeHtml(n.jp)}</div>` : ''}
                    ${n.zh ? `<div style="font-size:12px;color:var(--muted);margin-bottom:4px">${escapeHtml(n.zh)}</div>` : ''}
                    ${n.detail ? `<div style="font-size:12px;color:var(--teal);margin-bottom:6px">${escapeHtml(n.detail)}</div>` : ''}
                    ${n.memo ? `<div style="padding:7px 9px;border-radius:8px;background:var(--gold-soft);margin-bottom:8px;white-space:pre-wrap">📝 ${escapeHtml(n.memo)}</div>` : ''}
                    <div style="display:flex;gap:6px;flex-wrap:wrap">
                      ${n.jp ? `<button class="icon-btn" data-mspeak="${escapeHtml(n.jp)}">🔊 朗讀</button>` : ''}
                      <button class="icon-btn" data-mtoggle="${n.id}">${n.resolved ? '↩️ 改回未確認' : '✅ 標記已消化'}</button>
                      <button class="icon-btn" data-medit="${n.id}">✏️ 補筆記</button>
                      <button class="icon-btn" data-mdel="${n.id}" style="margin-left:auto;color:var(--bad)">🗑</button>
                    </div>
                  </article>
                `).join('') : '<div style="font-size:13px;color:var(--muted);text-align:center;padding:28px 10px">目前沒有筆記。玩遊戲遇到來不及細看的詞句，點右下角「📝 隨手記」就能一鍵收進來慢慢看！</div>'}
              `}
            </div>
          </aside>
        </div>
      `;
    }

    mount.innerHTML = `
      <button class="memo-fab" id="memo-fab-btn" title="隨時展開隨手記（閃擊模式會自動暫停）">
        📝 隨手記 ${pendingCount > 0 ? `<span class="memo-count">${pendingCount}</span>` : ''}
      </button>
      ${drawerHtml}
    `;

    $('#memo-fab-btn').onclick = () => {
      memoOpen = !memoOpen;
      renderMemoWidget();
    };

    if (!memoOpen) return;

    $('#memo-close').onclick = () => { memoOpen = false; renderMemoWidget(); };
    $('#memo-backdrop').onclick = (e) => { if (e.target.id === 'memo-backdrop') { memoOpen = false; renderMemoWidget(); } };
    $('#memo-tab-write').onclick = () => { memoView = 'write'; renderMemoWidget(); };
    $('#memo-tab-list').onclick = () => { memoView = 'list'; renderMemoWidget(); };

    if (memoView === 'write') {
      mount.querySelectorAll('[data-mtag]').forEach((b) => {
        b.onclick = () => { memoTag = b.dataset.mtag; renderMemoWidget(); };
      });
      const clipBtn = $('#memo-quick-clip');
      if (clipBtn && ctx) {
        clipBtn.onclick = () => {
          const userMemo = ($('#memo-text-in')?.value || '').trim();
          state.notes.unshift({
            id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            createdAt: new Date().toLocaleString('zh-TW', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
            tag: memoTag,
            source: ctx.source,
            title: ctx.title,
            jp: ctx.jp,
            zh: ctx.zh,
            detail: ctx.detail,
            memo: userMemo,
            resolved: false
          });
          Store.saveState(state);
          memoOpen = false;
          renderMemoWidget();
          showToast('📌 已收錄這題到「隨手記」，稍後可慢慢細看！');
        };
      }
      $('#memo-save-btn').onclick = () => {
        const title = ($('#memo-title-in')?.value || '').trim();
        const memo = ($('#memo-text-in')?.value || '').trim();
        if (!title && !memo) {
          showToast('請輸入標題或筆記內容（或點上方一鍵收錄目前這題）');
          return;
        }
        state.notes.unshift({
          id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          createdAt: new Date().toLocaleString('zh-TW', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
          tag: memoTag,
          source: ctx ? ctx.source : '自由筆記',
          title: title || (ctx ? ctx.title : '隨手紀錄'),
          jp: ctx ? ctx.jp : '',
          zh: ctx ? ctx.zh : '',
          detail: ctx ? ctx.detail : '',
          memo,
          resolved: false
        });
        Store.saveState(state);
        memoView = 'list';
        memoFilter = 'pending';
        renderMemoWidget();
        showToast('💾 已儲存至隨手記筆記本！');
      };
    } else {
      mount.querySelectorAll('[data-mflt]').forEach((b) => {
        b.onclick = () => { memoFilter = b.dataset.mflt; renderMemoWidget(); };
      });
      mount.querySelectorAll('[data-mspeak]').forEach((b) => {
        b.onclick = () => Speech.speak(b.dataset.mspeak, state.speechRate);
      });
      mount.querySelectorAll('[data-mtoggle]').forEach((b) => {
        b.onclick = () => {
          const item = state.notes.find((x) => x.id === b.dataset.mtoggle);
          if (item) {
            item.resolved = !item.resolved;
            Store.saveState(state);
            renderMemoWidget();
          }
        };
      });
      mount.querySelectorAll('[data-medit]').forEach((b) => {
        b.onclick = () => {
          const item = state.notes.find((x) => x.id === b.dataset.medit);
          if (!item) return;
          const updated = window.prompt('編輯／補充這筆筆記心得：', item.memo || '');
          if (updated !== null) {
            item.memo = updated.trim();
            Store.saveState(state);
            renderMemoWidget();
            showToast('✏️ 筆記已更新');
          }
        };
      });
      mount.querySelectorAll('[data-mdel]').forEach((b) => {
        b.onclick = () => {
          state.notes = state.notes.filter((x) => x.id !== b.dataset.mdel);
          Store.saveState(state);
          renderMemoWidget();
          showToast('🗑 已移除筆記');
        };
      });
    }
  }

  /* ===================== 鍵盤快捷鍵 ===================== */
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && memoOpen) {
      memoOpen = false;
      renderMemoWidget();
      return;
    }
    if (memoOpen) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      const btns = document.querySelectorAll('.choices-grid .choice-btn:not(:disabled)');
      if (btns[idx]) btns[idx].click();
    } else if (e.key === 'ArrowLeft') {
      const b = document.querySelector('[data-tf="true"]:not(:disabled)');
      if (b) b.click();
    } else if (e.key === 'ArrowRight') {
      const b = document.querySelector('[data-tf="false"]:not(:disabled)');
      if (b) b.click();
    } else if (e.key === 'Enter') {
      const next = $('#btn-next-scene') || $('#btn-blitz-next') || $('#btn-forge-next') || $('#btn-recap-next');
      if (next) next.click();
    } else if (e.key.toLowerCase() === 's') {
      const sp = $('#btn-speak-scene') || $('#btn-blitz-speak') || $('#btn-forge-speak');
      if (sp) sp.click();
    }
  });

  /* ===================== 啟動 ===================== */
  function init() {
    render();
    renderMemoWidget();
    try {
      if (PackLoader && PackLoader.init) {
        PackLoader.init().then(() => {
          syncLoadedVocabIntoCache();
          directorMatchedCache = null;
          render();
        }).catch(() => {});
      }
      Promise.race([
        Store.getImportedVocab('ALL', 0),
        new Promise((r) => setTimeout(() => r([]), 2000))
      ]).then((rows) => {
        if (rows && rows.length) {
          importedCache = rows;
          directorMatchedCache = null;
          render();
        }
      }).catch(() => {});
    } catch {}
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  init();
})();
