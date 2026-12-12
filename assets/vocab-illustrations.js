(function (root) {
  'use strict';
  const palette = {
    green: ['#E8EEE5', '#71866F', '#B8C9B3'],
    rice: ['#F3EDE1', '#B58E69', '#E5D6BE'],
    vermilion: ['#F5E7E1', '#C77D6C', '#E8B7A7'],
    tea: ['#EEE9DF', '#9B846A', '#D7C7B0'],
    blue: ['#E7EEF0', '#718D98', '#B9CDD0']
  };
  const shapes = {
    hospital: ['<path d="M13 59V18h46v41z" fill="#F5E7E1"/><path d="M30 18V9h12v9M32 29h8m-4-4v8M21 40h8v8h-8m18-8h8v8h-8M31 59V47h11v12"/>','vermilion'],
    office: ['<path d="M14 58V16h44v42z" fill="#E8EEE5"/><path d="M23 25h8v8h-8m18-8h8v8h-8M23 40h8v8h-8m18-8h8v8h-8M31 58V48h10v10"/>','green'],
    shop: ['<path d="M13 29h46v30H13z" fill="#F3EDE1"/><path d="m10 29 6-16h40l6 16q-4 7-10 0-6 7-12 0-6 7-12 0-6 7-12 0z" fill="#E8C9B5"/><path d="M22 41h12v18H22zM40 39h12v9H40z"/>','tea'],
    money: ['<rect x="12" y="20" width="48" height="34" rx="6" fill="#E8EEE5"/><circle cx="36" cy="37" r="11" fill="#D9C89B"/><path d="M36 29v16m-5-12h8m-8 8h8"/>','green'],
    television: ['<rect x="11" y="17" width="50" height="37" rx="6" fill="#E7EEF0"/><rect x="17" y="23" width="38" height="25" rx="3" fill="#B9CDD0"/><path d="m26 60 10-6 10 6M27 10l9 7 9-7"/>','blue'],
    read: ['<path d="M12 22q14-7 24 2v34q-10-9-24-3zM60 22q-14-7-24 2v34q10-9 24-3z" fill="#F3EDE1"/><path d="M36 24v34M19 31l10 2m-10 6 10 2m14-10 10-2m-10 10 10-2"/>','tea'],
    write: ['<path d="m18 53 5-14 26-26 9 9-26 26z" fill="#E8C9B5"/><path d="m23 39 9 9M15 59l8-6-6-6zM46 17l9 9"/>','vermilion'],
    wash: ['<path d="M12 45h48l-5 14H17z" fill="#B9CDD0"/><path d="M23 39q0-8 8-8l2-15q0-5 4-5t4 5v15q8 0 8 8M24 19q-4-6 0-10m12 8q-4-6 0-10"/>','blue'],
    work: ['<rect x="14" y="23" width="44" height="34" rx="5" fill="#E8EEE5"/><path d="M27 23v-8h18v8M22 36h28M22 44h18M36 57v-9"/>','green'],
    walk: ['<circle cx="39" cy="13" r="7" fill="#E8C9B5"/><path d="m36 23-9 16 12 7 9-14M27 39 15 54m24-8 12 13m-15-36-13-4"/>','vermilion'],
    eat: ['<path d="M13 38h46c-2 14-10 21-23 21S15 52 13 38z" fill="#F3EDE1"/><path d="M21 34q6-14 15-5 9-9 15 5" fill="#fffdf8"/><path d="M26 44h20"/>','tea'],
    listen: ['<path d="M15 38a21 21 0 0 1 42 0v13q0 8-8 8h-4V39h12M15 39h12v20h-4q-8 0-8-8z" fill="#E8EEE5"/><path d="M29 27q7-7 14 0"/>','green'],
    run: ['<circle cx="41" cy="13" r="7" fill="#E8C9B5"/><path d="m37 23-13 13 13 8 10-12M24 36 11 29m26 15-12 15m12-15 19 7"/>','vermilion'],
    swim: ['<circle cx="36" cy="17" r="7" fill="#E8C9B5"/><path d="m28 28 16 0 9 12-16 2-12-7M10 48q7-6 14 0t14 0 14 0 10 0M10 58q7-6 14 0t14 0 14 0 10 0"/>','blue'],
    buy: ['<path d="M13 26h46l-5 33H18z" fill="#E8C9B5"/><path d="M24 26q0-15 12-15t12 15M24 39h24"/>','vermilion'],
    study: ['<path d="M12 19q14-6 24 3v35q-10-9-24-3zM60 19q-14-6-24 3v35q10-9 24-3z" fill="#E8EEE5"/><path d="M24 31h8m-8 8h8m8-8h8m-8 8h8M36 22v35"/>','green'],
    number: ['<circle cx="36" cy="36" r="24" fill="#F3EDE1"/><path d="M25 29q2-7 10-7 8 0 8 7 0 5-8 11l-9 8h18M19 55h34"/>','tea'],
    person: ['<circle cx="36" cy="23" r="9" fill="#E8C8AE"/><path d="M18 57c2-13 9-20 18-20s16 7 18 20" fill="#B8C9B3"/><path d="M27 43l9 7 9-7" fill="none"/>','green'],
    book: ['<path d="M12 18c9-4 17-2 24 3v35c-7-5-15-7-24-3z" fill="#F3EDE1"/><path d="M60 18c-9-4-17-2-24 3v35c7-5 15-7 24-3z" fill="#E8EEE5"/><path d="M36 21v35M18 27l11 2m-11 6 11 2m14-10 11-2m-11 8 11-2"/>','tea'],
    dictionary: ['<rect x="17" y="12" width="38" height="48" rx="5" fill="#E8EEE5"/><path d="M25 12v48M33 25h14M33 33h14M33 41h10"/><path d="M17 20h8" />','green'],
    clock: ['<circle cx="36" cy="36" r="23" fill="#F3EDE1"/><path d="M36 21v16l12 7M27 8h18"/>','tea'],
    umbrella: ['<path d="M10 34c3-15 14-24 26-24s23 9 26 24c-8-6-15-6-22 0-3-4-7-4-10 0-7-6-14-6-20 0z" fill="#B8C9B3"/><path d="M36 34v21c0 8 12 8 12 0"/>','green'],
    bag: ['<rect x="15" y="25" width="42" height="34" rx="8" fill="#E8C9B5"/><path d="M25 26v-6c0-14 22-14 22 0v6M24 38h24"/>','vermilion'],
    desk: ['<path d="M13 29h46v9H13z" fill="#D7C7B0"/><path d="M19 38v20m34-20v20M22 17h28v12H22z" fill="#F3EDE1"/>','tea'],
    station: ['<path d="M13 54h46M19 54V26h34v28M15 26l21-15 21 15" fill="#E8EEE5"/><path d="M27 35h7v9h-7zm13 0h7v9h-7zM31 54V45h10v9"/>','green'],
    home: ['<path d="M10 34 36 12l26 22v24H10z" fill="#F3EDE1"/><path d="M29 58V41h14v17M18 36h10v9H18zM45 36h9v9h-9z"/>','tea'],
    school: ['<path d="M11 27 36 12l25 15v31H11z" fill="#E8EEE5"/><path d="M27 58V42h18v16M20 32h9v8h-9zm17 0h9v8h-9zM32 20h8"/>','green'],
    speech: ['<path d="M12 17h48v32H35L22 59v-10h-10z" fill="#F3EDE1"/><path d="M23 29h26M23 37h18"/>','tea'],
    location: ['<path d="M36 61S15 39 15 27a21 21 0 1 1 42 0C57 39 36 61 36 61z" fill="#E8C9B5"/><circle cx="36" cy="27" r="7" fill="#FFFEFB"/>','vermilion'],
    cat: ['<path d="M17 28 14 12l15 8c5-2 9-2 14 0l15-8-3 17c6 17-3 31-19 31S11 45 17 28z" fill="#F3EDE1"/><path d="M27 35h1m16 0h1M31 43q5 4 10 0"/>','tea'],
    dog: ['<path d="M17 26 10 15l17 4c6-3 12-3 18 0l17-4-7 15c3 19-5 30-19 30S14 45 17 26z" fill="#D7C7B0"/><path d="M28 36h1m15 0h1M31 45q5 4 10 0"/>','tea'],
    rice: ['<path d="M14 35h44c-2 16-10 23-22 23S16 51 14 35z" fill="#F3EDE1"/><path d="M20 32q5-15 16-9 11-7 16 9" fill="#fffdf8"/><path d="M25 40h22"/>','tea'],
    water: ['<path d="M36 9C28 22 18 34 18 44a18 18 0 0 0 36 0C54 34 44 22 36 9z" fill="#B9CDD0"/><path d="M28 45q2 8 10 8" fill="none"/>','blue'],
    sushi: ['<rect x="12" y="27" width="48" height="25" rx="8" fill="#F3EDE1"/><path d="M18 28q4-16 18-16t18 16" fill="#E9B9A8"/><path d="M25 35h22M25 43h22"/>','vermilion'],
    ramen: ['<path d="M12 32h48c-2 17-10 26-24 26S14 49 12 32z" fill="#E8C9B5"/><path d="M20 29q8-12 16 0 8-12 16 0M24 38q12 7 24 0"/>','vermilion'],
    curry: ['<circle cx="36" cy="37" r="24" fill="#F3EDE1"/><path d="M17 34q7-12 19 0t19 0v10q-19 14-38 0z" fill="#D6A36C"/><path d="M25 25q5-5 10 0"/>','tea'],
    coffee: ['<path d="M17 24h34v27a8 8 0 0 1-8 8H25a8 8 0 0 1-8-8z" fill="#D7C7B0"/><path d="M51 30h6a7 7 0 0 1 0 14h-6M26 15q-5-6 0-10m12 10q-5-6 0-10"/>','tea'],
    fish: ['<path d="M10 36q15-22 38 0Q25 58 10 36z" fill="#B9CDD0"/><path d="m48 36 14-12v24z" fill="#8EA9AD"/><circle cx="23" cy="33" r="2" fill="#596D5C"/>','blue'],
    matcha: ['<path d="M19 28h34l-4 29H23z" fill="#E8EEE5"/><path d="M16 27h40M26 20q10-10 20 0" fill="none"/><path d="M27 39q9 7 18 0" fill="#9BB38F"/>','green'],
    fruit: ['<circle cx="27" cy="38" r="15" fill="#D9A18D"/><circle cx="47" cy="40" r="13" fill="#D8B56F"/><path d="M27 22q2-10 10-9m7 14q3-9 10-8" fill="none"/>','vermilion'],
    factory: ['<path d="M11 58V30l16 9V27l17 11V19h17v39z" fill="#E8EEE5"/><path d="M49 19V9h8v10M20 48h8v10h-8m15-10h8v10h-8m15-10h8v10h-8"/>','green'],
    glove: ['<path d="M24 57 16 33q-2-7 4-8 4-1 6 6l-1-16q0-6 5-6t5 6v14-18q0-6 5-6t5 6v19-13q0-6 5-6t5 7l-1 22q-1 17-18 17z" fill="#E8EEE5"/>','green'],
    mask: ['<path d="M17 24q19-11 38 0v22q-19 14-38 0z" fill="#B9CDD0"/><path d="M17 29 8 25m47 4 9-4M25 34h22m-22 8h22"/>','blue'],
    cap: ['<path d="M12 40q2-24 24-24t24 24H12z" fill="#E8EEE5"/><path d="M8 41q28-9 56 0-4 10-28 10T8 41z" fill="#B8C9B3"/>','green'],
    clipboard: ['<rect x="15" y="15" width="42" height="46" rx="5" fill="#F3EDE1"/><rect x="27" y="10" width="18" height="10" rx="4" fill="#D7C7B0"/><path d="m23 32 3 3 6-7m-9 17 3 3 6-7m5-9h11m-11 16h11"/>','tea'],
    label: ['<path d="M12 18h31l17 18-17 18H12z" fill="#F5E7E1"/><circle cx="23" cy="36" r="3" fill="#C77D6C"/><path d="M32 30h15m-15 7h15m-15 7h10"/>','vermilion'],
    thermometer: ['<rect x="30" y="10" width="12" height="39" rx="6" fill="#F3EDE1"/><circle cx="36" cy="52" r="10" fill="#D98C78"/><path d="M36 20v28M45 23h6m-6 9h6"/>','vermilion'],
    scale: ['<path d="M13 25h46v31H13z" fill="#E8EEE5"/><path d="M23 25q0-14 13-14t13 14" fill="#F3EDE1"/><path d="m36 17-5 8h10zM23 43h26"/>','green'],
    handwash: ['<path d="M21 43q0-9 8-9l1-15q0-5 4-5t4 5v12-18q0-5 4-5t4 5v23q10-5 12 3l-5 18H29z" fill="#E8C9B5"/><path d="M14 18q-4 6 0 11m8-15q-4 6 0 11"/>','vermilion'],
    clean: ['<path d="m20 53 26-33 8 7-26 33z" fill="#D7C7B0"/><path d="m43 20 6-8 9 8-6 8M15 58h39M16 14l2-5m7 8 5-2"/>','tea'],
    conveyor: ['<path d="M10 42h52l-6 12H16z" fill="#D7C7B0"/><circle cx="20" cy="56" r="5" fill="#9B846A"/><circle cx="52" cy="56" r="5" fill="#9B846A"/><rect x="20" y="26" width="13" height="15" rx="3" fill="#E8EEE5"/><rect x="39" y="20" width="13" height="21" rx="3" fill="#F3EDE1"/>','tea'],
    machine: ['<rect x="14" y="15" width="44" height="44" rx="7" fill="#E7EEF0"/><circle cx="36" cy="35" r="12" fill="#B9CDD0"/><circle cx="36" cy="35" r="4" fill="#718D98"/><path d="M22 50h28M22 23h7"/>','blue'],
    shield: ['<path d="M36 9 57 17v16q-2 18-21 29Q17 51 15 33V17z" fill="#E8EEE5"/><path d="m25 35 8 8 15-18"/>','green'],
    box: ['<path d="m12 25 24-13 24 13v28L36 65 12 53z" fill="#F3EDE1"/><path d="m12 25 24 13 24-13M36 38v27M25 18l24 14"/>','tea'],
    bottle: ['<path d="M29 10h14v10l7 8v27q0 6-7 6H29q-7 0-7-6V28l7-8z" fill="#E7EEF0"/><path d="M29 20h14M23 38h26"/>','blue'],
    snowflake: ['<path d="M36 9v54M13 22l46 28M13 50l46-28M30 15l6-6 6 6m-12 42 6 6 6-6" fill="none"/>','blue'],
    calendar: ['<rect x="13" y="16" width="46" height="43" rx="6" fill="#F3EDE1"/><path d="M13 29h46M25 10v13m22-13v13M24 39h7m10 0h7m-24 9h7m10 0h7"/>','tea'],
    camera: ['<path d="M12 25h12l5-8h14l5 8h12v33H12z" fill="#E7EEF0"/><circle cx="36" cy="41" r="11" fill="#B9CDD0"/><circle cx="36" cy="41" r="5" fill="#718D98"/>','blue'],
    airplane: ['<path d="m9 38 23-7 11-20q4-5 7-1l-6 20 16 9q4 3 0 6l-19-3-9 18q-3 5-6 1l4-20-20 2q-6 0-1-5z" fill="#E7EEF0"/>','blue'],
    landscape: ['<path d="m9 53 19-28 11 15 9-12 15 25z" fill="#B8C9B3"/><circle cx="50" cy="17" r="7" fill="#E5C78B"/><path d="M14 57h44"/>','green'],
    hotSpring: ['<path d="M12 51q24-14 48 0v8H12z" fill="#B9CDD0"/><path d="M24 39q-8-8 0-16t0-15m14 31q-8-8 0-16t0-15m13 31q-8-8 0-16t0-15" fill="none"/>','blue'],
    heart: ['<path d="M36 58 13 36C-1 19 18 5 32 20l4 5 4-5C54 5 73 19 59 36z" fill="#E8B7A7"/><path d="M23 35q7 7 13 0"/>','vermilion'],
    music: ['<path d="M42 14v32M42 14l17-4v30M42 46c0 8-18 12-18 3s18-11 18-3m17-9c0 8-17 12-17 3" fill="#E8C9B5"/>','vermilion'],
    exercise: ['<circle cx="36" cy="15" r="7" fill="#E8C9B5"/><path d="m35 24-9 14 12 7 8-14M26 38 15 52m23-7 13 12M30 29l-12-3" fill="none"/>','green'],
    sparkle: ['<path d="m36 8 6 19 19 9-19 6-6 19-6-19-19-6 19-9z" fill="#E5C78B"/><path d="m56 10 2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="#E8B7A7"/>','tea']
  };
  const rules = [
    ['read',['読む','読みます','読書']],['write',['書く','書きます','書く']],['eat',['食べる','食べます','食事']],['wash',['洗う','洗います']],['work',['働く','働きます','仕事']],['walk',['行く','行きます','来る','来ます','帰る','帰ります']],['run',['走る','走ります']],['swim',['泳ぐ','泳ぎます']],['buy',['買う','買います','買い物']],['listen',['聞く','聞きます','聞き']],['study',['勉強する','勉強します']],['television',['テレビ']],['money',['お金','金']],['office',['会社']],['shop',['スーパー','買い物']],['number',['一つ','二つ','三つ','四つ','五つ','六つ','七つ','八つ','九つ','十','一人','二人','三人','何人','一枚','一本','一冊','枚','本','冊']],
    ['glove',['手袋','手套']],['mask',['マスク','口罩']],['cap',['帽','安全帽','作業着','工作服']],['handwash',['手洗い','洗手']],['clean',['清掃','清洁','掃除','洗浄','清洗','消毒','殺菌','洗剤','消毒液']],['thermometer',['温度','温度計','中心温度','加熱温度']],['scale',['計量','称重','秤']],['clipboard',['記録','作業表','点検','検査','確認','チェック','表格','检查']],['label',['ラベル','标签','ロット番号','賞味期限','消費期限','期限']],['factory',['食品製造','工場','工场','工厂','食品の包装','包装作業','作業','生産','製造','衛生管理']],['conveyor',['ベルトコンベア','传送带']],['machine',['機械','机器','設備','设备']],['shield',['安全','異物混入','交差汚染','アレルゲン','污染','卫生']],['bottle',['充填','密封','消毒液','水筒']],['box',['包装','原材料','受入れ','検品','保管','不良品','廃棄','荷物','持ち物']],['snowflake',['冷蔵','冷凍','冷却','解凍']],['ramen',['ラーメン','拉面']],['sushi',['寿司','すし','サーモン','三文鱼']],['curry',['カレー','咖喱']],['matcha',['抹茶','茶']],['coffee',['コーヒー','咖啡']],['fish',['魚','鱼','納豆']],['rice',['ご飯','米饭','食堂','食べ','吃饭','料理','烹饪']],['water',['水','飲み','喝']],['fruit',['果物','苹果','水果']],['book',['書','読む','読','読み','読書','辞書','雑誌','新聞','図書館']],['clock',['時計','時間','今日','昨日','明日','毎日','朝','夜','毎朝','一度','何度']],['calendar',['予定','日程','準備','予約']],['umbrella',['傘','雨']],['bag',['かばん','鞄','荷物','行李']],['desk',['机','椅子','桌','椅']],['station',['駅','電車','交通']],['home',['家','部屋','房间','帰','回家']],['school',['学生','先生','学校','教室','勉強','学习']],['hospital',['病院','医者','医生']],['camera',['写真','照片','映画','电影']],['airplane',['旅行','海外','観光','留学','滞在']],['hotSpring',['温泉']],['landscape',['自然','景色','公園','公园']],['cat',['猫']],['dog',['犬']],['speech',['日本語','英語','会話','話','聞','発音','説明','連絡','報告','言葉']],['music',['音楽','音楽']],['exercise',['運動','スポーツ','走','泳','遊','运动']],['heart',['好き','大好き','健康','元気']],['person',['私','あなた','人','名前','中国人','日本人','会社員','研究者','エンジニア','料理人','コック']],['location',['ここ','そこ','あそこ','どこ','上','下','中','前','後ろ','隣','場所']],['sparkle',['おいしい','高い','安い','大きい','小さい','新しい','古い','寒い','暑い','静か','きれい','便利','有名','上手','下手','とても','少し','たくさん','あまり','よく','努力','目標','上達']]
  ];
  function themeFor(word) {
    if (word.jp === '本' && word.category === '名词') return 'book';
    const text = [word.jp, word.kana, word.zh].filter(Boolean).join(' ');
    for (const [theme, keys] of rules) if (keys.some(key => text.includes(key))) return theme;
    if (word.category === '动词') return 'exercise';
    if (word.category === 'い形容词' || word.category === 'な形容词') return 'sparkle';
    if (word.category === '副词' || word.category === '接续词' || word.category === '连体词') return 'speech';
    if (word.category === '疑问词' || word.category === '表达/指示词') return 'location';
    if (word.category && (word.category.includes('数量') || word.category.includes('人数') || word.category.includes('助数词'))) return 'calendar';
    return 'person';
  }
  function render(word, variant) {
    const theme = themeFor(word);
    // In detail modals, omit the generic person placeholder when no dedicated artwork matches.
    if (variant === 'detail' && theme === 'person') return '';
    const shape = shapes[theme] || shapes.person;
    const colors = palette[shape[1]];
    const label = String(word.zh || word.jp || '词汇').replace(/[&<>"']/g, '');
    return '<div class="vocab-illustration vocab-illustration--' + (variant || 'list') + '" data-vocab-theme="' + theme + '" role="img" aria-label="' + label + '主题插画"><svg viewBox="0 0 72 72" aria-hidden="true" focusable="false"><path d="M36 4C54 4 68 18 68 36S54 68 36 68 4 54 4 36 18 4 36 4Z" fill="' + colors[0] + '"/><path d="M12 47q8 13 23 13t25-13" fill="none" stroke="' + colors[2] + '" stroke-width="2" stroke-linecap="round" opacity=".75"/><g stroke="' + colors[1] + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' + shape[0] + '</g><path d="M15 18q3-5 7-5m31 44q4-1 6-5" fill="none" stroke="' + colors[2] + '" stroke-width="2" stroke-linecap="round"/></svg></div>';
  }
  root.KOTONOHA_VOCAB_ART = Object.freeze({ themeFor, render, themes: Object.freeze(Object.keys(shapes)) });
})(window);
