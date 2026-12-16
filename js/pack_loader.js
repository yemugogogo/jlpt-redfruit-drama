/* GitHub 分批劇包按需載入引擎（Tag-Based On-Demand Story Pack Loader）
 * - 先在劇院選擇題材 Tag，才從 GitHub Pages（./packs/<file>）即時下載對應 JSON 劇包
 * - 下載後自動存入 IndexedDB（story_packs），下次開啟秒載且支援離線遊玩
 * - 移除快取時僅清除該劇包 JSON，絕不影響使用者的追劇進度、FSRS 複習卡或筆記
 */
window.AkamiPackLoader = (() => {
  const RAW_BASE = 'https://raw.githubusercontent.com/yemugogogo/jlpt-redfruit-drama/gh-pages/';

  const FALLBACK_MANIFEST = {
    version: '7.0.0',
    tags: [
      { id: 'magic_world', icon: '🪄', label: '魔法世界・王立魔導學院', desc: '霍格華茲式分院星盤、魔藥與魔杖決鬥、禁忌圖書館探秘' },
      { id: 'narnia', icon: '🦁', label: '納尼亞奇幻・冰雪魔境', desc: '衣櫃後的永冬松林、白雪女巫詛咒與金色獅王預言' },
      { id: 'duke_romance', icon: '💘', label: '西幻惡役・龍騎士火葬場', desc: '退婚流放、龍騎士血契與宮廷追妻火葬場（3 槽升級）' },
      { id: 'ancient_myth', icon: '👻', label: '古神禁忌・迷霧海港神話', desc: '七日海神禁忌契約、鐘樓詛咒與古神民俗怪談（3 槽升級）' }
    ],
    packs: [
      {
        id: 'pack_magic_academy_1',
        tag: 'magic_world',
        file: 'packs/magic_academy_1.json',
        title: '《星輝魔導學院錄（上卷）》',
        subtitle: '被封為無魔力庶女的我，竟覺醒了千年禁忌星光魔杖！',
        levels: 'N1–N3',
        scenesCount: 20,
        vocabCount: 40,
        grammarCount: 20,
        is3Slot: true,
        badge: '🪄 魔法世界 · 3槽(2詞+1文法)'
      },
      {
        id: 'pack_narnia_winter_1',
        tag: 'narnia',
        file: 'packs/narnia_winter_1.json',
        title: '《衣櫃後的永冬王國（上卷）》',
        subtitle: '推開古堡杉木衣櫃，白雪女巫的百年永冬與金色雄獅的預言！',
        levels: 'N1–N3',
        scenesCount: 20,
        vocabCount: 40,
        grammarCount: 20,
        is3Slot: true,
        badge: '🦁 納尼亞奇幻 · 3槽(2詞+1文法)'
      },
      {
        id: 'pack_duke_exile_1',
        tag: 'duke_romance',
        file: 'packs/duke_exile_1.json',
        title: '《被流放的惡役王妃（上卷）》',
        subtitle: '王儲當眾退婚流放那夜，我與北境龍騎士簽下十年復仇血契！',
        levels: 'N1–N3',
        scenesCount: 20,
        vocabCount: 40,
        grammarCount: 20,
        is3Slot: true,
        badge: '💘 西幻火葬場 · 3槽(2詞+1文法)'
      },
      {
        id: 'pack_sea_god_1',
        tag: 'ancient_myth',
        file: 'packs/sea_god_1.json',
        title: '《鐘樓下的海神新娘（上卷）》',
        subtitle: '迷霧海港七日禁忌鐘聲，揭開深海古神百年的替身花嫁契約！',
        levels: 'N1–N3',
        scenesCount: 20,
        vocabCount: 40,
        grammarCount: 20,
        is3Slot: true,
        badge: '👻 古神民俗 · 3槽(2詞+1文法)'
      }
    ]
  };

  let manifestCache = null;
  let loadedPackMap = new Map(); // packId -> packData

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
    // 1. 先從本機 IndexedDB 恢復之前已下載過的劇包
    try {
      if (window.AkamiStorage && window.AkamiStorage.getStoryPacks) {
        const saved = await window.AkamiStorage.getStoryPacks();
        for (const p of (saved || [])) {
          if (p && p.id && Array.isArray(p.episodes)) {
            loadedPackMap.set(p.id, p);
          }
        }
        syncWindowEpisodes();
      }
    } catch {}

    // 2. 嘗試讀取最新 GitHub manifest.json（離線時無縫退回內建目錄）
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
      version: data.version || manifest.version || '7.0.0',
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

  return {
    init,
    getManifest,
    isPackLoaded,
    getLoadedPackIds,
    getLoadedEpisodes,
    loadPack,
    unloadPack
  };
})();
