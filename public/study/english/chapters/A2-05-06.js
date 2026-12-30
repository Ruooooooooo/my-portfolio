"use strict";
readerChapters['A2-05']={
 open:()=>`<p class="leadline">周末集市入口的摊子上摆着两盏露营灯，一大一小。长毛三花猫用爪子敲了敲小灯，又拍了拍大灯。</p><p>它说小灯便宜、轻，能塞进包里；大灯贵十镑，可电池能撑两倍久。你一整天都要在外面，站在摊前没动。</p><p>读完后，把“多花的钱”和“换来的好处”各写一句。</p>`,
 read:({hear,pick})=>`<p><i>The small lamp is cheaper.</i> 短词直接加 -er；<i>It’s light enough to carry in my bag.</i> enough 放在形容词后面：light enough。too 相反，放前面：too heavy（太重）。</p>
 <p>${hear('cheaper','听比较级')}　${hear('light enough','听“足够轻”')}</p>
 <h2>两盏灯的参数与短评</h2><blockquote lang="en">　　　　SMALL LAMP　　BIG LAMP<br>Price　　£18　　　　　£28<br>Weight　 180 g　　　　420 g<br>Battery　6 hours　　　12 hours</blockquote><blockquote lang="en">Review A: Very light. Enough for an evening.<br>Review B: I use it all weekend. A bit heavy.</blockquote>
 ${pick('choose','你一整天都在外面。该买哪一盏？',['大的：贵 £10，但电池能用两倍久','小的：便宜十镑，又轻','两盏都不合适'],'twice as long 是大灯胜过小灯的地方；being outside all day 让“续航”比“轻”更要紧。“很轻”和“有点重”是短评，参数表里才看得到 12 小时。')}
 <p><i>The other one costs ten pounds more, but its battery lasts twice as long.</i> 比较价差时说 ten pounds more；说倍数用 twice as long as，不是 twice longer。</p>
 ${fold('比较级的词尾怎么变','<p>单音节直接加 -er：cheap → cheaper, light → lighter；重读闭音节双写：big → bigger, hot → hotter；辅音 + y 结尾变 i：heavy → heavier, easy → easier；多音节前加 more：expensive → more expensive。good / well 是 better，bad 是 worse。</p>')}
 ${fold('enough 和 too 的顺序','<p>enough 跟在形容词后面：light enough to carry。too 放在形容词前面：too heavy to carry。修饰名词时 enough 放前面：enough time。位置换错，意思也就变了。</p>')}`,
 intro:'摊主正在给一位顾客比较两款包。听清楚：绿包好在哪，蓝包好在哪，最后为什么选了蓝的。',
 voice:'摊主 · 三句。先用 but 各说一项长处，再用 so 给出决定。',
 zh:'绿包装得更多，但蓝包更轻。我还要走很远的路，所以拿蓝的。',
 sound:'The green bag holds more, but the blue one is lighter. / I’ve got a long walk ahead of me, so I’ll take the blue one. more 和 lighter 都重读，but 把两边的优点分开。holds more 说的是绿包；so 后面才是决定。',
 dictate:({fill})=>`<p>两只包各自的强项。</p>${fill('green','more','绿包好在哪儿？只写一个词','holds …')}${fill('blue','lighter','蓝包好在哪儿？只写形容词','but 后面')}${fold('核对','<p>more / lighter。绿包 holds more（装得多），蓝包 is lighter（更轻）；最后选蓝的，是因为要走远路，不是因为能装。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>二十镑的差价</h2><p>相机摊上，店员在比较两台相机。一台便宜，另一台有自己的长处。</p>${hear('This camera is twenty pounds cheaper, but the other one takes better photos in low light.', '听店员比较')}${pick('diff','店员说的差价和缺点是？',['便宜 £20，但暗光下拍得差些','贵 £20，但更轻','价格一样，功能相同'],'twenty pounds cheaper 是差价；but 后面 takes better photos in low light 说的是另一台的长处，也就是这一台的短板。')}
 <p>你晚上要去集市拍照。听完给朋友一句建议，说选哪台、为什么。录下来。</p>${mic()}${note('advice','选哪台 + 一句理由。')}${fold('核对','<p>Take the other one. It’s £20 more, but it takes better photos in low light. 把差价和用途接起来；如果你想省钱，也可以说 The cheaper one is enough for the market at night, but I’d take the other one for photos.</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">摊主在写价格牌，比较级有几个拼不准。</p>
 <p>big 的比较级：</p>${fill('bigger','bigger','写出比较级：big → ____','双写 g 加 er')}
 <p>heavy 的比较级：</p>${fill('heavier','heavier','写出比较级：heavy → ____','y 变 i 加 er')}
 <p>easy 的比较级：</p>${fill('easier','easier','写出比较级：easy → ____','y 变 i 加 er')}
 <p>“足够的”：</p>${fill('enough','enough','写出单词：____（足够的）','e-n-o-u-g-h，gh 发 /f/')}
 ${pick('wrong','哪一句对？',['This lamp is cheaper than that one.','This lamp is more cheap than that one.','This lamp is more cheaper than that one.'],'cheap 是单音节，直接加 -er，不再加 more；than 后面接被比较的那一个。')}
 ${pick('enough','哪一句对？',['It’s light enough to carry.','It’s enough light to carry.','It’s too light to carry.'],'enough 放在形容词后面：light enough；too light 会变成“太轻了，所以不能带”。')}`,
 talk:({model,hear,mic})=>`<h2>比较两样东西，再给理由</h2>${model('The small lamp is cheaper.','小灯便宜些。')}${model("It's light enough to carry in my bag.",'它轻得能装进包里带着走。')}
 <p>把两行藏起来。看桌上的两样东西（或者两件你想买的东西），说三句：哪个更便宜、哪个还有别的长处、你选哪个和为什么。</p>${mic()}
 <p>${hear('And which one would you choose?','对方追问')} 回答时用 I’ll take… 或 I’d choose…，后面跟 because。</p>`,
 follow:({hear,note,mic})=>fold('朋友忽然改了主意',`${hear('Actually, I’ll only use it in the house. Is the small one enough?','听朋友改条件')}<p>她不出门了，只在屋里用。重新给一次建议，并说明是哪条信息让你改了口。</p>${mic()}${note('changed','改选哪个 + 哪条信息变了。')}${fold('核对','<p>Then take the small one. You’ll only use it at home, so six hours is enough, and it’s cheaper. 先接住新条件（only at home），再说它让哪一项变得不重要（电池时长）。</p>')}`),
 write:()=>`<h2>写一段对比</h2><p>在两张交通卡或两双鞋之间选一样。写四句：第一样哪里好，第二样哪里好，差价或差别是多少，最后你选哪个和为什么。用上 -er 或 more，以及 but / so。</p>`,placeholder:'A is … B is …, but …\nIt costs … more.\nI’ll take … because …',
 edit:({card})=>`<blockquote lang="en">The small lamp is cheaper and lighter. The big one costs ten pounds more, but its battery lasts twice as long. I’ll be outside all day, so I’ll take the bigger one.</blockquote>`+card('The small lamp is cheaper and lighter. The big one costs ten pounds more, but its battery lasts twice as long. I’ll be outside all day, so I’ll take the bigger one.','小灯更便宜也更轻。大灯贵十镑，但电池能用两倍久。我一整天都在外面，所以选大的。','比较级并列用 and；差价 ten pounds more；倍数 twice as long；so 后面接决定。'),
 translate:()=>`<p>“贵五镑”说 <b>costs five pounds more</b>；“能用两倍久”说 <b>lasts twice as long</b>。两个比较对象都在上下文里时，不必重复 lamp。</p><p><s>This lamp costs five pounds more expensive, but it lasts twice longer.</s> more 和 -er 不叠加，也不说 more expensive 当副词；倍数写 twice as long，不加 -er。</p>`,
 extra:({extension})=>extension('虽然大灯的续航是小灯的两倍，但它重了两倍多，长时间背着走路并不轻松。','<p>Although the big lamp lasts twice as long as the small one, it weighs more than twice as much, so it is not easy to carry for a long walk.</p><p>twice as long as 和 more than twice as much 都要带 as；Although 引导让步，主句不再加 but；“背着走”用 carry，不必写出 on your back。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>第三种选择</h2><p>摊主又拿出第三盏灯。预算只有 £25，而且希望至少能亮 8 小时。</p>${hear("The third lamp is £22. It lasts ten hours and weighs 300 grams. It's the easiest to carry of the three.", '听第三台')}
 ${pick('pick','按两个条件，该选哪一盏？',['第三盏：£22，续航 10 小时','第一盏：£18，续航 6 小时','第二盏：£28，续航 12 小时'],'£25 的预算排除了 £28 的大灯；8 小时的门槛排除了只能亮 6 小时的小灯；第三盏两项都过。')}
 ${fill('why','£22','第三盏多少钱？写出价格','It’s the easiest to carry 前一句')}
 <p>现在把三盏灯的取舍讲给朋友：先说条件，再说你选哪盏、为什么另一盏被排除了。</p>${mic()}${note('decide','条件 / 决定 / 排除谁')}${fold('核对','<p>We have £25 and need eight hours. The third lamp is £22 and lasts ten hours, so it’s the best. The big one is too expensive, and the small one doesn’t last long enough. 用 too expensive 和 doesn’t last long enough 说明排除理由；the best、the easiest 是最高级。</p>')}`,
 tomorrow:({fill})=>`<p>写出 heavy 的比较级。</p>${fill('next','heavier','只写一个词','y 怎么变？')}${fold('核对','<p>heavier。辅音加 y 结尾，把 y 变 i 再加 -er；不是 heavyer。</p>')}`
};

readerChapters['A2-06']={
 open:()=>`<p class="leadline">车站旁的旅店前台，长毛德牧翻着预订本。电话那头的人说想从周五住两晚，可火车要到晚上九点才进站，中间还得换一次车。</p><p>德牧一边记，一边问“八点前能到吗”。答复让它在“钥匙”那一栏多写了几个字。</p><p>读完后，把房型、入住日、晚数和到店时间排成一张小单。</p>`,
 read:({hear,pick})=>`<p><i>I’d like a room for two nights from Friday.</i> for 后面跟住多久，from 后面跟从哪天开始。周五入住两晚，住的是周五和周六，周日退房。</p>
 <p>${hear('single room','听房型')}　${hear('for two nights','听住几晚')}</p>
 <h2>预订、车次与退房</h2><blockquote lang="en">BOOKING　Amy · single room · 2 nights · from Fri 14 June<br>TRAIN　arrives 21:05 · change at York · 40 min<br>CHECK-OUT　before 11:00 · leave the key at the desk</blockquote>
 ${pick('stay','她住哪几晚，什么时候退房？',['周五、周六两晚，周日 11 点前退房','周六、周日两晚，周一退房','两晚，周五退房'],'from Friday for two nights 从周五晚上数起：周五、周六；before 11:00 的退房时间落在周日。')}
 <p><i>My train gets in at nine. I have to change at York.</i> get in 说的是火车到站；到人抵达酒店常说 reach the hotel 或 arrive at the hotel。change at 后面是换乘的地方，不是换房间。</p>
 ${fold('get in、arrive、reach','<p>火车、飞机“到站”口语常说 get in：The train gets in at nine. arrive 后接地点要带介词：arrive at the hotel, arrive in York。reach 直接接地点，不加介词：reach the hotel at nine。</p>')}
 ${fold('Would you like 和 I’d like','<p>I’d like a room. 是“我想要一间房”，店员问客人用 Would you like…? 或 Will you…?。I like a room 变成“我喜欢房间”这种泛泛的话，不是订房。</p>')}`,
 intro:'旅店前台的电话录音里，客人在报行程。先记房型和日期，再听火车几点到、在哪儿换车。',
 voice:'订房的客人 · 两句。第一句说住哪几晚，第二句说火车。',
 zh:'我周一开始住三晚。火车八点到站，不过我大概九点才能到旅馆。',
 sound:'I’m staying for three nights from Monday. / My train gets in at eight, but I should reach the hotel at nine. for three nights 是时长，from Monday 是起点。gets in at eight 讲火车到站；reach the hotel at nine 才是人到旅馆，中间还有一段路。',
 dictate:({fill})=>`<p>客人的预订信息。</p>${fill('nights','three','住几晚？写英文数字','staying for … nights')}${fill('time','nine','预计几点到酒店？写英文数字','reach the hotel at …')}${fold('核对','<p>three / nine。eight 是火车到站时间，九点才是到旅馆；别把两天混成一天。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>前台核对预订</h2><p>前台把记下的信息念回来确认。</p>${hear('Yes, we have your booking. A double room for two nights from Saturday. Is that right?', '听前台确认')}${pick('booking','哪一条和这句确认对得上？',['周六起两晚的双人间','周五起两晚的单人间','周六起三晚的单人间'],'a double room 是双人间；for two nights 两晚；from Saturday 从周六开始。')}
 <p>如果订的不是这一条，怎么更正？用一句话说清房型、日期和晚数，再用一句话请对方再确认。</p>${mic()}${note('fix','两句。')}${fold('核对','<p>No, it’s a single room for two nights from Friday, not Saturday. Could you check again? 更正时把三处一起说全，对方才不会只改一处。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">德牧在写预订本和退房提示，几个词请你核对。</p>
 <p>“到达”，双写 r。</p>${fill('arrive','arrive','写出完整的词：ar___（到达）','a-r-r-i-v-e')}
 <p>“单人的”，以 gle 收尾。</p>${fill('single','single','写出完整的词：sin___（单人的）','s-i-n-g-l-e')}
 <p>“两晚”，night 的复数。</p>${fill('nights','nights','写出复数：night → ____','直接加 s')}
 ${pick('want','哪一句是在订房？',['I’d like a room for two nights from Friday.','I like a room for two nights from Friday.','I want to a room for two nights from Friday.'],'I’d like + 名词 是点单或订房的客气说法；want 后面不能直接跟 to a room。')}
 ${pick('at','哪一句对？',['The train arrives at nine.','The train arrives in nine.','The train arrives nine.'],'arrive 后面接钟点用 at；到达城市才用 in，如 arrive in York。')}`,
 talk:({model,hear,mic})=>`<h2>在前台说清预订</h2>${model("I'd like a room for two nights from Friday.",'我想从周五起订一间房，住两晚。')}${model("That's fine. I'll leave your key at the desk.",'没问题。我把钥匙留在前台。')}
 <p>把两行藏起来。你帮朋友订房：房型、从哪天起、住几晚、预计几点到。录两到三句；姓名如果难拼，就放慢逐个字母念。</p>${mic()}
 <p>${hear('Will you arrive before eight?','前台问到达时间')} 按火车的实际到站时间答，再补一句换乘。</p>`,
 follow:({hear,note,mic})=>fold('班车晚了，你还在车站',`${hear('I’m sorry, the last shuttle left at eight.','听前台回答')}<p>末班车走了。问清还有没有别的办法：出租车、公交，或者晚到怎么拿钥匙。</p>${mic()}${note('another','问两个备选办法。')}${fold('核对','<p>Is there another way to get to the hotel? Can I take a taxi, or will someone be at the desk when I arrive? 用 another way 开口，再给两种具体选项。若只问 What can I do，对方还得反过来猜你需要什么。</p>')}`),
 write:()=>`<h2>写一封确认邮件</h2><p>给旅店回一封短邮件：确认预订的房型和晚数，写明火车几点进站、大概几点到店，再说一项特别需要（例如晚到后怎么取钥匙）。</p>`,placeholder:'Dear …\nI’d like to confirm …\nMy train gets in at …\nCould you …',
 edit:({card})=>`<blockquote lang="en">I’d like to confirm my booking: a single room for two nights from Friday. My train gets in at nine, so I should reach the hotel at about half past nine. Could you tell me how to get the key if I’m late?</blockquote>`+card('I’d like to confirm my booking for a single room for two nights from Friday. My train gets in at nine, so I should reach the hotel at about half past nine.','我想确认一下预订：周五起两晚的单人间。火车九点到站，我大概九点半到旅馆。','confirm 后面直接跟预订内容；at about half past nine 给一个大致时间；if I’m late 引出晚到的情况。'),
 translate:()=>`<p>“我想订一间双人房，从周六起住两晚”：<b>I’d like a double room for two nights from Saturday.</b> for 接时长，from 接起点。</p><p><s>I’d like a double room for two nights since Saturday.</s> since 要和完成时连在一起用（I’ve stayed here since Saturday），说未来或计划的入住用 from。</p>`,
 extra:({extension})=>extension('如果火车晚点超过一小时，请把房间保留到晚上十一点，我会一到车站就给你们打电话。','<p>If the train is more than an hour late, please keep the room for me until eleven o’clock at night. I’ll call you as soon as I get to the station.</p><p>“晚点超过一小时”用 more than an hour late；“保留到十一点”用 keep the room until eleven；“一到车站就打电话”用 as soon as 引导时间从句，主句用将来时，从句用一般现在时。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换成活动报名</h2><p>周六的工作坊也接受电话报名。听一段，核对人数、日期和限制。</p>${hear("I'd like to book five places for the Saturday workshop. Three of us are students. Is there a student price?", '听报名电话')}
 ${pick('count','听清人数和身份了吗？',['共 5 人，其中 3 个是学生','共 3 人，都是学生','共 5 个学生'],'five places 是总人数，Three of us are students 只是其中三人；student price 是在问有没有学生价。')}
 ${fill('places','five','一共报几个名额？写英文数字','book … places')}
 <p>你是报名处的人。复述对方要的名额、日期和学生人数，再确认有没有学生价。</p>${mic()}${note('confirm','三句。')}${fold('核对','<p>You’d like five places for the Saturday workshop, and three of you are students. We have a student price; it’s ten pounds. 复述时把数字放前面，句意才稳。</p>')}`,
 tomorrow:({fill})=>`<p>“住三晚”只填数字词：for ____ nights。</p>${fill('next','three','只写一个词','three 还是 fourth？')}${fold('核对','<p>three。for 后面跟多长时间；for three nights 就是住三晚，不用加 s，数词本身已经说明量。</p>')}`
};
