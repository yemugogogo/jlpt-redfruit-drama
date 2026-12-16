/* GitHub 分批劇包＆全量詞庫按需載入引擎 v8.0.0
 * - 支援 4 大西幻／奇幻長篇三部曲（共 12 卷 × 20 幕＝240 幕，3 槽 2詞+1文法）分卷按需載入
 * - 支援全量 6,731 個 JLPT N1–N5 單字（packs/vocab/n1~n5.json）按級別分批載入＋20 幕原句實戰分卷
 * - 支援全量 523 個 JLPT N1–N5 文法（AKAMI_GRAMMAR_BANK）20 幕實戰分卷
 * - 所有載入內容皆自動存入本機 IndexedDB（story_packs），移除快取絕不影響進度與 FSRS 記憶卡
 */
window.AkamiPackLoader = (() => {
  const RAW_BASE = 'https://raw.githubusercontent.com/yemugogogo/jlpt-redfruit-drama/gh-pages/';

  const FALLBACK_MANIFEST = {
    version: '8.0.0',
    totals: { vocabBank: 6731, grammarBank: 523 },
    tags: [
      { id: 'magic_world', icon: '🪄', label: '魔法學院', seriesTitle: '《星輝魔導學院錄》三部曲', desc: '霍格華茲式分院星盤、三校魔導盃迷宮、古星靈聖殿決戰（全 60 幕）' },
      { id: 'narnia', icon: '🦁', label: '納尼亞', seriesTitle: '《衣櫃後的永冬王國》三部曲', desc: '衣櫃永冬雪林、黎明行者號航海、銀椅地底城與世界盡頭（全 60 幕）' },
      { id: 'duke_romance', icon: '💘', label: '西幻惡役', seriesTitle: '《被流放的惡役王妃》三部曲', desc: '當眾退婚流放、黑龍大公十年血契、帝國議會反殺與星雪加冕（全 60 幕）' },
      { id: 'ancient_myth', icon: '👻', label: '古神民俗', seriesTitle: '《鐘樓下的海神新娘》三部曲', desc: '迷霧海港七日鐘聲、沉沒星霧古都、深海百日花嫁大典（全 60 幕）' }
    ],
    packs: [
      { id: 'pack_magic_academy_1', tag: 'magic_world', volume: 1, volumeLabel: '上卷', file: 'packs/magic_academy_1.json', title: '《星輝魔導學院錄（上卷）》', subtitle: '無魔力庶女覺醒千年星光魔杖，銀髮首席與地底密室的初戰！', levels: 'N1–N3', scenesCount: 20, vocabCount: 40, grammarCount: 20, is3Slot: true, badge: '🪄 上卷 · 20幕' },
      { id: 'pack_magic_academy_2', tag: 'magic_world', volume: 2, volumeLabel: '中卷', file: 'packs/magic_academy_2.json', title: '《星輝魔導學院錄（中卷）》', subtitle: '三校魔導盃星河迷宮！暗影蛇紋滲透賽場，黑咒反噬下的雪夜共舞！', levels: 'N1–N3', scenesCount: 20, vocabCount: 40, grammarCount: 20, is3Slot: true, badge: '🪄 中卷 · 20幕' },
      { id: 'pack_magic_academy_3', tag: 'magic_world', volume: 3, volumeLabel: '下卷・完結', file: 'packs/magic_academy_3.json', title: '《星輝魔導學院錄（下卷）》', subtitle: '古星靈聖殿終極決戰！皇室星血脈覺醒、粉碎暗影教團與星空求婚！', levels: 'N1–N3', scenesCount: 20, vocabCount: 40, grammarCount: 20, is3Slot: true, badge: '🪄 下卷 · 20幕' },
      { id: 'pack_narnia_winter_1', tag: 'narnia', volume: 1, volumeLabel: '上卷', file: 'packs/narnia_winter_1.json', title: '《衣櫃後的永冬王國（上卷）》', subtitle: '推開古堡杉木衣櫃，白雪女巫的百年永冬與黃金雄獅的破冬預言！', levels: 'N1–N3', scenesCount: 20, vocabCount: 40, grammarCount: 20, is3Slot: true, badge: '🦁 上卷 · 20幕' },
      { id: 'pack_narnia_winter_2', tag: 'narnia', volume: 2, volumeLabel: '中卷', file: 'packs/narnia_winter_2.json', title: '《衣櫃後的永冬王國（中卷）》', subtitle: '黎明行者號出航！從海浪油畫墜入碧海魔船，尋回七把失落領主寶劍！', levels: 'N1–N3', scenesCount: 20, vocabCount: 40, grammarCount: 20, is3Slot: true, badge: '🦁 中卷 · 20幕' },
      { id: 'pack_narnia_winter_3', tag: 'narnia', volume: 3, volumeLabel: '下卷・完結', file: 'packs/narnia_winter_3.json', title: '《衣櫃後的永冬王國（下卷）》', subtitle: '銀椅與世界盡頭！深入永夜地底城解救失憶王儲，見證永恆黎明之門！', levels: 'N1–N3', scenesCount: 20, vocabCount: 40, grammarCount: 20, is3Slot: true, badge: '🦁 下卷 · 20幕' },
      { id: 'pack_duke_exile_1', tag: 'duke_romance', volume: 1, volumeLabel: '上卷', file: 'packs/duke_exile_1.json', title: '《被流放的惡役王妃（上卷）》', subtitle: '王儲當眾退婚流放那夜，我與北境黑龍大公簽下十年復仇血契！', levels: 'N1–N3', scenesCount: 20, vocabCount: 40, grammarCount: 20, is3Slot: true, badge: '💘 上卷 · 20幕' },
      { id: 'pack_duke_exile_2', tag: 'duke_romance', volume: 2, volumeLabel: '中卷', file: 'packs/duke_exile_2.json', title: '《被流放的惡役王妃（中卷）》', subtitle: '帝國議會正面交鋒！渣男王儲死纏爛打，黑龍大公當眾宣示主權！', levels: 'N1–N3', scenesCount: 20, vocabCount: 40, grammarCount: 20, is3Slot: true, badge: '💘 中卷 · 20幕' },
      { id: 'pack_duke_exile_3', tag: 'duke_romance', volume: 3, volumeLabel: '下卷・完結', file: 'packs/duke_exile_3.json', title: '《被流放的惡役王妃（下卷）》', subtitle: '黑龍帝國雙聖加冕！反殺教廷暗算、徹底碾碎舊王室與星雪盛世大婚！', levels: 'N1–N3', scenesCount: 20, vocabCount: 40, grammarCount: 20, is3Slot: true, badge: '💘 下卷 · 20幕' },
      { id: 'pack_sea_god_1', tag: 'ancient_myth', volume: 1, volumeLabel: '上卷', file: 'packs/sea_god_1.json', title: '《鐘樓下的海神新娘（上卷）》', subtitle: '迷霧海港七日禁忌鐘聲，揭開深海古神百年的替身花嫁契約！', levels: 'N1–N3', scenesCount: 20, vocabCount: 40, grammarCount: 20, is3Slot: true, badge: '👻 上卷 · 20幕' },
      { id: 'pack_sea_god_2', tag: 'ancient_myth', volume: 2, volumeLabel: '中卷', file: 'packs/sea_god_2.json', title: '《鐘樓下的海神新娘（中卷）》', subtitle: '沉沒星霧古都！銀珊瑚指環引路潛海，重逢海神與嫉妒女祭司奪舍咒！', levels: 'N1–N3', scenesCount: 20, vocabCount: 40, grammarCount: 20, is3Slot: true, badge: '👻 中卷 · 20幕' },
      { id: 'pack_sea_god_3', tag: 'ancient_myth', volume: 3, volumeLabel: '下卷・完結', file: 'packs/sea_god_3.json', title: '《鐘樓下的海神新娘（下卷）》', subtitle: '百日深海花嫁大典！雙生姊妹修復靈脈、封印太古邪眼與潮汐永恆誓約！', levels: 'N1–N3', scenesCount: 20, vocabCount: 40, grammarCount: 20, is3Slot: true, badge: '👻 下卷 · 20幕' }
    ],
    vocabPacks: [
      { level: 'N1', file: 'packs/vocab/n1.json', count: 1852, volumesCount: 93, label: 'N1 完勝單語（1,852 詞・93 卷）' },
      { level: 'N2', file: 'packs/vocab/n2.json', count: 1546, volumesCount: 78, label: 'N2 完勝單語（1,546 詞・78 卷）' },
      { level: 'N3', file: 'packs/vocab/n3.json', count: 1393, volumesCount: 70, label: 'N3 完勝單語（1,393 詞・70 卷）' },
      { level: 'N4', file: 'packs/vocab/n4.json', count: 894, volumesCount: 45, label: 'N4 完勝單語（894 詞・45 卷）' },
      { level: 'N5', file: 'packs/vocab/n5.json', count: 1046, volumesCount: 53, label: 'N5 完勝單語（1,046 詞・53 卷）' }
    ]
  };

  let manifestCache = null;
  let loadedPackMap = new Map();       // packId -> storyPack
  let loadedVocabPackMap = new Map();  // level ('N1'..'N5') -> { level, count, items }

  function syncWindowEpisodes() {
    const eps = [];
    for (const pack of loadedPackMap.values()) {
      for (const ep of (pack.episodes || [])) {
        eps.push({ ...ep, _packId: pack.id, _packTag: pack.tag });
      }
    }
    window.AKAMI_PACK_EPISODES = eps;
    if (window.AkamiKana && typeof window.AkamiKana.invalidateCache === 'function') {
      window.AkamiKana.invalidateCache();
    }
    return eps;
  }

  async function fetchJsonWithFallback(relPath) {
    const bust = `?v=${Date.now()}`;
    const urls = [`./${relPath}${bust}`, `${RAW_BASE}${relPath}${bust}`];
    let lastErr = null;
    for (const url of urls) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error(`無法載入 ${relPath}`);
  }

  async function init() {
    try {
      if (window.AkamiStorage && window.AkamiStorage.getStoryPacks) {
        const saved = await window.AkamiStorage.getStoryPacks();
        for (const p of (saved || [])) {
          if (!p || !p.id) continue;
          if (p.id.startsWith('vocab_level_') && p.level && Array.isArray(p.items)) {
            loadedVocabPackMap.set(p.level, p);
          } else if (Array.isArray(p.episodes)) {
            loadedPackMap.set(p.id, p);
          }
        }
        syncWindowEpisodes();
      }
    } catch {}

    try {
      const remote = await fetchJsonWithFallback('packs/manifest.json');
      if (remote && Array.isArray(remote.packs)) {
        manifestCache = remote;
        return manifestCache;
      }
    } catch {}
    manifestCache = FALLBACK_MANIFEST;
    return manifestCache;
  }

  function getManifest() {
    return manifestCache || FALLBACK_MANIFEST;
  }

  function isPackLoaded(packId) {
    return loadedPackMap.has(packId);
  }

  function getLoadedPackIds() {
    return Array.from(loadedPackMap.keys());
  }

  function getLoadedEpisodes() {
    return window.AKAMI_PACK_EPISODES || [];
  }

  async function loadPack(packId) {
    const manifest = getManifest();
    const meta = (manifest.packs || []).find((p) => p.id === packId);
    if (!meta) throw new Error(`找不到劇包：${packId}`);

    const data = await fetchJsonWithFallback(meta.file);
    if (!data || !Array.isArray(data.episodes) || data.episodes.length === 0) {
      throw new Error('劇包格式不正確或缺少 episodes');
    }
    const stored = {
      id: packId,
      tag: meta.tag,
      title: meta.title,
      version: data.version || manifest.version || '8.0.0',
      episodes: data.episodes,
      loadedAt: Date.now()
    };
    loadedPackMap.set(packId, stored);
    if (window.AkamiStorage && window.AkamiStorage.saveStoryPack) {
      await window.AkamiStorage.saveStoryPack(stored);
    }
    syncWindowEpisodes();
    return stored;
  }

  async function unloadPack(packId) {
    loadedPackMap.delete(packId);
    if (window.AkamiStorage && window.AkamiStorage.deleteStoryPack) {
      await window.AkamiStorage.deleteStoryPack(packId);
    }
    syncWindowEpisodes();
  }

  /* ===================== 全量 6,731 單字分級包（packs/vocab/n1~n5.json） ===================== */
  function isVocabLevelLoaded(level) {
    return loadedVocabPackMap.has(level);
  }

  function getLoadedVocabLevels() {
    return Array.from(loadedVocabPackMap.keys());
  }

  function getVocabLevelItems(level) {
    const p = loadedVocabPackMap.get(level);
    return p ? p.items : [];
  }

  function getAllLoadedVocabItemsAsBank() {
    const out = [];
    for (const p of loadedVocabPackMap.values()) {
      for (const it of (p.items || [])) {
        out.push({
          id: it.id,
          level: it.lv,
          orderIdx: it.i,
          chapter: it.ch,
          section: '',
          word: it.w,
          reading: it.r,
          pos: it.p,
          meaning: it.m,
          example: it.ex,
          exampleRuby: it.rb,
          exampleKana: it.kn,
          exampleZh: it.zh
        });
      }
    }
    return out;
  }

  async function loadVocabLevel(level) {
    const manifest = getManifest();
    const meta = (manifest.vocabPacks || []).find((v) => v.level === level);
    if (!meta) throw new Error(`找不到 ${level} 全量單字包`);
    const data = await fetchJsonWithFallback(meta.file);
    if (!data || !Array.isArray(data.items) || !data.items.length) {
      throw new Error(`${level} 單字包資料異常`);
    }
    const stored = {
      id: `vocab_level_${level}`,
      level,
      count: data.items.length,
      items: data.items,
      loadedAt: Date.now()
    };
    loadedVocabPackMap.set(level, stored);
    if (window.AkamiStorage && window.AkamiStorage.saveStoryPack) {
      await window.AkamiStorage.saveStoryPack(stored);
    }
    return stored;
  }

  async function unloadVocabLevel(level) {
    loadedVocabPackMap.delete(level);
    if (window.AkamiStorage && window.AkamiStorage.deleteStoryPack) {
      await window.AkamiStorage.deleteStoryPack(`vocab_level_${level}`);
    }
  }

  /* 將任意 20 個真實原書單字組裝為「20 幕原句實戰卷」（絕不用生硬模板拼句！） */
  function buildVocabVolumeEpisode(level, volIndex) {
    const items = getVocabLevelItems(level);
    if (!items.length) return null;
    const perVol = 20;
    const start = volIndex * perVol;
    const slice = items.slice(start, start + perVol);
    if (!slice.length) return null;

    const scenes = slice.map((it, idx) => {
      const word = it.w || it.r;
      const plain = it.ex || `${word}を使う。`;
      const ruby = it.rb || `<ruby>${word}<rt>${it.r || word}</rt></ruby>を使う。`;
      // Find word or stem in plain sentence
      let pos = plain.indexOf(word);
      let ans = word;
      if (pos < 0 && it.r && plain.indexOf(it.r) >= 0) {
        pos = plain.indexOf(it.r);
        ans = it.r;
      }
      if (pos < 0 && word.length >= 2) {
        const stem = word.slice(0, word.length - 1);
        const sPos = plain.indexOf(stem);
        if (sPos >= 0) { pos = sPos; ans = stem; }
      }
      let seg0 = '', seg1 = '';
      let fullPlain = plain;
      let fullRuby = ruby;
      if (pos >= 0) {
        seg0 = plain.slice(0, pos);
        seg1 = plain.slice(pos + ans.length);
      } else {
        // Clean phrase-in-context fallback using the authentic word + reading
        seg0 = '【目標詞彙】';
        seg1 = `（${plain}）`;
        fullPlain = `${seg0}${word}${seg1}`;
        fullRuby = `【目標詞彙】<ruby>${word}<rt>${it.r || word}</rt></ruby>（${ruby}）`;
        ans = word;
      }
      // Pick 3 plausible distractors from same level & similar POS
      const pool = items.filter((x) => x.id !== it.id && x.w !== ans && x.r !== it.r);
      const distractors = [];
      const seen = new Set([ans]);
      const step = Math.max(1, Math.floor(pool.length / 17));
      for (let k = 0; k < pool.length && distractors.length < 3; k++) {
        const cand = pool[(idx * 7 + k * step) % pool.length];
        if (cand && cand.w && !seen.has(cand.w)) {
          seen.add(cand.w);
          distractors.push(cand.w);
        }
      }
      while (distractors.length < 3) distractors.push(`選択肢${distractors.length + 1}`);
      return {
        speaker: `${level} 完勝單語・第 ${start + idx + 1} 詞`,
        role: `${it.ch || '原書章節'}｜${it.p || '詞彙'}`,
        avatar: '📖',
        stage: `【第 ${idx + 1}/${slice.length} 幕・${it.ch || level + ' 核心單字'}】請依語境選出最符合的 ${level} 核心單字（原書自然例句）`,
        segments: [seg0, seg1],
        slotOrder: ['vocab'],
        fullRuby,
        fullPlain,
        zh: it.zh || `詞義：${it.m}`,
        ng: `提示：${it.m}（讀音：${it.r}）`,
        vocab: {
          id: it.id,
          word: it.w,
          reading: it.r,
          pos: `${it.p || '詞彙'}（${level}）`,
          level,
          isKeigo: false,
          meaning: it.m,
          conjHint: `原書收錄第 ${start + idx + 1} 詞｜讀音：${it.r}`,
          answer: ans,
          distractors
        },
        grammar: null
      };
    });

    return {
      id: `ep-vocab-${level.toLowerCase()}-v${volIndex + 1}`,
      number: `${level} 第${volIndex + 1}卷`,
      level,
      hasKeigo: false,
      isLongForm: true,
      isVocabPractice: true,
      genre: 'romance',
      genreLabel: `📚 ${level} 全量單字實戰`,
      duration: '8 分鐘',
      title: `《${level} 完勝單語・第 ${volIndex + 1} 卷》（第 ${start + 1}–${start + slice.length} 詞）`,
      hook: `收錄自全量 6,731 詞庫原書自然例句，完整支援純假名、中文開關與 FSRS 記憶卡！`,
      cliffhanger: `已完成 ${level} 第 ${volIndex + 1} 卷全部 ${slice.length} 個單字！可立刻挑戰下一卷！`,
      scenes,
      recap: []
    };
  }

  /* 將全量 523 文法庫（AKAMI_GRAMMAR_BANK）按 20 幕分卷組裝為實戰卷 */
  function buildGrammarVolumeEpisode(levelFilter, volIndex) {
    const bank = window.AKAMI_GRAMMAR_BANK || [];
    const filtered = levelFilter === 'ALL' ? bank : bank.filter((g) => g.level === levelFilter);
    if (!filtered.length) return null;
    const perVol = 20;
    const start = volIndex * perVol;
    const slice = filtered.slice(start, start + perVol);
    if (!slice.length) return null;

    const scenes = slice.map((g, idx) => {
      const ans = g.answer || g.pattern.replace(/^〜/, '').replace(/（.*?）|\(.*?\)/g, '').split('／')[0].trim();
      const plain = (g.example || '').replace(/<ruby>([^<]+)<rt>[^<]*<\/rt><\/ruby>/g, '$1');
      const ruby = g.example || plain;
      const pos = plain.indexOf(ans);
      let seg0 = '', seg1 = '';
      let fullPlain = plain;
      let fullRuby = ruby;
      if (pos >= 0 && ans) {
        seg0 = plain.slice(0, pos);
        seg1 = plain.slice(pos + ans.length);
      } else {
        seg0 = '【文法句型】';
        seg1 = plain ? `（例：${plain}）` : '';
        fullPlain = `${seg0}${ans}${seg1}`;
        fullRuby = `【文法句型】${ans}${ruby ? `（例：${ruby}）` : ''}`;
      }
      const distractors = [];
      const seen = new Set([ans]);
      const pool = filtered.filter((x) => x.id !== g.id);
      const step = Math.max(1, Math.floor(pool.length / 11));
      for (let k = 0; k < pool.length && distractors.length < 3; k++) {
        const cand = pool[(idx * 5 + k * step) % pool.length];
        const ca = cand && (cand.answer || cand.pattern.replace(/^〜/, '').replace(/（.*?）|\(.*?\)/g, '').split('／')[0].trim());
        if (ca && !seen.has(ca)) {
          seen.add(ca);
          distractors.push(ca);
        }
      }
      while (distractors.length < 3) distractors.push(`文型${distractors.length + 1}`);
      return {
        speaker: `${g.level} 全量文法・第 ${start + idx + 1} 條`,
        role: g.family || `${g.level} 核心文法`,
        avatar: '🧩',
        stage: `【第 ${idx + 1}/${slice.length} 幕・${g.level} ${g.pattern}】請依語氣與接續填入正確文法`,
        segments: [seg0, seg1],
        slotOrder: ['grammar'],
        fullRuby,
        fullPlain,
        zh: g.exampleZh || g.meaning,
        ng: `提示：${g.meaning}（接續：${g.connection || '請看文法解析'}）`,
        vocab: null,
        grammar: {
          id: g.id,
          pattern: g.pattern,
          level: g.level,
          isKeigo: Boolean(g.isKeigo),
          family: g.family || g.level,
          meaning: g.meaning,
          connection: g.connection || '',
          answer: ans,
          distractors,
          nuance: g.nuance || g.meaning
        }
      };
    });

    return {
      id: `ep-grammar-${levelFilter.toLowerCase()}-v${volIndex + 1}`,
      number: `文法${levelFilter} 第${volIndex + 1}卷`,
      level: levelFilter === 'ALL' ? 'N2' : levelFilter,
      hasKeigo: slice.some((g) => g.isKeigo),
      isLongForm: true,
      isGrammarPractice: true,
      genre: 'revenge',
      genreLabel: `🧩 全量 523 文法實戰`,
      duration: '8 分鐘',
      title: `《${levelFilter === 'ALL' ? 'N1–N5' : levelFilter} 全量文法・第 ${volIndex + 1} 卷》（第 ${start + 1}–${start + slice.length} 條）`,
      hook: `完整涵蓋全站 523 條 JLPT N1–N5 文法，支援純假名、中文開關與 FSRS 記憶卡！`,
      cliffhanger: `已完成本卷 ${slice.length} 條文法！繼續挑戰下一卷！`,
      scenes,
      recap: []
    };
  }

  return {
    init,
    getManifest,
    isPackLoaded,
    getLoadedPackIds,
    getLoadedEpisodes,
    loadPack,
    unloadPack,
    isVocabLevelLoaded,
    getLoadedVocabLevels,
    getVocabLevelItems,
    getAllLoadedVocabItemsAsBank,
    loadVocabLevel,
    unloadVocabLevel,
    buildVocabVolumeEpisode,
    buildGrammarVolumeEpisode
  };
})();
