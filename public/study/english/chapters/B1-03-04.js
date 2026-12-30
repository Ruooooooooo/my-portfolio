"use strict";
readerChapters['B1-03']={
 open:()=>`<p class="leadline">电台播音间里，伯恩山犬对着稿子念一则交通消息。窗外正下着雨，它每念到“预计”“如果”，都要停半拍确认用词。</p><p>稿子只有五行，可有两处听起来像已经定了，其实还没。听众正等着知道明天该怎么走。</p><p>读完后，把“确定会发生的”“预计的”和“要等条件才公布的”分三栏记下来。</p>`,
 read:({hear,pick})=>`<p><i>The footbridge will close on Monday while crews replace the wooden steps.</i> will close 是已公布的安排；<i>Work is expected to take three days.</i> is expected to 是预估，不是承诺；<i>If it rains heavily, the council will announce a new opening date.</i> 开放日期取决于下不下大雨。</p>
 <p>${hear('is expected to','听“预计”')}　${hear('If it rains heavily','听条件')}</p>
 <h2>标题与正文</h2><blockquote lang="en">HEADLINE　Station footbridge closed for repairs<br>BODY　The footbridge beside the station will close on Monday while crews replace the wooden steps. Work is expected to take three days. The station itself will stay open. Passengers arriving from the market should use the river entrance and allow an extra ten minutes. If it rains heavily, the council will announce a new opening date on local radio.</blockquote>
 ${pick('headline','标题“Station footbridge closed for repairs”漏掉了正文里的哪些限制？',['关的只是桥，不是车站；三天只是预计；大雨还会改日期','什么也没漏，标题和正文一样','只漏了修桥的工人名字'],'正文特意说 The station itself will stay open、is expected to、If it rains heavily… 标题为了短，把这三层都省了。')}
 <p>读新闻先分清三样：<b>已确定</b>（will close, will stay open）、<b>预计</b>（is expected to）、<b>有条件</b>（If it rains…）。把这三种语气混在一起，就会把“预计三天”说成“一定三天”。</p>
 ${fold('新闻里常见的被动','<p>不知道谁做或不必说谁做时，常用 be + 过去分词：Work is expected to take… / A new date will be announced. 想补出做事的人，用 by：The road will be repaired by crews from the town. 被动不是越高级越好，主语不明确时它最省事。</p>')}
 ${fold('if 引出的条件什么时候用将来','<p>if 说的条件，从句里用一般现在时表将来：If it rains heavily, the council will announce… 别写 If it will rain。主句才用 will / can / may：will announce, can walk。</p>')}`,
 intro:'电台里在播一条活动变动。先记发生了什么、谁受影响，第二遍再抓数字和不变的部分。',
 voice:'电台播报 · 三句。先说改到哪儿，再说哪里没变，最后说票怎么办。',
 zh:'音乐会因为天气改到室内。开始时间不变。室外演出的票仍然有效，不需要换票。',
 sound:'The concert has moved indoors because of the weather. / The start time is unchanged. / Tickets for the outdoor show are still valid, and no exchange is necessary. has moved indoors 是唯一的变化。unchanged、still valid、no exchange is necessary 连着三句都在说“没变”，别听漏。',
 dictate:({fill})=>`<p>按播报填两处。</p>${fill('moved','indoors','演出改到了哪儿？只写一个词','has moved …')}${fill('time','unchanged','开始时间怎么样？只写一个词','The start time is …')}${fold('核对','<p>indoors / unchanged。唯一变了的是地点；时间没变，票也不用换。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>两个时间，哪个是发生，哪个是结束</h2><p>又一条新播报，里面有两个钟点。</p>${hear('The station will close at ten tonight for cleaning and reopen at five tomorrow morning.', '听新播报')}${pick('times','这两个时间分别是什么？',['今晚十点关闭，明早五点重开','今晚五点关闭，明早十点重开','两个都是关闭时间'],'close at ten tonight 是发生时间；reopen at five tomorrow morning 是重开时间。')}
 <p>你是站务人员。给明早要坐车的同学留一条语音：什么时候关、什么时候开、期间怎么办。</p>${mic()}${note('notice','三句。')}${fold('核对','<p>The station closes at ten tonight for cleaning and reopens at five tomorrow morning. If you need to travel early, use the bus. 把两个时间放对位置，再加一句对听众有用的提醒。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">伯恩山犬在写稿，几个词请你核对。</p>
 <p>“桥”，五个字母。</p>${fill('bridge','bridge','写出单词：____（桥）','b-r-i-d-g-e')}
 <p>“预计”，expect + ed。</p>${fill('expected','expected','写出单词：____（预计）','expect 加 ed')}
 <p>“入口”，enter 变来的名词。</p>${fill('entrance','entrance','写出单词：____（入口）','entrance')}
 ${pick('passive','哪一句是“预计需要三天”？',['Work is expected to take three days.','Work expects to take three days.','Work is expecting three days.'],'工作是被人预计的，用被动 is expected to；expect 的主语通常是人。')}
 ${pick('if','哪一句对？',['If it rains, the date will change.','If it will rain, the date will change.','If it rains, the date changes will.'],'if 从句用一般现在时表将来，主句用 will；will 后面跟原形 change。')}`,
 talk:({model,hear,mic})=>`<h2>两三句，告诉受影响的人怎么办</h2>${model('Work is expected to take three days.', '预计用时三天。')}${model('The road will reopen once the repairs are complete.', '修好以后，这条路就会重新开放。')}
 <p>把两行藏起来。替这则新闻给同学录一段提醒：什么从周一起关、车站还开不开、从市场来该走哪个入口、要多留多久。</p>${mic()}
 <p>${hear('Is the station closed too?','对方问')} 用 The station itself will stay open. 回答；注意 itself 指的是“车站本身”。</p>`,
 follow:({hear,note,mic})=>fold('同伴把旧消息当成了新消息',`${hear('The bridge is closed all week, right?','听同伴问')}<p>他记得的是上周的旧通知。指着这则报道说清两件事：关闭从哪天开始，工期是确定还是预计。</p>${mic()}${note('correct','两句纠正。')}${fold('核对','<p>No, that was last week’s notice. This report says it closes on Monday, and the repairs are expected to take three days — not a week. 先否认旧消息，再引原文的时间词（on Monday, is expected to）。</p>')}`),
 write:()=>`<h2>把新闻改写成出行提醒</h2><p>把这条桥的新闻改写给同学：不超过四句。第一句说从周一起哪条路不能走，第二句说车站是否照常，第三句说走哪个入口、多留多久，最后一句留给大雨的可能。</p>`,placeholder:'From Monday, …\nThe station …\nUse … and allow …\nIf it rains, …',
 edit:({card})=>`<blockquote lang="en">From Monday, the footbridge by the station is closed for about three days.<br>The station itself stays open.<br>If you come from the market, use the river entrance and allow ten extra minutes.<br>If it rains heavily, listen to local radio for a new opening date.</blockquote>`+card('From Monday the footbridge beside the station will be closed for repairs. It is expected to take three days, and the station itself will stay open. Passengers from the market should use the river entrance and allow ten extra minutes.','周一起车站旁的人行桥关闭维修，预计三天，车站照常开放。从集市来的乘客请走河边入口，多留十分钟。','will be closed 被动说安排；is expected to take 保留“预计”；allow 在这里是“留出（时间）”。'),
 translate:()=>`<p>“维修预计持续三天，车站将照常开放”：<b>Repairs are expected to take three days. The station will remain open.</b> 用被动 is expected to 表示预计，remain open 说状态不变。</p><p><s>Repairs expect to take three days. The station will open as usual.</s> 维修不会“预计”，要写 are expected to；will open 是“将开门”，不是“照常开着”，照常开着用 will stay / remain open。</p>`,
 extra:({extension})=>extension('据市政部门介绍，施工期间河边入口将保持开放，但从市场步行过来的乘客需要多预留十分钟，以免赶不上原定的车次。','<p>According to the council, the river entrance will remain open during the repairs, but passengers walking from the market should allow an extra ten minutes so that they do not miss their planned train.</p><p>“据……介绍”用 according to；“以免”用 so that … not；allow an extra ten minutes 表留出时间。will remain 与 original 别混。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>两个时间：发生与结束</h2><p>这次是图书馆电梯的维修通告。听清哪天停、何时恢复。</p>${hear('The library lift will be out of service on Thursday morning. Engineers expect to finish by two in the afternoon.', '听电梯通告')}
 ${pick('times','哪一项说得对？',['周四上午停用，预计下午两点前修好','周四下午两点开始停用','全天停用，周五恢复'],'will be out of service on Thursday morning 是停用时段；expect to finish by two 是预计完成时间，还有 by 这个上限。')}
 ${fill('when','by two in the afternoon','预计什么时候修好？写五个词','expect to finish …')}
 <p>把通告转告给要靠电梯搬东西的朋友：哪天不能用、什么时候该修好，再补一句如果到时没修好的备用办法。</p>${mic()}${note('tell','三句。')}${fold('核对','<p>The lift will be out of service on Thursday morning, and they expect to finish by two in the afternoon. If it isn’t working by then, use the stairs. 把发生时间、预计完成时间、备用办法分清楚。</p>')}`,
 tomorrow:({fill})=>`<p>动词用被动：“新日期将另行公布”：A new date ____ ____ announced.</p>${fill('next','will be','只填两个词','将来 + 被动')}${fold('核对','<p>will be。announced 前面补 will be，才是“将被公布”；只写 will announce 漏了主语和被动。</p>')}`
};

readerChapters['B1-04']={
 open:()=>`<p class="leadline">集市角落里有个旧相机摊。长毛三花猫和来逛摊的人聊开了：一台老胶片机躺在绒布上，摊主说舅舅送它的时候，自己连怎么装胶卷都不知道。</p><p>对方听完，忽然讲起自己拍完三十张才发现没装胶卷的事。两个人都笑了。</p><p>读完后，找出对方是靠哪句话把话题接过去的，又是靠哪个问题把话题往下推的。</p>`,
 read:({hear,pick})=>`<p><i>That reminds me of my first camera.</i> 接话最稳的入口：先承认对方的话让你想起了什么，再讲自己的具体经历。<i>Did you ever go back?</i> 顺着对方故事里留下的线头追问，而不是另起一个话题。</p>
 <p>${hear('That reminds me of my first camera.','听怎么接话')}　${hear('Did you ever go back?','听怎么追问')}</p>
 <h2>一段短论坛串</h2><blockquote lang="en">POST (Sam): My grandfather’s old camera still works, but I’ve only just learned how to load it.<br>Mia: Mine took thirty photos before I found there was no film inside!<br>Ben: Does anyone know where to buy film in town?<br>Ada: What a lovely thing to keep.</blockquote>
 ${pick('reply','Mia 那句回复接的是哪一条信息？',['“刚开始学装胶卷”这段经历','哪里能买胶卷的提问','相机是爷爷留下的'],'Mia 讲的是自己当年不会装胶卷的糗事，跟 Sam 的“刚学会”对得上；Ben 是在问买胶卷，Ada 才在夸相机。')}
 <p><i>The little hotel was still there.</i> 接话时补一个具体细节，对方才有东西可接。That reminds me of + 名词 / 动名词 / 从句：…of my first camera / …of something that happened last week。</p>
 ${fold('限制性定语从句：补一个恰到好处的细节','<p>用 who / which / that 把一句话挂在名词后面，限定是哪一个：something that happened last week；the hotel where we stayed（地点用 where）；the uncle who gave it to me（人用 who）。不定从属的额外评论前面要加逗号：My uncle, who lives in York, gave it to me。口语里先说出一个具体的小词再补从句，比堆长句自然。</p>')}
 ${fold('话题递回去的三种说法','<p>追问对方的故事：Did you ever…? / What happened next? 把球踢回去：What about you? / Where did yours come from? 接住后别让对方答题似的难受，问一个细节就够，不要连问三个为什么。</p>')}`,
 intro:'摊位边录下了一段闲聊。听的时候别只记内容，标出哪一句是接话，哪一句把话题递回给了别人。',
 voice:'集市闲聊 · 四句。先说过去的工作，再说一个细节，最后反过来问对方。',
 zh:'我以前在那家小电影院工作过。那里总有一股橙子味，因为老板每天早上卖水果。',
 sound:'I used to work in that little cinema. / It always smelled of oranges because the owner sold fruit in the mornings. used to 表示过去常做，现在不了。smelled of 是“有……的气味”。mornings 加 s 表示每天早上。',
 dictate:({fill})=>`<p>按录音填两个细节。</p>${fill('where','in that little cinema','说话人以前在哪儿工作？四个词','I used to work …')}${fill('smell','oranges','那里总有什么气味？只写名词','It always smelled of …')}${fold('核对','<p>in that little cinema / oranges。used to work 说过去的经历；smelled of oranges 是环境细节。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>哪一句把话轮递了出去</h2><p>另一位朋友讲起小时候住的地方。听完找那句邀请你继续说的问话。</p>${hear('I grew up above a bakery. Every morning at five I woke up smelling bread. What was it like where you grew up?', '听这段闲聊')}${pick('turn','哪一句是在邀请对方接着讲？',['What was it like where you grew up?','Every morning at five I woke up smelling bread.','I grew up above a bakery.'],'前两句讲自己的童年，最后一句把同一个题目递给对方，这就是话轮。')}
 <p>回应这段童年回忆：先用 That reminds me of… 或 That must have been… 接住，再问一个关于气味或声音的细节，最后讲一句你自己小时候的事。</p>${mic()}${note('shift','接一句、问一句、讲一句。')}${fold('核对','<p>That must have been lovely. Was it noisy in the mornings? I grew up near a station, so I still wake up early. 先回应（must have been），再问细节，最后给自己的经历，不抢话。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">摊主在纸牌上写几个词，请你核对。</p>
 <p>“胶卷”，四个字母。</p>${fill('film','film','写出单词：____（胶卷）','f-i-l-m')}
 <p>“使想起”，re + mind。</p>${fill('remind','remind','写出单词：____（使想起）','r-e-m-i-n-d')}
 <p>第三人称单数：</p>${fill('reminds','reminds','写出第三人称单数：remind → ____','加 s')}
 ${pick('remind','哪一句写对了？',['That reminds me of my first camera.','That reminds me my first camera.','That reminds me of to my first camera.'],'remind sb of sth，of 不能省；名词前不加 to。')}
 ${pick('that','哪一句是“这让我想起了上周发生的事”？',['That reminds me of something that happened last week.','That reminds me of something which happened last week ago.','That reminds me of that happened last week.'],'用 that 引出定语从句，修饰 something；ago 只和一般过去时连用，不加在 last week 后面。')}`,
 talk:({model,hear,mic})=>`<h2>讲一件小事，留一个话头</h2>${model('That reminds me of something that happened last week.', '这倒让我想起了上周的一件事。')}${model("It is. My uncle gave it to me, but I've only just learned how to load it.", '是啊，我舅舅给的，可我最近才会装胶卷。')}
 <p>把两行藏起来。挑一个你和同伴都熟的话题（早餐、通勤、手机里的照片），讲一件小事，结尾留一个问题让对方接。录三句。</p>${mic()}
 <p>${hear('Really? What happened next?','对方追问')} 别只答 Yes。补一个具体细节，再把话递回去：And you? Have you ever tried…?</p>`,
 follow:({hear,note,mic})=>fold('对方临时追问两次',`${hear('Wait, what did you take photos of?','听对方追问')}<p>第一个追问是拍了什么。讲完再回一句“你怎么会想到问这个”，把话轮还回去。</p>${mic()}${note('two','一句回答 + 一句反问。')}${fold('核对','<p>Mostly the market and old signs. Why do you ask — do you take photos too? 反问不是盘问：用 do you…too 与自己的经历挂上钩，对方就好接。</p>')}`),
 write:()=>`<h2>写一条有来有回的论坛回复</h2><p>有人在论坛说：“我奶奶的旧收音机还能响，可我只会听，不会调台。” 写一条回复：先用 That reminds me of… 或 Your post reminded me of… 接住，再讲一段你自己和旧东西的经历，最后留一个问题给对方。</p>`,placeholder:'That reminds me of …\nMy … still works, but …\nHave you ever …?',
 edit:({card})=>`<blockquote lang="en">Your post reminded me of my grandfather’s camera.<br>It still works, but I only learned how to load it last month.<br>I once took thirty photos before I noticed the film was missing.<br>Has anyone ever tried to fix an old radio? What did it sound like?</blockquote>`+card('Your post reminded me of my grandfather’s camera, which still works but only if I load it carefully. I once took thirty photos before I noticed there was no film inside. What did your grandmother use the radio for?','你的帖子让我想起我爷爷的相机——它还能用，只是得小心装好胶卷。我有一次拍了三十张，才发现里面没有胶卷。你奶奶以前用那台收音机听什么？','第一句点明接谁的话；which 引出的定语从句补细节；最后把问题还给对方。'),
 translate:()=>`<p>“这让我想起了我第一次独自旅行”：<b>That reminds me of the first time I travelled alone.</b> remind 的主语是事，宾语是人，of 不能丢。</p><p><s>That reminds me my first trip alone.</s> 少了 of。若用动词 remember，结构变成 I remember my first trip alone，主语是人，不是 that。</p>`,
 extra:({extension})=>extension('每当我闻到刚出炉的面包，就会想起小时候楼下那家铺子，店主每天清晨五点就开门。','<p>Whenever I smell freshly baked bread, it reminds me of the little shop below our flat, where the owner opened at five every morning.</p><p>“每当”用 whenever；“想起”用 reminds me of；where 引出定语从句修饰 shop，where 在从句里当地点状语。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换成不熟悉的爱好</h2><p>有人聊起你完全不懂的观鸟。别怕，靠澄清和追问也能聊下去。</p>${hear("I'm into birdwatching. You stand still and listen. Last week I heard a bird I'd never seen before.", '听朋友说个陌生爱好')}
 ${pick('follow','哪一句追问最自然？',['What did it sound like?','Where did you buy your camera?','I don’t like birds.'],'对方刚提到“听见没见过的鸟”，问它的叫声最贴住话题；买相机和否定都接不上。')}
 ${fill('what','stand still and listen','观鸟要做什么？写四个词','You …')}
 <p>你从没观过鸟，可你懂一点摄影。用一句澄清、一句自己的相似经历、一个问题，把这段对话接下去。录三句。</p>${mic()}${note('chat','澄清 / 联系自己 / 追问')}${fold('核对','<p>I’ve never been birdwatching, but I take photos of birds sometimes. How close do you have to get? 承认不熟，不冒充内行；between 用 but 搭自己的经历；How close… 是能回答的细节问题。</p>')}`,
 tomorrow:({fill})=>`<p>“这让我想起了……”：That reminds me ____ my first camera.</p>${fill('next','of','只写一个介词','remind sb of sth')}${fold('核对','<p>of。remind 的搭配是 remind sb of sth；也可以说 That reminds me of something that happened last week，用 that 引出定语从句。</p>')}`
};
