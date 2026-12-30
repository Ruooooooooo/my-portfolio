"use strict";
readerChapters['A2-07']={
 open:()=>`<p class="leadline">图书馆阅览室门口换了新的规则牌。企鹅站在牌子旁边，逐个回答来客的问题，可每个人问的都不是同一件事。</p><p>一个人问要不要预约，一个人问能不能带水，还有人举着钢笔站在旧地图前面。企鹅只能把“不必”“必须”和“不许”分开说。</p><p>读完后，把规则里“必须做”“可以不做”“不准做”各挑一条出来。</p>`,
 read:({hear,pick})=>`<p><i>You don’t have to book a seat, but you must bring ID.</i> don’t have to 是“不必”，做不做由你；must 是“必须”。两个都带否定意味的词，管的分量完全不同。</p>
 <p>${hear('don’t have to','听“不必”')}　${hear('must','听“必须”')}</p>
 <h2>阅览室规则与开放时间</h2><blockquote lang="en">READING ROOM — RULES<br>Open to everyone. No booking needed.<br>Bring ID. Bags in lockers.<br>Pencil only near the old maps.<br>Weekends: no food or drink inside.<br>Weekdays: a bottle of water is OK.</blockquote>
 ${pick('weekend','周六下午，包里哪样东西能带进阅览室？',['什么吃的喝的都不行','一瓶水','三明治'],'Weekends 那一行是 no food or drink；a bottle of water 只在 Weekdays 那一行被允许。')}
 <p><i>Bags must stay in the lockers.</i> must + 原形，说的是硬规矩；<i>Please don’t use a pen near the old maps.</i> 是直接禁止。别把 don’t have to 读成“不准”——那件事只是可以不做。</p>
 ${fold('don’t have to 和 mustn’t','<p>You don’t have to bring a pen. 不必带笔，带了也行。You mustn’t bring a pen. 不许带笔。前者是自由，后者是禁令。要表达“你可以做”，用 You can…；表示“最好别”，用 You shouldn’t…。</p>')}
 ${fold('must 和 have to','<p>两者都表示“必须”。must 更常出现在告示、规则和说话人自己的坚持里；have to 更常出现在日常对话里，说外部规定：I have to wear ID at work。否定时意思分开：mustn’t 禁止，don’t have to 不必。</p>')}`,
 intro:'阅览室里的提醒被录了下来。听清楚哪些是必须、哪些可以选、哪些被明确禁止。',
 voice:'图书管理员 · 三句。先免票，再禁一样，最后允许一样。',
 zh:'今天不用买票。食物必须留在外面，不过可以带一瓶水进去。',
 sound:'You don’t need a ticket today. / You must leave food outside, but you can take a bottle of water in. don’t need 和 must 一软一硬。but 后面才是唯一被允许的东西：a bottle of water。',
 dictate:({fill})=>`<p>记下留在外面的和能带进去的。</p>${fill('leave','food','必须留在外面的是什么？只写名词','must leave … outside')}${fill('bring','a bottle of water','可以带进去的是什么？四个词','but 后面')}${fold('核对','<p>food / a bottle of water。must leave food outside 是硬规定；but 后面的 a bottle of water 是例外。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>哪一条是“不必”</h2><p>门口又换了一段提醒。三件事，分量各不一样。</p>${hear("You must show your student card at the door. You don't have to wear a mask. And please don't take photos.", '听门口提醒')}${pick('optional','哪一件事是“不必做”？',['戴口罩','出示学生证','拍照'],'must show 是必须；don’t have to wear 是不必；please don’t take photos 是禁止。')}
 <p>把这三条讲给刚到的同学听：哪件必须，哪件不必，哪件不许。录一句。</p>${mic()}${note('rules','三条。')}${fold('核对','<p>You must show your student card. You don’t have to wear a mask. And you mustn’t take photos. 把 don’t have to 改成 mustn’t，规则立刻变严；转述时别把这两者换掉。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">企鹅在重写规则牌，几个词请你按音补全。</p>
 <p>“铅笔”，pen + cil。</p>${hear('pencil','听第一个词')}${fill('pencil','pencil','写出完整的词：pen___（铅笔）','p-e-n-c-i-l')}
 <p>“票”，中间是 ck。</p>${fill('ticket','ticket','写出完整的词：ti___t（票）','t-i-c-k-e-t')}
 <p>“储物柜”，复数。</p>${fill('lockers','lockers','写出复数：locker → ____','加 s')}
 ${pick('mustnt','哪一句是“禁止拍照”？',['You mustn’t take photos.','You don’t have to take photos.','You can take photos.'],'mustn’t 是禁令；don’t have to 是“不必”。两条别用反。')}
 ${pick('dont','哪一句在说“不必预约”？',['You don’t have to book.','You mustn’t book.','You don’t need book.'],'don’t have to + 动词原形 book；need 后面要接 to book。')}`,
 talk:({model,hear,mic})=>`<h2>给新成员讲一条规则，再补一个建议</h2>${model("You don't have to book a seat.",'不必预约座位。')}${model('You must bring ID.','必须带证件。')}
 <p>把两行藏起来。给第一次来的同学讲三条规矩：哪件必须带、哪件不必做、哪件不能做。最后补一句建议：最好几点来，或者最好带什么。</p>${mic()}
 ${fold('建议怎么说','<p>You should book a seat at weekends. 是“最好预约”，语气比 must 软。You’d better… 更口语，也带一点提醒别出错的口气。规则用 must / mustn’t，建议用 should / shouldn’t，两条别混着用。</p>')}`,
 follow:({hear,note,mic})=>fold('同伴以为必须预约',`${hear('So I have to book a seat first, right?','听同伴问')}<p>他指着手里的预约页面。告诉他不必，并指给他看规则牌上的依据。</p>${mic()}${note('no-need','一句纠正，一句依据。')}${fold('核对','<p>No, you don’t have to book. The rule says the room is open to everyone, and no booking is needed. 用 don’t have to 纠正；把牌子上 open to everyone 念出来当依据。</p>')}`),
 write:()=>`<h2>写三条给访客的提醒</h2><p>替阅览室写三条简明提醒：一条“必须”，一条“不必”，一条“不许”。每条不超过一句，检查否定词有没有用对，别把“不必”写成“禁止”。</p>`,placeholder:'You must …\nYou don’t have to …\nPlease don’t …',
 edit:({card})=>`<blockquote lang="en">You must bring your ID.<br>You don’t have to book a seat.<br>Please don’t use a pen near the old maps.</blockquote>`+card('You must bring your ID. You don’t have to book a seat, but please don’t use a pen near the old maps.','必须带证件。不必预约座位，但请不要在旧地图旁用钢笔。','must、don’t have to、please don’t 三条各管一件事。用 but 把后两条接起来时，注意前后说的是两件不同的事。'),
 translate:()=>`<p>“不必预约，但必须带学生证”：<b>You don’t have to book, but you must bring your student ID.</b> 两个分句各留一个情态动词。</p><p><s>You mustn’t book, but you must bring student ID.</s> mustn’t book 变成“禁止预约”，和原意相反；student ID 前加了 your 更具体，“带证件”也可以写 bring ID。</p>`,
 extra:({extension})=>extension('为了不让旧地图受潮，阅览室规定读者只能使用铅笔抄写图注，钢笔一律留在门外的储物柜里。','<p>To keep the old maps dry, the reading room requires readers to use only pencils for copying captions and to leave all pens in the lockers outside the door.</p><p>“规定某人做某事”用 require sb to do；“只能使用铅笔”用 use only pencils；两个动作共用 to：to use … and to leave…。</p>'),
 apply:({hear,pick,note,mic})=>`<h2>换一份告示：自行车停放</h2><blockquote lang="en">BIKE PARKING<br>Don’t leave bikes in the hall. Use the racks behind the library.<br>You don’t have to lock your bike inside the racks, but take your lights with you.<br>You MUSTN’T ride through the reading garden.</blockquote>
 ${pick('lights','把车停进车棚以后，车灯怎么办？',['带走','留在车上','锁进车棚'],'but take your lights with you：车可以不锁，灯却要随身带走。')}
 ${pick('where','自行车该停在哪儿？',['图书馆后面的车棚','走廊里','阅览花园'],'Use the racks behind the library 给出位置；走廊 Don’t leave，花园 MUSTN’T ride。')}
 <p>把这张告示讲给刚买了新车的同学：哪两件事不必／不许做，哪件事必须注意。再告诉他照做之后会有什么不同。</p>${mic()}${note('bike','三条规则 + 一个结果。')}${fold('核对','<p>Don’t leave your bike in the hall; use the racks behind the library. You don’t have to lock it in the racks, but take your lights. And you mustn’t ride through the reading garden. 照做之后，走廊不被堵，灯也不会丢。</p>')}`,
 tomorrow:({fill})=>`<p>“不必预约”写出情态动词部分：You ____ ____ to book.</p>${fill('next','don’t have','只填两个词，含缩写','do 的否定 + have')}${fold('核对','<p>don’t have。don’t have to book 里面 have 不变成 has 或 had；整个短语表示“不必”。</p>')}`
};

