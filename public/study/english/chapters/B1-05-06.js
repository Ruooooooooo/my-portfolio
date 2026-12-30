"use strict";
readerChapters['B1-05']={
 open:()=>`<p class="leadline">社区服务处前台，小海豹对着电脑皱眉。一位顾客来投诉：同一笔订单，账单上出现了两笔十二镑的扣款。</p><p>小海豹翻出订单、银行截图和退换条款，把能当证据的都排开：时间、金额、政策，一样一样对。</p><p>读完后，从三样材料里挑出最有用的那一条。</p>`,
 read:({hear,pick})=>`<p><i>I was charged twice for the same order.</i> 先说“被扣了两次”，把问题摆到最前；<i>Could you check whether the second charge went through?</i> whether 引出的部分要按陈述语序排：the second charge went through，不是 did the second charge go through。</p>
 <p>${hear('was charged twice','听“被扣了两次”')}　${hear('went through','听“扣款成功”')}</p>
 <h2>订单、账单与条款</h2><blockquote lang="en">ORDER 286　one print　£12　14 May 09:12<br>BANK STATEMENT　14 May 09:12　−£12　·　14 May 09:13　−£12<br>POLICY　Duplicate charge: refund to the original card within 3 days.</blockquote>
 ${pick('evidence','哪一条最能证明“被扣了两次”？',['同一分钟前后两笔 −£12 的银行记录','订单号 286','政策里的 3 天'],'两笔 −£12 的时间只差一分钟，金额相同、订单只有一张。订单号只能定位，政策只说怎么退。')}
 <p><i>If it did, please refund it to the original card.</i> it 指第二笔款。退到“原卡”用 to the original card；查一笔款用 look into；负责某事用 deal with。</p>
 ${fold('间接问句：问句的词，陈述的语序','<p>Could you check whether the second charge went through? / Could you tell me when the refund will arrive? 主句已经是 Could you…，后面的问句不再倒装：不说 when will the refund arrive，而说 when the refund will arrive。whether 表示“是否”。</p>')}
 ${fold('客服里常配对的动词和介词','<p>charge sb for sth 为某物收费；pay for sth 为……付钱；refund sth to the original card 退到原卡；pay by card 用卡支付；look into a problem 调查；go through 交易成功。介词跟着动词走，别按中文直译成 refund on the card。</p>')}`,
 intro:'客服电话录音里，顾客在说明情况。听清楚：问题是什么，证据有哪些，下一次什么时候再联系。',
 voice:'顾客 · 三句。先摆事实，再说当前状态，最后给条件。',
 zh:'第一笔已经扣成了。第二笔还在处理中。只有两笔都扣成了，我们才能退款。',
 sound:'The first payment went through. / The second one is still pending. / We can only issue a refund if both payments are completed. went through 是交易成功。pending 是“还在处理中”，结果未定。only … if 把退款限制在一个条件下。',
 dictate:({fill})=>`<p>按录音填。</p>${fill('first','went through','第一笔怎么样了？两个词','The first payment …')}${fill('second','pending','第二笔呢？只写一个词','is still …')}${fold('核对','<p>went through / pending。第一笔已成功，第二笔还没定，所以退款只能等两笔都确认。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>客服查完以后</h2><p>客服回了电话，说清了结果和下一次联系的时间。</p>${hear("I've checked your order. The second payment didn't go through, so there's nothing to refund. If it still shows on your statement on Friday, call us again.", '听客服的回答')}${pick('when','什么时候需要再联系？',['周五账单上还显示的话','今天立刻','不用再联系了'],'第二笔没有扣成；condition 是 If it still shows on your statement on Friday，那就周五再看。')}
 <p>把客服的结论和下一步给自己记一条语音：查到了什么、要不要现在做什么、什么时候再看。</p>${mic()}${note('note','三句。')}${fold('核对','<p>The second payment didn’t go through, so there’s nothing to refund now. If it still shows on my statement on Friday, I’ll call again. 先给结论，再给条件，最后说下一步。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">小海豹在写客服记录，几个词请你核对。</p>
 <p>“扣款”，六个字母。</p>${fill('charge','charge','写出单词：____（扣款）','c-h-a-r-g-e')}
 <p>“账单”，state + ment。</p>${fill('statement','statement','写出单词：____（账单）','state + ment')}
 <p>“是否”，七个字母。</p>${fill('whether','whether','写出单词：____（是否）','w-h-e-t-h-e-r')}
 ${pick('order','哪一句语序对？',['Could you tell me when the refund will arrive?','Could you tell me when will the refund arrive?','Could you tell me when does the refund arrive?'],'Could you tell me 后面用陈述语序：when the refund will arrive，不再把 will 提前。')}
 ${pick('prep','哪一句搭配对？',['Please refund it to the original card.','Please refund it on the original card.','Please refund it in the original card.'],'退款到原卡用 to；pay by card 用卡付款，介词不同。')}`,
 talk:({model,hear,mic})=>`<h2>三句话：问题、证据、请求</h2>${model('I was charged twice for the same order.', '同一笔订单，我被扣了两次钱。')}${model('Could you check whether the second charge went through?', '能帮我查一下第二笔是否真的扣成了吗？')}
 <p>把两行藏起来。不背稿，讲一次“重复付款”的经过：什么时候买的、账单上是什么样、你希望对方做什么。录三句。</p>${mic()}
 <p>${hear('Have you got the receipt?','客服问凭证')} 回答带上时间和金额：Yes, I’ve attached the receipt and marked both payments.</p>`,
 follow:({hear,note,mic})=>fold('客服给出两个方案',`${hear('We can refund the second payment to your card, or give you a coupon for the shop. Which would you prefer?','听客服给方案')}<p>你要退款，不要优惠券。选一个，并复述下一步会怎样。</p>${mic()}${note('choose','选择 + 复述下一步。')}${fold('核对','<p>I’d prefer the refund to my card. So you’ll refund the second payment within three days, right? 用 I’d prefer… 明确选择；用 So… 把对方接下来做什么读回去。</p>')}`),
 write:()=>`<h2>写一封简洁的客服邮件</h2><p>就这次重复扣款写一封邮件，分三段：第一段订单号、时间、金额；第二段你看到的事实和已附的证据；第三段你的具体请求。不写情绪，只写信息和诉求。</p>`,placeholder:'Order …, on …, £…\nThe receipt shows …, but …\nCould you …?',
 edit:({card})=>`<blockquote lang="en">I’m writing about order 286. On 14 May my bank statement showed two payments of £12 for one print.<br>I collected just one copy, and I’ve attached the receipt with both payments marked.<br>Could you check whether the second charge went through? If it did, please refund it to the original card.</blockquote>`+card('I’m writing about order 286. The receipt shows one print, but my bank statement shows two payments of £12 on the same date. Could you check whether the second charge went through? If it did, please refund it to the original card.','我想询问 286 号订单。收据上只有一张照片，可银行账单显示同一天有两笔 12 英镑的扣款。能查一下第二笔是否扣成了吗？如果扣成了，请原卡退回。','第一段订单信息，第二段事实与证据，第三段请求加条件。whether 从句用陈述语序。'),
 translate:()=>`<p>“同一笔订单被扣了两次款。能帮我查一下吗”：<b>I was charged twice for the same order. Could you check it for me?</b> 用被动把“被扣款”这件事放前面。</p><p><s>I charged twice for the same order.</s> 主语换成 I 就成“我向别人收费”了，要说 was charged。问“查一下”用 check it for me，不用 check me。</p>`,
 extra:({extension})=>extension('如果这笔重复扣款在三个工作日内仍未退回，请保留银行截图，并凭订单号再次联系客服，而不要重复提交同一笔订单。','<p>If the duplicate charge has not been refunded within three working days, keep a screenshot of your bank statement and contact support again with your order number rather than placing the same order a second time.</p><p>“在……之内”用 within；“凭订单号”用 with your order number；“而不是”用 rather than + 动名词 placing。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换成快递错送</h2><p>这回不是扣款，而是包裹送错了门口。</p>${hear('My parcel was delivered to number 12 instead of number 14. The photo shows a blue door — mine is green. Could you ask the courier to collect it and bring it to me?','听顾客说')}
 ${pick('what','问题是什么？',['包裹送到了 12 号，应送 14 号','包裹丢了','地址上的门是蓝色的'],'delivered to number 12 instead of number 14 说错送；蓝门只是照片证据，顾客自己家的门是绿的。')}
 ${fill('ask','collect it and bring it to me','顾客希望快递员做什么？写六个词','ask the courier to …')}
 <p>你是客服。用三句话回复：确认问题、说清下一步（联系快递员取回重送）、给一个能再联系的时间。</p>${mic()}${note('reply','三句。')}${fold('核对','<p>I’m sorry your parcel went to number 12 by mistake. I’ll ask the courier to collect it and bring it to number 14. We’ll call you again by tomorrow afternoon. 先道歉确认，再给可执行的下一步和时间上限。</p>')}`,
 tomorrow:({fill})=>`<p>“能查一下第二笔是否扣成了吗”：Could you check ____ the second charge went through?</p>${fill('next','whether','只写一个词','表示“是否”')}${fold('核对','<p>whether。whether 后面接陈述语序：the second charge went through，别写成 did it go through。</p>')}`
};

readerChapters['B1-06']={
 open:()=>`<p class="leadline">图书馆长桌旁，企鹅在给一篇短文改稿。大家都说阅览室受欢迎是因为窗外有河，可它指着照片：朝河的椅子空着，靠白墙的座位最抢手。</p><p>它把四张剪成条的文字推到你面前，顺序打乱了。拼回去，中间那根“主心骨”才立得住。</p><p>读完后，找到能当主题句的那一条。</p>`,
 read:({hear,pick})=>`<p>先看转折词：<i>Yet the chairs facing the river are usually empty.</i> 前面是“人们常说”，Yet 之后才是作者的观察。最后一句用比较级收住：<i>A view helps, but a place to plug in helps more.</i></p>
 <p>${hear('the chairs facing the river','听“朝河的椅子”')}　${hear('a place to plug in','听“能插电的位置”')}</p>
 <h2>四张剪乱的纸条</h2><blockquote lang="en">A　A view helps, but a place to plug in helps more.<br>B　People often say the reading room is popular because of the view.<br>C　Yet the chairs facing the river are usually empty.<br>D　The busiest seats are beside an ordinary white wall: they are the only ones with sockets.</blockquote>
 ${pick('order','哪一组顺序能成一段？',['B → C → D → A','B → A → C → D','D → C → B → A'],'B 先摆出常见说法，C 用 Yet 转折，D 给出观察和原因（sockets），A 用比较收尾。')}
 <p>段落靠两条线缝住：<b>代词</b>（Those are the only seats…）和<b>重复的关键词</b>（chairs → seats → sockets）。读完一段，试着用一句话说出它想让你相信什么。</p>
 ${fold('主题句可以在最后','<p>先摆现象、再给解释的段落，主题句常落在结尾：A view helps, but a place to plug in helps more. 写议论时，主题句放开头最稳；放结尾也行，但前面每一句都得往同一个方向走。</p>')}
 ${fold('Yet、but 和 although','<p>Yet 和 but 都能把前后两半对立起来，yet 更书面；although 引出让步从句，后面主句不再加 but：Although the chairs face the river, they are usually empty. 写段落时选一种，别叠用。</p>')}`,
 intro:'咖啡馆的录音里，讲者在说一个和椅子有关的观察。先听主句，再听支撑它的例子。',
 voice:'常客 · 三句。先说椅子好看却没人坐，再给真正的原因。',
 zh:'新咖啡馆有漂亮的椅子，可大多数客人站在外面。外面的小桌能晒到早晨的太阳。那才是冬天大家愿意再来的原因。',
 sound:'The new café has beautiful chairs, yet most customers stand outside. / The small outdoor tables get the morning sun. / That’s what brings people back in winter. yet 把“好看”和“没人坐”翻了过来。That’s what 指向刚说出口的原因，是结论句的信号。',
 dictate:({fill})=>`<p>按录音填。</p>${fill('problem','stand outside','客人不坐好看的椅子，而是在哪儿？两个词','most customers …')}${fill('reason','the morning sun','真正把客人带回来的原因是什么？三个词','get …')}${fold('核对','<p>stand outside / the morning sun。椅子只是陪衬，阳光才是作者想让你相信的原因。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>哪句是结论，哪句是例子</h2><p>一段解释里，结论和例子夹在一起。听清各是哪一句。</p>${hear("Most students don't read in the library because it's quiet. They go there because the wifi is fast. Last week I timed a download in the reading room: two seconds.", '听一段解释')}${pick('main','这段话的结论是什么？',['学生去图书馆主要是为了网速','学生去图书馆是因为安静','图书馆的下载只要两秒'],'because it’s quiet 是被否定的表面理由；because the wifi is fast 才是结论；两秒是举出的例子。')}
 <p>你不同意这个结论。用“观察—解释—证据”三句话说出你的看法，录下来。</p>${mic()}${note('view','结论 + 理由 + 一个例子。')}${fold('核对','<p>I don’t think students go there mainly for the wifi. They go because they need a quiet place to study. Last week, when the wifi was down, the room was still full. 先给结论，再换一个理由，最后用一个具体事实支撑。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">企鹅在改稿，几个词请你核对。</p>
 <p>“插座”，六个字母。</p>${fill('socket','socket','写出单词：____（插座）','s-o-c-k-e-t')}
 <p>“普通的”，八个字母。</p>${fill('ordinary','ordinary','写出单词：____（普通的）','or-di-na-ry')}
 <p>busy 的最高级：</p>${fill('busiest','busiest','写出最高级：busy → ____','y 变 i 加 est')}
 ${pick('yet','哪一句是“可朝河的椅子通常空着”？',['Yet the chairs facing the river are usually empty.','Yet the chairs face the river are usually empty.','Yet the chairs facing the river are usual empty.'],'facing 短语修饰 chairs；usually 是副词，不能换成形容词 usual。')}
 ${pick('col','哪一句写对了？',['A view helps, but a place to plug in helps more.','A view helps, but a place to plug in helps most.','A view helps, but a place to plug in help more.'],'两者比较用 more；a place 是单数，helps 带 s。')}`,
 talk:({model,hear,mic})=>`<h2>一个观察，一个解释，一条证据</h2>${model('The main reason is simpler than it sounds.', '主要原因其实没那么复杂。')}${model('A view helps, but a place to plug in helps more.', '好风景有用，能插电更有用。')}
 <p>把两行藏起来。用三句话解释一个日常现象：先说大家都以为的原因，再用一个你自己的观察推翻它，最后给一句结论。录三句。</p>${mic()}
 <p>解释里可以带一个例子，但记住：<b>例子是证据，不是结论</b>。说结论时用 The real reason is… 或 That’s what… 收住。</p>`,
 follow:({hear,note,mic})=>fold('读者复述你的意思',`${hear('So you’re saying the view doesn’t matter at all?','听读者复述')}<p>他把你的意思听过头了。澄清：不是完全没用，只是没有插座重要。</p>${mic()}${note('clarify','一句澄清 + 一句重述。')}${fold('核对','<p>Not exactly. The view helps, but the sockets matter more. 用 Not exactly 缓一步，再用 but 把两层意思并回去；别只回 No。</p>')}`),
 write:()=>`<h2>写一个中心明确的段落</h2><p>用四到五句写一个你观察到的现象：一句提出大家常以为的原因，一句用 Yet 转折给出你的观察，一两句给解释或例子，最后一句用比较或判断收住。写完删掉一句与中心无关的话。</p>`,placeholder:'People often say …\nYet …\nThe reason is …\n… helps more.',
 edit:({card})=>`<blockquote lang="en">People often say students go to the café for the coffee.<br>Yet the cheapest table, by the door, is always full.<br>It is the only one beside a power socket.<br>The coffee helps, but the socket helps more.</blockquote>`+card('People often say students go to the café for the coffee. Yet the cheapest table, by the door, is always full, because it is the only one beside a power socket. The coffee helps, but the socket helps more.','人们常说学生去咖啡馆是为了咖啡。可门边最便宜的那张桌子总是满的，因为只有它旁边有插座。咖啡有用，插座更有用。','第一句摆常见说法，Yet 转折，because 给解释，最后用比较句收束。四句都围着同一个中心。'),
 translate:()=>`<p>“这些座位受欢迎，主要因为旁边有插座”：<b>These seats are popular mainly because they have power sockets nearby.</b> mainly 放在 because 前，把主要原因说清。</p><p><s>These seats are popular because of near have sockets.</s> because of 后只能接名词或动名词；接句子要用 because they have…。near 是介词，不能作动词。</p>`,
 extra:({extension})=>extension('与其说读者是被窗外的风景吸引，不如说他们更在意座位旁边有没有可以给电脑充电的插座。','<p>Rather than being attracted by the view outside the window, readers care more about whether there is a socket beside their seats for charging a laptop.</p><p>“与其说……不如说……”用 Rather than + 动名词；“更在意”用 care more about；“有没有”用 whether there is；充电线/充电用 for charging。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一个话题：雨天里的工作室</h2><p>同一个套路，换一个场景。听这段观察，找出它的主心骨。</p>${hear('Our workshop is busy on rainy days, not sunny ones. People come in to wait for the rain to stop. Last Saturday it poured, and every bench was full.', '听这段观察')}
 ${pick('main','作者想让你相信的是什么？',['雨天人多，是因为大家进来躲雨','晴天人更多','周日的工作室最安静'],'busy on rainy days, not sunny ones 是观察；come in to wait for the rain 是原因；上周六满座是例子。')}
 ${fill('evidence','every bench was full','上周六下雨时是什么景象？写四个词','It poured, and …')}
 <p>用“主心骨”那一套写三句话，讲另一种现象（比如食堂哪个窗口排队最长）。先观察，再解释，最后给一句收束。</p>${mic()}${note('para','三句。')}${fold('核对','<p>The noodle window is always the longest queue, yet it is the cheapest. Students choose it because a bowl costs only six yuan. Price, not variety, decides where they line up. 一句观察、一句原因、一句结论，例子不抢主心骨。</p>')}`,
 tomorrow:({fill})=>`<p>“好风景有用，能插电更有用”：A view helps, but a place to plug in ____ ____.</p>${fill('next','helps more','填两个词','比较级')}${fold('核对','<p>helps more。两者比较用 more；a place 是单数，动词用 helps。</p>')}`
};
