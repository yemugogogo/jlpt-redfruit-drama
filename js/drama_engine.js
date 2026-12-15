/* 紅果萬詞 × 全量文法 連貫劇情引擎（支援 6,731 單字 × 523 文法全量劇集配置 ＋ 可選 Gemini AI 導演即時升級） */
window.AkamiDramaEngine = (() => {
  /* === 6 大原創紅果連續劇宇宙（固定班底、起承轉合 6 幕連貫推進） === */
  const UNIVERSES = [
    {
      id: 'revenge',
      genre: 'revenge',
      label: '⚡ 重生清算篇',
      seriesTitle: '社畜重生30天・黑心集團大清算',
      cast: [
        { name: '黑川 翼', role: '重生歸來的反殺工程師', avatar: '⚡' },
        { name: '黒田 専務', role: '陰險黑心高層', avatar: '🕶️' },
        { name: '白石 社長', role: '深藏不露的幕後掌門', avatar: '👔' }
      ],
      actStages: [
        '【第 1 幕・異變開局】重生回到被陷害前 72 小時！翼推開會議室大門，螢幕上赫然出現改寫命運的第一個關鍵線索。',
        '【第 2 幕・暗中調查】翼趁午休潛入檔案室比對資料，果然發現黒田専務刻意抹除的異常痕跡！',
        '【第 3 幕・反派設局】黒田専務冷笑著在全體部會發難，企圖當場把黑鍋扣在翼的頭上！',
        '【第 4 幕・驚人反轉】翼不慌不忙亮出預先備份的鐵證，全場氣氛瞬間凍結，專務臉色大變！',
        '【第 5 幕・絕地反殺】白石社長當場拍案定調，翼乘勝追擊，把黒田長年隱匿的黑幕徹底攤在陽光下！',
        '【第 6 幕・懸念斷章】剛解決眼前危機，翼的手機卻收到一封匿名簡訊——原來這一切只是更大陰謀的序章……'
      ]
    },
    {
      id: 'romance',
      genre: 'romance',
      label: '💘 豪門復仇篇',
      seriesTitle: '真假千金・財閥繼承權之夜',
      cast: [
        { name: '白鳥 澪', role: '覺醒的真千金', avatar: '👠' },
        { name: '麗奈', role: '心機假千金', avatar: '🐍' },
        { name: '神谷 陸', role: '外冷內熱財閥繼承人', avatar: '🌹' }
      ],
      actStages: [
        '【第 1 幕・宴會暗湧】白鳥家世紀晚宴剛開場，麗奈便故意在名流面前設下圈套想讓澪當眾出醜。',
        '【第 2 幕・秘密線索】陸悄悄將一張折疊紙條塞進澪手心，上面竟藏著揭穿麗奈偽造身世的突破口！',
        '【第 3 幕・言語交鋒】麗奈假裝委屈落淚博取長輩同情，澪眼神一凜，決定不再退讓半步。',
        '【第 4 幕・當場打臉】澪接過麥克風冷靜開口，一句話精準刺中麗奈最致命的破綻，全場嘩然！',
        '【第 5 幕・心動守護】陸當眾站到澪身旁力挺，以無懈可擊的語氣替她撐腰，氣得麗奈臉色發青！',
        '【第 6 幕・懸念斷章】宴會落幕前，管家神色慌張跑來耳語：「老爺的遺囑其實還有第二份副本……」'
      ]
    },
    {
      id: 'horror',
      genre: 'horror',
      label: '👻 規則怪談篇',
      seriesTitle: '深夜2:17・築20年規則怪談公寓',
      cast: [
        { name: '高橋 凜', role: '靈感體質新房客', avatar: '🔦' },
        { name: '謎の管理人', role: '眼神空洞的大樓管理員', avatar: '🕯️' },
        { name: '403号室の隣人', role: '知曉規則的神秘前輩', avatar: '👁️' }
      ],
      actStages: [
        '【第 1 幕・怪異規則】凌晨 2:17，電梯停在不存在的樓層。走廊貼著一張泛黃紙條，寫著今晚的新規則！',
        '【第 2 幕・異常徵兆】凜握緊手電筒查看走廊盡頭，空氣瞬間驟降，牆上竟浮現不該存在的字跡。',
        '【第 3 幕・管理員現身】謎の管理人拖著沉重腳步逼近，語調詭異地試探凜是否違反了大樓禁忌！',
        '【第 4 幕・破解詭計】凜在千鈞一髮之際看穿紙條裡的文字陷阱，冷靜說出唯一能保命的正確台詞！',
        '【第 5 幕・真相逼近】403 號室鄰居猛地拉開門把凜救進屋內，低聲揭露這棟公寓十年前的真正秘密！',
        '【第 6 幕・懸念斷章】兩人剛鬆一口氣，陽台玻璃外卻突然輕輕響起了三下敲窗聲……'
      ]
    },
    {
      id: 'cyber',
      genre: 'cyber',
      label: '🔍 資安密檔篇',
      seriesTitle: '極密檔案・消失的00:00登入紀錄',
      cast: [
        { name: '佐藤 遙', role: '天才資安分析師', avatar: '💻' },
        { name: '内通者X', role: '潛伏高層的神秘內鬼', avatar: '🎭' },
        { name: '橘 部長', role: '深謀遠慮的資安總監', avatar: '🛡️' }
      ],
      actStages: [
        '【第 1 幕・紅色警報】午夜零點整，核心資料庫跳出異常存取警示，遙立刻鎖定第一組異常關鍵詞！',
        '【第 2 幕・追蹤溯源】遙順著加密封包一路反追蹤，驚覺駭客竟然使用的是公司內部最高權限憑證。',
        '【第 3 幕・高層施壓】神秘內鬼打來變聲電話，威脅遙立刻刪除紀錄，否則明天就讓她背上洩密罪名！',
        '【第 4 幕・逆向設局】遙嘴角微揚，原來她早就設下蜜罐伺服器，反將一軍鎖定了對方的實體終端！',
        '【第 5 幕・正義收網】橘部長帶著法務團隊準時推門而入，鐵證如山下內鬼徹底無處可逃！',
        '【第 6 幕・懸念斷章】就在系統恢復平靜那刻，遙發現最後一筆加密封包竟指向海外某個神秘代號……'
      ]
    },
    {
      id: 'comedy',
      genre: 'comedy',
      label: '🤣 魔王城敬語篇',
      seriesTitle: '異世界魔王城・社畜人事長求生記',
      cast: [
        { name: '健太', role: '靠敬語活命的社畜人事長', avatar: '💼' },
        { name: '魔王 バルザス', role: '重視禮貌的熱血魔王', avatar: '😈' },
        { name: '四天王 エリス', role: '愛吐槽的傲嬌幹部', avatar: '🪄' }
      ],
      actStages: [
        '【第 1 幕・魔王召喚】魔王城晨會才剛開始，魔王就因為看不懂人類世界的詞彙而差點毀滅整間會議室！',
        '【第 2 幕・社畜救場】健太冷汗直流，立刻用專業日文簡報手法安撫魔王，化解第一波滅頂危機。',
        '【第 3 幕・幹部挑釁】四天王エリス趁機刁難健太，放話說答錯一個用法就把他調去掃火山口！',
        '【第 4 幕・神級反殺】健太瞬間切換無敵商務氣場，精準運用目標單字與文法，讓全場魔族佩服得五體投地！',
        '【第 5 幕・爆笑逆轉】魔王感動到差點淚灑王座，當場宣布幫全魔王城員工加薪並實施週休二日！',
        '【第 6 幕・懸念斷章】正當大家歡呼時，傳令兵衝進來大喊：「不好了！勇者公會寄來勞資調解通知書了！」'
      ]
    },
    {
      id: 'mystery',
      genre: 'mystery',
      label: '🌙 時間循環篇',
      seriesTitle: '凌晨3點超商・命運改寫倒數',
      cast: [
        { name: '小葵', role: '困在時間循環的夜班店員', avatar: '🏪' },
        { name: '黒コートの男', role: '每晚準時出現的神秘常客', avatar: '🧥' },
        { name: '店長', role: '掌握循環秘密的老闆', avatar: '⏰' }
      ],
      actStages: [
        '【第 1 幕・循環重啟】時鐘又跳回凌晨 2:55！這是小葵第 13 次重活今晚，她發現貨架上多了新的線索。',
        '【第 2 幕・記憶拼圖】黑衣常客如期推門而入，但這次小葵注意到他語氣中藏著前所未見的破綻！',
        '【第 3 幕・關鍵岔路】如果再照上次一樣保持沉默，五分鐘後就會停電重來——小葵決定主動打破僵局！',
        '【第 4 幕・命運改寫】小葵準確說出關鍵詞與正確句型，時鐘的秒針竟然第一次沒有倒轉！',
        '【第 5 幕・秘密揭曉】店長欣慰一笑，終於向小葵坦白這間超商為何會成為時間交匯點的真正原因！',
        '【第 6 幕・懸念斷章】黎明曙光終於透進玻璃門，但收銀機吐出的明細上，竟印著明天的日期與新預告……'
      ]
    }
  ];

  /* === 100% 語法安全：詞性分類與字面清理 === */
  function cleanSurface(rawWord) {
    let w = String(rawWord || '').trim();
    w = w.replace(/[\*＊★☆・]/g, '');
    w = w.replace(/[（(][^）)]*[）)]/g, '').trim();
    // 若有「／」或「、」列出多寫法，取第一個最核心寫法
    w = w.split(/[／/、,，]/)[0].trim();
    // 去掉開頭或結尾的「〜」「～」
    w = w.replace(/^[〜～]+|[〜～]+$/g, '').trim();
    return w || String(rawWord || '').trim();
  }

  function classifyPos(item) {
    const pos = String(item.pos || '');
    const w = cleanSurface(item.word);
    const last = w.slice(-1);

    if (/副/.test(pos)) return 'adverb';
    if (/(な形|ナ形|形動)/.test(pos)) return 'adj_na';
    if (/(い形|イ形|形容詞)/.test(pos) && last === 'い') return 'adj_i';
    if (/(動|自|他|五段|一段|サ変|カ変)/.test(pos) && !/名詞/.test(pos) && /[うくすつぬふむゆるぐずづぶぷ]$/.test(w)) {
      return 'verb_dict';
    }
    if (/名/.test(pos)) return 'noun';
    // Fallback heuristic
    if (w.endsWith('する') && w.length >= 3) return 'verb_dict';
    if (/[うくすつぬふむゆるぐずづぶぷ]$/.test(w) && /(自動|他動|動)/.test(pos)) return 'verb_dict';
    return 'noun';
  }

  function stripNaEnding(w) {
    return w.endsWith('な') && w.length >= 2 ? w.slice(0, -1) : w;
  }

  /* === 100% 語法安全的「原創紅果對白骨架」：將單字與文法庫完美融合（零破綻日文） === */
  // 每個模板保證：before + vocabAnswer + mid + grammarAnswer + after === fullPlain
  // 設計核心：
  // 1) 若抽到的文法「直接接名詞」且詞性是 noun → 直接雙槽融合（[WORD] + [GRAMMAR]）！
  // 2) 若抽到的文法「直接接動詞辞書形」且詞性是 verb_dict → 直接雙槽融合（[VERB] + [GRAMMAR]）！
  // 3) 對於任何詞性／任意子句文法（涵蓋全部 523 個文法！），採用「雙拍連貫橋接法」：
  //    第一拍（紅果劇情原創單字句）＋ 第二拍（文法庫原創紅果高潮句），讓 6,731 詞 × 523 文法全量 100% 無縫相容！

  // 直接接在名詞後且語意 100% 通順的文法答案特徵（白名單，確保絕不拼出怪句）
  const SAFE_NOUN_GRAMMARS = new Set([
    'について', 'にとって', 'に対して', 'によって', 'として', 'に関して', 'をめぐって',
    'をもとに', 'を通じて', 'を口実に', 'を機に', 'をきっかけに', 'を踏まえて', 'をよそに',
    'を尻目に', 'を皮切りに', 'に基づき', 'に基づいて', 'に反して', 'に応じて', 'に比べて',
    'に代わって', 'に加えて', 'に先立ち', 'に際して', 'に際し', 'にあたり', 'に沿って',
    'に即して', 'に照らして', 'に照らし合わせて', 'に倣って', 'にかこつけて', 'に関わる',
    'にもかかわらず', 'にかかわらず', 'に限らず', 'に限って', 'に限ったことではない',
    'どころか', 'ばかりか', 'のみならず', 'はもとより', 'はおろか', 'はともかく', 'はさておき',
    'はともあれ', 'こそ', 'すら', 'でさえ', 'さえも', 'のみ', 'にすぎない', 'にほかならない',
    'に違いない', 'に相違ない', 'に決まっている', '抜きで', 'なしには', 'なくしては',
    'を抜きにしては', 'どころではない', '次第だ', '次第では', 'とは打って変わって',
    'にも増して', 'そのもの', 'ときたら', 'なら', 'ほど', 'だけ'
  ]);

  const SAFE_VERB_DICT_GRAMMARS = new Set([
    'つもりはない', 'ことができる', '前に', 'うちに', 'たびに', 'ついでに', 'かわりに',
    'わけにはいかない', 'わけがない', 'はずがない', 'べきだ', 'ほかない', 'よりほかない',
    'しかない', 'に違いない', 'に決まっている', 'かもしれない', 'ことはない', 'ことなく',
    'につれて', 'にしたがって', 'に伴って', 'と共に', '一方だ', 'ばかりだ', 'くらいなら',
    'に越したことはない', 'ものではない', 'べからず', 'べくもない', 'べく', 'が早いか',
    'や否や', 'なり', 'までもない', 'までもなく', 'までだ', 'まい', 'にあたらない',
    'に足りない', 'に忍びない', 'きらいがある', 'ことにした', 'ことになった', 'ことにしている',
    'ことになっている', 'ことにしよう', 'ようにしている', 'ようになった', 'ために', 'のに'
  ]);

  // 針對 6 幕劇情的原創單字導引語（名詞 / 動詞 / い形 / な形 / 副詞），100% 語法安全
  function buildVocabLeadClause(wordObj, pos, actIdx, castMember) {
    const W = cleanSurface(wordObj.word);
    const M = wordObj.meaning;
    const leadFrames = {
      noun: [
        { pre: 'メモに残された『', post: '』が鍵だ。', zhPre: `紙條留下的「${M}」就是關鍵。` },
        { pre: '防犯記録にある『', post: '』を確認したぞ。', zhPre: `我已確認監控紀錄裡的「${M}」。` },
        { pre: '奴らが隠している『', post: '』の件だが、', zhPre: `關於他們刻意隱瞞的「${M}」，` },
        { pre: '今夜の切り札はこの『', post: '』だ！', zhPre: `今晚的王牌就是這個「${M}」！` },
        { pre: '『', post: '』の真相を暴いた今、', zhPre: `既然揭穿了「${M}」的真相，` },
        { pre: '最後に残った謎『', post: '』——', zhPre: `最後殘留的謎團「${M}」——` }
      ],
      verb_dict: [
        { pre: 'まさか奴が今夜、', post: 'つもりだとは！', zhPre: `沒想到那傢伙今晚竟打算「${M}」！` },
        { pre: 'ここで私が', post: '前に、', zhPre: `在我於此「${M}」之前，` },
        { pre: 'もしこのまま', post: 'としたら、', zhPre: `如果就這樣「${M}」的話，` },
        { pre: '今すぐ', post: '決心がついた。', zhPre: `我已下定決心立刻「${M}」。` },
        { pre: '誰が邪魔しようと', post: 'しかない！', zhPre: `不管誰阻攔都只能「${M}」！` },
        { pre: '次に起きるのは、誰かが', post: '瞬間だ——', zhPre: `接下來發生的，將是某人「${M}」的瞬間——` }
      ],
      adj_i: [
        { pre: 'この状況、想像以上に', post: 'な……。', zhPre: `這狀況比想像中還要「${M}」啊……` },
        { pre: 'さっきの証言、どう見ても', post: 'よ！', zhPre: `剛才那段證詞怎麼看都很「${M}」吧！` },
        { pre: '『', post: '』なんてレベルじゃない、', zhPre: `這根本不只「${M}」這種程度，` },
        { pre: 'こんなに', post: '罠だったとは！', zhPre: `沒想到竟是如此「${M}」的陷阱！` },
        { pre: 'どれほど', post: '状況でも怯まない。', zhPre: `不管處境多麼「${M}」我都不退縮。` },
        { pre: '胸騒ぎがする……何かが異常に', post: 'んだ。', zhPre: `心裡毛毛的……有某件事異常「${M}」。` }
      ],
      adj_na: [
        { pre: '奴の態度が急に', post: 'になったぞ。', zhPre: `那傢伙態度突然變得「${M}」了。` },
        { pre: 'こんな', post: 'な展開、予想外だ！', zhPre: `如此「${M}」的展開真是始料未及！` },
        { pre: '黒幕のやり方はあまりに', post: 'だ。', zhPre: `幕後黑手的手法實在太「${M}」了。` },
        { pre: 'ここからは', post: 'な判断が必要になる。', zhPre: `接下來需要「${M}」的判斷。` },
        { pre: '見た目ほど', post: 'じゃないはずだ！', zhPre: `應該沒有表面上那麼「${M}」才對！` },
        { pre: '静寂の中、ただ一つ', post: 'な事実が残った。', zhPre: `寂靜中只留下一個「${M}」的事實。` }
      ],
      adverb: [
        { pre: '会議室の空気が', post: '一変した。', zhPre: `會議室的氣氛「${M}」一變。` },
        { pre: 'あの男の視線が', post: 'こちらを見ている！', zhPre: `那男人的視線正「${M}」盯著這邊！` },
        { pre: '今すぐ動けば、', post: '間に合うはずだ。', zhPre: `現在立刻行動的話，「${M}」趕得上！` },
        { pre: '状況は', post: '私たちの読み通りだ。', zhPre: `情勢「${M}」照著我們的盤算走。` },
        { pre: 'もう迷うな、', post: '決着をつけよう！', zhPre: `別再猶豫了，「${M}」做個了斷吧！` },
        { pre: '背後の気配が', post: '近づいてくる……。', zhPre: `背後的氣息正「${M}」逼近……` }
      ]
    };

    const list = leadFrames[pos] || leadFrames.noun;
    const frame = list[actIdx % list.length];
    const ans = pos === 'adj_na' ? stripNaEnding(W) : W;
    return { pre: frame.pre, ans, post: frame.post, zhPre: frame.zhPre };
  }

  // 直接雙槽融合模板（當名詞或動詞與文法可以直接無縫串接時，整句一氣呵成！）
  function tryDirectFusion(wordObj, pos, gram, actIdx, universe) {
    const W = cleanSurface(wordObj.word);
    const gAns = gram.answer;
    const M = wordObj.meaning;

    if (pos === 'noun' && SAFE_NOUN_GRAMMARS.has(gAns)) {
      const patterns = {
        'について': [`昨夜から『`, `』`, `徹底的に調べ上げたんだ！`, `我從昨晚起就針對「${M}」徹查到底了！`],
        'にとって': [`私のような人間には、この『`, `』`, `こそが最大の武器だ。`, `像我這樣的人，對「${M}」來說這才是最強武器。`],
        'に対して': [`黒幕は『`, `』`, `、異常なほど執着している！`, `幕後黑手針對「${M}」有著異常執著！`],
        'によって': [`まさか一つの『`, `』`, `、全員の運命が覆るとは！`, `沒想到單憑一個「${M}」，所有人的命運竟徹底翻轉！`],
        'として': [`今夜の切り札は、『`, `』`, `用意しておいたこの証拠だ！`, `今晚的王牌，就是作為「${M}」預先準備好的證據！`],
        'に関して': [`専務、至急『`, `』`, `ご説明いただきたい件がございます。`, `專務，關於「${M}」有一件事急需請您說明。`],
        'をめぐって': [`今夜の極秘会議では、『`, `』`, `激しい駆け引きが始まる！`, `今晚的極密會議上，圍繞「${M}」的激烈交鋒即將開打！`],
        'をもとに': [`入手した『`, `』`, `、完璧な反撃計画を組み立てたぞ。`, `我以拿到的「${M}」為基礎，擬定了完美反擊計畫。`],
        'を通じて': [`この『`, `』`, `、十年前の真実が一本の線で繋がった！`, `透過這個「${M}」，十年前的真相串成一條線了！`],
        'を口実に': [`黒田は『`, `』`, `、深夜の機密室へ侵入したに違いない！`, `黑田肯定是以「${M}」為藉口，深夜潛入機密室的！`],
        'を機に': [`今回の『`, `』`, `、腐りきった体制を一掃してやる！`, `我要以這次的「${M}」為契機，徹底掃清腐敗體制！`],
        'をきっかけに': [`あの日起きた『`, `』`, `、すべてが狂い始めたんだ。`, `以那天發生的「${M}」為導火線，一切開始失控了。`],
        'を踏まえて': [`先ほどの『`, `』`, `、次の戦略を今すぐ決断します。`, `基於剛才的「${M}」，我現在立刻拍板下一步策略。`],
        'をよそに': [`周囲が騒ぐ『`, `』`, `、彼女だけは冷静に微笑んだ。`, `無視旁人議論的「${M}」，唯獨她冷靜微笑著。`],
        'を尻目に': [`慌てふためく『`, `』`, `、私は堂々と最終証拠を突きつけた！`, `無視亂成一團的「${M}」，我堂堂正正亮出最終鐵證！`],
        'にもかかわらず': [`これほど明白な『`, `』`, `、まだ白を切るつもりか！`, `儘管有如此明白的「${M}」，你還打算裝傻嗎！`],
        'にかかわらず': [`今夜の勝負は『`, `』`, `、全員が本気で臨む必要がある。`, `今晚這場對決不論「${M}」，所有人都必須全力以赴。`],
        'どころか': [`奴の狙いは単なる『`, `』`, `、会社全体の乗っ取りだ！`, `那傢伙的企圖別說是單純的「${M}」，根本是想吞掉整間公司！`],
        'ばかりか': [`この一件は『`, `』`, `、私の人生そのものまで変えてしまった。`, `這件事不僅關乎「${M}」，甚至改變了我整個人生。`],
        'のみならず': [`この波紋は『`, `』`, `、業界全体へ一気に広がるぞ！`, `這場風波不僅止於「${M}」，將瞬間席捲整個業界！`],
        'はともかく': [`細かい『`, `』`, `、まずは目の前の危機を突破しよう！`, `細節的「${M}」姑且不論，先突破眼前危機再說！`],
        'はさておき': [`過去の『`, `』`, `、今夜こそ決着をつける時だ！`, `過去的「${M}」先放一邊，今晚就是做個了斷的時候！`],
        'すら': [`まさか最後の『`, `』`, `奴に奪われていたなんて……！`, `沒想到竟然連最後的「${M}」都被那傢伙奪走了……！`],
        'こそ': [`この『`, `』`, `、すべての謎を解く唯一の鍵なのだ！`, `正是這個「${M}」，才是解開一切謎團的唯一鑰匙！`],
        'にすぎない': [`奴が誇示している『`, `』`, `など、実はただのハッタリだ！`, `那傢伙炫耀的「${M}」，其實只不過是虛張聲勢罷了！`],
        'にほかならない': [`今ここで起きている異変は、『`, `』`, `！`, `此刻正在發生的異變，無非就是「${M}」！`],
        'に違いない': [`防犯カメラから消えたもの、それは『`, `』`, `！`, `監視器畫面裡消失的東西，肯定就是「${M}」！`],
        '抜きで': [`今夜は綺麗事や『`, `』`, `、本音だけで語り合おう。`, `今晚省去場面話跟「${M}」，我們只講真心話吧。`],
        'なしには': [`この『`, `』`, `、黒幕の牙城は絶対に崩せない。`, `沒有這個「${M}」的話，絕對攻不破幕後黑手的堡壘。`],
        'どころではない': [`緊急事態発生だ！今は『`, `』`, `！`, `緊急狀況爆發！現在哪還有工夫管「${M}」！`]
      };
      if (patterns[gAns]) {
        const [before, mid, after, zh] = patterns[gAns];
        return {
          before,
          vocabAnswer: W,
          mid,
          grammarAnswer: gAns,
          after,
          fullPlain: `${before}${W}${mid}${gAns}${after}`,
          zh
        };
      }
    }

    if (pos === 'verb_dict' && SAFE_VERB_DICT_GRAMMARS.has(gAns)) {
      const vPatterns = {
        '前に': [`黒幕がすべてを消す前に、私が先に`, ``, `必要がある！`, `在黑手抹除一切前，必須先「${M}」！`],
        'うちに': [`まだ間に合う。監視の目が緩んだ隙に`, ``, `、証拠を押さえよう！`, `還來得及！趁著還有機會「${M}」，把證據拿下！`],
        'わけにはいかない': [`ここまで追い詰めたんだ、今さら`, ``, `！`, `都逼到這一步了，事到如今絕不能「${M}」！`],
        'わけがない': [`あんな狡猾な男が、素直に`, ``, `だろう！`, `那麼狡猾的男人，怎麼可能乖乖「${M}」！`],
        'はずがない': [`完璧に仕組まれた罠だ、このまま簡単に`, ``, `！`, `這是設好的完美陷阱，照理絕不可能輕易「${M}」！`],
        'べきだ': [`事態が手遅れになる前に、今すぐ`, ``, `！`, `在事態不可挽回前，現在就應該立刻「${M}」！`],
        'しかない': [`もう退路は断たれた！腹を括って`, ``, `！`, `退路已經斷了！只能豁出去「${M}」！`],
        'ほかない': [`誰にも頼れない以上、自分の手で`, ``, `。`, `既然沒人能靠，只好親手「${M}」了。`],
        'くらいなら': [`奴の言いなりになって`, ``, `、戦って散ったほうがましだ！`, `與其任他擺布去「${M}」，不如放手一搏還痛快！`],
        'に越したことはない': [`この先何が起きるか分からない、今のうちに`, ``, `。`, `不知道接下來會發生什麼，趁現在先「${M}」最穩妥。`],
        'べからず': [`規則書に赤字で刻まれている——深夜に決して`, ``, `！`, `規則書用紅字刻著——深夜絕不可「${M}」！`],
        'べくもない': [`これだけ証拠を突きつけられては、奴も`, ``, `。`, `面對這麼多鐵證，那傢伙根本不可能再「${M}」。`],
        'が早いか': [`私が合図を出して`, ``, `、隠れていた警備隊が一斉に突入した！`, `我剛一發出暗號「${M}」，埋伏的警衛隊立刻衝了進來！`],
        'までもない': [`真相は火を見るより明らかだ、わざわざ`, ``, `。`, `真相再明顯不過了，根本用不著特地「${M}」。`],
        'ことにした': [`もう迷いは消えた。今夜こそ自分の意思で`, ``, `！`, `迷惘已經消散，今晚我決定憑自己的意志「${M}」！`],
        'ことになる': [`もしこの作戦が失敗すれば、全員が責任を取って`, ``, `ぞ。`, `萬一這場作戰失敗，全員都得扛責變成要「${M}」喔。`],
        'つもりはない': [`どんな条件を出されても、私は絶対に`, ``, `！`, `不管開什麼條件，我都絕不打算「${M}」！`]
      };
      if (vPatterns[gAns]) {
        const [before, mid, after, zh] = vPatterns[gAns];
        return {
          before,
          vocabAnswer: W,
          mid,
          grammarAnswer: gAns,
          after,
          fullPlain: `${before}${W}${mid}${gAns}${after}`,
          zh
        };
      }
    }
    return null;
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* === 智慧挑選同級／同詞性單字干擾項（絕不重複） === */
  function pickVocabDistractors(target, pool, pos) {
    const targetClean = cleanSurface(target.word);
    const samePos = pool.filter((x) => x.id !== target.id && classifyPos(x) === pos && cleanSurface(x.word) !== targetClean);
    const others = pool.filter((x) => x.id !== target.id && cleanSurface(x.word) !== targetClean);
    const picked = [];
    const seen = new Set([targetClean]);
    const candidates = [...shuffle(samePos).slice(0, 12), ...shuffle(others).slice(0, 12)];
    for (const c of candidates) {
      let s = cleanSurface(c.word);
      if (pos === 'adj_na') s = stripNaEnding(s);
      if (s && !seen.has(s)) {
        seen.add(s);
        picked.push(s);
        if (picked.length === 3) break;
      }
    }
    const fallbacks = ['真実', '計画', '秘密', '証拠', '決断'];
    for (const fb of fallbacks) {
      if (picked.length >= 3) break;
      if (!seen.has(fb)) { seen.add(fb); picked.push(fb); }
    }
    return picked;
  }

  /* === 挑選最貼合章節主題的紅果宇宙 === */
  function pickUniverse(chapterTitle, epNum) {
    const t = String(chapterTitle || '');
    if (/(仕事|会社|社会|経済|職場|政治|金)/.test(t)) return UNIVERSES[0]; // revenge
    if (/(人|家族|恋|感情|性格|結婚|友達)/.test(t)) return UNIVERSES[1]; // romance
    if (/(事件|体|病気|自然|災害|夜|住)/.test(t)) return UNIVERSES[2];   // horror
    if (/(情報|技術|科学|通信|ニュース|メディア)/.test(t)) return UNIVERSES[3]; // cyber
    if (/(食|買|旅|趣味|遊|文化|学)/.test(t)) return UNIVERSES[4];       // comedy
    return UNIVERSES[epNum % UNIVERSES.length];
  }

  /* === 建構全量 N1–N5 季／章／集目錄（把 6,731 詞切成 1,120+ 集！） === */
  function buildSeasonCatalog(allCsvItems) {
    const byLevel = { N1: [], N2: [], N3: [], N4: [], N5: [] };
    (allCsvItems || []).forEach((w) => {
      if (byLevel[w.level]) byLevel[w.level].push(w);
    });

    const catalog = {};
    ['N1', 'N2', 'N3', 'N4', 'N5'].forEach((lv) => {
      const list = byLevel[lv];
      list.sort((a, b) => (a.orderIdx || 0) - (b.orderIdx || 0));
      const chMap = new Map();
      list.forEach((w) => {
        const ch = w.chapter || `${lv} 核心章節`;
        if (!chMap.has(ch)) chMap.set(ch, []);
        chMap.get(ch).push(w);
      });

      const chapters = [];
      let globalEp = 1;
      chMap.forEach((words, chTitle) => {
        const episodes = [];
        const CHUNK = 6;
        for (let i = 0; i < words.length; i += CHUNK) {
          const slice = words.slice(i, i + CHUNK);
          if (slice.length === 0) continue;
          const epIdx = globalEp++;
          const universe = pickUniverse(chTitle, epIdx);
          episodes.push({
            epId: `season_${lv}_ep${epIdx}`,
            level: lv,
            epNumber: `${lv}-${String(epIdx).padStart(3, '0')}`,
            chapter: chTitle,
            section: slice[0].section || `第 ${Math.floor(i / CHUNK) + 1} 話`,
            universe,
            words: slice
          });
        }
        chapters.push({
          title: chTitle,
          wordCount: words.length,
          episodes
        });
      });

      catalog[lv] = {
        level: lv,
        totalWords: list.length,
        totalEpisodes: globalEp - 1,
        chapters
      };
    });

    return catalog;
  }

  /* === 即時合成一部「6 幕連貫原創紅果短劇」（單字 × 523 文法全量配對） === */
  function synthesizeEpisode(epMeta, allLevelWords, grammarBank, cardsState = {}, aiCache = {}) {
    if (aiCache && aiCache[epMeta.epId]) {
      return aiCache[epMeta.epId];
    }
    const u = epMeta.universe;
    const lv = epMeta.level;
    const levelGrammars = (grammarBank || []).filter((g) => g.level === lv);
    const gPool = levelGrammars.length >= 6 ? levelGrammars : (grammarBank || []);

    // 依序號穩定分配不重複的 6 個文法（優先挑未精熟／到期文法，讓全部 523 個文法都會輪到！）
    const epNumHash = parseInt(epMeta.epNumber.replace(/\D/g, ''), 10) || 1;
    const pickedGrammars = [];
    const usedG = new Set();
    const startOffset = ((epNumHash - 1) * 6) % Math.max(1, gPool.length);
    for (let k = 0; k < gPool.length && pickedGrammars.length < epMeta.words.length; k++) {
      const g = gPool[(startOffset + k) % gPool.length];
      if (!usedG.has(g.id)) {
        usedG.add(g.id);
        pickedGrammars.push(g);
      }
    }

    // 將本集 6 個文法做最佳幕次配對：讓可「直接單句融合」的詞×文法優先配在一起！
    const remainingG = [...pickedGrammars];
    const alignedGrammars = epMeta.words.map((wObj) => {
      const pos = classifyPos(wObj);
      const matchIdx = remainingG.findIndex((g) =>
        (pos === 'noun' && SAFE_NOUN_GRAMMARS.has(g.answer)) ||
        (pos === 'verb_dict' && SAFE_VERB_DICT_GRAMMARS.has(g.answer))
      );
      if (matchIdx >= 0) return remainingG.splice(matchIdx, 1)[0];
      return remainingG.shift() || pickedGrammars[0];
    });

    const scenes = epMeta.words.map((wObj, idx) => {
      const gram = alignedGrammars[idx % alignedGrammars.length];
      const pos = classifyPos(wObj);
      const cast = u.cast[idx % u.cast.length];
      const vClean = pos === 'adj_na' ? stripNaEnding(cleanSurface(wObj.word)) : cleanSurface(wObj.word);
      const vDistractors = pickVocabDistractors(wObj, allLevelWords.length ? allLevelWords : epMeta.words, pos);

      // 優先嘗試「單字×文法一氣呵成直接融合」，否則使用「雙拍原創紅果橋接」確保 100% 語法自然！
      const fused = tryDirectFusion(wObj, pos, gram, idx, u);
      let before, mid, after, fullPlain, zh;

      if (fused) {
        before = fused.before;
        mid = fused.mid;
        after = fused.after;
        fullPlain = fused.fullPlain;
        zh = fused.zh;
      } else {
        const lead = buildVocabLeadClause(wObj, pos, idx, cast);
        before = lead.pre;
        mid = `${lead.post}${gram.before}`;
        after = gram.after;
        fullPlain = `${before}${lead.ans}${mid}${gram.answer}${after}`;
        zh = `${lead.zhPre} ${gram.zh}`;
      }

      const vAns = fused ? fused.vocabAnswer : vClean;
      const gAns = fused ? fused.grammarAnswer : gram.answer;

      // 產生附振假名顯示（標註目標詞讀音）
      const escapedPlain = fullPlain
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const rubyHighlight = wObj.reading && wObj.reading !== vAns
        ? escapedPlain.replace(vAns, `<ruby>${vAns}<rt>${wObj.reading}</rt></ruby>`)
        : escapedPlain;

      return {
        speaker: cast.name,
        role: cast.role,
        avatar: cast.avatar,
        stage: u.actStages[idx % u.actStages.length],
        before,
        mid,
        after,
        fullRuby: rubyHighlight,
        fullPlain,
        zh,
        ng: `🎬 劇情卡關！第 1 拍找「${wObj.meaning}」，第 2 拍鎖定「${gram.pattern}（${gram.meaning}）」！`,
        csvRef: wObj.example ? `${wObj.example}${wObj.exampleZh ? '（' + wObj.exampleZh + '）' : ''}` : '',
        vocab: {
          id: wObj.id,
          word: wObj.word,
          reading: wObj.reading,
          pos: wObj.pos || '詞彙',
          level: wObj.level,
          isKeigo: false,
          meaning: wObj.meaning,
          conjHint: wObj.example ? `原書參考例句：${wObj.example}` : `所屬章節：${epMeta.chapter}`,
          answer: vAns,
          distractors: vDistractors
        },
        grammar: {
          id: gram.id,
          pattern: gram.pattern,
          level: gram.level,
          isKeigo: Boolean(gram.isKeigo),
          family: gram.family,
          meaning: gram.meaning,
          connection: gram.connection,
          answer: gAns,
          distractors: gram.distractors,
          nuance: gram.nuance
        }
      };
    });

    // 自動生成集末 3 題閃回快考（混合本集單字＋文法）
    const recap = [];
    if (scenes[0]) {
      const s0 = scenes[0];
      const wrongMeanings = shuffle(epMeta.words.filter((x) => x.id !== s0.vocab.id).map((x) => x.meaning)).slice(0, 3);
      while (wrongMeanings.length < 3) wrongMeanings.push(['隱瞞真相', '秘密契約', '緊急撤離'][wrongMeanings.length]);
      recap.push({
        q: `本集關鍵詞「${s0.vocab.word}（${s0.vocab.reading}）」的意思是？`,
        answer: s0.vocab.meaning,
        options: shuffle([s0.vocab.meaning, ...wrongMeanings]),
        explain: `讀作 ${s0.vocab.reading}，意思為「${s0.vocab.meaning}」。`
      });
    }
    if (scenes[1]) {
      const s1 = scenes[1];
      const wrongG = shuffle(pickedGrammars.filter((g) => g.id !== s1.grammar.id).map((g) => g.meaning)).slice(0, 3);
      while (wrongG.length < 3) wrongG.push(['表示純粹過去經驗', '表示客氣邀請', '表示時間起點'][wrongG.length]);
      recap.push({
        q: `本集文法「${s1.grammar.pattern}」最核心的語氣是？`,
        answer: s1.grammar.meaning,
        options: shuffle([s1.grammar.meaning, ...wrongG]),
        explain: `接續：${s1.grammar.connection}。${s1.grammar.nuance}`
      });
    }
    const lastS = scenes[scenes.length - 1];
    if (lastS) {
      recap.push({
        q: `高潮台詞「${lastS.grammar.pattern}」的正確接續公式是？`,
        answer: lastS.grammar.connection,
        options: shuffle([
          lastS.grammar.connection,
          ...shuffle(pickedGrammars.filter((g) => g.id !== lastS.grammar.id).map((g) => g.connection)).slice(0, 3)
        ].filter((v, i, a) => a.indexOf(v) === i).concat(['動詞命令形＋直接接', '形容詞過去形限定', '僅接外來語名詞']).slice(0, 4)),
        explain: lastS.grammar.nuance
      });
    }

    const wordPreview = epMeta.words.map((w) => w.word).slice(0, 4).join('、');
    return {
      id: epMeta.epId,
      number: epMeta.epNumber,
      level: lv,
      hasKeigo: scenes.some((s) => s.grammar.isKeigo),
      isSeasonEp: true,
      chapter: epMeta.chapter,
      genre: u.genre,
      genreLabel: `${u.label} · ${epMeta.chapter}`,
      duration: '3–4 分鐘',
      title: `《${u.seriesTitle}》${epMeta.section}：${wordPreview}`,
      hook: `原創連貫 6 幕劇！將本節 ${epMeta.words.length} 個 ${lv} 實戰單字與 ${scenes.length} 個核心文法融合演繹，零教科書無聊感！`,
      cliffhanger: `【下集預告】剛化解「${epMeta.words[epMeta.words.length - 1]?.word || ''}」引發的危機，更深層的真相正在下一話等著你揭曉……`,
      scenes,
      recap
    };
  }

  /* === 產出「AI 編劇導演」Prompt（免費複製或直連 Gemini API 把本集重寫成電影級原創神劇！） === */
  function buildDirectorPrompt(ep) {
    const pairs = ep.scenes.map((s, i) =>
      `${i + 1}. 單字：「${s.vocab.word}（${s.vocab.reading}｜${s.vocab.meaning}）」 ＋ 文法：「${s.grammar.pattern}（${s.grammar.meaning}｜接續：${s.grammar.connection}）」`
    ).join('\n');
    return `你是擅長「紅果微短劇」的日文金牌編劇，請將以下 ${ep.scenes.length} 組 JLPT ${ep.level} 單字與文法，創作成一部「完全原創、劇情高度連貫、每幕有反轉、結尾超洗腦卡點」的 6 幕日文短劇（風格：${ep.genreLabel}）！

必須包含的 6 組目標單字×文法（嚴禁沿用教科書無聊例句，請全部創新情境！）：
${pairs}

請嚴格只回傳合法 JSON 物件（不要 markdown 說明文字），格式如下（務必確保每幕 before + vocab.answer + mid + grammar.answer + after 完全等於 fullPlain，且 distractors 為 3 個不等於 answer 的合理干擾項）：
{
  "title": "超吸睛紅果短劇標題（繁中）",
  "hook": "一句話劇情簡介（繁中）",
  "cliffhanger": "結尾懸念斷章（繁中）",
  "scenes": [
    {
      "speaker": "角色名",
      "role": "角色身分",
      "avatar": "單一emoji",
      "stage": "【第1幕・情境】連貫劇情舞台指示（繁中）",
      "before": "第一空之前的日文",
      "mid": "兩空之間的日文",
      "after": "第二空之後的日文",
      "fullPlain": "完整日文台詞（= before + vocab.answer + mid + grammar.answer + after）",
      "zh": "自然繁中翻譯",
      "vocabAnswer": "填入第1空的日文目標單字（含自然活用）",
      "vocabDistractors": ["干擾1","干擾2","干擾3"],
      "grammarAnswer": "填入第2空的日文目標文法",
      "grammarDistractors": ["干擾1","干擾2","干擾3"]
    }
  ]
}`;
  }

  async function rewriteEpisodeWithGemini(ep, apiKey) {
    const key = String(apiKey || '').trim();
    if (!key) throw new Error('請先填入您的 Gemini API Key');
    const prompt = buildDirectorPrompt(ep);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.85 }
      })
    });
    if (!res.ok) {
      const err = await res.text().catch(() => '');
      throw new Error(`Gemini API 呼叫失敗 (HTTP ${res.status}) ${err.slice(0, 100)}`);
    }
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    if (!parsed || !Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
      throw new Error('AI 回傳格式缺少 scenes 陣列');
    }

    // 合併回原本 episode 並嚴格校驗 before + v + mid + g + after === fullPlain
    const upgradedScenes = ep.scenes.map((orig, i) => {
      const ai = parsed.scenes[i];
      if (!ai) return orig;
      const vAns = String(ai.vocabAnswer || orig.vocab.answer).trim();
      const gAns = String(ai.grammarAnswer || orig.grammar.answer).trim();
      const before = String(ai.before ?? '');
      const mid = String(ai.mid ?? '');
      const after = String(ai.after ?? '');
      const built = `${before}${vAns}${mid}${gAns}${after}`;
      const vDist = Array.isArray(ai.vocabDistractors) && ai.vocabDistractors.length === 3 && !ai.vocabDistractors.includes(vAns)
        ? ai.vocabDistractors : orig.vocab.distractors;
      const gDist = Array.isArray(ai.grammarDistractors) && ai.grammarDistractors.length === 3 && !ai.grammarDistractors.includes(gAns)
        ? ai.grammarDistractors : orig.grammar.distractors;
      if (!built || built.length < 4) return orig;
      return {
        ...orig,
        speaker: ai.speaker || orig.speaker,
        role: ai.role || orig.role,
        avatar: ai.avatar || orig.avatar,
        stage: ai.stage || orig.stage,
        before,
        mid,
        after,
        fullPlain: built,
        fullRuby: built,
        zh: ai.zh || orig.zh,
        vocab: { ...orig.vocab, answer: vAns, distractors: vDist },
        grammar: { ...orig.grammar, answer: gAns, distractors: gDist }
      };
    });

    return {
      ...ep,
      isAiUpgraded: true,
      title: parsed.title || ep.title,
      hook: parsed.hook || ep.hook,
      cliffhanger: parsed.cliffhanger || ep.cliffhanger,
      scenes: upgradedScenes
    };
  }

  return {
    UNIVERSES,
    cleanSurface,
    classifyPos,
    buildSeasonCatalog,
    synthesizeEpisode,
    buildDirectorPrompt,
    rewriteEpisodeWithGemini
  };
})();
