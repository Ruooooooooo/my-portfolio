"use strict";
readerChapters['A2-03']={
 open:()=>`<p class="leadline">站台外下起了雨。长毛德牧把伞往你这边偏了偏，讲起昨天在这儿遇到的一件小事：一只狗、两把伞，还有一个它找了半天的人。</p><p>它说得很慢，哪件事先发生、哪件事正在发生，全靠 was waiting 和 started 这样的形式分开。</p><p>读完后，把故事的顺序排一遍：先是什么，什么打断了它。</p>`,
 read:({hear,pick})=>`<p><i>I was waiting outside the station when it started to rain.</i> was waiting 是当时正在进行的背景，when 后面 started 是插进来的意外。两者一长一短，位置不能颠倒着理解。</p>
 <p>${hear('I was waiting outside the station','听背景')}　${hear('when it started to rain','听打断它的那一半')}</p>
 <h2>两个人的聊天记录</h2><blockquote lang="en">9:02 Mia: I was waiting at the café when it started to rain.<br>9:05 Ben: I was still on the bus. I got off at the market.<br>9:09 Mia: I ran to the library. :)<br>9:12 Ben: I left my umbrella at home!</blockquote>
 ${pick('who','谁冒雨跑去了图书馆？',['Mia','Ben','两个人都跑了'],'Mia 在 9:09 说自己 ran to the library。Ben 当时还在公交上，后来在市场下车，伞也落在家了。')}
 <p><i>A dog ran under my umbrella. I looked around for its owner.</i> 这些是一个接一个发生的事，用一般过去时。<i>I was waiting…</i> 才是当时正在持续的背景。</p>
 ${fold('when 和 while 各管什么','<p>when 后面常跟一个短动作：I was waiting when it started to rain。while 后面常跟正在持续的动作：While I was waiting, a dog ran up。两个都放进行时也可以：While I was reading, it was raining outside。</p>')}
 ${fold('不规则动词要一个个认','<p>run → ran，come → came，see → saw，leave → left，go → went，take → took，get → got。这些不加 ed，写经历时最容易在这里露馅：I saw it 不是 I seed it，I left 不是 I leaved。</p>')}`,
 intro:'站台的迟到说明里，几个动作赶在一起。听的时候先抓“正在做”的那一件，再看是哪件事把它打断了。',
 voice:'赶车的人 · 三句。一句当时在做什么，一句什么时候响的，一句后来怎样。',
 zh:'我正在找车票，电话响了。我打电话的时候，车到了。',
 sound:'I was looking for my ticket when my phone rang. / While I was on the phone, the train arrived. was looking 被 when 打断；rang 是 ring 的过去式。While 后面跟 on the phone，说明的是同一段时间。',
 dictate:({fill})=>`<p>电话响的时候，他在做什么？</p>${fill('doing','looking for my ticket','只写“正在做”的那件事，四个词','when 前面的 was …')}${fill('sound','rang','电话做了什么？只写动词过去式','my phone …')}${fold('核对','<p>looking for my ticket / rang。was looking 是背景，rang 是打断；问“电话响时在做什么”，答案在 when 前面。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>把三张照片排好序</h2><p>有人把三张照片的顺序打乱了。听这段说明，把顺序排回来。</p>${hear('I was waiting for the bus when it started to rain. I ran back home to get an umbrella. Then I called a taxi.','听这段经历')}${pick('order','事情的顺序是哪一种？',['等车 → 下雨 → 回家拿伞 → 打车','下雨 → 等车 → 打车 → 回家拿伞','打车 → 等车 → 下雨 → 回家拿伞'],'开始是 was waiting for the bus，when 引出下雨；接着 ran back home 拿伞；最后 Then 才叫车。')}
 <p>轮到你讲：先说你昨天正做着什么，再说一件突然发生的小事。录两句话，再让同伴猜先后。</p>${mic()}${note('story','背景一句，意外一句。')}${fold('核对','<p>I was walking to the station when I saw a dog under a bench. It was wearing a red collar. 先用 was + ing 铺背景，再用 saw 把意外放进来。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">德牧在记昨天的事，过去式和 -ing 形式要一个一个核对。</p>
 <p>“雨伞”，一个 m 两个 l。</p>${fill('umbrella','umbrella','写出完整的词：um___lla（雨伞）','中间只写一个 m，结尾两个 l')}
 <p>run 的 -ing 形式。</p>${fill('running','running','写出 -ing 形式：run → ____','双写 n')}
 <p>see 的过去式。</p>${fill('saw','saw','写出过去式：see → ____','s-a-w')}
 <p>leave 的过去式。</p>${fill('left','left','写出过去式：leave → ____','l-e-f-t')}
 ${pick('was','哪一句写对了？',['I was waiting when it started to rain.','I was wait when it started to rain.','I waiting when it started to rain.'],'过去的背景用 was + wait 的 ing 形式 waiting；when 后的 started 是过去式。')}
 ${pick('while','哪一句对？',['While I was reading, Ben called.','While I read was, Ben called.','While I was read, Ben called.'],'while 后面跟正在持续的动作：was reading。')}`,
 talk:({model,mic})=>`<h2>先铺背景，再放意外</h2>${model('I was waiting outside the station when it started to rain.','我正在车站外等，突然下起雨来。')}${model('I was about to close my umbrella when the dog ran up again.','我正要收伞，那只狗又跑了过来。')}
 <p>把两行藏起来。讲一件你昨天经历的小事：一句 I was… 铺背景，一句 when… 放意外。录音时把 when 读轻，把意外动词读清楚。</p>${mic()}
 <p>听完自己的录音，检查两个动词：was 后面的那个有没有 -ing？when 后面那个是不是过去式？</p>`,
 follow:({hear,note,mic})=>fold('同伴皱眉：那中间呢？',`${hear('Wait, what happened between the rain and the taxi?','听同伴追问')}<p>你刚才漏了回家拿伞那一段。把那处空白补上，并说明它发生在什么时候。</p>${mic()}${note('gap','补上遗漏的那一步。')}${fold('核对','<p>After the rain started, I ran home and got an umbrella. Then I called a taxi. 用 After… 或 Then 把补的时间点放准，别只说 I got an umbrella。</p>')}`),
 write:()=>`<h2>写一段简短的经历</h2><p>写一件上周发生的小事，三到四句：当时你正在做什么，什么事打断了你，后来怎么了。至少用两个过去进行时和一个一般过去时，别忘了 see / saw、leave / left 这类不规则变化。</p>`,placeholder:'I was … when …\nThen …\nLater …',
 edit:({card})=>`<blockquote lang="en">I was waiting for the bus when I saw a dog run past.<br>I left my bag on the bench and ran after it.<br>Its owner was looking for it at the station.</blockquote>`+card('I was waiting for the bus when I saw a dog run past. I left my bag on the bench and ran after it. Its owner was looking for it at the station.','我正在等公交，忽然看见一只狗跑过去。我把包留在长椅上追了上去，它的主人正在车站找它。','see sb do sth 里用原形 run；leave 的过去式是 left，run 的过去式还是 ran。最后一句 was looking 是当时的背景。'),
 translate:()=>`<p>“正在等……，这时……”用 <b>I was waiting for the bus when it started to rain.</b> 背景用 was + doing，意外用一般过去时。</p><p><s>I waited for the bus when it was starting to rain.</s> 把两半的关系说反了：原意是等车时下起雨，不是下雨时才开始等车。when 后面接的才是突然发生的那件。</p>`,
 extra:({extension})=>extension('由于我在外面等车时突然下起了雨，只好跑回宿舍拿伞，结果错过了第一班公交车。','<p>Because it suddenly started to rain while I was waiting outside, I had to run back to my dorm for an umbrella and missed the first bus.</p><p>“正在等车时下雨”用 while I was waiting；“只好”用 had to + 原形；“结果错过”与 ran 并列，共用过去式 missed。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换三张照片</h2><p>相册里又有三张照片。A 一把红伞靠在长椅上；B 一只狗在长椅下面；C 一辆出租车停在站台外。</p>${hear('It was raining hard, so I stood under the station roof. Then I saw a dog under a bench. A woman came up with a red umbrella, and we shared a taxi.','听照片背后的故事')}
 ${pick('order','哪一组顺序对得上？',['红伞 → 狗在长椅下 → 出租车','出租车 → 红伞 → 狗在长椅下','狗在长椅下 → 出租车 → 红伞'],'先是站着躲雨、看见狗；然后女人拿着红伞走来；最后一起坐出租车。照片按事情先后排。')}
 ${fill('why','it was raining hard','他们为什么站在站台顶棚下？写四个词','It was …')}
 <p>不看文字，用自己的三句话讲一遍：先背景，再意外，最后结果。录下来，看别人能不能排出顺序。</p>${mic()}${note('three','三句。')}${fold('核对','<p>It was raining hard, so I stood under the station roof. I saw a dog under a bench, and then a woman came up with a red umbrella. We shared a taxi. 背景、意外、结果各一句，时间和连接词不要丢。</p>')}`,
 tomorrow:({fill})=>`<p>写出 see 的过去式。</p>${fill('next','saw','只写一个词','不规则变化')}${fold('核对','<p>saw。see–saw–seen；一般过去时用 saw，完成时才用 seen。</p>')}`
};

readerChapters['A2-04']={
 open:()=>`<p class="leadline">工作室里，长毛德牧对着屏幕上的新画笔发愁。一个用过的软件，几张做好的海报，偏偏这项新工具它还没碰过。</p><p>它问了一圈：谁用过？做过几张？新功能试了没有？每个人的回答里，都有一句是“还没”。</p><p>读完后，把已经做完的事和还在等着的事分开。</p>`,
 read:({hear,pick})=>`<p><i>Have you used this program before?</i> 问的是到现在为止有没有过这种经历。<i>I haven’t tried the new brush yet.</i> yet 放在句尾，表示“到目前为止还没有”，以后可能试。</p>
 <p>${hear('I’ve made a few posters with it.','听做过的')}　${hear('I haven’t tried the new brush yet.','听还没做的')}</p>
 <h2>海报任务清单</h2><blockquote lang="en">[✓] choose three photos<br>[✓] write the captions<br>[ ] print the big map — waiting for the printer<br>[✓] make a test poster<br>[ ] take the night photos — waiting for a new light</blockquote>
 ${pick('waiting','哪两项还在等？',['打印大地图和拍夜景','写说明和做样张','挑照片和拍夜景'],'方括号空着的两项才是没做完的：一项等打印机，一项等新灯。打勾的三项已经完成。')}
 <p><i>I tried it last night.</i> 一说出昨天的具体时间，就换回一般过去时，不再用 have。<i>It works better with a pen.</i> 说的是试过之后看到的结果。</p>
 ${fold('have 和过去分词','<p>现在完成时 = have / has + 过去分词。规则动词加 ed：used, tried（y 变 i）；不规则要背：make → made，see → seen，do → done，write → written。主语是 he / she 时用 has。</p>')}
 ${fold('already、yet、ever 站哪儿','<p>ever 多用在问句：Have you ever tried…? already 放 have 和分词之间或句尾：I’ve already finished it. yet 放否定句和疑问句末尾：I haven’t tried it yet. / Have you tried it yet?</p>')}`,
 intro:'录音笔里是三个人在项目群里报进度。谁做完了、谁还在等、谁只是听过没试过，听清每一句的尾巴。',
 voice:'项目成员 · 三句。前两句说做过的，最后一句说没做的。',
 zh:'这台相机我用过两次。上周六我把它带去了集市，不过视频模式我还没试。',
 sound:'I’ve used the camera twice. / I took it to the market last Saturday, but I haven’t tried the video mode yet. used 的 d 和后面连；I’ve 只有一拍。last Saturday 一出现，前半句就落到一般过去时 took。but 后面 haven’t … yet 才是没做的。',
 dictate:({fill})=>`<p>按录音填写。</p>${fill('times','twice','相机用过几次？只写次数','I’ve used the camera …')}${fill('todo','video mode','还没试的功能是什么？两个词','haven’t tried … yet')}${fold('核对','<p>twice / video mode。twice 是两次；没试的是 video mode，去集市和拍照都已经做过。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>项目近况：还差什么</h2><p>负责人念了一段进度。听清哪件事还在等。</p>${hear('We’ve finished the posters and we’ve already sent the emails. We haven’t booked the room yet.','听项目近况')}${pick('todo','哪件事还没有做？',['订房间','做海报','发邮件'],'finished 和 already sent 说明前两件做完了；haven’t booked … yet 才是还欠着的。')}
 <p>负责人误以为全都结束了。用两句话澄清：哪些好了，哪一样还没，什么时候能好。</p>${mic()}${note('update','已完成 / 还没 / 何时')}${fold('核对','<p>We’ve finished the posters and sent the emails, but we haven’t booked the room yet. I’ll book it this afternoon. 先用 but 把差距点出来，再给一个时间，对方才知道能不能等。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">进度表上几个词被键盘敲错了。德牧请你按读音把原形和过去式写对。</p>
 <p>try 的过去式：</p>${fill('tried','tried','写出过去式：try → ____','y 变 i 加 ed')}
 <p>use 的过去式（也是过去分词）：</p>${fill('used','used','写出：use → ____','以 e 结尾只加 d')}
 <p>make 的过去分词：</p>${fill('made','made','写出过去分词：make → ____','m-a-d-e')}
 <p>“海报”，以 er 收尾，结尾加 s 变复数：</p>${fill('posters','posters','写出复数：poster → ____（海报）','直接加 s')}
 ${pick('wrong','哪一句对？',['I finished it yesterday.','I’ve finished it yesterday.','I’ve finish it.'],'yesterday 是具体的过去时间，用一般过去时 finished，不用 have；have 后面要用过去分词 finished。')}
 ${pick('yet','哪一句在说“我还没试过”？',['I haven’t tried it yet.','I haven’t tried it already.','I didn’t tried it yet.'],'yet 放在否定句末尾；didn’t 后面要跟原形 try，不用 tried。')}`,
 talk:({model,hear,mic})=>`<h2>先说经历，再补一次具体的</h2>${model('Have you used this program before?','以前用过这个软件吗？')}${model("I haven't tried the new brush yet.",'新笔刷还没试。')}
 <p>把两行藏起来。说一件你做过的事（用现在完成时），再补一句你是什么时候、在哪儿做的（用一般过去时）。录三句。</p>${mic()}
 <p>${hear('Have you tried the new light?','对方换了一样东西问')} 试过就说 When；没试过就把 yet 带上。</p>`,
 follow:({hear,note,mic})=>fold('对方以为一切都做完了',`${hear('So everything is finished, right?','听对方确认')}<p>其实印地图还在等打印机。纠正他，同时说清缺的是哪一步。</p>${mic()}${note('clarify','一句澄清，一句还缺什么。')}${fold('核对','<p>Not quite. We’ve printed the posters, but we haven’t printed the big map yet. We’re still waiting for the printer. Not quite 比 No 委婉，yet 把“只是暂时没做”说清。</p>')}`),
 write:()=>`<h2>更新一条进度消息</h2><p>项目群在等你的更新。写三句：已经做完的两件事，还没做的一件事，以及你打算什么时候做完。注意 has / have 后的过去分词和缩写。</p>`,placeholder:'We’ve already …\nWe haven’t … yet.\nI’ll …',
 edit:({card})=>`<blockquote lang="en">We’ve chosen the photos and made a test poster.<br>We haven’t printed the big map yet.<br>I’ll print it tomorrow morning.</blockquote>`+card('We’ve chosen the photos and made a test poster, but we haven’t printed the big map yet. I’ll print it tomorrow morning.','我们选好了照片、做了样张，但大地图还没打印。我明天上午去印。','We’ve = We have；chosen 是 choose 的过去分词，made 是 make 的。haven’t printed … yet 给未完成的动作留一个尾巴。'),
 translate:()=>`<p>“做过”用现在完成时：<b>I’ve used this program before.</b> “还没”把 yet 放句尾：<b>I haven’t tried the new tool yet.</b></p><p><s>I have used this program ago.</s> ago 只能和一般过去时连用：I used this program two years ago。说“以前用过”用 before 更自然。</p>`,
 extra:({extension})=>extension('虽然团队已经完成了大部分海报，但负责打印的成员还没有收到新的墨水，所以大地图仍未付印。','<p>Although the team has finished most of the posters, the member in charge of printing hasn’t received the new ink yet, so the big map still hasn’t been printed.</p><p>Although 引出让步，主句不能再加 but；“负责打印”用 in charge of printing；hasn’t been printed 是被动，地图是被印的。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换成一次旅行经历</h2><p>德牧翻出另一位朋友的旅行语音，听她今年做过什么。</p>${hear("I've been to three cities this year. I went to York in March, and I'm going again next week.",'听旅行经历')}
 ${pick('count','她今年去过几座城市？',['三座','两座','一座'],'three cities；约克是其中一座，三月去过一次，下周还要再去。')}
 ${fill('when','in March','只写时间短语：Went to York ____','in + 月份')}
 <p>换你讲：说一件今年做过的事（现在完成时），再给一次具体的时间和地点（一般过去时）。录两句。</p>${mic()}${note('travel','完成时一句，过去时一句。')}${fold('核对','<p>I’ve visited two new cities this year. I went to Hangzhou in May. 前一句说经历，后一句说具体哪一次；两句时态不同，不是写错。</p>')}`,
 tomorrow:({fill})=>`<p>补全问句：你试过它吗？</p>${fill('next','Have you tried it yet?','写完整问句','用现在完成时，句尾加 yet')}${fold('核对','<p>Have you tried it yet? tried 是 try 的过去分词；yet 放问句末尾，问“到现在试了没有”。</p>')}`
};