readerChapters['A2-08']={
 open:()=>`<p class="leadline">走廊里的灯一闪一闪，像有人在里面按开关。浅色三花猫抱着胳膊站在楼梯口，已经看了好一会儿。</p><p>它说昨天还好好的，午饭后又开始；现在越来越糟。说完，它掏出手机拨给维修处。</p><p>读完后，替它把“哪里坏了、什么时候开始、什么时候方便上门”分清。</p>`,
 read:({hear,pick})=>`<p><i>The light in the hall keeps flickering.</i> keep + doing 表示“老是反复做”。<i>It was fine yesterday.</i> 昨天是好的，<i>It started again after lunch, and now it’s worse.</i> after lunch 给开始的时间，worse 说今天的情况。</p>
 <p>${hear('keeps flickering','听“一直闪”')}　${hear('after lunch','听什么时候开始的')}</p>
 <h2>维修时段与回信</h2><blockquote lang="en">REPAIR VISIT　Mon–Fri　9:00–12:00 / 14:00–17:00<br>REPAIR DESK: “The plumber can come on Wednesday morning, between 9 and 11. Is someone home?”</blockquote>
 ${pick('slot','你周三上午都有课，怎么回才合适？',['请看下午两点到五点之间能不能来','就约周三上午，家里没人也行','改到周三晚上'],'维修时段只在 Mon–Fri 的 9:00–12:00 和 14:00–17:00；上午没人在家，就该给下午的窗口。周三晚上不在服务时段里。')}
 <p><i>I’ll be home until four. After that, please call me first.</i> until four 是能等到四点为止；四点以后就得先打电话，不能直接上门。I’ll be home 是将来会处在家的状态。</p>
 ${fold('until 和 before','<p>until four 是“一直到四点为止”，动作可以持续到那个时刻；before four 是“四点以前”，强调在那之前。I’ll be home until four. 表示四点前都在家；I won’t be home before four. 表示四点前不在家。一个带词尾 t，意思全反。</p>')}
 ${fold('keep doing 和一次两次','<p>keep doing 强调反复或持续：The tap keeps dripping. 也可以说 keeps on dripping，语气更重。只发生了一次就说 It dripped once，别加 keep。</p>')}`,
 intro:'维修处的语音留言里，住户在报修。先记哪儿坏了，再记几点开始、什么时候能来。',
 voice:'住户 · 三句。先报故障，再说到家的时间，最后给一个时间窗。',
 zh:'厨房的水龙头一直在滴水。我三点前不在家。你们能在四点到五点之间来吗？',
 sound:'The kitchen tap keeps dripping. / I won’t be home before three. / Could you come between four and five? keeps dripping 一个 s 一个 ing。won’t be home before three 是“三点前不在”；between four and five 给出希望上门的时间窗。',
 dictate:({fill})=>`<p>记下故障和时间窗。</p>${fill('where','kitchen tap','哪儿坏了？两个词','keeps dripping 前面的名词')}${fill('when','between four and five','希望什么时候来？四个词','Could you come …')}${fold('核对','<p>kitchen tap / between four and five。before three 说明三点前没人，时间窗在四点与五点之间。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>哪儿不亮</h2><p>另一户人家也报了修。听清是哪儿、可能是什么坏了。</p>${hear("The bathroom light has been out since Monday. I think it's the bulb, not the switch.", '听另一段报修')}${pick('problem','问题出在哪儿？',['浴室灯从周一起就不亮，可能是灯泡','厨房水龙头一直滴水','走廊的灯一直在闪'],'bathroom light has been out 说的是不亮；bulb, not the switch 把可能的原因圈在灯泡上。')}
 <p>你是维修处。回一条语音：确认听到了什么，问一个还需要知道的信息（例如什么时候在家）。录下来。</p>${mic()}${note('reply','确认 + 追问。')}${fold('核对','<p>So the bathroom light has been out since Monday, and you think it’s the bulb. When will you be home? 复述里保留 since Monday；追问只问一个关键点，别一口气问四个问题。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">报修单上几个词被水洇了。请照音写对。</p>
 <p>“走廊”，结尾两个 l。</p>${fill('hall','hall','写出完整的词：h__l（走廊）','双写 l')}
 <p>“维修”，re + pair。</p>${fill('repair','repair','写出单词：____（维修）','r-e-p-a-i-r')}
 <p>flicker 的 -ing 形式。</p>${fill('flickering','flickering','写出 -ing 形式：flicker → ____','直接加 ing')}
 ${pick('keeps','哪一句是“水龙头一直滴水”？',['The tap keeps dripping.','The tap keeps drip.','The tap keeps to drip.'],'keep 后面接动名词 -ing：keeps dripping。')}
 ${pick('until','哪一句是“我四点前都在家”？',['I’ll be home until four.','I won’t be home until four.','I’ll be home before four only.'],'until four 是从现在到四点的整段时间；won’t be home until four 是“四点才到家”。')}`,
 talk:({model,hear,mic})=>`<h2>不用部件名，也能说清症状</h2>${model('The light in the hall keeps flickering.','走廊的灯一直闪。')}${model('Could someone take a look?','能找人来看一下吗？')}
 <p>把两行藏起来。报一样家里的毛病：哪儿、什么现象、什么时候开始。不会说“开关”没关系，用 keeps + 动作 或 won’t + 动作 把症状讲出来即可。</p>${mic()}
 <p>${hear('When will you be home?','维修处问时间')} 回答要给一个明确的截止时间，再加一个更晚的窗口。</p>`,
 follow:({hear,note,mic})=>fold('维修员提的时段你不在家',`${hear('Can I come on Tuesday at ten?','听维修员问')}<p>周二上午你有课，下午三点后都在。重新约一个，并口头确认一遍。</p>${mic()}${note('reschedule','先说明不行，再给新时段，最后确认。')}${fold('核对','<p>Tuesday morning doesn’t work for me. Could you come on Wednesday afternoon, between two and five? / So, Wednesday afternoon, two to five. 最后一句用 So, … 把约定读回去，双方才算说定。</p>')}`),
 write:()=>`<h2>写一张报修单</h2><p>替你住的地方写一张报修单：地址或位置、哪里坏了、什么时候开始的、什么时候方便上门。四行以内，每行先说最重要的信息。</p>`,placeholder:'Where: …\nProblem: … (keeps …)\nSince: …\nHome: … until …',
 edit:({card})=>`<blockquote lang="en">Hall light: keeps flickering.<br>Fine yesterday; started again after lunch.<br>Home until four. After that, call first.<br>Please come between two and four.</blockquote>`+card('My hall light keeps flickering. It was fine yesterday, but it started again after lunch. I’ll be home until four; after that, please call me first.','我走廊的灯一直闪。昨天还好好的，午饭后又开始。四点前我在家，之后请先给我打电话。','分号把“在家到四点”和“之后打电话”连成一句；between two and four 给维修人员一个可执行的时段。'),
 translate:()=>`<p>先写症状：<b>The kitchen light keeps flickering.</b> 再提请求：<b>Could someone take a look?</b> 最后给时间：<b>I’ll be home until six.</b></p><p><s>The kitchen light keeps flicker. Could someone look it?</s> keep 后面要跟 flickering；take a look 是固定短语，不能换成 look it。</p>`,
 extra:({extension})=>extension('因为走廊的灯从午饭后就在不停闪烁，晚上又越来越暗，房东请电工在周一上午九点以后尽快来检查。','<p>Because the hall light has been flickering since lunch and has been getting dimmer in the evening, the landlord asked an electrician to come and check it as soon as possible after nine on Monday morning.</p><p>“从午饭后一直……”用 has been + doing + since lunch，现在仍在持续；“越来越暗”用 getting dimmer；“请某人做某事”是 ask sb to do。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一个现场</h2><p>维修员第一次去这户人家，住户在电话里指路。</p>${hear("Go to the back door on Garden Street. The bathroom tap on the first floor won't stop dripping. I'll leave the key with the neighbour in Flat 2.", '听住户指路')}
 ${pick('route','维修员该从哪儿进、看什么？',['Garden 街后门，看一楼浴室的水龙头','前门，看二楼浴室','邻居家，看洗手池'],'Go to the back door on Garden Street 入口；the bathroom tap on the first floor 是要看的地方；钥匙在邻居那儿。')}
 ${fill('key','Flat 2','钥匙在谁那儿？写门牌','with the neighbour in …')}
 <p>你是住户。用三句话让从没来过的人找到门、知道看什么，并知道钥匙在哪儿。</p>${mic()}${note('guide','门 / 故障 / 钥匙')}${fold('核对','<p>Go to the back door on Garden Street. The bathroom tap on the first floor won’t stop dripping. The key is with the neighbour in Flat 2. 三句各管一件事，按到达顺序说。</p>')}`,
 tomorrow:({fill})=>`<p>灯一直闪：The light ____ flickering.</p>${fill('next','keeps','只写动词的第三人称单数','keep 加什么？')}${fold('核对','<p>keeps。主语 the light 是单数，keep 加 s；后面接 doing：keeps flickering。</p>')}`
};
