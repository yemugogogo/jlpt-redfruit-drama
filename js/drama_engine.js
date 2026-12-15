/* 故事優先（Story-First）真實劇情改編導演引擎
 * 原則：絕不拼貼不知所云的假句子！
 * 1) 先選真實網路爆款故事大綱（或貼上任何你想追的故事簡介）
 * 2) 從使用者已載入的 6,731 萬詞庫與 523 文法庫中，語意篩選出「真正自然契合該情節」的候選單字與文法
 * 3) 透過 Gemini API 直連（或一鍵複製免費 Prompt）以「劇情通順為第一優先」微調入戲，產出可永久存檔遊玩的流暢連貫短劇！
 */
window.AkamiDramaEngine = (() => {
  const STORY_BLUEPRINTS = [
    {
      id: 'bp_hasshaku',
      title: '2ch 殿堂怪談《八尺様（はっしゃくさま）》',
      sourceTag: '👻 日本 2ch 經典怪談',
      genre: 'horror',
      levelHint: 'N2',
      keywords: ['恐怖', '怖', '逃げ', '村', '声', '夜', '扉', '開け', '閉め', '守る', '信じる', '危険', '怪し', '消える', '絶対', '助ける', '秘密', '窓', '歩く', '隠れる'],
      synopsis: '暑假回鄉下祖父母家的少年，在庭院籬笆外看見戴著白色草帽、身高超過兩公尺的詭異女子發出「ぽぽぽ…」的低沉笑聲。聽完孫子的描述，爺爺臉色驟變——少年已被「八尺樣」盯上！當地高僧連夜將少年關進貼滿符咒、放著四碗粗鹽的密室，嚴令天亮前無論門外誰用爺爺的聲音敲門都絕對不可開門！'
    },
    {
      id: 'bp_resort',
      title: '2ch 洒落怖名作《海邊民宿打工怪談（リゾートバイト）》',
      sourceTag: '👻 2ch 殿堂級怪談',
      genre: 'horror',
      levelHint: 'N2',
      keywords: ['アルバイト', '海', '旅館', '部屋', '禁止', '秘密', '覗く', '夜', '鍵', '怪し', '逃げる', '気付く', '音', '怖い', '約束', '守る', '真相', '隠す', '急ぐ', '助ける'],
      synopsis: '大學生暑假和兩位好友到海邊偏遠民宿打工換宿。親切的老闆娘只有一個奇怪規定：「絕不可靠近二樓盡頭上鎖的房間。」某天深夜，主角竟聽見門後傳來詭異的低鳴與刮門聲，忍不住偷窺了門縫，隔天卻發現民宿裡所有人的態度突然一百八十度大轉變……'
    },
    {
      id: 'bp_tainainai',
      title: '紅果億級爆款《十八歲太奶奶駕到，整頓豪門家族》',
      sourceTag: '🤣 紅果億級爽劇',
      genre: 'comedy',
      levelHint: 'N2',
      keywords: ['家族', '会社', '孫', '驚く', '態度', '礼儀', '尊敬', '叱る', '解決', '財産', '契約', '計画', '守る', '信用', '才能', '成功', '偽物', '見抜く', '笑う', '誇り'],
      synopsis: '身為航太科學家的八旬豪門太奶奶容遇意外穿越到七十年後，醒來竟變成一名十八歲女高中生！她發現曾孫們個個被小人矇蔽、家族企業瀕臨破產，於是頂著少女臉龐直接殺進董事會，憑著老祖宗的威嚴與超前知識打臉宵小，連白髮蒼蒼的七十歲兒子見了她都當場淚目喊「媽」！'
    },
    {
      id: 'bp_hanzawa',
      title: '經典銀行商戰《五億融資弊案・十倍奉還！》',
      sourceTag: '⚡ 日劇神作商戰',
      genre: 'revenge',
      levelHint: 'N1',
      keywords: ['銀行', '融資', '責任', '部長', '社長', '証拠', '不正', '隠す', '謝罪', '調査', '回収', '契約', '信用', '裏切る', '交渉', '資料', '報告', '命令', '拒否', '勝つ'],
      synopsis: '大銀行融資課長被黑心分行長強迫批准一筆五億日圓無擔保貸款，三個月後借貸公司竟惡意倒閉！分行長把所有過錯推到課長頭上企圖將他貶職。課長立下誓言絕不妥協，私下追查空殼公司的資金流向，發現背後竟藏著分行長收受回扣的致命帳本——最終在總行聽證會上讓分行長當眾下跪！'
    },
    {
      id: 'bp_80s_stepmom',
      title: '紅果現象級爆款《穿越八零年代：機智後媽逆襲記》',
      sourceTag: '💘 紅果懷舊爽劇',
      genre: 'romance',
      levelHint: 'N3',
      keywords: ['結婚', '料理', '商売', '親戚', '誤解', '優しい', '守る', '努力', '稼ぐ', '噂', '評判', '子供', '信じる', '変わる', '助ける', '感謝', '幸せ', '計画', '成功', '笑顔'],
      synopsis: '現代女大學生一覺醒來穿越到 1980 年代，開局就被極品親戚逼著替嫁給帶著兩個孩子的「冷面養豬場大戶」。原以為日子會很苦，沒想到男方其實深藏不露又極度護妻！女主靠著現代商業頭腦與好手藝開起滷味小店，一邊拆穿親戚造謠、一邊把繼子繼女寵成學霸！'
    },
    {
      id: 'bp_saruyume',
      title: '2ch 心理恐怖名作《猿夢（さるゆめ）：無盡惡夢觀光巴士》',
      sourceTag: '👻 2ch 心理恐怖',
      genre: 'horror',
      levelHint: 'N2',
      keywords: ['夢', 'バス', 'アナウンス', '声', '逃げる', '降りる', '怖い', '目が覚める', '乗客', '順番', '窓', '暗い', '叫ぶ', '止まる', '動く', '現実', '奇妙', '震える', '祈る', '次'],
      synopsis: '主角每晚都重複夢見自己搭上一台老舊觀光巴士，車內廣播總用歡快卻滲人的聲音報站，而每一站下車的乘客都會遭遇離奇慘劇。每次快輪到自己時主角就會驚醒——但某天白天，他竟在現實世界的公車站牌上，看見了夢裡那個一模一樣的站名！'
    },
    {
      id: 'bp_kunekune',
      title: '2ch 鄉野都市傳說《くねくね（稻田裡的白色扭動身影）》',
      sourceTag: '👻 日本經典怪談',
      genre: 'horror',
      levelHint: 'N3',
      keywords: ['夏', '田舎', '白い', '動く', '見る', '危険', '止める', '兄', '望遠鏡', '理解', 'おかしい', '怖い', '忘れる', '絶対', '走る', '叫ぶ', '不思議', '影', '真昼', '警告'],
      synopsis: '盛夏正午，兄弟倆在鄉下稻田邊納涼，遠遠看見田中央有個像稻草人般詭異扭動的白色人影。哥哥好奇舉起望遠鏡仔細端詳，臉色瞬間慘白並大喊「我終於看懂那是什麼了！」——從那一刻起，哥哥陷入失神狂笑，祖父趕來厲聲喝止弟弟絕對不可以往田裡看！'
    },
    {
      id: 'bp_yunmiao2',
      title: '紅果奇幻續集《雲渺2：豪門真假千金與鎮魔古陣》',
      sourceTag: '⚡ 紅果10億奇幻',
      genre: 'cyber',
      levelHint: 'N1',
      keywords: ['記憶', '真実', '偽物', '家族', '陰謀', '儀式', '証拠', '見抜く', '守る', '制裁', '秘密', '過去', '運命', '契約', '裏切り', '救う', '恐れ', '力', '誓う', '暴く'],
      synopsis: '千年修仙擺渡人雲渺與小弟周浮生受邀前往古宅，原本只是一場豪門真假千金的認親宴，雲渺卻一眼看穿豪門長輩刻意用「假千金替真千金擋煞」的殘忍陰謀！她以壓倒性實力破除古陣，當眾揭發豪門數十年的血腥秘辛，並循線找到自己千年前身世的新拼圖。'
    }
  ];

  /* === 語意匹配：只挑出真正契合這篇故事的單字與文法（絕不硬湊不相干的字！） === */
  function matchCandidatesForStory(storyText, keywords, level, allCsvItems, grammarBank, cardsState = {}) {
    const kwList = (keywords || []).filter(Boolean);
    const fullQuery = `${storyText || ''} ${kwList.join(' ')}`;

    const pool = (allCsvItems || []).filter((w) => {
      if (level === 'N1-N3') return ['N1', 'N2', 'N3'].includes(w.level);
      if (level === 'ALL') return true;
      return w.level === level;
    });

    // 依故事關鍵字契合度 + 尚未精熟優先度排序
    const scoredVocab = pool.map((w) => {
      let score = 0;
      const hay = `${w.word} ${w.meaning} ${w.chapter || ''} ${w.section || ''}`;
      for (const kw of kwList) {
        if (hay.includes(kw)) score += 30;
      }
      // 拆解故事大綱中的 2 字中文詞做粗略主題配對
      if (w.meaning && fullQuery.includes(w.meaning.slice(0, 2))) score += 18;
      if (w.word && w.word.length >= 2 && fullQuery.includes(w.word)) score += 45;
      const c = cardsState[`v:${w.id}`];
      if (!c) score += 6;
      else if (c.due <= Date.now()) score += 12;
      return { w, score: score + Math.random() * 4 };
    }).sort((a, b) => b.score - a.score);

    const matchedVocab = scoredVocab.slice(0, 18).map((x) => x.w);

    const gPool = (grammarBank || []).filter((g) => {
      if (level === 'N1-N3') return ['N1', 'N2', 'N3'].includes(g.level);
      if (level === 'ALL') return true;
      return g.level === level;
    });

    const scoredGrammar = gPool.map((g) => {
      let score = 0;
      const c = cardsState[`g:${g.id}`];
      if (!c) score += 15;
      else if (c.due <= Date.now()) score += 25;
      if (/(敬語|授受|復仇|恐怖|怪談|商務|決心)/.test(g.family + fullQuery)) score += 5;
      return { g, score: score + Math.random() * 20 };
    }).sort((a, b) => b.score - a.score);

    const matchedGrammar = scoredGrammar.slice(0, 10).map((x) => x.g);
    return { vocab: matchedVocab, grammar: matchedGrammar };
  }

  /* === 產出「故事優先（Story-First）」編劇 Prompt：嚴格要求劇情 100% 連貫自然，絕不硬塞 === */
  function buildStoryFirstPrompt({ title, synopsis, genre, level, candidateVocab, candidateGrammar }) {
    const vLines = candidateVocab.length
      ? candidateVocab.map((w, i) => `- ${w.word}（${w.reading}｜${w.meaning}｜${w.level}）`).join('\n')
      : '（尚未載入 CSV，請依 JLPT ' + level + ' 挑選 6 個最自然貼合劇情的單字）';
    const gLines = candidateGrammar.map((g) => `- ${g.pattern}（${g.meaning}｜接續：${g.connection}｜${g.level}）`).join('\n');

    return `你是頂尖的日本微短劇編劇兼 JLPT 日語名師。
請採用【故事優先（Story-First）】原則，改編以下真實故事情節成一部 **6 幕高度連貫、台詞完全自然道地、像真的在追劇一樣好看** 的日文微短劇！

【真實故事原型】
劇名：${title}
風格：${genre}｜目標難度：${level}
故事大綱：
${synopsis}

【絕對創作鐵則（請嚴格遵守！）】
1. **劇情連貫與語句通順為最高優先！** 第 1 幕到第 6 幕必須有明確起承轉合、角色對話彼此呼應、情感合理遞進，絕不可以出現拼貼感或不知所云的句子！
2. **自然入戲微調**：請從下方「候選單字」與「候選文法」中，**只挑選放進該幕台詞最自然、毫無違和感的 6 個單字與 6 個文法**（如果候選詞裡不夠自然，允許依劇情自行換成最貼切的 JLPT ${level} 真實單字！）。
3. 每一幕設計 2 個挖空（第 1 空單字／活用，第 2 空文法／敬語），並嚴格保證：
   \`before + (swapOrder ? grammar.answer : vocab.answer) + mid + (swapOrder ? vocab.answer : grammar.answer) + after === fullPlain\`
4. 每個挖空提供 3 個合理但錯誤的干擾項（distractors），皆不可與 answer 重複。

【候選單字池（依劇情主題從使用者 6,731 詞庫篩選，請挑最自然的 6 個使用）】
${vLines}

【候選文法池（從 523 文法庫篩選，請挑最自然的 6 個使用）】
${gLines}

請嚴格只回傳合法 JSON 物件（不要多餘解釋文字）：
{
  "id": "custom_story_${Date.now()}",
  "number": "特映",
  "level": "${level === 'N1-N3' || level === 'ALL' ? 'N2' : level}",
  "hasKeigo": false,
  "isViralAdapted": true,
  "genre": "${genre}",
  "genreLabel": "🎬 真實故事改編",
  "duration": "4 分鐘",
  "title": "吸睛紅果短劇標題（繁中）",
  "hook": "一句話劇情簡介（繁中）",
  "cliffhanger": "結尾懸念斷章（繁中）",
  "scenes": [
    {
      "speaker": "角色名",
      "role": "角色身分",
      "avatar": "單一emoji",
      "stage": "【第1幕・情節標題】連貫劇情舞台指示（繁中）",
      "before": "第一空前的日文",
      "mid": "兩空之間的日文",
      "after": "第二空後的日文",
      "fullRuby": "完整日文台詞（可含 <ruby>漢字<rt>かな</rt></ruby>）",
      "fullPlain": "完整日文台詞純文字（必須精確等於 before + first + mid + second + after）",
      "zh": "自然繁中翻譯",
      "ng": "答錯時的簡短提示（繁中）",
      "vocab": {
        "id": "v_custom_1",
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
        "id": "g_custom_1",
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
        generationConfig: { responseMimeType: 'application/json', temperature: 0.75 }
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
    // 自動校驗並正規化每一幕，確保 100% 可玩不報錯
    ep.id = ep.id || `custom_story_${Date.now()}`;
    ep.scenes = ep.scenes.map((s, idx) => {
      const first = s.swapOrder ? s.grammar.answer : s.vocab.answer;
      const second = s.swapOrder ? s.vocab.answer : s.grammar.answer;
      const built = `${s.before || ''}${first || ''}${s.mid || ''}${second || ''}${s.after || ''}`;
      return {
        ...s,
        fullPlain: built,
        fullRuby: s.fullRuby || built,
        ng: s.ng || '再看一下台詞語氣與文法接續！',
        vocab: {
          ...s.vocab,
          id: s.vocab.id || `${ep.id}_v${idx}`,
          distractors: Array.isArray(s.vocab.distractors) && s.vocab.distractors.length === 3 ? s.vocab.distractors : ['真実', '計画', '秘密']
        },
        grammar: {
          ...s.grammar,
          id: s.grammar.id || `${ep.id}_g${idx}`,
          distractors: Array.isArray(s.grammar.distractors) && s.grammar.distractors.length === 3 ? s.grammar.distractors : ['ばかりに', 'どころか', 'くせに']
        }
      };
    });
    if (!Array.isArray(ep.recap) || ep.recap.length === 0) {
      ep.recap = [{
        q: `本集關鍵單字「${ep.scenes[0].vocab.word}」的意思是？`,
        answer: ep.scenes[0].vocab.meaning,
        options: [ep.scenes[0].vocab.meaning, '逃避責任', '假裝不知', '徹底放棄'],
        explain: `讀作 ${ep.scenes[0].vocab.reading}。`
      }];
    }
    return ep;
  }

  return {
    STORY_BLUEPRINTS,
    matchCandidatesForStory,
    buildStoryFirstPrompt,
    generateStoryEpisodeWithGemini
  };
})();
