(function () {
'use strict';
const verbs = [
['食べる','たべる','吃','二'],['見る','みる','看','二'],['起きる','おきる','起床','二'],['寝る','ねる','睡觉','二'],['開ける','あける','打开；开启','二'],['閉める','しめる','关闭；关上','二'],['教える','おしえる','教','二'],['借りる','かりる','借入','二'],['浴びる','あびる','淋浴','二'],['降りる','おりる','下车；下来','二'],['いる','いる','有；在（人或动物）','二'],['できる','できる','会；能够；完成','二'],['迎える','むかえる','迎接；去接','二'],['乗り換える','のりかえる','换乘；倒车','二'],['つける','つける','打开（电器、灯）','二'],['出る','でる','离开；出来；毕业','二'],['忘れる','わすれる','忘记','二'],['出かける','でかける','外出；出门','二'],['集める','あつめる','收集','二'],['捨てる','すてる','扔掉；丢弃','二'],['調べる','しらべる','调查；查询','二'],['負ける','まける','输；失败','二'],['着る','きる','穿（上衣）','二'],['かける','かける','戴（眼镜）；打电话','二'],['生まれる','うまれる','出生','二'],['変える','かえる','改变；更换','二'],['くれる','くれる','给（我/我方）','二'],['考える','かんがえる','思考；考虑','二'],['続ける','つづける','继续；坚持','二'],['慣れる','なれる','习惯；适应','二'],['あげる','あげる','给（别人）','二'],['始める','はじめる','开始（做）','二'],['疲れる','つかれる','累；疲倦','二'],['消える','きえる','消失；熄灭','二'],['覚える','おぼえる','记住；学会','二'],['答える','こたえる','回答','二'],
['行く','いく','去','一'],['飲む','のむ','喝','一'],['読む','よむ','读','一'],['書く','かく','写','一'],['聞く','きく','听；询问','一'],['話す','はなす','说话','一'],['買う','かう','买','一'],['待つ','まつ','等待','一'],['帰る','かえる','回去；回家','一'],['走る','はしる','跑步','一'],['切る','きる','切；剪','一'],['入る','はいる','进入','一'],['知る','しる','知道；认识','一'],['作る','つくる','制作；做','一'],['使う','つかう','使用','一'],['会う','あう','见面；会面','一'],['泳ぐ','およぐ','游泳','一'],['遊ぶ','あそぶ','玩；游玩','一'],['死ぬ','しぬ','死亡','一'],['取る','とる','拿取；取得','一'],['働く','はたらく','工作','一'],['住む','すむ','居住','一'],['乗る','のる','乘坐；上车','一'],['洗う','あらう','洗','一'],['ある','ある','有；存在（物品等）','一'],['急ぐ','いそぐ','赶快；着急','一'],['消す','けす','关掉；擦掉','一'],['分かる','わかる','懂；明白','一'],['始まる','はじまる','开始','一'],['歩く','あるく','走路；步行','一'],['持つ','もつ','拿；持有','一'],['手伝う','てつだう','帮忙','一'],['呼ぶ','よぶ','呼叫；叫来','一'],['置く','おく','放置','一'],['売る','うる','卖；出售','一'],['出す','だす','寄出；提交；拿出','一'],['なくす','なくす','丢失；弄丢','一'],['払う','はらう','支付；付款','一'],['返す','かえす','归还','一'],['脱ぐ','ぬぐ','脱（鞋、衣服）','一'],['弾く','ひく','弹奏（琴、吉他）','一'],['歌う','うたう','唱歌','一'],['登る','のぼる','攀登；爬（山）','一'],['泊まる','とまる','住宿；留宿','一'],['なる','なる','变成；成为','一'],['要る','いる','需要（五段动词）','一'],['思う','おもう','认为；想','一'],['言う','いう','说；讲','一'],['勝つ','かつ','获胜；赢','一'],['役に立つ','やくにたつ','有用；派上用场','一'],['はく','はく','穿（裤子、鞋）','一'],['かぶる','かぶる','戴（帽子）','一'],['回す','まわす','转动；旋转','一'],['引く','ひく','拉；牵引','一'],['触る','さわる','触摸；碰','一'],['直す','なおす','修改；治好；修好','一'],['連れて行く','つれていく','带（人）去','一'],['送る','おくる','送（人）；寄送','一'],['着く','つく','到达','一'],['年を取る','としをとる','上年纪；变老','一'],['頑張る','がんばる','加油；努力','一'],['もらう','もらう','得到；收到','一'],['貸す','かす','借出','一'],['止まる','とまる','停下','一'],['並ぶ','ならぶ','排队；排列','一'],['座る','すわる','坐','一'],['立つ','たつ','站立','一'],['笑う','わらう','笑','一'],['泣く','なく','哭','一'],['開く','あく','开（门窗自己开）','一'],['閉まる','しまる','关上（自己关）','一'],['曲がる','まがる','拐弯；弯曲','一'],['渡る','わたる','过（桥、马路）','一'],
['する','する','做','三'],['勉強する','べんきょうする','学习','三'],['来る','くる','来','三'],['持って来る','もってくる','带来','三'],['散歩する','さんぽする','散步','三'],['研究する','けんきゅうする','研究','三'],['結婚する','けっこんする','结婚','三'],['買い物する','かいものする','购物；买东西','三'],['食事する','しょくじする','吃饭；用餐','三'],['運転する','うんてんする','驾驶；开车','三'],['予約する','よやくする','预约；预订','三'],['掃除する','そうじする','打扫；清扫','三'],['洗濯する','せんたくする','洗衣服','三'],['練習する','れんしゅうする','练习','三'],['修理する','しゅうりする','修理；维修','三'],['連れて来る','つれてくる','带（人）来','三'],['紹介する','しょうかいする','介绍','三'],['案内する','あんないする','带领参观；向导','三'],['説明する','せつめいする','说明；解释','三'],['留学する','りゅうがくする','留学','三'],['合格する','ごうかくする','及格；考上','三'],['卒業する','そつぎょうする','毕业','三'],['質問する','しつもんする','提问','三'],['電話する','でんわする','打电话','三'],['コピーする','こぴーする','复印','三'],['心配する','しんぱいする','担心','三'],
['降る', 'ふる', '下（雨、雪）', '一'], ['吹く', 'ふく', '刮（风）；吹', '一'], ['休む', 'やすむ', '休息；请假', '一'], ['習う', 'ならう', '学习（跟老师学）', '一'], ['減る', 'へる', '减少', '一'], ['滑る', 'すべる', '滑；滑倒', '一'], ['握る', 'にぎる', '握住', '一'], ['焦る', 'あせる', '着急；焦急', '一'], ['喋る', 'しゃべる', '聊天；说话', '一'], ['参る', 'まいる', '去；来（谦逊说法）', '一'], ['限る', 'かぎる', '限于', '一'], ['蹴る', 'ける', '踢', '一'], ['散る', 'ちる', '凋落；散落', '一'], ['撮る', 'とる', '拍摄（照片、视频）', '一'], ['釣る', 'つる', '钓鱼', '一'], ['踊る', 'おどる', '跳舞', '一'], ['描く', 'えがく', '描绘；画', '一'], ['探す', 'さがす', '寻找', '一'], ['落とす', 'おとす', '弄掉；使落下', '一'], ['拾う', 'ひろう', '捡起', '一'], ['受け取る', 'うけとる', '收到；领取', '一'], ['渡す', 'わたす', '递给；交给', '一'], ['やる', 'やる', '给（动植物、晚辈）；做', '一'], ['守る', 'まもる', '遵守；保护', '一'], ['疑う', 'うたがう', '怀疑', '一'], ['頼る', 'たよる', '依靠', '一'], ['願う', 'ねがう', '希望；请求', '一'], ['叫ぶ', 'さけぶ', '大喊', '一'], ['謝る', 'あやまる', '道歉', '一'], ['叱る', 'しかる', '责备；训斥', '一'], ['誘う', 'さそう', '邀请；约', '一'], ['断る', 'ことわる', '拒绝', '一'], ['頼む', 'たのむ', '拜托；请求', '一'], ['思い出す', 'おもいだす', '想起；回忆起', '一'], ['気づく', 'きづく', '察觉；注意到', '一'], ['学ぶ', 'まなぶ', '学习', '一'], ['教わる', 'おそわる', '受教；跟…学', '一'], ['申し込む', 'もうしこむ', '报名；申请', '一'], ['引っ越す', 'ひっこす', '搬家', '一'], ['暮らす', 'くらす', '生活；过日子', '一'], ['通う', 'かよう', '往来；上学/上班', '一'], ['通る', 'とおる', '通过；经过', '一'], ['戻る', 'もどる', '返回', '一'], ['進む', 'すすむ', '前进；进展', '一'], ['下がる', 'さがる', '下降；降低', '一'], ['上がる', 'あがる', '上升；提高', '一'], ['変わる', 'かわる', '变化；改变', '一'], ['直る', 'なおる', '修好；治好', '一'], ['壊す', 'こわす', '弄坏；破坏', '一'], ['割る', 'わる', '打碎；劈开', '一'], ['折る', 'おる', '折断；折叠', '一'], ['集まる', 'あつまる', '聚集', '一'], ['残る', 'のこる', '剩下；留存', '一'], ['増やす', 'ふやす', '增加（使增多）', '一'], ['減らす', 'へらす', '减少（使减少）', '一'], ['終わる', 'おわる', '结束', '一'], ['続く', 'つづく', '持续；继续', '一'], ['曇る', 'くもる', '阴天；起雾', '一'], ['凍る', 'こおる', '结冰；冻住', '一'], ['光る', 'ひかる', '发光', '一'], ['鳴る', 'なる', '响；鸣', '一'], ['咲く', 'さく', '开花', '一'], ['転ぶ', 'ころぶ', '跌倒', '一'], ['ぶつかる', 'ぶつかる', '撞上', '一'], ['掴む', 'つかむ', '抓住', '一'], ['積む', 'つむ', '堆积；装载', '一'], ['包む', 'つつむ', '包裹', '一'], ['結ぶ', 'むすぶ', '系；连接', '一'], ['押す', 'おす', '推；按', '一'], ['叩く', 'たたく', '敲；拍打', '一'], ['打つ', 'うつ', '打；击', '一'], ['破る', 'やぶる', '撕破；打破', '一'], ['焼く', 'やく', '烤；烧', '一'], ['蒸す', 'むす', '蒸', '一'], ['刻む', 'きざむ', '切碎；刻', '一'], ['注ぐ', 'そそぐ', '注入；倒（液体）', '一'], ['運ぶ', 'はこぶ', '搬运；运送', '一'], ['磨く', 'みがく', '刷；磨光', '一'], ['干す', 'ほす', '晾干；晒', '一'], ['畳む', 'たたむ', '折叠（衣服等）', '一'], ['外す', 'はずす', '取下；摘掉', '一'], ['冷やす', 'ひやす', '冰镇；使变凉', '一'], ['眠る', 'ねむる', '睡觉；入睡', '一'], ['楽しむ', 'たのしむ', '享受；乐在其中', '一'], ['喜ぶ', 'よろこぶ', '高兴', '一'], ['怒る', 'おこる', '生气', '一'], ['驚く', 'おどろく', '吃惊', '一'], ['困る', 'こまる', '为难；困扰', '一'], ['出会う', 'であう', '相遇', '一'], ['付き合う', 'つきあう', '交往；陪同', '一'], ['過ごす', 'すごす', '度过（时间）', '一'], ['選ぶ', 'えらぶ', '选择', '一'], ['決まる', 'きまる', '决定下来', '一'], ['見つかる', 'みつかる', '被找到；找到', '一'], ['届く', 'とどく', '送到；到达', '一'], ['助かる', 'たすかる', '得救；帮大忙', '一'], ['間に合う', 'まにあう', '赶得上；来得及', '一'], ['育つ', 'そだつ', '成长；长大', '一'], ['試す', 'ためす', '尝试；试验', '一'], ['測る', 'はかる', '测量', '一'], ['晴れる', 'はれる', '放晴', '二'], ['閉じる', 'とじる', '关闭；闭上', '二'], ['着替える', 'きがえる', '换衣服', '二'], ['比べる', 'くらべる', '比较', '二'], ['決める', 'きめる', '决定', '二'], ['止める', 'とめる', '使停下；停（车）', '二'], ['辞める', 'やめる', '辞职；停止', '二'], ['増える', 'ふえる', '增加', '二'], ['落ちる', 'おちる', '落下；掉落；不及格', '二'], ['倒れる', 'たおれる', '倒下', '二'], ['壊れる', 'こわれる', '坏掉', '二'], ['汚れる', 'よごれる', '变脏', '二'], ['濡れる', 'ぬれる', '淋湿；变湿', '二'], ['逃げる', 'にげる', '逃跑', '二'], ['届ける', 'とどける', '送达；递送', '二'], ['見つける', 'みつける', '找到；发现', '二'], ['確かめる', 'たしかめる', '确认；核实', '二'], ['伝える', 'つたえる', '传达；转告', '二'], ['知らせる', 'しらせる', '通知；告知', '二'], ['褒める', 'ほめる', '表扬', '二'], ['育てる', 'そだてる', '养育；培养', '二'], ['助ける', 'たすける', '帮助；救助', '二'], ['遅れる', 'おくれる', '迟到；延误', '二'], ['信じる', 'しんじる', '相信', '二'], ['感じる', 'かんじる', '感觉；感到', '二'], ['焼ける', 'やける', '烤好；烧熟', '二'], ['煮る', 'にる', '煮；炖', '二'], ['炒める', 'いためる', '炒', '二'], ['混ぜる', 'まぜる', '混合；搅拌', '二'], ['並べる', 'ならべる', '排列；摆好', '二'], ['片付ける', 'かたづける', '收拾；整理', '二'], ['離れる', 'はなれる', '离开；远离', '二'], ['割れる', 'われる', '破裂；碎', '二'], ['折れる', 'おれる', '折断', '二'], ['曲げる', 'まげる', '弯曲；弄弯', '二'], ['伸びる', 'のびる', '伸长；增长', '二'], ['広げる', 'ひろげる', '扩大；展开', '二'], ['下げる', 'さげる', '降低；放下', '二'], ['進める', 'すすめる', '推进；使前进', '二'], ['訪ねる', 'たずねる', '拜访；询问', '二'], ['見える', 'みえる', '看得见；显得', '二'], ['聞こえる', 'きこえる', '听得见', '二'], ['見せる', 'みせる', '给…看；出示', '二'], ['別れる', 'わかれる', '分别；分手', '二'], ['勤める', 'つとめる', '任职；上班', '二'], ['受ける', 'うける', '接受；参加（考试）', '二'], ['終える', 'おえる', '结束；完成', '二'], ['冷える', 'ひえる', '变冷；凉', '二'], ['溶ける', 'とける', '融化；溶解', '二'], ['枯れる', 'かれる', '枯萎', '二'], ['生える', 'はえる', '生长；长出', '二'], ['投げる', 'なげる', '投掷；扔', '二'], ['組み立てる', 'くみたてる', '组装', '二'], ['貯める', 'ためる', '积攒；存钱', '二'], ['儲ける', 'もうける', '赚钱', '二'], ['売れる', 'うれる', '畅销；卖得掉', '二'], ['数える', 'かぞえる', '数；计算', '二'], ['似る', 'にる', '相似；像', '二'], ['生きる', 'いきる', '活着；生存', '二'], ['過ぎる', 'すぎる', '超过；过去', '二'], ['足りる', 'たりる', '足够', '二'], ['温める', 'あたためる', '加热；使温暖', '二'], ['冷める', 'さめる', '变凉', '二'], ['覚める', 'さめる', '醒来；清醒', '二'], ['旅行する', 'りょこうする', '旅行', '三'], ['料理する', 'りょうりする', '做饭；烹饪', '三'], ['出発する', 'しゅっぱつする', '出发', '三'], ['到着する', 'とうちゃくする', '到达', '三'], ['参加する', 'さんかする', '参加', '三'], ['連絡する', 'れんらくする', '联系', '三'], ['相談する', 'そうだんする', '商量；咨询', '三'], ['約束する', 'やくそくする', '约定；承诺', '三'], ['準備する', 'じゅんびする', '准备', '三'], ['復習する', 'ふくしゅうする', '复习', '三'], ['予習する', 'よしゅうする', '预习', '三'], ['成功する', 'せいこうする', '成功', '三'], ['失敗する', 'しっぱいする', '失败', '三'], ['運動する', 'うんどうする', '运动', '三'], ['努力する', 'どりょくする', '努力', '三'], ['安心する', 'あんしんする', '放心', '三'], ['緊張する', 'きんちょうする', '紧张', '三'], ['利用する', 'りようする', '利用；使用', '三'], ['製造する', 'せいぞうする', '制造', '三'], ['検査する', 'けんさする', '检查；检验', '三'], ['出荷する', 'しゅっかする', '出货；发货', '三'], ['梱包する', 'こんぽうする', '打包；包装', '三'], ['残業する', 'ざんぎょうする', '加班', '三'], ['休憩する', 'きゅうけいする', '休息', '三'], ['申請する', 'しんせいする', '申请', '三'], ['報告する', 'ほうこくする', '报告；汇报', '三'], ['発表する', 'はっぴょうする', '发表；公布', '三'], ['観光する', 'かんこうする', '观光；游览', '三'], ['出張する', 'しゅっちょうする', '出差', '三'], ['入学する', 'にゅうがくする', '入学', '三'], ['出席する', 'しゅっせきする', '出席', '三'], ['欠席する', 'けっせきする', '缺席', '三'], ['注文する', 'ちゅうもんする', '点单；订购', '三'], ['キャンセルする', 'きゃんせるする', '取消', '三'], ['整理する', 'せいりする', '整理', '三'], ['用意する', 'よういする', '准备；备好', '三']
].map(x=>({word:x[0],kana:x[1],meaning:x[2],type:x[3]}));
const traps=['帰る','走る','切る','入る','知る','取る','乗る','作る','要る','減る','滑る','握る','焦る','喋る','参る','限る','蹴る','散る'];
const tips=[
['为什么「は」写 ha，却读 wa？','明明看到「は」，为什么句子里听到的却是 wa？','它在句子里当“话题提示牌”时，读音会特别读成 wa。普通单词里的「は」仍读 ha。','助词读 wa，单词里读 ha。','私わ学生です。','わたしわ がくせいです。','（错误）把话题助词「は」写成了「わ」。','私は学生です。','わたしは がくせいです。','（正确）话题助词写「は」，在这里读 wa。'],
['「は」和「が」是不是都表示“是”？','两个都常出现在句子里，究竟什么时候用哪个？','「は」像把话题放到桌面上；「が」像手指着“就是这个”。先介绍、对比常用 は；回答谁/什么时常用 が。','は摆话题，が指出主角。','だれは来ますか。','だれは きますか。','（错误）询问“谁来”时，不用「は」来标出未知主语。','だれが来ますか。田中さんが来ます。','だれが きますか。たなかさんが きます。','（正确）用「が」指出来的人。'],
['「これ」和「この」为什么不能乱换？','想说“这本书”，为什么不能说「これ本」？','これ/それ/あれ自己就能代表东西；この/その/あの后面必须牵着名词。','これ能独站，这の要带名词。','これ本は新しいです。','これ ほんは あたらしいです。','（错误）「これ」不能直接放在名词前。','この本は新しいです。','このほんは あたらしいです。','（正确）「この」后面必须接名词。'],
['时间后面到底加不加「に」？','「七点」后面有时有に，有时没有，越看越糊涂。','具体钟点像日历上的一个钉子，常加に；今天、明天、每天这种时间范围通常不加。','具体时刻加に，日期通常不加。','七時起きます。','しちじ おきます。','（错误）具体时刻「七時」后漏了「に」。','七時に起きます。','しちじに おきます。','（正确）具体时刻后加「に」。'],
['「あります」和「います」怎么秒分？','东西、人、动物都表示“有/在”，动词却不一样。','物品、植物走「あります」门；人和动物走「います」门。别按中文“有”来猜。','物品あります，人动物います。','公園に犬があります。','こうえんに いぬがあります。','（错误）狗是动物，不能用「あります」。','公園に犬がいます。','こうえんに いぬがいます。','（正确）动物用「います」。'],
['「を」和「で」在动作里怎么分？','吃饭、学习、在家做事，地点和对象都挤在一起。','「を」指动作碰到的对象；「で」指出动作发生的地点或使用的工具。','を管对象，で管地点工具。','家を勉強します。','いえを べんきょうします。','（错误）动作发生地点不能用「を」标记。','家で勉強します。','いえで べんきょうします。','（正确）动作发生地点用「で」。'],
['「に」「へ」「で」都能跟地点，差在哪？','去学校、在学校学习、住在附近，地点助词总记混。','「に」常标目的地/存在点；「へ」强调方向；「で」标记动作发生的地点。','に到达，へ指向，で动作。','学校で行きます。','がっこうで いきます。','（错误）移动目的地不能用「で」标记。','学校に行きます。','がっこうに いきます。','（正确）到达地点用「に」，方向也可用「へ」。'],
['「ます」是现在还是未来？','明天去、每天去、刚刚去，为什么都能用ます？','ます形不只表示现在，也常说习惯和确定的将来安排；过去发生了才用ました。','习惯将来ます，过去ました。','昨日コーヒーを飲みます。','きのう コーヒーを のみます。','（错误）「昨日」是过去，不能搭配非过去式「飲みます」。','昨日コーヒーを飲みました。','きのう コーヒーを のみました。','（正确）过去发生用「飲みました」。'],
['「から」到底是“因为”还是“从”？','同一个から，怎么一会儿说原因，一会儿又说起点？','「から」的核心感觉是“从这里开始”。接地点/时间是起点；接完整原因句时是“因为”。','地点时间表起点，理由表原因。','九時で働きます。','くじで はたらきます。','（错误）表示开始时间时不能用「で」。','九時から働きます。','くじから はたらきます。','（正确）时间起点用「から」。'],
['数量词为什么要放在动词前？','三个苹果、两个人、五本书，数字后面的词总不一样。','日语数东西时先说数量；不同东西用不同计数小标签，像中文的个、只、本。','数量先说，量词跟物品走。','りんごを三人買いました。','りんごを さんにん かいました。','（错误）苹果的计数词不是「人」。','りんごを三つ買いました。','りんごを みっつ かいました。','（正确）苹果等一般物品可用「つ」。']
];
let current=Math.max(0,verbs.findIndex(v=>v.word==='行く')),filter='全部',query='',form='ます',sourcePage='home',sourceScroll=0,sourceExpandedLevels=['N5'],active=false,diagnosisStep=0;
const $=id=>document.getElementById(id);
function kind(v){if(v.word.endsWith('来る'))return 'カ変';if(v.word.endsWith('する'))return 'サ変';if(v.type==='一')return '五段';if(v.type==='二')return '一段';if(traps.includes(v.word))return '五段';return v.word.endsWith('る')?'一段':'五段';}
function filterKind(label){return label.startsWith('一类')?'五段':label.startsWith('二类')?'一段':label.startsWith('三类')?'特殊':'全部';}
function matchesVerb(v){const q=query.trim().toLowerCase();if(!q)return true;return v.word.toLowerCase().includes(q)||v.kana.toLowerCase().includes(q)||v.meaning.toLowerCase().includes(q);}
function poolIndices(){return verbs.map((v,i)=>i).filter(i=>(filter==='全部'||(filterKind(filter)==='特殊'?(kind(verbs[i])==='カ変'||kind(verbs[i])==='サ変'):kind(verbs[i])===filterKind(filter)))&&matchesVerb(verbs[i]));}
function soundCapsules(v){const last=[...v.kana].pop();const teams=[['う・つ・る','って / った',['う','つ','る']],['む・ぶ・ぬ','んで / んだ',['む','ぶ','ぬ']],['く','いて / いた',['く']],['ぐ','いで / いだ',['ぐ']],['す','して / した',['す']]];const activeTeam=v.word.endsWith('行く')?0:teams.findIndex(t=>t[2].includes(last));return '<div class="vw-sound-grid" aria-label="て形・た形音便">'+teams.map((t,i)=>'<span class="vw-sound-team'+(i===activeTeam?' active':'')+'">'+t[0]+'</span><span class="vw-sound-result'+(i===activeTeam?' active':'')+'">'+t[1]+'</span>').join('')+'</div>'+(v.word.endsWith('行く')?'<p class="vw-sound-note">「行く」是小例外：て/た是「って/った」。</p>':'')+(v.word==='ある'?'<p class="vw-sound-note">「ある」的否定直接说「ない」。</p>':'');}
function forms(v){
 const t=kind(v),w=v.word,k=v.kana;
 if(t==='カ変'||t==='サ変'){
  if(w==='来る')return {stem:'来',stems:{'ない':'こ'},masu:'きます',nai:'こない',ta:'きた',te:'きて',note:'来る是特殊双雄：ます用「き」，ない用「こ」，て/た用「き」。'};
  if(w.endsWith('来る'))return {stem:k.slice(0,-2)+'き',stems:{'ない':k.slice(0,-2)+'こ'},masu:k.slice(0,-2)+'きます',nai:k.slice(0,-2)+'こない',ta:k.slice(0,-2)+'きた',te:k.slice(0,-2)+'きて',note:'带「来る」的组合沿用特殊变化。'};
  return {stem:w.slice(0,-2)+'し',masu:w.slice(0,-2)+'します',nai:w.slice(0,-2)+'しない',ta:w.slice(0,-2)+'した',te:w.slice(0,-2)+'して',note:'する以及勉強する等组合，统一把する换成します／しない／した／して。'};
 }
 if(t==='一段'){let s=w.slice(0,-1);return {stem:s,masu:s+'ます',nai:s+'ない',ta:s+'た',te:s+'て',note:'把最后的「る」拿掉，再接上需要的尾巴。'};}
 let last=[...k].pop(),s=w.slice(0,-1),row={う:['い','わ'],く:['き','か'],ぐ:['ぎ','が'],す:['し','さ'],つ:['ち','た'],ぬ:['に','な'],ぶ:['び','ば'],む:['み','ま'],る:['り','ら']}[last];
 let te,ta,note='按最后一个假名换队：うつる→って/った；むぶぬ→んで/んだ；く→いて/いた；ぐ→いで/いだ；す→して/した。';
 if(w.endsWith('行く')){te=s+'って';ta=s+'った';note='「行く」是小例外：て/た不是「いて/いた」，而是「って/った」。';}
 else if(['う','つ','る'].includes(last)){te=s+'って';ta=s+'った';}
 else if(['む','ぶ','ぬ'].includes(last)){te=s+'んで';ta=s+'んだ';}
 else if(last==='く'){te=s+'いて';ta=s+'いた';}
 else if(last==='ぐ'){te=s+'いで';ta=s+'いだ';}
 else {te=s+'して';ta=s+'した';}
 if(w==='ある')return {stem:s,stems:{'ない':'な'},masu:s+row[0]+'ます',nai:'ない',te,ta,note:'「ある」的否定是特殊说法：不说「あらない」，直接说「ない」。其余变化按五段规矩。'};
 return {stem:s,masu:s+row[0]+'ます',nai:s+(last==='う'?'わ':row[1])+'ない',te,ta,note};
}
function say(t,b,immediate){if(immediate&&window.KotonohaAudio)return window.KotonohaAudio.playText(String(t),null,b);if(typeof window.speak==='function')return window.speak(t,b);else if(window.KotonohaAudio)return window.KotonohaAudio.playText(t,null,b);return false;}
function playPositiveCue(){if(window.KotonohaSfx)return window.KotonohaSfx.playAnswer(true);}
let diagnosisAnswers={},diagnosisResults={};
function resetDiagnosis(){diagnosisStep=0;diagnosisAnswers={};diagnosisResults={};}
function stepButton(key,label,step,enabled){
 const chosen=diagnosisAnswers[step]===key;
 const result=diagnosisResults[step];
 const stateClass=chosen?(result?'is-correct':'is-wrong'):'';
 return '<button type="button" data-answer="'+key+'" data-step="'+step+'" class="'+stateClass+'" '+(!enabled?'disabled aria-disabled="true"':'')+'>'+label+(chosen?(result?' ✓':' ✕'):'')+'</button>';
}
function renderVerb(){
 let v=verbs[current],t=kind(v),f=forms(v),out=form==='ます'?f.masu:form==='ない'?f.nai:form==='た'?f.ta:f.te,stem=(f.stems&&f.stems[form])||f.stem;
 const isSpecial=t==='カ変'||t==='サ変',endsRu=v.word.endsWith('る'),canStep2=diagnosisStep>=1&&!isSpecial,canStep3=diagnosisStep>=2&&endsRu&&!isSpecial;
 const wordChars=[...v.word],wordBeforeRu=endsRu?wordChars[wordChars.length-2]:'',kanaStem=endsRu?v.kana.slice(0,-1):v.kana,wordUsesKana=/[ぁ-んァ-ン]/.test(wordBeforeRu),wordPrefix=wordUsesKana?v.word.slice(0,-2):v.word.slice(0,-1),wordHighlight=wordUsesKana?wordBeforeRu:v.word.slice(0,-1),kanaHighlight=wordUsesKana?kanaStem.slice(-1):kanaStem;
 const thirdStep=endsRu&&!isSpecial?'<p>第 3 步：看「る」前面那个音！</p><div class="vw-highlight"><span class="vw-highlight-word">'+wordPrefix+'<b>'+wordHighlight+'</b><i>る</i></span><span class="vw-highlight-kana">'+(wordUsesKana?kanaStem.slice(0,-1):'')+'<b>'+kanaHighlight+'</b><i>る</i></span></div><small>红色标出「る」前面的部分：例如「帰る」看「帰／かえ」，「食べる」看「べ」。</small><div class="vw-actions">'+stepButton('ie','i 段 / e 段',3,canStep3)+stepButton('auo','a 段 / u 段 / o 段',3,canStep3)+'</div>'+(!canStep3?'<p class="vw-step-lock">🔒 请先正确完成第 1、2 步，再判断「る」前面的音。</p>':''):'<p class="vw-step-lock vw-step-note">当前动词不涉及「る」前假名判断，无需执行第 3 步</p>';
 const pool=poolIndices();$('vw-verb-list').innerHTML=pool.length?pool.map(i=>{const x=verbs[i];return '<button class="vw-pick '+(i===current?'active':'')+'" data-pick="'+i+'"><b>'+x.word+'</b><small>'+x.kana+' · '+x.meaning+'</small></button>';}).join(''):'<p class="vw-search-empty">没有找到这个动词，换个日语、假名或中文试试。</p>';
 $('vw-target').innerHTML='<div class="vw-target-main"><span class="vw-level">'+(t==='五段'?'一类（五段动词）・规矩型':t==='一段'?'二类（一段动词）・好拆型':t==='カ変'?'三类（不规则）・カ変':'三类（不规则）・サ変')+'</span><strong>'+v.word+'</strong><span>'+v.kana+'　｜　'+v.meaning+'</span><button class="secondary" data-say="'+v.word+'">朗读这个词</button></div>'+
 '<div class="vw-diagnosis"><h3>三步拆开看</h3>'+
 '<p>第 1 步：是不是特殊双雄？</p><div class="vw-actions">'+stepButton('special-yes','是，する／来る',1,true)+stepButton('special-no','不是',1,true)+'</div>'+
 (isSpecial?'<p class="vw-step-lock">✓ 这是特殊双雄，分类已提前锁定为三类（不规则）；第 2、3 步无需判断。</p>':'')+
 '<p>第 2 步：尾巴是不是「る」？</p><div class="vw-actions">'+stepButton('ru-yes','是，最后是る',2,canStep2)+stepButton('ru-no','不是る结尾',2,canStep2)+'</div>'+
 (!canStep2&&!isSpecial?'<p class="vw-step-lock">🔒 请先正确完成第 1 步，再解锁这里。</p>':'')+
 thirdStep+
 '<p id="vw-feedback" class="vw-feedback" aria-live="polite">按 1 → 2 → 3 的顺序点选。答错可以重新选择。</p></div>'+
 '<div class="vw-build"><h3>乐高拼装台</h3><div class="vw-tabs"><button data-form="ます" class="'+(form==='ます'?'active':'')+'">礼貌体</button><button data-form="ない" class="'+(form==='ない'?'active':'')+'">否定体</button><button data-form="た" class="'+(form==='た'?'active':'')+'">过去式</button><button data-form="て" class="'+(form==='て'?'active':'')+'">请求 / 连接</button></div>'+(t==='五段'?soundCapsules(v):'<p class="vw-rule">'+f.note+'</p>')+'<div class="vw-bricks"><span class="vw-core">'+f.stem+'</span><span>＋</span><span class="vw-ending">'+out.slice(f.stem.length)+'</span></div><strong class="vw-result">'+out+'</strong><button class="btn" data-say="'+out+'">朗读变形结果</button></div>'+
 (traps.includes(v.word)?'<div class="vw-trap"><b>⚠️ 小心伪二类（一段动词）陷阱</b><p>它虽然是「る」结尾，但它属于一类（五段动词），不能只看词尾一刀切，要整词记住。礼貌形是「'+f.masu+'」。</p></div>':'');
}
function answer(key){
 const step=key.startsWith('special-')?1:key.startsWith('ru-')?2:3;
 if(step===2&&diagnosisStep<1){showFeedback('先正确完成第 1 步：排除する／来る。',false);return;}
 if(step===3&&(diagnosisStep<2||!verbs[current].word.endsWith('る'))){showFeedback('第 3 步尚未解锁：先完成前两步，并确认动词以「る」结尾。',false);return;}
 const v=verbs[current],t=kind(v),before=[...v.kana].slice(-2,-1)[0]||'';
 const ie=/[いえきぎしじちぢにひびぴみりけげせぜてでねへべぺめれ]/.test(before);
 let ok=false,msg='';
 if(step===1){
  diagnosisStep=0;delete diagnosisAnswers[2];delete diagnosisAnswers[3];delete diagnosisResults[2];delete diagnosisResults[3];
  ok=((t==='カ変'||t==='サ変'))===(key==='special-yes');
  if(ok){diagnosisStep=1;diagnosisAnswers={1:key};diagnosisResults={1:true};}
  else{diagnosisAnswers[1]=key;diagnosisResults[1]=false;msg=(t==='カ変'||t==='サ変')?'这是する／来る特殊动词，请选择「是」。':'它不是する／来る，请选择「不是」。';}
  if(ok)msg=(t==='カ変'||t==='サ変')?'答对了！这是「'+t+'」动词，直接归三类（不规则）。':'答对！不是特殊动词，继续看尾巴。';
 }else if(step===2){
  diagnosisStep=1;delete diagnosisAnswers[3];delete diagnosisResults[3];
  ok=(v.word.endsWith('る'))===(key==='ru-yes')&&t!=='カ変'&&t!=='サ変';
  diagnosisAnswers[2]=key;diagnosisResults[2]=ok;
  if(ok){diagnosisStep=key==='ru-yes'?2:3;diagnosisAnswers[3]=undefined;diagnosisResults[3]=undefined;}
  msg=ok?(key==='ru-yes'?'对，最后是る，再看前面那个音。':'答对！不是る结尾，直接锁定一类（五段动词）。'):'再看词尾：最后一个假名是不是「る」？';
 }else{
  const expected=ie?'ie':'auo';ok=key===expected;
  diagnosisAnswers[3]=key;diagnosisResults[3]=ok;
  if(ok)diagnosisStep=4;
  msg=traps.includes(v.word)?(ok?'音段判断正确！但「'+v.word+'」是伪二类例外，最终仍属于一类（五段动词）。':'看清红色假名对应的音段，再选一次。记住它是伪二类（一段动词）例外。'):ok?(key==='ie'?'漂亮！这是 i/e 段，常规情况归二类（一段动词）。':'正确！这是 a/u/o 段，归一类（五段动词）。'):'看清「る」前面的假名，再选一次。';
 }
 if(ok){if(diagnosisStep>=3&&window.KotonohaSfx)window.KotonohaSfx.playPraise();else playPositiveCue();}else if(window.KotonohaSfx)window.KotonohaSfx.playAnswer(false);
 if(diagnosisStep===4)msg+=' 三步诊断完成！';
 renderVerb();
 showFeedback((ok?'✓ ':'再想想：')+msg,ok);
}
function showFeedback(message,good){
 const el=$('vw-feedback');if(!el)return;
 el.textContent=message;el.className='vw-feedback '+(good?'good':'bad');
}
function renderTips(){
 $('vw-tips-list').innerHTML=tips.map((t,i)=>'<article class="vw-tip '+(i===0?'is-open':'')+'" data-tip-card><button type="button" class="vw-tip-heading" aria-expanded="'+(i===0?'true':'false')+'"><span>第 '+(i+1)+' 课</span><b>'+t[0]+'</b><i class="vw-tip-arrow" aria-hidden="true"></i></button><div class="vw-tip-body" style="display:'+(i===0?'block':'none')+'"><div class="vw-tip-section"><b>卡壳现场</b><p>'+t[1]+'</p></div><div class="vw-tip-section"><b>大白话破局</b><p>'+t[2]+'</p></div><div class="vw-tip-section"><b>一秒口诀</b><p class="vw-rule">'+t[3]+'</p></div><div class="vw-tip-section"><b>错误 vs 正确对比例句</b><div class="vw-example"><b class="vw-example-label wrong">错误示例</b><strong>'+t[4]+'</strong><small>'+t[5]+'</small><span>'+t[6]+'</span><button class="secondary" data-say="'+t[4]+'">朗读</button></div><div class="vw-example"><b class="vw-example-label correct">正确示例</b><strong>'+t[7]+'</strong><small>'+t[8]+'</small><span>'+t[9]+'</span><button class="secondary" data-say="'+t[7]+'">朗读</button></div></div></div></article>').join('');
}
function open(id){
 if(active)return;
 if(id==='vw-workbench'){resetDiagnosis();renderVerb();}let visible=[...document.querySelectorAll('main > section')].find(x=>!x.classList.contains('hide')&&!x.id.startsWith('vw-'));
 sourcePage=visible?visible.id:'home';sourceScroll=window.scrollY;sourceExpandedLevels=['N5','N4','N3'].filter(level=>{let list=$(level==='N5'?'n5LessonList':level.toLowerCase()+'LessonList');return list&&!list.classList.contains('hide');});
 if(typeof window.go==='function')window.go('home');
 document.querySelectorAll('main > section').forEach(x=>x.classList.add('hide'));
 $(id).classList.remove('hide');active=true;document.querySelector('.tabs').classList.add('vw-nav-hidden');document.querySelectorAll('.vw-back').forEach(button=>button.textContent=sourcePage==='home'?'← 返回首页':'← 返回课程');window.scrollTo(0,0);
}
function back(){if(!active)return;active=false;document.querySelector('.tabs').classList.remove('vw-nav-hidden');if(typeof window.go==='function')window.go(sourcePage);if(sourcePage==='courses'){['N5','N4','N3'].forEach(level=>{let list=$(level==='N5'?'n5LessonList':level.toLowerCase()+'LessonList'),trigger=$(level.toLowerCase()+'LevelTrigger');if(list){let open=sourceExpandedLevels.includes(level);list.classList.toggle('hide',!open);if(trigger)trigger.setAttribute('aria-expanded',String(open));}});}window.scrollTo(0,sourceScroll);}
function mount(){
 let home=$('home'),courses=$('courses'),main=document.querySelector('main');if(!home||!courses||!main)return;
 function entries(){let e=document.createElement('div');e.className='vw-entry-grid';e.innerHTML='<button class="vw-entry vw-entry-tool" data-open="vw-workbench"><span>🔧 动词拆解工作台</span><small>N5・N4 动词全收录（'+verbs.length+' 个），三步判断类别，顺手掌握变形</small></button><button class="vw-entry vw-entry-tips" data-open="vw-tips"><span>💡 自学防懵锦囊</span><small>前十课常见难点，用大白话一次讲清</small></button>';return e;}
 home.insertBefore(entries(),home.firstChild);courses.insertBefore(entries(),courses.firstChild);
 let work=document.createElement('section');work.id='vw-workbench';work.className='page hide';work.innerHTML='<button class="secondary vw-back" data-back>← 返回首页</button><h2 class="section">🔧 动词拆解工作台</h2><p class="sub">N5・N4 动词全部在这里（共 '+verbs.length+' 个：一类（五段动词） '+verbs.filter(v=>kind(v)==='五段').length+' · 二类（一段动词） '+verbs.filter(v=>kind(v)==='一段').length+' · 三类（不规则） '+verbs.filter(v=>kind(v)==='サ変'||kind(v)==='カ変').length+'）。跟着三步走，再把词尾像积木一样换掉。</p><div class="vw-panel"><input id="vw-search" class="field vw-search" type="search" placeholder="搜索动词：日语 / 假名 / 中文" autocomplete="off"><div class="vw-toolbar"><select id="vw-filter" class="field"><option>全部</option><option>一类（五段动词）</option><option>二类（一段动词）</option><option>三类（不规则）</option></select><button class="btn" id="vw-random">随机换一个</button></div><div id="vw-verb-list" class="vw-verb-list"></div></div><div id="vw-target"></div>';
 let tip=document.createElement('section');tip.id='vw-tips';tip.className='page hide';tip.innerHTML='<button class="secondary vw-back" data-back>← 返回首页</button><h2 class="section">💡 自学防懵锦囊</h2><p class="sub">每课一个最容易卡住的点。打开卡片就能看懂。</p><div class="vw-tip-filter"><button class="active" data-tip-filter="全部">全部</button>'+tips.map((x,i)=>'<button data-tip-filter="'+(i+1)+'">第'+(i+1)+'课</button>').join('')+'</div><div id="vw-tips-list"></div>';
 main.append(work,tip);renderVerb();renderTips();
}
document.addEventListener('click',e=>{
 let x=e.target.closest('[data-open]');if(x){open(x.dataset.open);return;}
 if(e.target.closest('[data-back]')){back();return;}
 x=e.target.closest('[data-pick]');if(x){current=Number(x.dataset.pick);resetDiagnosis();renderVerb();return;}
 x=e.target.closest('[data-answer]');if(x){answer(x.dataset.answer);return;}
 x=e.target.closest('[data-form]');if(x){form=x.dataset.form;if(window.KotonohaSfx)window.KotonohaSfx.playTap();renderVerb();return;}
 x=e.target.closest('[data-say]');if(x){say(x.dataset.say,x);return;}
 if(e.target.closest('#vw-random')){let pool=poolIndices();if(!pool.length)return;current=pool[Math.floor(Math.random()*pool.length)];resetDiagnosis();renderVerb();return;}
 x=e.target.closest('.vw-tip-heading');if(x){const card=x.closest('.vw-tip'),opened=!card.classList.contains('is-open');card.classList.toggle('is-open',opened);card.querySelector('.vw-tip-body').style.display=opened?'block':'none';x.setAttribute('aria-expanded',String(opened));return;}
 x=e.target.closest('[data-tip-filter]');if(x){document.querySelectorAll('[data-tip-filter]').forEach(b=>b.classList.toggle('active',b===x));document.querySelectorAll('.vw-tip').forEach((d,i)=>{const show=x.dataset.tipFilter==='全部'||String(i+1)===x.dataset.tipFilter;d.classList.toggle('hide',!show);if(show&&x.dataset.tipFilter!=='全部'){d.classList.add('is-open');d.querySelector('.vw-tip-body').style.display='block';d.querySelector('.vw-tip-heading').setAttribute('aria-expanded','true');}});}
});
document.addEventListener('change',e=>{if(e.target.id==='vw-filter'){filter=e.target.value;let pool=poolIndices();if(pool.length&&!pool.includes(current)){current=pool[0];resetDiagnosis();}renderVerb();}});
document.addEventListener('input',e=>{if(e.target.id==='vw-search'){query=e.target.value;const pool=poolIndices();const list=$('vw-verb-list');if(list){const v=verbs[current];list.innerHTML=pool.length?pool.map(i=>{const x=verbs[i];return '<button class="vw-pick '+(i===current?'active':'')+'" data-pick="'+i+'"><b>'+x.word+'</b><small>'+x.kana+' · '+x.meaning+'</small></button>';}).join(''):'<p class="vw-search-empty">没有找到这个动词，换个日语、假名或中文试试。</p>';}}});
mount();window.KotonohaVerbWorkbench={verbs,tips,kind,forms,say,playPositiveCue};
})();