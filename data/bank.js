/* 5 秒是非快判題庫（專攻：敬語地雷、接續活用陷阱、N1–N3 易混淆文法） */
window.AKAMI_TF_BANK = [
  {
    id: 'tf_keigo_01',
    level: 'N4',
    isKeigo: true,
    prompt: '對客戶詢問「您吃過午餐了嗎？」：\n「もう昼ご飯をいただきましたか。」',
    isValid: false,
    correction: '❌ 錯！「いただく」是謙讓語（自己吃）。問客戶吃飯必須用尊敬語「召し上がりましたか」。',
    vocabId: 'v_n4_meshiagaru',
    grammarId: 'g_n4_oninaru'
  },
  {
    id: 'tf_keigo_02',
    level: 'N3',
    isKeigo: true,
    prompt: '向社長借看他剛發表的報告：\n「社長のレポートを拝見させていただけますか。」',
    isValid: true,
    correction: '✅ 正確！「拝見する」是「看」的謙讓語，搭配「させていただけますか」極度自然得體。',
    vocabId: 'v_n3_shiryou',
    grammarId: 'g_n3_haikensuru'
  },
  {
    id: 'tf_n2_01',
    level: 'N2',
    isKeigo: false,
    prompt: '表達「不得不提出辭呈」：\n「辞表を提出しざるを得ない。」',
    isValid: false,
    correction: '❌ 錯！「する」接「ざるを得ない」是頭號特例，必須變為「提出せざるを得ない」。',
    vocabId: 'v_n2_shouko',
    grammarId: 'g_n2_zaruwoenai'
  },
  {
    id: 'tf_n2_02',
    level: 'N2',
    isKeigo: false,
    prompt: '表達「這種巧合絕不可能發生」：\n「こんな偶然はあり得ない（ありえない）。」',
    isValid: true,
    correction: '✅ 正確！「得ない」否定形固定讀作「えない」，「あり得ない」是超高頻慣用句。',
    vocabId: 'v_n2_guuzen',
    grammarId: 'g_n2_enai'
  },
  {
    id: 'tf_n2_03',
    level: 'N2',
    isKeigo: false,
    prompt: '稱讚老字號拉麵「正因為是名店，真的超好吃！」：\n「有名店なばかりに、本当に美味しい！」',
    isValid: false,
    correction: '❌ 錯！「ばかりに」只用於「遺憾／不好結果」。稱讚符合名聲應該用「だけあって」或「だけに」！',
    vocabId: 'v_n2_kioku',
    grammarId: 'g_n2_bakarimi'
  },
  {
    id: 'tf_n1_01',
    level: 'N1',
    isKeigo: false,
    prompt: '公告標語「館內禁止拍照」：\n「館内にて写真撮影すべからず。」',
    isValid: true,
    correction: '✅ 正確！「する」接「べからず」變為「すべからず」（也可見「するべからず」），表書面強烈禁止。',
    vocabId: 'v_n1_seisou',
    grammarId: 'g_n1_bekarazu'
  },
  {
    id: 'tf_n1_02',
    level: 'N1',
    isKeigo: false,
    prompt: '責備對方「你又不是三歲小孩，別任性了」：\n「子供ではあるまいか、わがままを言うな。」',
    isValid: false,
    correction: '❌ 錯！「ではあるまいか」是「難道不是（推測）」；「又不是～」責備應該用「ではあるまいし」！',
    vocabId: 'v_n1_roumukanri',
    grammarId: 'g_n1_dewaarumaka'
  },
  {
    id: 'tf_keigo_03',
    level: 'N2',
    isKeigo: true,
    prompt: '初次拜見重要客戶時致意：\n「皆様にお目にかかれて、光栄の極みです。」',
    isValid: true,
    correction: '✅ 正確！「お目にかかる」是「会う」的謙讓語，「光栄の極み」則是最高等級正式感嘆。',
    vocabId: 'v_n2_omenikakaru',
    grammarId: 'g_n1_nokiwami'
  },
  {
    id: 'tf_keigo_04',
    level: 'N2',
    isKeigo: true,
    prompt: '問客戶「請問您認識部長嗎？」：\n「部長のことを存じ上げていますか。」',
    isValid: false,
    correction: '❌ 錯！「存じ上げる」是謙讓語，只能用在「自己」身上！問對方知道與否要用尊敬語「ご存知ですか」。',
    vocabId: 'v_n2_katsuyaku',
    grammarId: 'g_n2_zonjiageru'
  },
  {
    id: 'tf_n3_01',
    level: 'N3',
    isKeigo: false,
    prompt: '表達「這份工作越做越有趣」：\n「この仕事はやればやるほど面白い。」',
    isValid: true,
    correction: '✅ 正確！「Vば形＋V辞書形＋ほど」＝越～越～，N3 核心比例句型。',
    vocabId: 'v_n3_iiwake',
    grammarId: 'g_n3_bahodo'
  },
  {
    id: 'tf_n3_02',
    level: 'N3',
    isKeigo: false,
    prompt: '表達「他假裝是老師」：\n「彼は先生なふりをしている。」',
    isValid: false,
    correction: '❌ 錯！名詞接「ふりをする」必須用「の」→「先生のふりをしている」。',
    vocabId: 'v_n3_tsumi',
    grammarId: 'g_n3_furiosuru'
  },
  {
    id: 'tf_n5_01',
    level: 'N5',
    isKeigo: true,
    prompt: '對貴賓說「我們一直在這裡恭候您」：\n「こちらでお待ちしております。」',
    isValid: true,
    correction: '✅ 正確！「お＋Vます幹＋しております」是完美的謙讓進行式。',
    vocabId: 'v_n5_matsu_keigo',
    grammarId: 'g_n5_orimasu'
  },
  {
    id: 'tf_n1_03',
    level: 'N1',
    isKeigo: false,
    prompt: '表達「剛一坐下就被叫去開會」：\n「席に着くが早いか、会議に呼ばれた。」',
    isValid: true,
    correction: '✅ 正確！「V辞書形＋が早いか」表示動作剛一完成，下一瞬立刻發生另一件事。',
    vocabId: 'v_n1_nuku',
    grammarId: 'g_n1_gahayaika'
  },
  {
    id: 'tf_n2_04',
    level: 'N2',
    isKeigo: false,
    prompt: '表達「不論晴天雨天，比賽都照常舉行」：\n「晴雨にもかかわらず、試合は行われる。」',
    isValid: false,
    correction: '❌ 錯！「にもかかわらず」是逆接「儘管」。「不論／不管」不能加「も」，要用「にかかわらず」！',
    vocabId: 'v_n2_shosai',
    grammarId: 'g_n2_nimokakawarazu'
  },
  {
    id: 'tf_juju_01',
    level: 'N3',
    isKeigo: true,
    prompt: '對部長說「這份報告我來幫您影印」：\n「部長、この報告書は私がコピーしてあげます。」',
    isValid: false,
    correction: '❌ 大地雷！對上司用「てあげます」聽起來像施捨，應改說「私がコピーいたします」或「コピーさせていただけますか」。',
    vocabId: 'v_n3_seiri',
    grammarId: 'g_n3_itashimasu'
  },
  {
    id: 'tf_juju_02',
    level: 'N3',
    isKeigo: true,
    prompt: '感謝社長主動送自己回家：\n「社長が家まで送ってくださいました。」',
    isValid: true,
    correction: '✅ 正確！主詞是「社長が」，恩惠流向自己，使用尊敬語「てくださいました」完美得體。',
    vocabId: 'v_n3_kattekuru',
    grammarId: 'g_n3_tekudasaru'
  },
  {
    id: 'tf_juju_03',
    level: 'N3',
    isKeigo: false,
    prompt: '表達「我請前輩幫我看了企劃書」：\n「先輩に企画書を見てもらった。」',
    isValid: true,
    correction: '✅ 正確！主詞是「我」、幫忙的人接助詞「に」，配「てもらった」完全正確！',
    vocabId: 'v_n2_tejun',
    grammarId: 'g_n3_temorau'
  },
  {
    id: 'tf_juju_04',
    level: 'N3',
    isKeigo: true,
    prompt: '表達「我承蒙老師教我日文」：\n「先生に日本語を教えてくださった。」',
    isValid: false,
    correction: '❌ 助詞與授受動詞打架了！「先生に」要配「いただいた」；若用「くださった」主詞必須是「先生が」！',
    vocabId: 'v_n3_ayamari',
    grammarId: 'g_n3_teitadaku'
  },
  {
    id: 'tf_note_01',
    level: 'N3',
    isKeigo: true,
    isPersonalNote: true,
    prompt: '📓【基礎練習錯題修復】問部長「您聽過這件事嗎？」：\n「部長、この件についてお聞きにしましたか。」',
    isValid: false,
    correction: '❌ 錯！沒有「お聞きにする」！尊敬語（問對方聽過沒）是「お聞きになりましたか」；「お聞きする」則是謙讓語（自己請教）。',
    vocabId: 'pn_113',
    grammarId: 'g_n3_okikininaru'
  },
  {
    id: 'tf_note_02',
    level: 'N3',
    isKeigo: true,
    isPersonalNote: true,
    prompt: '📓【基礎練習錯題修復】想請客戶「能否請您說明一下？」：\n「こちらの件、説明させてください。」',
    isValid: false,
    correction: '❌ 主詞完全反了！「説明させてください」是「請讓我來說明」（自己做）；請對方說明要用「説明してくださいませんか／ご説明いただけますか」！',
    vocabId: 'pn_115',
    grammarId: 'g_n3_sasetekudasai'
  },
  {
    id: 'tf_note_03',
    level: 'N4',
    isKeigo: false,
    isPersonalNote: true,
    prompt: '📓【歷年自他動詞筆記】描述狀態「這間房間鎖著門」：\n「この部屋は鍵がかかっている。」',
    isValid: true,
    correction: '✅ 正確！「鍵がかかる」是自動詞，搭配「ている」表鎖著的狀態；出門動作才用他動詞「鍵をかける」。',
    vocabId: 'pn_105',
    grammarId: 'g_n4_kagikakaru'
  },
  {
    id: 'tf_note_04',
    level: 'N2',
    isKeigo: false,
    isPersonalNote: true,
    prompt: '📓【2024.08 老師紅字訂正】表達「隨著心跳加速而胃痛起來」：\n「心拍数を上げるにつれて、胃痛になった。」',
    isValid: false,
    correction: '❌ 自他動詞用錯！緊張時心跳是自己飆高的，必須用自動詞「心拍数が上がるにつれて」（不能寫他動詞「を上げる」）。',
    vocabId: 'pn_112',
    grammarId: 'g_n2_nitsurete'
  },
  {
    id: 'tf_note_05',
    level: 'N2',
    isKeigo: false,
    isPersonalNote: true,
    prompt: '📓【2026 資安課筆記】表達「與其隱匿資安漏洞，不如立刻坦白還比較好」：\n「脆弱性を隠蔽するくらいなら、今すぐ公表したほうがましだ。」',
    isValid: true,
    correction: '✅ 正確！「AくらいならBのほうがましだ」表「與其做糟糕的 A，不如選 B 還好得多」，語氣強烈又道地！',
    vocabId: 'pn_057',
    grammarId: 'g_n2_kurainara'
  },
  {
    id: 'tf_note_06',
    level: 'N1',
    isKeigo: false,
    isPersonalNote: true,
    prompt: '📓【2023.10 筆記要點】表達「一進房間，門就自動鎖上了」：\n「部屋に入るが早いか、鍵がかかった。」',
    isValid: true,
    correction: '✅ 正確！就像你筆記裡寫的：「〜が早いか」後句常接無個人意志的自動詞或瞬間發生的突發狀況！',
    vocabId: 'pn_105',
    grammarId: 'g_n1_gahayaika'
  }
];

