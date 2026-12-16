/* 西幻長篇連載・故事優先（Story-First）導演引擎 v6.0
 * 核心設計：
 * 1) 全數 10 部西幻歐式奇幻長篇藍圖：「西幻狗血戀愛（惡役公爵千金／萬人嫌真千金騎士哥哥火葬場／北境冰龍大公契約婚）」×「西幻神話民俗恐怖（古神詛咒魔盒／白帽女巫四隅界碑／精靈太陽雨娶親／禁忌石碑古村／海崖古神替身儀式）」
 * 2) 支援 20 幕（參考台灣早期言情小說細膩篇幅）＆ 10 幕飽滿連載 ＋ 跨卷「承接上一卷斷章」無縫續寫
 * 3) 全量追蹤 6,731 單字 × 523 文法「已入戲覆蓋進度」，優先從「尚未入戲」的全新詞庫做語意配對，讓整套詞庫都能變成追不完的西幻長卷！
 */
window.AkamiDramaEngine = (() => {
  const STORY_BLUEPRINTS = [
    /* === 💘 西幻狗血戀愛・惡役公爵千金／萬人嫌變萬人迷／北境大公追妻火葬場 === */
    {
      id: 'bp_villainess',
      category: 'dogblood',
      title: '《惡役公爵千金覺醒日：被王儲當眾退婚後，我收購皇室魔導國債讓他跪著求我！》',
      sourceTag: '💘 西幻惡役千金・退婚打臉',
      genre: 'romance',
      levelHint: 'N2',
      keywords: ['婚約', '破棄', '裏切り', '証拠', '財産', '契約', '謝罪', '後悔', '誇り', '冷たい', '涙', '偽物', '見抜く', '信用', '決意', '復讐', '許す', '価値', '立場', '運命'],
      synopsis: '星蘭公爵千金莉莉絲在王立魔法學院畢業舞會上，被王儲當眾為了楚楚可憐的平民假聖女宣布解除婚約，並被污衊為嫉妒成性的「惡役千金」。莉莉絲冷靜優雅接下退婚羊皮紙——卻沒人知道，王室暗中積欠的巨額魔石國債早已全數握在她手裡！退婚隔天她轉身與鄰國冷峻的北境霜龍大公結盟，讓王儲與假聖女一步步跌入追妻火葬場！'
    },
    {
      id: 'bp_hated_to_beloved',
      category: 'dogblood',
      title: '《萬人嫌真千金斬斷血脈誓約後，偏心四位聖殿騎士哥哥連夜跪雪哭求原諒！》',
      sourceTag: '💘 西幻萬人嫌變萬人迷・全家火葬場',
      genre: 'romance',
      levelHint: 'N2',
      keywords: ['家族', '兄', '誤解', '偏見', '冷遇', '才能', '成功', '感謝', '後悔', '涙', '謝る', '許さない', '真実', '嘘', '守る', '独立', '評判', '人気', '尊敬', '離れる'],
      synopsis: '流落邊境修道院十八年才被接回公爵古堡的真千金，因為假千金處處裝病陷害，成了全族嫌棄排擠的「萬人嫌」。直到假千金栽贓她毒害聖獸、四位身為帝國騎士團長與大魔導師的偏心哥哥竟逼她在冰冷大理石階下跪，她徹底心寒簽下血脈斷絕誓約離開古堡！沒想到她竟是王國人人敬仰的傳奇鍊金星辰聖女，四位哥哥得知真相後在風雪中集體崩潰排隊求原諒！'
    },
    {
      id: 'bp_crematorium_ceo',
      category: 'dogblood',
      title: '《北境霜雪公爵的三年契約王妃：他為白月光逼我簽和離羊皮紙，卻紅眼跨海攔船追妻！》',
      sourceTag: '💘 西幻先冷後愛・極致追妻火葬場',
      genre: 'romance',
      levelHint: 'N2',
      keywords: ['結婚', '離婚', '契約', '愛', '冷たい', '我慢', '空港', '別れ', '涙', '後悔', '探す', '気づく', '大切', '失う', '謝罪', '戻って', '決心', '自由', '幸せ', '追う'],
      synopsis: '為了拯救沒落領地，沒落薔薇伯爵千金與手握北境冰龍軍團的冷酷大公簽下三年無愛契約婚，默默以治癒星藥替他壓制寒毒卻始終捂不熱他的心。白月光侯爵千金歸來當天，他面無表情把和離魔法契約推到她面前說「妳從沒讓我動心過」。她瀟灑簽字搭上飛空艇前往南境王都重開魔藥沙龍——直到他在空蕩古堡發現她留下的解毒手記與三年前雪原救命真相，徹底瘋魔御風攔艇追妻火葬場！'
    },
    {
      id: 'bp_guaiguai_s2',
      category: 'dogblood',
      title: '《好一個乖乖女・西幻長篇續卷：逃出伯爵魔導牢籠後，與暗影大公雙強清算皇室黑幕！》',
      sourceTag: '💘 西幻雙強拉扯・長篇續寫',
      genre: 'romance',
      levelHint: 'N1',
      keywords: ['仮面', '計画', '復讐', '真実', '証拠', '裏切り', '契約', '守る', '信じる', '自由', '交渉', '勝利', '権力', '秘密', '罠', '覚悟', '対立', '過去', '絆', '解放'],
      synopsis: '接續 EP.11《好一個乖乖女・西幻下卷》！逃離カシマ伯爵家牢籠的星紋魔畫師ルナ與暗影大公ダミアン展開雙強同盟，卻發現十年前令她父母隕落的魔導馬車事故竟是伯爵與皇室親王聯手設局。ルナ不再偽裝乖巧，以王宮星紋畫展為餌引蛇出洞，一邊與暗影大公情感極限拉扯，一邊步步將整個陰謀勢力連根拔起！'
    },
    {
      id: 'bp_abandoned_wife',
      category: 'dogblood',
      title: '《邊境棄妃覺醒：被侯爵夫家冷嘲熱諷三年，亮出帝國失落皇女紋章全場跪了！》',
      sourceTag: '💘 西幻馬甲掉落・宮廷打臉爽劇',
      genre: 'revenge',
      levelHint: 'N2',
      keywords: ['財産', '相続', '会社', '投資', '撤退', '驚く', '態度', '見下す', '礼儀', '契約', '資金', '破産', '謝罪', '真実', '実力', '尊敬', '余裕', '決断', '誇り', '逆転'],
      synopsis: '女主隱瞞帝國唯一金龍皇女繼承人身分下嫁邊境侯爵府，卻被勢利老侯爵夫人與虛榮小姑當成攀高枝的沒落鄉下貴女百般羞辱，連丈夫也在王都慶典上要求她讓出正妻頭銜。她平靜捏碎袖中的金色傳訊水晶——十分鐘後，掌管帝國財政與聖殿騎士團的大宰相親率儀仗推門而入，單膝跪地恭喊「皇女殿下」，婆家眾人當場嚇癱！'
    },

    /* === 👻 西幻神話傳說・古神禁忌民俗恐怖 === */
    {
      id: 'bp_kotoribako',
      category: 'folklore',
      title: '《西幻古神禁聞・詛咒聖遺物魔盒（コトリバコ）：古堡地下密室絕不可搖晃的封魂木盒》',
      sourceTag: '👻 西幻古神詛咒・聖遺物怪談',
      genre: 'horror',
      levelHint: 'N2',
      keywords: ['呪い', '箱', '古い', '秘密', '禁止', '触る', '音', '怖い', '村', '歴史', '神社', '祈る', '危険', '逃げる', '真実', '守る', '血', '夜', '怪しい', '封印'],
      synopsis: '年輕的古史學者隨好友回到迷霧高原整理已故大祭司祖父的古堡密室，在黑鐵封死的聖壇木箱裡發現一只沒有鑰匙孔、刻滿古老盧恩符文的詭異魔盒。好奇搖晃魔盒後竟傳出低沉的詛咒迴響——好友之母見狀尖叫崩潰，連夜請來白銀驅魔聖職者揭開百年前異端以怨念鑄盒的血腥秘辛，展開與午夜鐘聲賽跑的淨化儀式！'
    },
    {
      id: 'bp_hasshaku_long',
      category: 'folklore',
      title: '《西幻邊境神話・白帽高影女巫（八尺様）：四隅聖碑崩塌之夜，七日逃離禁忌領地！》',
      sourceTag: '👻 西幻邊境神話・四隅結界',
      genre: 'horror',
      levelHint: 'N2',
      keywords: ['恐怖', '村', '地蔵', '封印', '声', '夜', '扉', '開ける', '閉める', '守る', '塩', '危険', '逃げる', '隠れる', '絶対', '助ける', '窓', '歩く', '霧', '朝'],
      synopsis: '赴北境祖母莊園避暑的見習法師，在玫瑰荊棘牆外看見戴著蒼白寬簷帽、身形高逾兩公尺半的詭異女巫發出冰冷低鳴。原來封鎖領地四角的古老守護聖碑之一遭到盜掘崩毀，被鎮壓千年的霧中女巫甦醒了！大修道院長以四碗聖鹽與銀十字護符築起密室結界，但黎明破曉後，主角仍必須在八名重甲聖騎士護送的馬車裡低頭默誦禱詞，驚險衝出領地界碑！'
    },
    {
      id: 'bp_kitsune_yomeiri',
      category: 'folklore',
      title: '《西幻妖精傳說・太陽雨的精靈花嫁迎親：誤入古神林間婚宴後的失名契約》',
      sourceTag: '👻 西幻妖精神話・古林花嫁',
      genre: 'horror',
      levelHint: 'N2',
      keywords: ['神', '狐', '雨', '霧', '森', '祭り', '約束', '記憶', '名前', '迷う', '美しい', '不気味', '戻る', '時間', '境界', '祈る', '敬意', '不思議', '声', '道'],
      synopsis: '烈日高照卻驟降太陽雨的午後，迷失在古老精靈密林的旅人無意間撞見提著幽藍提燈的「古神花嫁迎親」隊伍。為了活命，主角被迫接受銀狐妖精使者的條件——在午夜鐘樓敲響前，絕不可吃下神域宴席任何果實、也絕不可說出自己的真名，必須解開千年前人類王國與森之古神失落的古約才能重返人間！'
    },
    {
      id: 'bp_inunaki',
      category: 'folklore',
      title: '《西幻失落領地・被帝國抹除的舊隧道與警告石碑：地圖上消失的永夜古村》',
      sourceTag: '👻 西幻禁地神話・永夜古村',
      genre: 'horror',
      levelHint: 'N2',
      keywords: ['トンネル', '地図', '消える', '警告', '古い', '村', '夜', '車', '止まる', '声', '影', '逃げる', '記録', '調べる', '歴史', '真実', '恐怖', '道', '戻る', '危険'],
      synopsis: '帝國王立民俗考察隊為了查證「前方帝國王法與聖光皆不適用」的神秘古石碑傳說，深夜駕著魔導馬車闖入荒廢百年的舊山嶺隧道。魔導懷錶瞬間倒轉、水晶燈接連熄滅，隧道盡頭竟浮現出一座本該早已沉沒在詛咒聖湖底下的中世紀永夜古村，以及提著蒼藍魔燈的無面守村人……'
    },
    {
      id: 'bp_resort_god',
      category: 'folklore',
      title: '《西幻海崖古堡怪談・二樓禁忌石室與深海古神的替身儀式》',
      sourceTag: '👻 西幻深海古神・替身儀式',
      genre: 'horror',
      levelHint: 'N2',
      keywords: ['アルバイト', '海', '旅館', '部屋', '禁止', '秘密', '覗く', '鍵', '夜', '怪しい', '逃げる', '気づく', '音', '約束', '守る', '真相', '儀式', '海神', '急ぐ', '助ける'],
      synopsis: '三名魔法學院見習生趁仲夏長假受聘前往偏遠海崖的古老礁岩古堡旅宿幫忙，優雅的女管家只立下一條鐵律：「午夜後絕不可靠近二樓盡頭上鎖的石門。」某夜主角聽見門縫傳出古語吟唱與驚濤拍岸聲，忍不住透過鎖孔窺探了一眼，竟驚覺這座古堡世世代代都在尋找外來旅人替領主家族承擔「深海八目古神」的血祭替身詛咒！'
    }
  ];

  /* === 追蹤 6,731 單字 × 523 文法在全劇集中的「已入戲覆蓋進度」 === */
  function getCoverageStats(allEpisodes = [], importedVocab = [], grammarBank = []) {
    const coveredWordSet = new Set();
    const coveredVocabIdSet = new Set();
    const coveredGrammarIdSet = new Set();
    const coveredPatternSet = new Set();

    (allEpisodes || []).forEach((ep) => {
      (ep.scenes || []).forEach((s) => {
        if (s.vocab) {
          if (s.vocab.id) coveredVocabIdSet.add(s.vocab.id);
          if (s.vocab.word) coveredWordSet.add(String(s.vocab.word).replace(/（.*?）|\(.*?\)/g, '').trim());
        }
        if (s.grammar) {
          if (s.grammar.id) coveredGrammarIdSet.add(s.grammar.id);
          if (s.grammar.pattern) coveredPatternSet.add(String(s.grammar.pattern).trim());
        }
      });
    });

    let vocabCovered = 0;
    if (importedVocab && importedVocab.length > 0) {
      for (const w of importedVocab) {
        if (coveredVocabIdSet.has(w.id) || coveredWordSet.has(w.word)) vocabCovered++;
      }
    } else {
      vocabCovered = coveredWordSet.size;
    }

    let grammarCovered = 0;
    for (const g of (grammarBank || [])) {
      if (coveredGrammarIdSet.has(g.id) || coveredPatternSet.has(g.pattern)) grammarCovered++;
    }

    return {
      vocabCovered,
      vocabTotal: (importedVocab && importedVocab.length > 0) ? importedVocab.length : 6731,
      vocabLoaded: (importedVocab && importedVocab.length > 0),
      grammarCovered,
      grammarTotal: (grammarBank || []).length,
      coveredWordSet,
      coveredVocabIdSet,
      coveredGrammarIdSet,
      coveredPatternSet
    };
  }

  /* === 語意匹配＋零重複優先：挑出最契合這話故事且「尚未入戲」的單字與文法 === */
  function matchCandidatesForStory(storyText, keywords, level, allCsvItems, grammarBank, cardsState = {}, options = {}) {
    const {
      coveredWordSet = new Set(),
      coveredVocabIdSet = new Set(),
      coveredGrammarIdSet = new Set(),
      coveredPatternSet = new Set(),
      preferUncovered = true,
      sceneCount = 10
    } = options || {};

    const vocabLimit = Math.max(18, sceneCount * 2 + 4);
    const grammarLimit = Math.max(14, sceneCount + 6);

    const kwList = (keywords || []).filter(Boolean);
    const fullQuery = `${storyText || ''} ${kwList.join(' ')}`;

    const pool = (allCsvItems || []).filter((w) => {
      if (level === 'N1-N3') return ['N1', 'N2', 'N3'].includes(w.level);
      if (level === 'ALL') return true;
      return w.level === level;
    });

    const scoredVocab = pool.map((w) => {
      let score = 0;
      const isAlreadyCovered = coveredVocabIdSet.has(w.id) || coveredWordSet.has(w.word);
      if (preferUncovered) {
        score += isAlreadyCovered ? -45 : 60;
      }
      const hay = `${w.word} ${w.meaning} ${w.chapter || ''} ${w.section || ''}`;
      for (const kw of kwList) {
        if (hay.includes(kw)) score += 32;
      }
      if (w.meaning && w.meaning.length >= 2 && fullQuery.includes(w.meaning.slice(0, 2))) score += 18;
      if (w.word && w.word.length >= 2 && fullQuery.includes(w.word)) score += 45;
      const c = cardsState[`v:${w.id}`];
      if (!c) score += 8;
      else if (c.due <= Date.now()) score += 14;
      return { w, isUncovered: !isAlreadyCovered, score: score + Math.random() * 8 };
    }).sort((a, b) => b.score - a.score);

    const matchedVocab = scoredVocab.slice(0, vocabLimit).map((x) => ({ ...x.w, _isUncovered: x.isUncovered }));

    const gPool = (grammarBank || []).filter((g) => {
      if (level === 'N1-N3') return ['N1', 'N2', 'N3'].includes(g.level);
      if (level === 'ALL') return true;
      return g.level === level;
    });

    const scoredGrammar = gPool.map((g) => {
      let score = 0;
      const isAlreadyCovered = coveredGrammarIdSet.has(g.id) || coveredPatternSet.has(g.pattern);
      if (preferUncovered) {
        score += isAlreadyCovered ? -50 : 65;
      }
      const c = cardsState[`g:${g.id}`];
      if (!c) score += 15;
      else if (c.due <= Date.now()) score += 25;
      if (/(敬語|授受|復仇|恐怖|怪談|商務|決心|禁忌|讓步|神)/.test((g.family || '') + fullQuery)) score += 6;
      return { g, isUncovered: !isAlreadyCovered, score: score + Math.random() * 22 };
    }).sort((a, b) => b.score - a.score);

    const matchedGrammar = scoredGrammar.slice(0, grammarLimit).map((x) => ({ ...x.g, _isUncovered: x.isUncovered }));
    return { vocab: matchedVocab, grammar: matchedGrammar };
  }

  /* === 產出「西幻世界觀 × 台灣早期言情細膩長卷」編劇 Prompt（支援 10-20 幕長卷＋跨話續寫） === */
  function buildStoryFirstPrompt({
    title,
    synopsis,
    genre,
    level,
    sceneCount = 20,
    candidateVocab = [],
    candidateGrammar = [],
    previousEpisode = null
  }) {
    const count = Math.max(6, Math.min(20, Number(sceneCount) || 20));
    const vLines = candidateVocab.length
      ? candidateVocab.map((w) => `- ${w.word}（${w.reading}｜${w.meaning}｜${w.level}｜id:${w.id}）`).join('\n')
      : `（尚未載入 CSV，請依 JLPT ${level} 挑選 ${count} 個最自然貼合劇情的真實單字）`;
    const gLines = candidateGrammar.map((g) => `- ${g.pattern}（${g.meaning}｜接續：${g.connection}｜${g.level}｜id:${g.id}）`).join('\n');

    const prevBlock = previousEpisode
      ? `
【前情提要・本卷為西幻長篇連載無縫續集！】
上一卷劇名：${previousEpisode.title}
上一卷結尾懸念斷章（本卷第 1 幕請緊接此處往下演！）：
「${previousEpisode.cliffhanger || previousEpisode.hook || ''}」
上一卷主要登場角色：${Array.from(new Set((previousEpisode.scenes || []).map((s) => s.speaker))).slice(0, 5).join('、')}
請延續西幻世界觀、角色人設與情感推進，絕對不要重複上一卷已經演過的橋段！`
      : '';

    const novelCoaching = count >= 16
      ? '【篇幅與情感節奏指定：參考台灣早期言情小說的 20 幕長卷篇幅（但世界觀必須 100% 是西方奇幻！）】請採用席絹、于晴、樓雨晴等經典言情小說的細膩慢火拉扯與長篇飽滿結構：每幕舞台旁白（stage）要有歐式古堡光影、眼神動作與層層遞進的內心獨白；第 1–4 幕鋪陳初遇／契約／宮廷試探、第 5–9 幕細膩描寫古堡同居與暗自心動、第 10–14 幕醋意誤會與決裂、第 15–20 幕爆發真相與追妻火葬場／深情對峙，千萬不要草草跳過情感過程！'
      : '【世界觀與篇幅指定】全篇採用西方奇幻世界觀（歐式魔法帝國、公爵古堡、騎士團、王宮舞會、古林精靈與古神遺蹟），同時保持 10 幕以上的飽滿情感與懸念推演！';

    const genreCoaching = genre === 'horror'
      ? '氛圍要求：營造濃厚「西幻神話與禁忌民俗恐怖」質感（古神聖遺物、四隅聖碑封印、妖精花嫁、永夜古村、深海古神儀式、聖殿禱詞與敬語），伏筆層層推進、令人背脊發涼！'
      : '氛圍要求：營造濃厚「西幻宮廷狗血言情」質感（惡役公爵千金清醒反殺／萬人嫌真千金騎士哥哥火葬場／北境冰龍大公前期冷漠後期追妻火葬場），人物對話交鋒犀利自然、適當融入宮廷貴族敬語！';

    return `你是頂尖的西方奇幻（歐式魔法帝國／公爵古堡／古神傳說）長篇輕小說編劇兼 JLPT 日語名師。
請採用【西幻世界觀 ＋ 台灣早期言情長卷篇幅（Story-First）】原則，改編以下故事成為一部 **共 ${count} 幕、劇情極度飽滿有起承轉合、台詞 100% 自然道地、讓人一口氣追完還想看下一卷** 的日文西幻連載長篇！

【故事原型】
劇名：${title}
風格：${genre}｜目標難度：${level}｜本卷幕數：**${count} 幕**
${genreCoaching}
${novelCoaching}
故事大綱：
${synopsis}
${prevBlock}

【絕對創作鐵則（請嚴格遵守！）】
1. **100% 西幻故事基調 ＋ 長篇細膩飽滿！** 場景與人物一律設定在歐式奇幻魔法帝國／公爵領地／古林神域，第 1 幕到第 ${count} 幕必須完整鋪陳，角色互相對話回應、情感細膩堆疊，絕不出現現代違合物件或生硬拼貼句！
2. **自然入戲（絕不硬塞）＆片假名融入**：請優先從下方「尚未入戲候選單字池」與「候選文法池」中，挑選放進該幕台詞**最自然、毫無違和感**的 **${count} 個單字**與 **${count} 個文法**（請保留候選詞原本的 id 以利追蹤覆蓋進度；也請在台詞中自然融入實用的西幻／日常片假名如 ドレス、マント、サロン、ネックレス、キャンドル、プライド、ルーン、エメラルド 等幫助練習片假名！）。
3. **純假名模式相容（重要！）**：每一幕的 \`fullRuby\` 請務必為**每一個漢字**都加上 \`<ruby>漢字<rt>かな</rt></ruby>\` 標音，讓「關閉漢字（純假名模式）」可以 100% 精準顯示平假名＋片假名！
4. 每一幕設計 2 個挖空（第 1 空單字／活用，第 2 空文法／敬語；若文法在前請加 "swapOrder": true），並嚴格保證字元完全一致：
   \`before + (swapOrder ? grammar.answer : vocab.answer) + mid + (swapOrder ? vocab.answer : grammar.answer) + after === fullPlain\`
5. 每個挖空提供 3 個合理但錯誤的干擾項（distractors），皆不可與 answer 重複；集末附上 3 題 recap 閃回複習題。

【尚未入戲候選單字池（依劇情語意篩選，請優先從中挑選最自然的 ${count} 個）】
${vLines}

【尚未入戲候選文法池（從 523 文法庫篩選，請優先從中挑選最自然的 ${count} 個）】
${gLines}

請嚴格只回傳合法 JSON 物件（不要多餘解釋文字）：
{
  "id": "custom_long_${Date.now()}",
  "number": "${previousEpisode ? '續卷' : (count >= 16 ? '長卷' : '長篇')}",
  "level": "${level === 'N1-N3' || level === 'ALL' ? 'N2' : level}",
  "hasKeigo": true,
  "isViralAdapted": true,
  "isLongForm": true,
  "isNovelLength": ${count >= 16 ? 'true' : 'false'},
  "subGenre": "${genre === 'horror' ? 'folklore' : 'dogblood'}",
  "seriesTag": "${genre === 'horror' ? '👻 西幻自訂長卷・古神民俗' : '📖 西幻自訂長卷・言情長篇'}",
  "genre": "${genre}",
  "genreLabel": "${genre === 'horror' ? '👻 西幻神話民俗・長卷' : '📖 西幻言情長卷'}",
  "duration": "${count >= 16 ? '14 分鐘' : (count >= 10 ? '7 分鐘' : '4 分鐘')}",
  "title": "吸睛西幻長卷連載標題（繁中）",
  "hook": "2–3 句話飽滿西幻劇情簡介（繁中）",
  "cliffhanger": "讓人超想按下一卷的強力懸念斷章（繁中）",
  "scenes": [
    {
      "speaker": "西幻角色名（可含片假名）",
      "role": "西幻角色身分",
      "avatar": "單一emoji",
      "stage": "【第1幕・章回情節標題】細膩的西幻古堡光影、動作神情與內心獨白（繁中）",
      "before": "第一空前的日文",
      "mid": "兩空之間的日文",
      "after": "第二空後的日文",
      "fullRuby": "完整日文台詞（所有漢字皆加 <ruby>漢字<rt>かな</rt></ruby>）",
      "fullPlain": "完整日文台詞純文字（必須精確等於 before + first + mid + second + after）",
      "zh": "自然繁中翻譯",
      "ng": "答錯時的簡短提示（繁中）",
      "vocab": {
        "id": "保留候選單字id或v_custom_1",
        "word": "原形單字",
        "reading": "平假名讀音",
        "pos": "詞性",
        "level": "N2",
        "isKeigo": false,
        "meaning": "繁中意思",
        "conjHint": "活用或讀音提示",
        "answer": "填入句中的精確字串",
        "distractors": ["干擾1", "干擾2", "干擾3"]
      },
      "grammar": {
        "id": "保留候選文法id或g_custom_1",
        "pattern": "文法句型",
        "level": "N2",
        "isKeigo": false,
        "family": "文法分類",
        "meaning": "繁中語氣",
        "connection": "接續公式",
        "answer": "填入句中的精確字串",
        "distractors": ["干擾1", "干擾2", "干擾3"],
        "nuance": "精準辨析說明"
      }
    }
  ],
  "recap": [
    {
      "q": "集末閃回問題（繁中）",
      "answer": "正確選項",
      "options": ["正確選項", "干擾A", "干擾B", "干擾C"],
      "explain": "簡短解析"
    }
  ]
}`;
  }

  function normalizeEpisode(ep, fallbackGenre = 'romance') {
    ep.id = ep.id || `custom_long_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    ep.number = ep.number || (ep.scenes.length >= 16 ? '長卷' : '連載');
    ep.level = ep.level || 'N2';
    ep.genre = ep.genre || fallbackGenre;
    ep.genreLabel = ep.genreLabel || (ep.genre === 'horror' ? '👻 西幻神話・長卷' : '📖 西幻言情・長卷');
    ep.duration = ep.duration || (ep.scenes.length >= 16 ? '14 分鐘' : (ep.scenes.length >= 10 ? '7 分鐘' : '4 分鐘'));
    ep.isViralAdapted = true;
    ep.isLongForm = ep.scenes.length >= 9;
    ep.isNovelLength = ep.scenes.length >= 16;
    ep.subGenre = ep.subGenre || (ep.genre === 'horror' ? 'folklore' : 'dogblood');

    ep.scenes = ep.scenes.map((s, idx) => {
      const first = s.swapOrder ? s.grammar.answer : s.vocab.answer;
      const second = s.swapOrder ? s.vocab.answer : s.grammar.answer;
      const built = `${s.before || ''}${first || ''}${s.mid || ''}${second || ''}${s.after || ''}`;
      const ensureDistractors = (ans, arr, defaults) => {
        const uniq = [];
        for (const item of [...(Array.isArray(arr) ? arr : []), ...defaults]) {
          if (item && item !== ans && !uniq.includes(item)) uniq.push(item);
          if (uniq.length === 3) break;
        }
        return uniq;
      };
      return {
        ...s,
        fullPlain: built,
        fullRuby: s.fullRuby || built,
        ng: s.ng || '再看一下這幕台詞的語氣與文法接續！',
        vocab: {
          ...s.vocab,
          id: s.vocab.id || `${ep.id}_v${idx}`,
          distractors: ensureDistractors(s.vocab.answer, s.vocab.distractors, ['真実', '計画', '秘密', '記憶'])
        },
        grammar: {
          ...s.grammar,
          id: s.grammar.id || `${ep.id}_g${idx}`,
          distractors: ensureDistractors(s.grammar.answer, s.grammar.distractors, ['ばかりに', 'どころか', 'くせに', 'にもかかわらず'])
        }
      };
    });

    if (!Array.isArray(ep.recap) || ep.recap.length === 0) {
      ep.recap = [{
        q: `本卷關鍵單字「${ep.scenes[0].vocab.word}」的意思是？`,
        answer: ep.scenes[0].vocab.meaning,
        options: [ep.scenes[0].vocab.meaning, '逃避責任', '假裝不知', '徹底放棄'],
        explain: `讀作 ${ep.scenes[0].vocab.reading}。`
      }];
    }
    return ep;
  }

  async function generateStoryEpisodeWithGemini(params, apiKey) {
    const key = String(apiKey || '').trim();
    if (!key) throw new Error('請先填入您的免費 Gemini API Key（或改用「一鍵複製 Prompt」貼給任一 AI）');
    const prompt = buildStoryFirstPrompt(params);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.78,
          maxOutputTokens: 32768
        }
      })
    });
    if (!res.ok) {
      const err = await res.text().catch(() => '');
      throw new Error(`Gemini API 呼叫失敗 (HTTP ${res.status}) ${err.slice(0, 100)}`);
    }
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const ep = JSON.parse(cleaned);
    if (!ep || !Array.isArray(ep.scenes) || ep.scenes.length === 0) {
      throw new Error('AI 回傳格式缺少 scenes 陣列');
    }
    return normalizeEpisode(ep, params.genre || 'romance');
  }

  return {
    STORY_BLUEPRINTS,
    getCoverageStats,
    matchCandidatesForStory,
    buildStoryFirstPrompt,
    normalizeEpisode,
    generateStoryEpisodeWithGemini
  };
})();
