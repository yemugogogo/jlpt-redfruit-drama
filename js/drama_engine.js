/* 長篇連載・故事優先（Story-First）真實劇情改編導演引擎 v4.0
 * 核心設計：
 * 1) 量身訂製 10 部「狗血戀愛（惡役千金／萬人嫌變萬人迷／追妻火葬場）」×「日本神話民俗恐怖」長篇連載藍圖
 * 2) 支援 10 幕／12 幕加長飽滿連載 ＋ 跨話「承接上一話斷章」無縫續寫
 * 3) 全量追蹤 6,731 單字 × 523 文法「已入戲覆蓋進度」，優先從「尚未入戲」的全新詞庫做語意配對，讓整套詞庫都能變成追不完的好故事！
 */
window.AkamiDramaEngine = (() => {
  const STORY_BLUEPRINTS = [
    /* === 💘 狗血戀愛・惡役千金／萬人嫌變萬人迷／追妻火葬場 === */
    {
      id: 'bp_villainess',
      category: 'dogblood',
      title: '《惡役千金覺醒日：被王儲當眾退婚後，我收購皇室債權讓他跪著求我！》',
      sourceTag: '💘 惡役千金・退婚打臉',
      genre: 'romance',
      levelHint: 'N2',
      keywords: ['婚約', '破棄', '裏切り', '証拠', '財産', '契約', '謝罪', '後悔', '誇り', '冷たい', '涙', '偽物', '見抜く', '信用', '決意', '復讐', '許す', '価値', '立場', '運命'],
      synopsis: '公爵千金莉莉絲在王室畢業舞會上，被王太子當眾為了楚楚可憐的平民聖女宣布解除婚約，並被污衊為嫉妒成性的「惡役千金」。莉莉絲冷靜微笑接下退婚書——卻沒人知道，王室暗中積欠的巨額國債債權早已全數握在她手裡！退婚隔天她轉身與鄰國冷峻公爵結盟，讓王太子與假聖女一步步跌入追妻火葬場！'
    },
    {
      id: 'bp_hated_to_beloved',
      category: 'dogblood',
      title: '《萬人嫌真千金斷絕關係後，偏心四個哥哥連夜哭求原諒！》',
      sourceTag: '💘 萬人嫌變萬人迷・全家火葬場',
      genre: 'romance',
      levelHint: 'N2',
      keywords: ['家族', '兄', '誤解', '偏見', '冷遇', '才能', '成功', '感謝', '後悔', '涙', '謝る', '許さない', '真実', '嘘', '守る', '独立', '評判', '人気', '尊敬', '離れる'],
      synopsis: '流落在外十八年才被接回豪門的真千金，因為假千金處處裝病陷害，成了全家嫌棄排擠的「萬人嫌」。直到假千金栽贓她推人下樓、四個偏心哥哥竟逼她當眾下跪，真千金徹底心寒簽下斷絕書搬出家門！沒想到她竟是業界人人爭搶的天才外科醫兼名門掌上明珠，從萬人嫌逆襲成萬人迷，偏心哥哥們得知真相後集體崩潰排隊求原諒！'
    },
    {
      id: 'bp_crematorium_ceo',
      category: 'dogblood',
      title: '《三年無愛契約婚：他為白月光逼我簽字，離婚後紅眼追到機場攔飛機！》',
      sourceTag: '💘 先冷後愛・極致追妻火葬場',
      genre: 'romance',
      levelHint: 'N2',
      keywords: ['結婚', '離婚', '契約', '愛', '冷たい', '我慢', '空港', '別れ', '涙', '後悔', '探す', '気づく', '大切', '失う', '謝罪', '戻って', '決心', '自由', '幸せ', '追う'],
      synopsis: '為了救家族企業，女主與高冷財閥總裁簽下三年隱婚契約，默默照料他三年卻始終捂不熱他的心。白月光回國當天，他面無表情把離婚協議推到她面前說「妳從沒讓我心動過」。女主毫不猶豫簽字轉身飛往米蘭重啟設計事業——直到他在空蕩的別墅裡發現她每天偷偷留下的護胃食譜與車禍救命真相，徹底瘋魔連夜包機追妻火葬場！'
    },
    {
      id: 'bp_guaiguai_s2',
      category: 'dogblood',
      title: '《好一個乖乖女・長篇續季：逃出鹿家後，雙強聯手清算豪門黑幕！》',
      sourceTag: '💘 紅果40億神劇・長篇續寫',
      genre: 'romance',
      levelHint: 'N1',
      keywords: ['仮面', '計画', '復讐', '真実', '証拠', '裏切り', '契約', '守る', '信じる', '自由', '交渉', '勝利', '権力', '秘密', '罠', '覚悟', '対立', '過去', '絆', '解放'],
      synopsis: '接續 EP.11《好一個乖乖女》結局！逃離鹿家牢籠的鹿鳴於與段休冥展開雙強同盟，卻發現十年前奪走她父母雙亡的車禍竟是鹿家大伯與商界政敵聯手設局。鳴於不再偽裝乖巧，以畫展為餌引蛇出洞，一邊在情感上與段休冥極限拉扯，一邊步步將整個鹿家勢力連根拔起！'
    },
    {
      id: 'bp_abandoned_wife',
      category: 'dogblood',
      title: '《豪門棄婦覺醒：被婆家冷嘲熱諷三年，亮出百億財團繼承人身分全場跪了！》',
      sourceTag: '💘 豪門打臉・馬甲掉落爽劇',
      genre: 'revenge',
      levelHint: 'N2',
      keywords: ['財産', '相続', '会社', '投資', '撤退', '驚く', '態度', '見下す', '礼儀', '契約', '資金', '破産', '謝罪', '真実', '実力', '尊敬', '余裕', '決断', '誇り', '逆転'],
      synopsis: '女主隱瞞千億財團唯一繼承人身分下嫁普通豪門，卻被勢利婆婆與虛榮小姑當成攀高枝的窮親戚百般羞辱，連丈夫也在家族年會上要求她讓出正妻之位。她平靜撥通一通電話——十分鐘後，挽救夫家命脈的百億投資方總裁推門而入，對著她鞠躬喊出「大小姐」，婆家眾人當場嚇癱！'
    },

    /* === 👻 日本神話傳說・民俗怪談恐怖 === */
    {
      id: 'bp_kotoribako',
      category: 'folklore',
      title: '《日本 2ch 民俗禁聞・コトリバコ（取子箱）：老宅神龕裡絕不可搖晃的詛咒木盒》',
      sourceTag: '👻 日本殿堂民俗詛咒',
      genre: 'horror',
      levelHint: 'N2',
      keywords: ['呪い', '箱', '古い', '秘密', '禁止', '触る', '音', '怖い', '村', '歴史', '神社', '祈る', '危険', '逃げる', '真実', '守る', '血', '夜', '怪しい', '封印'],
      synopsis: '主角隨好友回島根縣山區整理已故祖父的老宅倉庫，在封死的木箱裡發現一個沒有鑰匙孔、以精巧榫卯拼接而成的奇特木盒「コトリバコ」。好奇搖晃木盒後竟然傳出詭異悶響——好友的母親見狀當場尖叫崩潰，連夜請來世襲神官揭開幕末時代以怨念製作詛咒木盒的血腥民俗秘辛，展開與時間賽跑的淨化行動！'
    },
    {
      id: 'bp_hasshaku_long',
      category: 'folklore',
      title: '《日本民俗神話・八尺様（長篇封印篇）：四隅地藏崩塌之夜，七日逃離禁忌村！》',
      sourceTag: '👻 2ch 殿堂民俗怪談',
      genre: 'horror',
      levelHint: 'N2',
      keywords: ['恐怖', '村', '地蔵', '封印', '声', '夜', '扉', '開ける', '閉める', '守る', '塩', '危険', '逃げる', '隠れる', '絶対', '助ける', '窓', '歩く', '霧', '朝'],
      synopsis: '暑假回外婆家避暑的主角，在庭院籬笆外看見戴著白色草帽、身高超過兩公尺半的詭異女影發出「ぽぽぽ…」的低鳴。原來封鎖村莊四個角落的古地藏之一被人破壞，八尺様重現人間！高僧以四碗粗鹽與護身佛像設下密室，但天亮後主角還得在八名壯漢包圍護送的貨車裡低頭念經，驚險衝出村界！'
    },
    {
      id: 'bp_kitsune_yomeiri',
      category: 'folklore',
      title: '《日本神話傳說・狐の嫁入り（晴天雨的狐狸娶親）：誤入山神婚宴後的神隱約定》',
      sourceTag: '👻 日本神話・狐嫁傳說',
      genre: 'horror',
      levelHint: 'N2',
      keywords: ['神', '狐', '雨', '霧', '森', '祭り', '約束', '記憶', '名前', '迷う', '美しい', '不気味', '戻る', '時間', '境界', '祈る', '敬意', '不思議', '声', '道'],
      synopsis: '烈日當空卻突降大雨的夏日午後，迷路在深山古道的主角無意間闖入了提著紅燈籠的「狐狸娶親」隊伍。為了活命，主角被迫接受白狐使者的條件——在午夜鐘聲響起前，不得吃下神域任何食物、也不得說出自己的真名，必須解開百年前人類與山神失落的古約才能重返人間！'
    },
    {
      id: 'bp_inunaki',
      category: 'folklore',
      title: '《日本禁地傳說・犬鳴村與舊隧道：地圖上消失的村落與百年警告石碑》',
      sourceTag: '👻 日本民俗禁地傳說',
      genre: 'horror',
      levelHint: 'N2',
      keywords: ['トンネル', '地図', '消える', '警告', '古い', '村', '夜', '車', '止まる', '声', '影', '逃げる', '記録', '調べる', '歴史', '真実', '恐怖', '道', '戻る', '危険'],
      synopsis: '民俗紀錄片團隊為了查證「前方日本國憲法不適用」的神秘石碑傳說，深夜開車闖入九州深山廢棄的舊犬鳴隧道。手機瞬間失去訊號、車載時鐘開始倒轉，隧道盡頭竟出現一座本該沉沒在水壩底下的江戶古村與點著提燈的守村人……'
    },
    {
      id: 'bp_resort_god',
      category: 'folklore',
      title: '《2ch 殿堂民俗怪談・海邊民宿打工（リゾートバイト）：二樓禁室與海神替身儀式》',
      sourceTag: '👻 民俗儀式・2ch名作',
      genre: 'horror',
      levelHint: 'N2',
      keywords: ['アルバイト', '海', '旅館', '部屋', '禁止', '秘密', '覗く', '鍵', '夜', '怪しい', '逃げる', '気づく', '音', '約束', '守る', '真相', '儀式', '海神', '急ぐ', '助ける'],
      synopsis: '三名大學生暑假到偏遠海岬的古老民宿打工，親切的老闆娘只立下一條鐵律：「絕不可靠近二樓盡頭上鎖的房間。」某夜主角聽見門縫傳出古怪誦經與海浪拍擊聲，忍不住偷窺了一眼，竟驚覺民宿世世代代都在尋找外來旅客替家族承擔「八目海神」的替身詛咒！'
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

  /* === 產出「長篇連載・故事優先（Story-First）」編劇 Prompt（支援 10-20 幕長卷＋跨話續寫） === */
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
【前情提要・本話為長篇連載無縫續集！】
上一話劇名：${previousEpisode.title}
上一話結尾懸念斷章（本話第 1 幕請緊接此處往下演！）：
「${previousEpisode.cliffhanger || previousEpisode.hook || ''}」
上一話主要登場角色：${Array.from(new Set((previousEpisode.scenes || []).map((s) => s.speaker))).slice(0, 5).join('、')}
請延續角色人設與情感推進，絕對不要重複上一話已經演過的橋段！`
      : '';

    const novelCoaching = count >= 16
      ? '【篇幅與文風指定：台灣早期言情小說長卷體（20 幕完整起承轉合！）】請參考席絹、于晴、樓雨晴、黑潔明等經典台灣言情小說的細膩慢火節奏：每幕舞台旁白（stage）要有豐富的眼神動作、環境光影與內心戲描寫；第 1–4 幕鋪陳初遇／契約／試探、第 5–9 幕細膩描寫同居互動與暗自心動、第 10–14 幕醋意拉扯與誤會決裂、第 15–20 幕爆發真相與追妻火葬場／深情對峙，千萬不要草草跳過情感過程！'
      : '';

    const genreCoaching = genre === 'horror'
      ? '氛圍要求：營造濃厚日本民俗神話與鄉野傳說質感（地藏封印、山神禁忌、古村秘辛、神道敬語），伏筆層層推進、令人背脊發涼！'
      : '氛圍要求：情感張力與狗血爽感拉滿（惡役千金清醒反殺／萬人嫌逆襲萬人迷／前期冷漠後期追妻火葬場），人物對話交鋒犀利自然、適當融入豪門與商務敬語！';

    return `你是頂尖的日本長篇輕小說／台灣經典言情風格編劇兼 JLPT 日語名師。
請採用【長篇故事優先（Long-Form Story-First）】原則，改編以下故事成為一部 **共 ${count} 幕、劇情極度飽滿有起承轉合、台詞 100% 自然道地、讓人一口氣追完還想看下一卷** 的日文連載長篇！

【故事原型】
劇名：${title}
風格：${genre}｜目標難度：${level}｜本卷幕數：**${count} 幕**
${genreCoaching}
${novelCoaching}
故事大綱：
${synopsis}
${prevBlock}

【絕對創作鐵則（請嚴格遵守！）】
1. **劇情飽滿連貫與語句通順為最高優先！** 第 1 幕到第 ${count} 幕必須完整鋪陳，角色之間必須互相對話回應、情感細膩堆疊，絕不可以出現生硬拼貼句！
2. **自然入戲（絕不硬塞）＆片假名融入**：請優先從下方「尚未入戲候選單字池」與「候選文法池」中，挑選放進該幕台詞**最自然、毫無違和感**的 **${count} 個單字**與 **${count} 個文法**（請保留候選詞原本的 id 以利追蹤覆蓋進度；也請在台詞中自然融入實用的日常片假名外來語如 カフェ、ホテル、メッセージ、ドレス、プライド 等幫助練習片假名！）。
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
  "seriesTag": "${genre === 'horror' ? '👻 自訂長卷・民俗神話' : '📖 自訂長卷・台灣言情體'}",
  "genre": "${genre}",
  "genreLabel": "${genre === 'horror' ? '👻 民俗神話・長卷連載' : '📖 台灣言情小說・長卷'}",
  "duration": "${count >= 16 ? '14 分鐘' : (count >= 10 ? '7 分鐘' : '4 分鐘')}",
  "title": "吸睛長卷連載標題（繁中）",
  "hook": "2–3 句話飽滿劇情簡介（繁中）",
  "cliffhanger": "讓人超想按下一卷的強力懸念斷章（繁中）",
  "scenes": [
    {
      "speaker": "角色名",
      "role": "角色身分",
      "avatar": "單一emoji",
      "stage": "【第1幕・章回情節標題】細膩的動作、神情、場景光影與內心獨白（繁中）",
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
    ep.genreLabel = ep.genreLabel || (ep.genre === 'horror' ? '👻 民俗神話・長卷' : '📖 台灣言情・長卷');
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
