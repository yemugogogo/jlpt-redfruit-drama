/* wynick27/japanese-learning-data N1–N5 CSV 智慧解析器
 * 自動處理：
 * - 略過 #separator 等 Anki 註解標頭
 * - N1/N2/N3 (18欄): [4]中譯, [5]英譯, [6]詞性
 * - N4 (18欄錯位校正!): [4]詞性, [5]英譯, [6]中譯
 * - N5 (13欄): [4]英譯, [5]中譯, [6]插圖 HTML
 * - 內建常見簡→繁關鍵字平滑轉換（保留完整原意）
 */
window.AkamiCSV = (() => {
  const S2T_MAP = {
    '为': '為', '这': '這', '个': '個', '们': '們', '会': '會', '说': '說', '对': '對',
    '时': '時', '间': '間', '长': '長', '开': '開', '关': '關', '门': '門', '问': '問',
    '题': '題', '学': '學', '习': '習', '经': '經', '验': '驗', '结': '結', '果': '果',
    '实': '實', '际': '際', '动': '動', '词': '詞', '名': '名', '形': '形', '副': '副',
    '连': '連', '接': '接', '续': '續', '让': '讓', '给': '給', '从': '從', '进': '進',
    '过': '過', '还': '還', '没': '沒', '样': '樣', '机': '機', '电': '電', '话': '話',
    '车': '車', '铁': '鐵', '买': '買', '卖': '賣', '钱': '錢', '银': '銀', '饭': '飯',
    '馆': '館', '风': '風', '气': '氣', '体': '體', '头': '頭', '脸': '臉', '眼': '眼',
    '听': '聽', '见': '見', '觉': '覺', '认': '認', '识': '識', '记': '記', '忘': '忘',
    '爱': '愛', '喜': '喜', '欢': '歡', '乐': '樂', '难': '難', '易': '易', '轻': '輕',
    '重': '重', '强': '強', '弱': '弱', '边': '邊', '点': '點', '线': '線', '面': '面',
    '书': '書', '写': '寫', '读': '讀', '语': '語', '译': '譯', '声': '聲', '音': '音',
    '响': '響', '报': '報', '纸': '紙', '闻': '聞', '杂': '雜', '志': '誌', '图': '圖',
    '画': '畫', '发': '發', '现': '現', '变': '變', '化': '化', '产': '產', '业': '業',
    '务': '務', '职': '職', '员': '員', '长': '長', '社': '社', '司': '司', '场': '場',
    '厂': '廠', '医': '醫', '院': '院', '药': '藥', '护': '護', '环': '環', '境': '境',
    '树': '樹', '鸟': '鳥', '鱼': '魚', '马': '馬', '龙': '龍', '飞': '飛', '船': '船',
    '桥': '橋', '路': '路', '区': '區', '县': '縣', '国': '國', '际': '際', '战': '戰',
    '争': '爭', '胜': '勝', '负': '負', '输': '輸', '赢': '贏', '决': '決', '断': '斷',
    '选': '選', '择': '擇', '备': '備', '准': '準', '确': '確', '错': '錯', '误': '誤',
    '标': '標', '规': '規', '则': '則', '条': '條', '件': '件', '约': '約', '签': '簽',
    '证': '證', '据': '據', '查': '查', '检': '檢', '测': '測', '试': '試', '绩': '績',
    '奖': '獎', '罚': '罰', '责': '責', '担': '擔', '忧': '憂', '惊': '驚', '恐': '恐',
    '惧': '懼', '怒': '怒', '哭': '哭', '伤': '傷', '痛': '痛', '紧': '緊', '张': '張',
    '松': '鬆', '静': '靜', '闹': '鬧', '乱': '亂', '洁': '潔', '脏': '髒', '穷': '窮',
    '贵': '貴', '贱': '賤', '够': '夠', '满': '滿', '空': '空', '满': '滿', '尽': '盡',
    '虽': '雖', '然': '然', '却': '卻', '仅': '僅', '只': '只', '与': '與', '及': '及',
    '并': '並', '应': '應', '该': '該', '须': '須', '必': '必', '将': '將', '于': '於',
    '无': '無', '非': '非', '极': '極', '总': '總', '统': '統', '终': '終', '刚': '剛',
    '别': '別', '帮': '幫', '助': '助', '护': '護', '卫': '衛', '离': '離', '归': '歸',
    '来': '來', '达': '達', '运': '運', '转': '轉', '换': '換', '递': '遞', '送': '送',
    '收': '收', '获': '獲', '得': '得', '失': '失', '败': '敗', '坏': '壞', '毁': '毀',
    '修': '修', '补': '補', '装': '裝', '饰': '飾', '颜': '顏', '红': '紅', '蓝': '藍',
    '绿': '綠', '黄': '黃', '黑': '黑', '银': '銀', '铁': '鐵', '钢': '鋼', '镜': '鏡'
  };

  function quickS2T(str) {
    if (!str) return '';
    return str.replace(/[\u4e00-\u9fff]/g, (ch) => S2T_MAP[ch] || ch);
  }

  function stripHtml(str) {
    return (str || '').replace(/<[^>]+>/g, '').replace(/\[sound:[^\]]+\]/g, '').trim();
  }

  function parseCSVText(text) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          row.push(field);
          field = '';
        } else if (ch === '\n' || ch === '\r') {
          if (ch === '\r' && next === '\n') i++;
          row.push(field);
          if (row.some((c) => c.trim() !== '')) rows.push(row);
          row = [];
          field = '';
        } else {
          field += ch;
        }
      }
    }
    if (field.length || row.length) {
      row.push(field);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
    }
    return rows;
  }

  function detectLevel(filename, rows) {
    const m = (filename || '').match(/N([1-5])/i);
    if (m) return `N${m[1]}`;
    const sample = rows.slice(0, 5).map((r) => r.join(' ')).join(' ');
    const m2 = sample.match(/N([1-5])/i);
    if (m2) return `N${m2[1]}`;
    if (rows[0] && rows[0].length <= 13) return 'N5';
    return 'N3';
  }

  function looksLikePOS(str) {
    return /^(名|動|动|形|副|連|连|接|感|代|数|數|助|自動|他動|サ変|イ形|ナ形|い形|な形|\[)/.test((str || '').trim());
  }

  function parseWynickCSV(text, filename = '') {
    const rawRows = parseCSVText(text).filter((r) => !String(r[0] || '').trim().startsWith('#'));
    const level = detectLevel(filename, rawRows);
    const items = [];

    for (let idx = 0; idx < rawRows.length; idx++) {
      const cols = rawRows[idx];
      if (cols.length < 6) continue;
      const word = stripHtml(cols[1]);
      const reading = stripHtml(cols[2]) || word;
      if (!word) continue;

      let meaning = '';
      let pos = '';
      let example = '';
      let exampleZh = '';

      let chapter = '';
      let section = '';

      if (cols.length <= 14 || level === 'N5') {
        // N5 (13欄): [4]英譯 [5]簡中 [6]img [7]例句 [8]例句中譯
        meaning = quickS2T(stripHtml(cols[5]) || stripHtml(cols[4]));
        example = stripHtml(cols[7] || '');
        exampleZh = quickS2T(stripHtml(cols[8] || ''));
        const chNum = Math.floor(idx / 90) + 1;
        chapter = `Ch.${String(chNum).padStart(2, '0')} 基礎生活篇`;
        section = `Sec.${Math.floor((idx % 90) / 15) + 1}`;
      } else if (level === 'N4' || looksLikePOS(cols[4])) {
        // N4 錯位自動校正: [4]詞性 [5]英譯 [6]簡中 [13]章號 [15]章名 [16]節名
        pos = quickS2T(stripHtml(cols[4]));
        meaning = quickS2T(stripHtml(cols[6]) || stripHtml(cols[5]));
        example = stripHtml(cols[7] || '');
        exampleZh = quickS2T(stripHtml(cols[8] || ''));
        chapter = quickS2T(stripHtml(cols[15] || '') || (cols[13] ? `Ch.${cols[13]}` : `Ch.${Math.floor(idx / 100) + 1}`));
        section = quickS2T(stripHtml(cols[16] || cols[14] || ''));
      } else {
        // N1-N3 標準 18 欄: [4]簡中 [5]英譯 [6]詞性 [13]章號 [15]章名 [16]節名
        meaning = quickS2T(stripHtml(cols[4]) || stripHtml(cols[5]));
        pos = quickS2T(stripHtml(cols[6]));
        example = stripHtml(cols[7] || '');
        exampleZh = quickS2T(stripHtml(cols[8] || ''));
        chapter = quickS2T(stripHtml(cols[15] || '') || (cols[13] ? `Ch.${cols[13]}` : `Ch.${Math.floor(idx / 100) + 1}`));
        section = quickS2T(stripHtml(cols[16] || cols[14] || ''));
      }

      if (!meaning) continue;
      items.push({
        id: `csv_${level}_${idx}_${word}`,
        level,
        orderIdx: idx,
        chapter: chapter || `${level} 核心章節`,
        section: section || '',
        word,
        reading,
        pos: pos || '詞彙',
        meaning,
        example,
        exampleZh
      });
    }

    return { level, items };
  }

  const WYNICK_SOURCES = [
    {
      level: 'N1',
      filename: '万词对策N1 Anki.csv',
      urls: [
        'https://raw.githubusercontent.com/wynick27/japanese-learning-data/main/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96N1%20Anki.csv',
        'https://cdn.jsdelivr.net/gh/wynick27/japanese-learning-data@main/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96N1%20Anki.csv'
      ]
    },
    {
      level: 'N2',
      filename: '万词对策N2 Anki.csv',
      urls: [
        'https://raw.githubusercontent.com/wynick27/japanese-learning-data/main/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96N2%20Anki.csv',
        'https://cdn.jsdelivr.net/gh/wynick27/japanese-learning-data@main/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96N2%20Anki.csv'
      ]
    },
    {
      level: 'N3',
      filename: '万词对策N3 Anki.csv',
      urls: [
        'https://raw.githubusercontent.com/wynick27/japanese-learning-data/main/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96N3%20Anki.csv',
        'https://cdn.jsdelivr.net/gh/wynick27/japanese-learning-data@main/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96N3%20Anki.csv'
      ]
    },
    {
      level: 'N4',
      filename: '万词对策N4 Anki.csv',
      urls: [
        'https://raw.githubusercontent.com/wynick27/japanese-learning-data/main/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96N4%20Anki.csv',
        'https://cdn.jsdelivr.net/gh/wynick27/japanese-learning-data@main/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96N4%20Anki.csv'
      ]
    },
    {
      level: 'N5',
      filename: '万词对策N5 Anki.csv',
      urls: [
        'https://raw.githubusercontent.com/wynick27/japanese-learning-data/main/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96N5%20Anki.csv',
        'https://cdn.jsdelivr.net/gh/wynick27/japanese-learning-data@main/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96/%E4%B8%87%E8%AF%8D%E5%AF%B9%E7%AD%96N5%20Anki.csv'
      ]
    }
  ];

  async function fetchWithFallback(urls) {
    let lastErr = null;
    for (const url of urls) {
      try {
        const res = await fetch(url, { mode: 'cors' });
        if (res.ok) return await res.text();
        lastErr = new Error(`HTTP ${res.status}`);
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error('無法連線下載 CSV');
  }

  async function fetchAllWynickCSVs(onProgress) {
    const allItems = [];
    const byLevel = {};
    for (let i = 0; i < WYNICK_SOURCES.length; i++) {
      const src = WYNICK_SOURCES[i];
      if (onProgress) onProgress({ step: i + 1, total: WYNICK_SOURCES.length, level: src.level, status: `正在抓取 ${src.level} 詞庫...` });
      const text = await fetchWithFallback(src.urls);
      const parsed = parseWynickCSV(text, src.filename);
      byLevel[parsed.level] = parsed.items.length;
      allItems.push(...parsed.items);
      if (onProgress) onProgress({ step: i + 1, total: WYNICK_SOURCES.length, level: src.level, status: `已解析 ${src.level}（${parsed.items.length} 詞）` });
    }
    return { items: allItems, byLevel, total: allItems.length };
  }

  return { parseWynickCSV, quickS2T, fetchAllWynickCSVs, WYNICK_SOURCES };
})();

