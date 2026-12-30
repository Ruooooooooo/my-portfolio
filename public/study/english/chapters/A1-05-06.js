"use strict";
readerChapters['A1-05']={
 open:()=>`<p class="leadline">图书馆侧门的布告栏上贴着一张摄影展海报。金毛举着两张票，同一个时间说了三遍，每遍都不一样。</p><p>先是四点，接着成了四点半；地点从图书馆正门挪到了侧门。你掏笔，把最后定下的那一遍记在票根背面。</p><p>读完后，写出你们最后定的是几点、在哪个门。</p>`,
 read:({hear,pick})=>`<p><i>Can we meet at four?</i> 提议；对方说 <i>My class ends at four.</i> 四点才下课。<i>How about half past four?</i> 不抱怨，直接给一个新的钟点。</p>
 <p>${hear('half past four','听 half past')}　${hear('How about','听提议的开头')}</p>
 <h2>海报上两行时间</h2><blockquote lang="en">PHOTO NIGHT　·　Sat, 12 October<br>Doors open　2:30　·　Film starts　3:00<br>Library Hall　·　Side door only</blockquote>
 ${pick('poster','你 2:40 到场，应该怎么描述？',['已经开门，电影还没开始，从侧门进','正门还没开，要等到 3:00','电影已经开始，轻点进去'],'Doors open 2:30 是开门入场，Film starts 3:00 才是开场。海报只留了 side door，正门进不去。')}
 <p>钟点前面用 at：at four, at half past four。星期和具体某一天用 on：on Saturday, on 12 October。月份和季节用 in：in October, in autumn。三样一起说，顺序是 at four on Saturday。</p>
 ${fold('past 是过了，to 是还差','<p>half past four = 4:30，钟面过了半点。a quarter past four = 4:15。a quarter to five = 4:45，离五点还差一刻。to 后面写的是“还没到的那个钟点”，不是 4:45 里的 4。</p>')}
 ${fold('日期写成 12/10 为什么危险','<p>英式按日/月读：12/10 是十月十二日；美式按月/日读：12/10 是十二月十日。写月份单词最稳：12 October 或 October 12 都只有一种读法。海报上的 Sat, 12 October 是英式顺序。</p>')}`,
 intro:'布告栏下面的录音机在放一段改约的电话。时间被改了两次，先记住最后落到哪个钟点，再想地点。',
 voice:'打电话预约的同学 · 三句。第二句否掉了正门。',
 zh:'我们五点三刻见吧。不在正门。我在侧门等。',
 sound:'Let’s meet at a quarter to six. / Not at the front. / I’ll wait by the side door. a quarter to six 是五点四十五，差一刻到六点。I’ll 只有一拍，wait 和 by 连得快，/weɪtbaɪ/。side door 是侧门。',
 dictate:({fill})=>`<p>把最后约好的时间、地点记下来。</p><p lang="en"><b>TIME</b> ____　　<b>PLACE</b> ____</p>${fill('time','a quarter to six','写英文时间，四个词','离六点还差一刻')}${fill('place','side door','两个词，不是正门','侧边的门')}`,
 listen:({hear,pick,note,mic})=>`<h2>又改了一次</h2><p>约好之后，对方忽然想起中午有会，电话又打来了。</p>${hear("Let's meet at five. Oh, I have a meeting at five. A quarter to six, then.",'听第二次改约')}${pick('final','最后定在几点？',['五点三刻','五点整','五点一刻'],'五点的提议被自己的 meeting 否掉了。A quarter to six 才是最后落定的时间。')}
 <p>把最后的时间、地点和一句新的提议说给同伴听，再请他跟一句确认。</p>${mic()}${note('confirm','一句约定，一句确认。')}${fold('核对','<p>Let’s meet at a quarter to six by the side door. / So, a quarter to six at the side door, right? 对方若没空，就换一天再问：How about Sunday? 而不是只回 Not on Thursday.</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">海报印错了两个词，金毛拿红笔在旁边改。你得把正确的拼法念给它。</p>
 <p>“半点”里的 l 不出声，眼睛却看得到它。</p>${fill('half','half','写出完整的词：ha__（一半）','l 不发音，但一定要写')}
 <p>“一刻钟”以 qua 开头。</p>${fill('quarter','quarter','写出完整的词：quar___（一刻钟）','以 ter 收尾')}
 <p>十月，第一个字母大写。</p>${fill('october','October','写出月份：____（十月）','o-c-t-o-b-e-r，首字母大写')}
 ${pick('date','哪一张邀请不含糊？',['Sat, 12 October','Sat, 12/10','Sat, 10/12'],'数字式在同一天能被英式读成十月十二日、被美式读成十二月十日。月份写单词，顺序就定住了。')}
 ${fold('星期名字的首字母','<p>Saturday, Sunday 是星期，首字母永远大写；on Saturday 里的 on 不用大写。缩写 Sat 在卡片上常见，正式写信用全称。</p>')}`,
 talk:({model,hear,mic})=>`<h2>一个时间，两种说法</h2>${model('Can we meet at four?','我们四点见好吗？')}${model('How about half past four?','四点半怎么样？')}
 <p>把数字时间换成说法：4:30 = half past four 或 four thirty；4:45 = a quarter to five 或 four forty-five。把上面两行藏起来，录三组：提一个时间，对方说不行，你换个时间再问。</p>${mic()}
 <p>确认时把地点一并带上：<i>So, half past four at the side door?</i> 别只重复一个时间就转身。</p>`,
 follow:({hear,note,mic})=>fold('对方翻着日程本，皱起眉',`${hear('Thursday doesn’t work for me. How about Friday?','听对方改期')}<p>周五你下午有课，到四点半才结束。给一个你确实能到的时间，别只说 Sorry。</p>${mic()}${note('friday','说明哪一段不行，再提新时间。')}${fold('核对','<p>Friday works, but not before four thirty. How about half past four? 或者说 I have a class until four thirty. Can we meet at five? 先讲清障碍，对方才好接。</p>')}`),
 write:()=>`<h2>写一张日历邀请</h2><p>下周六摄影社放短片。给朋友写一张小邀请：活动名、星期和日期（月份写单词）、开门时间和开场时间、在哪等。最后问一句能不能来。</p>`,placeholder:'… · Sat, … October\nDoors open … · Film starts …\nCan we meet …',
 edit:({card})=>`<blockquote lang="en">Photo Night　·　Sat, 8 November<br>Doors open 6:30　·　Film starts 7:00<br>Room 204, side door</blockquote>`+card('Can we meet at the side door at half past six on Saturday, 8 November?','我们十一月八日星期六六点半在侧门见好吗？','日期和时间分开写清：星期、日、月份用 on；钟点用 at。两个 at 各管各的，别把 on Saturday 写成 in Saturday。'),
 translate:()=>`<p>“我们……好吗”用 <b>Can we meet…?</b>。地点放前面还是后面都行：<i>at the library at half past five</i>。两个 at 分别管图书馆和钟点，地点也可以挪到句尾。</p><p><s>Can we meet in the library in half past five?</s> 图书馆是具体地点，用 at；钟点也用 at；“五点半”要用 half past five，不是 five past half。</p>`,
 extra:({extension})=>extension('海报上写的是下午两点半开门、三点正式开始，请提前十分钟到场，并从侧门入场。','<p>The poster says the doors open at 2:30 and the event starts at 3:00. Please arrive ten minutes early and come in through the side door.</p><p>“写明”用 says，海报写着什么就用一般现在时；“从侧门入场”用 through 表示穿过门口进入，into 只强调进到里面。提前十分钟是 ten minutes early，不是 before ten minutes。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换成约看展</h2><p>下周的展览换了日期。朋友发来语音，把时间又挪了一次。</p>${hear("Let's go on Sunday the fifth. The doors open at ten, and the talk starts at half past ten.",'听新的约定')}
 <p>听清三个信息：星期几、开门时间、讲座时间。</p>
 ${pick('when','想听讲座，最晚几点到？',['十点半以前，十点开门就能进','十点整，晚了就进不去','十一点整'],'The doors open at ten 是入场时间；The talk starts at half past ten 把讲座定在十点半。十点去能从从容容坐好。')}
 ${fill('date','Sunday the fifth','写下日期，三个词','星期 + the + 序数词')}
 <p>把最后的消息说给同伴听，让他也能准时碰面：日期、几点、在哪儿。录下你的确认。</p>${mic()}${note('plan','一句约定 + 一句确认。')}${fold('核对','<p>Let’s go on Sunday the fifth. The doors open at ten, and the talk starts at half past ten. / So, Sunday the fifth at ten, right? 序数词 fifth 别漏了 th；日期前的 the 口语里也读得轻。</p>')}`,
 tomorrow:({fill})=>`<p>把 5:45 写成英文说法。</p>${fill('next','a quarter to six','写英文时间，四个词','to 表示“还差”')}${fold('核对','<p>a quarter to six。写成 a quarter to five 就成了四点四十五。用 past 也行：five forty-five。</p>')}`
};

readerChapters['A1-06']={
 open:()=>`<p class="leadline">早餐店柜台后贴着一张新价目。水豚一只手擦杯子，一只手在收银机上按。</p><p>你只要一杯咖啡。它问要不要加吐司，报价变了两次；打包带走时，小票上还多出一行。</p><p>读完后，替它把多算的那一行找出来。</p>`,
 read:({hear,pick})=>`<p><i>How much is a cup of coffee?</i> 问一样东西用 is；<i>How much are two cups of tea?</i> 问两样就得用 are。coffee 本身不好数，却可以论杯：a cup of coffee。</p>
 <p>${hear('How much is a cup of coffee?','听问价')}　${hear('Just the coffee, please.','听只点什么')}</p>
 <h2>价目与小票</h2><blockquote lang="en">Coffee £2.00　·　Toast £1.50　·　Water £1.80</blockquote><blockquote lang="en">Receipt: Coffee ×1<br>Toast ×1<br>Water ×1<br>Total £5.30</blockquote>
 ${pick('receipt','你只点了咖啡和吐司。这张小票哪里不对？',['多算了一瓶 Water，应收 £3.50','没收错，合计就是 £5.30','Toast 算贵了，应是 £1.80'],'Coffee £2.00 + Toast £1.50 = £3.50。Receipt 上多出一行没点的 Water，合计才涨到 £5.30；£1.80 是水的价。')}
 <p><i>Coffee and toast together are three.</i> together 把两样合成一份价：三英镑。听着便宜，但你说的是 <i>Just the coffee</i>，它只该收两英镑。打包带走是 to go（英式也说 take away）。</p>
 ${fold('钱怎么念','<p>£2.50 读 two pounds fifty，也读 two pounds and fifty pence。£1.80 读 one pound eighty。金额到便士就加 pence，口语常省掉最后这个词。写 £2 时数字前放 £，别写 2£。</p>')}
 ${fold('可数、不可数和 some','<p>coffee、tea、water 不可数，要数就用 cup、glass、bottle：a cup of tea, two bottles of water。toast 也常算不可数：some toast。some 用在肯定句和客气的问句里：Would you like some toast?</p>')}`,
 intro:'柜台后的录音机录下了点单、报价和找零。先听三段钱数：两个单价，一个总价。',
 voice:'收银的水豚 · 三句，最后一句只报总价。',
 zh:'一个面包卷两镑。茶一镑。面包卷加茶一共两镑五十。',
 sound:'A roll is two pounds. / Tea is one pound. / A roll and tea together are two pounds fifty. pounds 后面的 s 要读出来。two pounds fifty 中间没有 and 也听得懂，后面省略了 pence。together 一到，说的就是合价。',
 dictate:({fill})=>`<p>只记套餐的总价。</p>${fill('deal','two pounds fifty','写套餐一共多少钱，三个词','together 后面那句')}${fold('核对','<p>two pounds fifty。单买一个 roll 是 two pounds，加茶变成 two pounds fifty，茶并没有按 single 价收。别把 one pound 当成套餐价。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>找零的时候</h2><p>坐你旁边的同学点完，把一张五镑的钱递过去。听收银怎么报数。</p>${hear("That's three pounds fifty. Out of five pounds. Here's your change: one pound fifty.",'听收银报数')}${pick('change','找零是多少？',['£1.50','£3.50','£5.00'],'总价 three pounds fifty，付了 five pounds，找回一张一镑五。')}
 <p>把同学的点单和找零转述给刚进门的朋友：一共多少钱、找回多少、还差什么。</p>${mic()}${note('till','总价 / 付了多少 / 找回多少')}${fold('核对','<p>It’s three pounds fifty. He paid with five pounds and got one pound fifty back. 总价用 It’s，找零用 got ... back。若只报数字不说单位，朋友会以为是八十七。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">水豚在写明天的小黑板价目，几个食品名拿不准。</p>
 <p>吐司，中间两个元音挨着。</p>${hear('toast','听第一个词')}${fill('toast','toast','写出完整的词：t__st（吐司）','中间是 oa')}
 <p>咖啡，重音在前，两个字母都要双写。</p>${hear('coffee','听第二个词')}${fill('coffee','coffee','写出完整的词：co__ee（咖啡）','两个 f、两个 e')}
 <p>“英镑”的复数，单数后面加一个字母。</p>${fill('pound','pounds','写出复数：____（英镑）','以 s 收尾')}
 ${pick('price','哪一项读作 two pounds fifty？',['£2.50','£2.15','£2.05'],'£2.50 是两镑五十便士。£2.05 会把 fifty 听成 fifteen 的毛病暴露出来。')}
 ${fold('小票上的 ×1','<p>Receipt: Coffee ×1 读作 one coffee 或 one cup of coffee，× 读 times。写订单时别抄 ×，写 1 coffee 或 two teas 都行。</p>')}`,
 talk:({model,hear,mic})=>`<h2>点单最短的三段</h2><p>要什么，加一句；怎么带走，再一句。</p>${model('Just the coffee, please.','只要咖啡，谢谢。')}${model('To go, please.','带走，谢谢。')}
 <p>水豚会问你大小和冷热，临时给一个偏好。把两行藏起来，完成一轮点单：一杯大号热咖啡，带走，不加糖。</p>${mic()}
 ${fold('a 和 some 在单子上','<p>单点一份用 a：a coffee, a toast（口语里 a toast 也指一份吐司）。说“一些”用 some：some water, some bread。要两样就都数出来：two coffees and a toast。</p>')}`,
 follow:({hear,note,mic})=>fold('水豚把杯子放下，又抬眼',`${hear('Small or large?','听它问')}<p>还有一句：要不要加一份吐司。你的回答里带上大小和要不要吐司。</p>${mic()}${note('order','两句。')}${fold('核对','<p>Large, please. And yes, one toast, please. 或 No toast, thanks. 大小和吐司分开答；只回一个 Yes 它不知道你在同意哪一样。</p>')}`),
 write:()=>`<h2>写一张订单</h2><p>替坐在窗边的三位朋友写一张点单条：三杯饮品里有一杯要小号，两份吃的，其中一份堂食、一杯带走。数目用英文写出来，别用数字。</p>`,placeholder:'Two …, one …\n… to go\n… toast, please.',
 edit:({card})=>`<blockquote lang="en">Two large coffees, one small tea and two toast.<br>One coffee to go, please.</blockquote>`+card('Two large coffees, one small tea and two toast, please. One of the coffees is to go.','两杯大号咖啡、一杯小号茶、两份吐司。其中一杯咖啡带走。','数目都在名词前面，复数别漏 s。三杯饮品混在一起时补一句 one of the … is …，店员才知道哪一杯要打包。'),
 translate:()=>`<p>“两杯茶”的核心词是 cups，问价就把 are 放到 How much 后面：<b>How much are two cups of tea?</b> 也可以写 How much is it for two cups of tea?</p><p><s>How much is two cups of tea?</s> two cups 是复数，问句的动词跟着变 are。写 two cup of tea 则少了量词后面的 s。</p>`,
 extra:({extension})=>extension('因为自带杯可以减一元钱，水豚在收银台旁贴了一张提示，请大家把杯子放在秤旁边。','<p>Because bringing your own cup saves one yuan, the capybara put up a notice by the till reminding customers to put their cups next to the scale.</p><p>“省钱”用 saves，不用 cuts money；“把杯子放在秤旁边”是 remind sb to do 的结构。写成 remind customers put 少了 to；秤是 scale，别和 size 混。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换成买水果</h2><p>早餐店旁边是周末水果摊。摊主正在给前一位顾客报价。</p>${hear("Bananas are one pound eighty a kilo. These three are two pounds ten. Do you want a bag? Bags are ten pence.",'听水果摊报价')}
 ${pick('total','带一个袋子，一共多少钱？',['£2.20','£2.10','£3.90'],'三根香蕉 two pounds ten，袋子 ten pence，合起来 two pounds twenty。a kilo 是每公斤的单价，不是这三根的价。')}
 ${fill('banana','two pounds ten','三根香蕉多少钱？只写价格，三个词','These three are 后面那个价')}
 <p>现在换你买。问清一斤多少钱，说要四个，再问带袋子要不要钱。录下你的问价。</p>${mic()}${note('fruit','问价 / 数量 / 袋子')}${fold('核对','<p>How much are these apples a kilo? Can I have four, please? Is a bag extra? 香蕉摊说 a kilo 是每公斤。换到苹果摊，价格和数量也跟着换；四根香蕉不要把 three 搬过去。</p>')}`,
 tomorrow:({fill})=>`<p>把“两杯茶多少钱”写成英文问句。就是前面汉译英那一句。</p>${fill('next','How much are two cups of tea?','写完整问句','动词用 are')}${fold('核对','<p>How much are two cups of tea? 量词 cups 是复数，问价用 are；问一杯才用 is。</p>')}`
};
