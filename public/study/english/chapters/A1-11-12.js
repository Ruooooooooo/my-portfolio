"use strict";
readerChapters['A1-11']={
 open:()=>`<p class="leadline">周一早上，长毛德牧在站台边拦住你：“昨天开会，你没来。”它把笔记本翻到新的一页，等你讲。</p><p>你先说没赶上公交，又补了一句回家取了车，最后说骑去了旧图书馆。德牧皱起眉：那你到底在哪儿错过了会？</p><p>读完后，按先后顺序把昨天的事排一遍。</p>`,
 read:({hear,pick})=>`<p><i>You weren’t at the meeting yesterday.</i> 说的是昨天，be 动词换成 were，not 跟上，缩成 weren’t。yesterday 一出现，整件事就落到了过去。</p>
 <p>${hear('I missed the bus.','听第一件')}　${hear('I went home and got my bike.','听接着做了什么')}</p>
 <h2>一页短日记</h2><blockquote lang="en">Mon 7 Oct<br>I got up late, so I missed the 8:15 bus. Then I walked to the station. After that, I found out the meeting was at the new library, not the old one. I didn’t go. I went home.</blockquote>
 ${pick('diary','他最后为什么没去开会？',['他不知道会议换了新图书馆','他不想去开会','公交车没开到他家'],'After that 引出那个发现：会在新馆，不在旧馆，所以他最后没去。late 是起晚了，不是不想去。')}
 <p>then、after that 是日记里的路标，按它们走，起因和结果才不会讲反。<i>I rode to the old library. Nobody told me about the new one.</i> 骑去旧馆是结果，没人告诉他是原因。</p>
 ${fold('was 和 were 跟谁','<p>I / he / she / it 配 was；you / we / they 配 were。否定是 wasn’t、weren’t。问昨天在哪，说 Were you at home yesterday?，答 I was. / I wasn’t.</p>')}
 ${fold('-ed 的三种读音','<p>清辅音后读 /t/：missed, walked, asked。浊辅音和元音后读 /d/：played, cleaned, opened。以 /t/ 或 /d/ 收尾的动词，加 ed 后多出一个音节 /ɪd/：wanted, needed, started。听 -ed 听的是尾巴，不是每一处都多一拍。</p>')}
 ${fold('didn’t 后面的动词回原形','<p>说过去的否定，用 didn’t + 原形：I didn’t go. 问句用 Did you go…? 写 I didn’t went 或 Did you went，都是把过去讲了两遍。</p>')}`,
 intro:'站台的录音里，有人在解释自己昨天为什么没到。先听出哪些事发生在昨天，再听今天要做什么。',
 voice:'赶路的人 · 两句。第一句是原因，后面跟结果。',
 zh:'我起得早，可是把包落在了家里。我回去取包，结果没赶上火车。',
 sound:'I got up early, but I left my bag at home. / I went back for it and missed the train. got、left、went、missed 都是过去式。for it 连读成 /fərɪt/，it 指的就是前面那只 bag。missed 的 -ed 读 /t/，很短。',
 dictate:({fill})=>`<p>他为什么回去？最后没赶上什么？</p>${fill('why','my bag','他回去取什么？写两个词','went back for it 里的 it')}${fill('result','the train','最后没赶上什么？写两个词','missed 后面')}${fold('核对','<p>my bag / the train。left my bag at home 是原因；missed the train 是结果。别把 early 当成迟到。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>昨天和今天</h2><p>德牧的语音留言里，昨天和今天的事混在一起说。听的时候把时间词圈出来。</p>${hear("Sorry I missed you yesterday. I was at the old library. Today I'm at the new one, on the third floor.",'听语音留言')}${pick('yesterday','留言里哪件事发生在昨天？',['去了旧图书馆','在新馆三楼','今天下午开会'],'yesterday 连着 was at the old library。Today 才是 at the new one, on the third floor。')}
 <p>替留言的人回一句：先说你昨天确实在旧馆，再问他今天在哪儿、几点方便。</p>${mic()}${note('reply','一句解释，两句提问。')}${fold('核对','<p>I was at the old library yesterday. Where are you today? What time is good for you? 说昨天用 was，说今天用 are you；问现在的情况别用 did。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">德牧要整理一份“昨天的事”词表，过去式得一个一个核对。</p>
 <p>miss 加 ed，末尾本来就有两个 s。</p>${fill('missed','missed','写出过去式：miss → ____','直接加 ed，不再加一个 s')}
 <p>go 的过去式不长这样。</p>${fill('went','went','写出过去式：go → ____','w-e-n-t')}
 <p>ride 的过去式换掉了一个元音。</p>${fill('rode','rode','写出过去式：ride → ____','r-o-d-e')}
 <p>“昨天”，前半截是 yester-。</p>${fill('yesterday','yesterday','写出完整的词：yester___（昨天）','结尾是 day')}
 ${pick('neg','哪一句写对了？',['I didn’t go to the meeting.','I didn’t went to the meeting.','I don’t went to the meeting.'],'didn’t 已经表示过去，后面的动词回到原形 go。don’t 说的是现在的习惯。')}`,
 talk:({model,hear,mic})=>`<h2>把昨天讲成三句</h2>${model('I missed the bus.','我没赶上公交车。')}${model('I went home and got my bike.','我回家取了自行车。')}
 <p>把两行藏起来。说三句昨天的事：先讲发生了什么，再讲下一步，最后讲结果。每句至少一个过去式动词。</p>${mic()}
 <p>讲完，把今天的情况补一句：Today I’m back at the library. 别把昨天和今天混进同一句。</p>`,
 follow:({hear,note,mic})=>fold('德牧合上本子，又翻开一页',`${hear('Where were you yesterday?','听它问')}<p>轮到你被问。答完自己昨天在哪，再把同一个问题问回去。</p>${mic()}${note('both','一答一问。')}${fold('核对','<p>I was at the library yesterday afternoon. What about you? / Where were you yesterday? were 跟 you 配；答自己的时候换成 was。</p>')}`),
 write:()=>`<h2>给昨天的照片写说明</h2><p>你手机里有一张昨天的照片：下午四点，旧图书馆门口。你错过了公交，走过去的。给这张照片写三句英文说明，交代时间、地点、发生了什么。</p>`,placeholder:'Yesterday …\nI missed … and …\nI …',
 edit:({card})=>`<blockquote lang="en">Yesterday afternoon, 4 p.m.<br>Outside the old library, after I missed the bus.<br>I walked there and waited for my friend.</blockquote>`+card('Yesterday afternoon I missed the bus, so I walked to the old library. I got there at four and waited for my friend.','昨天下午我没赶上公交，就走去了旧图书馆。四点到了那儿，等我的朋友。','时间放句首或句尾都行。missed、walked、got、waited 都是过去式；waited 多一个音节 /ˈweɪtɪd/。'),
 translate:()=>`<p>两个过去的动作，用 so 把因果接起来：<b>I missed the bus yesterday, so I walked home.</b> miss 变 missed，walk 变 walked。</p><p><s>I miss the bus yesterday, so I walk home.</s> yesterday 一出现，两句都得用过去式。写 I missed the bus yesterday and walk home 也不行，and 前后时态要一致。</p>`,
 extra:({extension})=>extension('由于前一天晚上睡得太晚，我昨天早上起晚了，不但错过了公交，还迟到了十分钟。','<p>Because I went to bed too late the night before, I got up late yesterday morning. I not only missed the bus but was also ten minutes late.</p><p>“前一天晚上”用 the night before，从昨天往回推。“不但……还……”用 not only ... but also ...，also 常放在 be 动词后面。两个动作都用过去式。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一张照片</h2><p>相册里还有一张周六拍的。听德牧念出照片背面的说明。</p>${hear('On Saturday I got up early and rode to the park. I took some photos, but then it started to rain. I went home.','听照片背面')}
 ${pick('why','他周六为什么回家了？',['下雨了','公园关门了','相机没电了'],'but then it started to rain 把拍照打断；went home 是结果。')}
 ${fill('how','rode to the park','他周六怎么去的公园？写四个词','and 后面')}
 <p>现在换你讲照片。挑昨天或周末做过的一件事，用三句话讲清楚：什么时候、做了什么、后来怎样。让别人一听就知道是过去的事。</p>${mic()}${note('past','三句话。')}${fold('核对','<p>On Sunday I stayed at home and cleaned my room. I found an old photo under the desk. I put it on the wall. 句子里至少三个过去式，时间词放开头或句尾。</p>')}`,
 tomorrow:({fill})=>`<p>写出 go 的过去式。</p>${fill('next','went','只写一个词','不规则变化')}${fold('核对','<p>went。go–went–gone；这里只写过去式 went，别按规则写成 goed。</p>')}`
};

readerChapters['A1-12']={
 open:()=>`<p class="leadline">周末集市开张，长毛三花猫的旧书摊前围了一圈人。你口袋里的手机响了两次：朋友发来语音约你一起去，可集市有好几个门。</p><p>她把手机凑近听了一遍，在你手背上点了两下：先问哪个门，再问要不要带东西。</p><p>读完后，把最后约好的时间、地点和要带的东西写成一句话。</p>`,
 read:({hear,pick})=>`<p><i>Let’s meet by the gate at ten.</i> Let’s 后面直接跟动词原形，意思是“我们一起……吧”。门口不止一个，对方马上追问 <i>Which gate?</i>；答句不用整句，只补 <b>The east gate.</b></p>
 <p>${hear('Which gate?','听追问')}　${hear('A big one?','听再确认')}</p>
 <h2>集市门口与摊位</h2><blockquote lang="en">East gate　opens 9:00 (bike racks)<br>Book stall (Row B)　Sat–Sun 9:00–16:00　·　Sun after 15:00: all books £1<br>Fruit stall (Row A)　8:30–17:00</blockquote>
 ${pick('when','你想淘几本便宜书，哪天几点去最合适？',['周日下午三点以后去书摊','周六上午十点去书摊','周日下午五点去书摊'],'书摊周日 15:00 以后一律一镑；十点去是原价；书摊 16:00 就收，五点已经关门。')}
 <p><i>A big one?</i> 里的 one 代替 bag，省掉重复。<i>The book stall is back this weekend.</i> back 说的是那个摊子又摆出来了。带包，就是为了它。</p>
 ${fold('Let’s 后面直接跟动词','<p>Let’s meet / Let’s go / Let’s buy… 后面都是原形。否定是 Let’s not wait here. 不写 Let’s to meet 或 Let’s meeting。想征求同意，可以在句尾加 OK?：Let’s meet at ten, OK?</p>')}
 ${fold('bring 和 take 方向相反','<p>bring 是带过来、带在身边去某处：Bring a bag. 说话人要你把包拿到手边。take 是拿走、带去别处：Take an umbrella with you. 从这儿带走。去约定的地方带东西，用 bring。</p>')}`,
 intro:'朋友发来一段语音，时间改了一次，地点也犹豫了一下。听完整条，只记最后答应的那个时间和门。',
 voice:'朋友的语音 · 三句。先说西门挤，再定东门。',
 zh:'西门太挤了。我们十点半在东门见吧。带个包来装书。',
 sound:'The west gate is busy. / Let’s meet at the east gate at ten thirty. / Bring a bag for the books. west gate 只是被否掉的那个门。ten thirty 是十点半，at 管时间。for the books 说明包是拿来装什么的。',
 dictate:({fill})=>`<p>替朋友记下约定的时刻和门。</p><p lang="en"><b>TIME</b> ____　　<b>GATE</b> ____</p>${fill('time','ten thirty','写时间，两个词','Let’s meet … at 后面')}${fill('gate','east','只写哪个门','west 被排掉了')}`,
 listen:({hear,pick,note,mic,fill})=>`<h2>他有空的时间，和他的清单</h2><p>朋友又发来一条语音，这回说了自己的安排和想买的东西。</p>${hear("I'm free after eleven on Saturday. I'd like to buy some old maps and a photo book. Can we meet at the east gate?",'听第二条语音')}${pick('wants','朋友想买什么？',['旧地图和一本摄影书','水果和面包','一个装地图的包'],'old maps and a photo book 是他要买的；book 是书，不是装书的 bag。')}
 ${fill('free','after eleven','他几点以后有空？两个词','I’m free 后面')}
 <p>把这条语音的意思转告给三花猫：你朋友几点来、想找什么摊、约在哪个门。再问三花猫那个摊还在不在。</p>${mic()}${note('tell','三句转述，一句提问。')}${fold('核对','<p>My friend is free after eleven on Saturday. He wants some old maps and a photo book. We’re meeting at the east gate. Do you have old maps? 转述用 he wants / we’re meeting，别照搬 I’d like。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">三花猫在给摊位写价签和路牌，几个词拿不准，请你念给它听。</p>
 <p>“大门”，四个字母。</p>${fill('gate','gate','写出完整的词：g__e（大门）','中间是 a，结尾是 e')}
 <p>“东边”，四个字母。</p>${fill('east','east','写出完整的词：e__t（东边）','两个元音挨着，以 t 收尾')}
 <p>“带来”，五个字母。</p>${fill('bring','bring','写出完整的词：br___（带来）','b-r-i-n-g')}
 <p>“摊位”，以 st 开头，结尾两个相同的辅音字母。</p>${fill('stall','stall','写出完整的词：st___（摊位）','结尾两个 l')}
 ${pick('lets','哪一句写对了？',["Let's meet at the gate.","Let's to meet at the gate.","Let's meeting at the gate."],'Let’s 后面跟原形 meet，不加 to，也不加 ing。')}
 <p>“周末”，week 加 end。</p>${fill('weekend','weekend','写出完整的词：week___（周末）','结尾是 end')}`,
 talk:({model,hear,mic})=>`<h2>一个地点，加一个理由</h2>${model("Let's meet by the gate at ten.",'十点在大门旁边见吧。')}${model('The east gate. Bring a bag.','东门。带个包。')}
 <p>把两行藏起来。约同伴明早去一个地方：先说 Let’s…，再补一句为什么选这儿（挨着什么、离什么近）。录两句。</p>${mic()}
 <p>${hear('Which gate?','对方追问')} 别只答 A gate。给具体的门，再顺手补一个地标。例如 The east gate. It’s next to the bike racks.</p>`,
 follow:({hear,note,mic})=>fold('朋友到了，在电话里绕圈',`${hear("I can't find the east gate. Where is it?",'听朋友求助')}<p>她也看见了集市，可不知道东门在哪。改用地标解释：旁边有什么、对面是什么。</p>${mic()}${note('landmark','两句地标。')}${fold('核对','<p>It’s next to the bike racks, across from the bus stop. 或 Walk along the river and you’ll see it. 别只说 Turn left——她不知道从哪儿开始转。</p>')}`),
 write:()=>`<h2>写一条确认消息</h2><p>朋友还没回你最后那条语音。再发一条文字：几点、在哪个门、旁边有什么地标、带什么。四样都写进去，让对方只看这一条就能找到你。</p>`,placeholder:'Let’s meet at …\nIt’s next to …\nBring …',
 edit:({card})=>`<blockquote lang="en">Let’s meet at the east gate at ten thirty.<br>It’s next to the bike racks.<br>Bring a bag for the books.</blockquote>`+card('Let’s meet at the east gate at ten thirty on Saturday. It’s next to the bike racks, so bring a bag for the books.','我们周六十点半在东门见吧。东门挨着自行车棚，记得带个包来装书。','地点前用 at，旁边用 next to，for 说明包拿来装什么。so 把原因和带包连起来；a bag 是泛指，不加 the。'),
 translate:()=>`<p>时间放后面：<b>Let’s meet at the east gate at ten on Saturday.</b> 第二句是否定的祈使句：<b>Don’t forget to bring a bag.</b> forget 后面接 to do。</p><p><s>Let’s meet in east gate at ten on Saturday. Don’t forget bring a bag.</s> 门是具体地点，用 at the east gate；forget 后面接 to bring，不能直接跟原形。</p>`,
 extra:({extension})=>extension('如果你找不到东门，就沿着自行车棚一直走；东门就在书摊旁边、公交站对面。','<p>If you can’t find the east gate, walk along the bike racks. It’s right next to the book stall, across from the bus stop.</p><p>“沿着……走”用 walk along，不用 walk under。“就在旁边”是 right next to，right 表“正好”。逗号后面补 across from，给读者第二重确认。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换成约看展</h2><p>集市改到下周，这周日先去看展。朋友发来语音定时间。</p>${hear("Let's go to the photo show on Sunday. It opens at nine, and the talk is at half past ten. Meet me at the side door at ten.",'听新的约定')}
 ${pick('when','你们约在几点、在哪儿碰面？',['十点，侧门','九点，正门','十点半，侧门'],'九点开门，十点半有讲座；朋友说 Meet me at the side door at ten，碰面是十点。')}
 ${fill('time','at ten','碰面时间怎么写？两个词','Meet me 后面')}
 <p>把这周日看展的安排写进一条消息，发给还没回复的另一位同伴：时间、地点、要带的东西。再录一句话给他听。</p>${mic()}${note('plan','时间 / 地点 / 带什么')}${fold('核对','<p>Let’s meet at the side door at ten on Sunday. The show opens at nine, and the talk is at half past ten. Bring your student card. 碰面、开门、讲座三个时间别混；带的东西用 Bring…。</p>')}`,
 tomorrow:({fill})=>`<p>把约定写出来。</p>${fill('next',"Let's meet at the east gate at ten.",'完整句子','Let’s 开头，地点和时间放在后面')}${fold('核对','<p>Let’s meet at the east gate at ten. 门用 at the east gate，钟点用 at ten；两个 at 管的东西不同。</p>')}`
};
