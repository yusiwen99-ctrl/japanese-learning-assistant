(function(global){'use strict';
global.KOTONOHA_DEMONSTRATIVE_WORKBENCH={
 workbenchId:"demonstrative-workbench",title:"指示词工作台",subtitle:"物品指示词与地点指示词对比练习",
 modules:[
  {id:"object-demonstratives",label:"物品指示词",description:"区分单独指代的代词（これ・それ・あれ・どれ）与必须接名词的连体词（この・その・あの・どの）。",groups:[
   {type:"pronoun",typeLabel:"物品代词（单独使用，不接名词）",items:[
    {id:"dem-obj-kore",term:"これ",reading:"これ",distance:"近称（说话人附近）",meaning:"这个",rule:"单独作宾语或主语，后面不直接接名词。",exampleJp:"これは私の辞書です。",exampleKana:"これはわたしのじしょです。",exampleZh:"这是我的词典。"},
    {id:"dem-obj-sore",term:"それ",reading:"それ",distance:"中称（听话人附近）",meaning:"那个（靠近对方的）",rule:"指代听话人手边或靠近听话人的物品。",exampleJp:"それはいくらですか。",exampleKana:"それはいくらですか。",exampleZh:"那个多少钱？"},
    {id:"dem-obj-are",term:"あれ",reading:"あれ",distance:"远称（离双方都远）",meaning:"那个（较远的）",rule:"指代说话人和听话人都较远的物品。",exampleJp:"あれは何ですか。",exampleKana:"あれはなんですか。",exampleZh:"那是什么？"},
    {id:"dem-obj-dore",term:"どれ",reading:"どれ",distance:"疑问称",meaning:"哪一个",rule:"通常用于三个或以上物品中进行选择提问。",exampleJp:"かばんはどれですか。",exampleKana:"かばんはどれですか。",exampleZh:"包是哪一个？"}
   ]},
   {type:"adnominal",typeLabel:"物品连体词（＋名词）",items:[
    {id:"dem-obj-kono",term:"この＋名詞",reading:"この＋めいし",distance:"近称连体",meaning:"这……",rule:"必须紧跟名词，修饰说话人附近的物品。",exampleJp:"この本は面白いです。",exampleKana:"このほんはおもしろいです。",exampleZh:"这本书很有意思。"},
    {id:"dem-obj-sono",term:"その＋名詞",reading:"その＋めいし",distance:"中称连体",meaning:"那……（听话人附近的）",rule:"必须紧跟名词，修饰听话人附近的物品。",exampleJp:"その時計を貸してください。",exampleKana:"そのとけいをかしてください。",exampleZh:"请把那块表借给我。"},
    {id:"dem-obj-ano",term:"あの＋名詞",reading:"あの＋めいし",distance:"远称连体",meaning:"那……（较远的）",rule:"必须紧跟名词，修饰离双方都远的物品。",exampleJp:"あの建物は図書館です。",exampleKana:"あのたてものはとしょかんです。",exampleZh:"那座建筑是图书馆。"},
    {id:"dem-obj-dono",term:"どの＋名詞",reading:"どの＋めいし",distance:"疑问连体",meaning:"哪……",rule:"必须紧跟名词，用于多个同类事物中选择提问。",exampleJp:"どの席に座りますか。",exampleKana:"どのせきにすわりますか。",exampleZh:"坐哪个座位？"}
   ]}
  ],traps:[
   {mistake:"このは私の本です。",fix:"これは私の本です。（或 この本は私の本です。）",note:"「この」是连体词，不能单独当主语，后面必须接名词。"},
   {mistake:"これ本は高いです。",fix:"この本は高いです。（或 これは高いです。）",note:"「これ」是代词，不能直接修饰名词。"}
  ],quizzes:[
   {id:"dem-q-01",prompt:"相手が持っているペンを指して聞くとき、最も自然な表現はどれですか。",options:["これ","それ","あれ","この"],answer:1,explanation:"靠近听话人（对方）手边的物品使用中称「それ」。"},
   {id:"dem-q-02",prompt:"（　）かばんはあなたのですか。",options:["これ","それ","どれ","この"],answer:3,explanation:"空缺后直接跟着名词「かばん」，需要用连体词「この」。"}
  ]},
  {id:"place-demonstratives",label:"地点指示词",description:"掌握场所指代（ここ・そこ・あそこ・どこ）与方向/礼貌指代（こちら・そちら・あちら・どちら）。",groups:[
   {type:"place",typeLabel:"场所指示词",items:[
    {id:"dem-plc-koko",term:"ここ",reading:"ここ",distance:"近称（说话人所在场所）",meaning:"这里",rule:"指说话人当前所在的场所。",exampleJp:"ここは教室です。",exampleKana:"ここはきょうしつです。",exampleZh:"这里是教室。"},
    {id:"dem-plc-soko",term:"そこ",reading:"そこ",distance:"中称（听话人所在或附近场所）",meaning:"那里",rule:"指听话人所在或靠近听话人的场所。",exampleJp:"そこに置いてください。",exampleKana:"そこにおいてください。",exampleZh:"请放在那里。"},
    {id:"dem-plc-asoko",term:"あそこ",reading:"あそこ",distance:"远称（离双方都远的场所）",meaning:"那儿（较远的场所）",rule:"指离说话人和听话人都较远的场所。",exampleJp:"あそこに銀行があります。",exampleKana:"あそこにぎんこうがあります。",exampleZh:"那儿有银行。"},
    {id:"dem-plc-doko",term:"どこ",reading:"どこ",distance:"疑问称",meaning:"哪里",rule:"询问地点或场所。",exampleJp:"お手洗いはどこですか。",exampleKana:"おてあらいはどこですか。",exampleZh:"洗手间在哪里？"}
   ]},
   {type:"direction-polite",typeLabel:"方向与礼貌指示词",items:[
    {id:"dem-plc-kochira",term:"こちら",reading:"こちら",distance:"近称方向/礼貌",meaning:"这边；这位",rule:"可表方向、较礼貌的“这里”，也可礼貌介绍人。",exampleJp:"受付はこちらです。",exampleKana:"うけつけはこちらです。",exampleZh:"前台在这边。"},
    {id:"dem-plc-sochira",term:"そちら",reading:"そちら",distance:"中称方向/礼貌",meaning:"那边；您那边",rule:"可表方向、听话人那边，或在对话/电话中指“贵方/您那边”。",exampleJp:"そちらの天気はどうですか。",exampleKana:"そちらのてんきはどうですか。",exampleZh:"您那边的天气怎么样？"},
    {id:"dem-plc-achira",term:"あちら",reading:"あちら",distance:"远称方向/礼貌",meaning:"那边（较远/礼貌）",rule:"指较远的方向、场所或礼貌表达。",exampleJp:"あちらにエレベーターがあります。",exampleKana:"あちらにエレベーターがあります。",exampleZh:"那边有电梯。"},
    {id:"dem-plc-dochira",term:"どちら",reading:"どちら",distance:"疑问方向/礼貌",meaning:"哪边；哪里（礼貌）；哪一位",rule:"「どこ」的礼貌说法，也可表方向或二者/多者选择。",exampleJp:"お国はどちらですか。",exampleKana:"おくにはどちらですか。",exampleZh:"您是哪国人？（礼貌问“哪里”）"}
   ]}
  ],traps:[{mistake:"受付はここです（在正式接待场合指路）。",fix:"受付はこちらです。",note:"在案内、接待等正式或礼貌场景中，「こちら」比「ここ」更自然得体。"}],quizzes:[
   {id:"dem-q-03",prompt:"在车站或商场礼貌地向客人指明电梯方向时，最自然的是？",options:["ここ","あそこ","あちら","それ"],answer:2,explanation:"礼貌指明较远场所或方向时，常用「あちら」。"},
   {id:"dem-q-04",prompt:"礼貌询问对方来自哪个国家或地区时，用哪组表达最合适？",options:["どこですか","どちらですか","どれですか","どのですか"],answer:1,explanation:"询问人所属国家/地区或作「どこ」的礼貌表达时，常用「どちらですか」。"}
  ]}
 ]
};
})(window);
