"use strict";
readerChapters['A1-03']={
 open:()=>`<p class="leadline">你刚搬进一间很小的屋子。房东浅色三花猫把门推开一半，先指了指窗，又指了指床底。</p><p>她说钥匙平时放在一只小碗里。可今天你把碗摸了个遍，是空的。</p><p>读完全文，猜猜钥匙今天在哪儿，它又是怎么让你一眼看见的。</p>`,
 read:({hear,pick})=>`<p><i>There’s a desk by the window and a lamp on the desk.</i> 先说“有什么”，再补它挨着什么。There’s 后面跟单数；<i>Two boxes sit under the bed.</i> 也可以把已知的箱子请到句首。</p>
 <h2>房间图与两张便条</h2><blockquote lang="en">Room: window · desk · lamp on the desk<br>Under the bed: two boxes　·　By the door: a small bowl</blockquote>
 <p>房东留下的房间图旁，贴着两条说明。</p><blockquote lang="en">A　There’s a lamp on the desk by the window.<br>B　There’s one box under the bed. My keys are on the desk.</blockquote>
 ${pick('note','哪一条和房间图对不上？',['B：箱子的数量不对，钥匙也不在桌上','A：灯根本不在桌上','两条都对得上'],'图上床下是两个箱子，B 写成 one box；钥匙图里在门边的小碗里，B 却放到了桌上。')}
 <p>${hear('My keys are usually in the little bowl.','听“平时”')} ${hear('Today they’re in the door.','听“今天”')} usually 说的是习惯，Today 才是今天这一次。听到 usually 别急着伸手。</p>
 ${fold('There is 和 There are 选哪个','<p>第一次告诉别人某处有某物，用 There is（单数）或 There are（复数）。口语里 There’s 可以连着两个并列的东西：There’s a desk and a lamp. 正式写用 There are two boxes under the bed。别再写 There have two boxes。</p>')}
 ${fold('in、on、under、next to、by','<p>in 在容器里，on 在表面，under 在下面，next to 和 by 都是旁边，by 更常用来说靠窗、靠门：by the window, by the door。画框挂在墙上用 on the wall，不用 in the wall。</p>')}`,
 intro:'房东把房间里的东西说了一遍，语速不快，可位置词全挤在一起。听的时候先记“有什么”，再记“在哪儿”。',
 voice:'房东 · 三句，先说盒子，再说钥匙。',
 zh:'椅子下面有个红盒子。你的钥匙在盒子旁边，地板上。',
 sound:'There’s a red box under the chair. / Your key is next to the box, on the floor. There’s 读得轻，像 /ðəz/。under the chair 说的是盒子；next to 两个词几乎连成一个，末尾的 to 弱读成 /tə/。on the floor 才是钥匙落脚的地方。',
 dictate:({fill})=>`<p>钥匙和盒子是什么关系？补全这一句。</p><p lang="en">Your key is ____ the box.</p>${fill('rel','next to','补两个词：紧挨着盒子','不是盒子里面，也不是盒子下面')}${fold('核对','<p>next to。under the chair 说的是盒子，next to the box 才说钥匙。位置一个套一个，听完要分清哪个词管哪件东西。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>她也在找钥匙</h2><p>室友回来得晚，只记得钥匙在盒子旁边。她打电话来确认。</p>${hear('Is the key on the box?','听室友问')}${pick('where','钥匙究竟在哪儿？',['在盒子旁边、地板上','在盒子上面','在盒子里'],'on the box 是盒子上头。录音里是 next to the box, on the floor。')}
 <p>用一句话告诉室友钥匙在哪儿，别漏掉“盒子旁边”和“地板上”。</p>${mic()}${note('where','Your key is …')}${fold('核对','<p>Your key is next to the box, on the floor. 先说挨着谁，再补落在什么面上。若说 It’s the box next to，就变成“它是盒子”了。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">便条上几个位置词写得太轻，房东请你补字。</p>
 <p>“灯”只有三个字母，最后一个别丢。</p>${hear('lamp','听第一个词')}${fill('lamp','lamp','写出完整的词：la__（灯）','以 p 收尾')}
 <p>“碗”里藏着两个字母，念出来像 /əʊ/。</p>${hear('bowl','听第二个词')}${fill('bowl','bowl','写出完整的词：b__l（碗）','中间是 ow，收尾是 l')}
 <p>“在……下面”是个完整的介词，结尾两个字母别丢。</p>${hear('under','听第三个词')}${fill('under','under','写出完整的词：__der（在……下方）','u-n-d-e-r')}
 ${pick('pair','哪一组位置词用对了？',['by the window · on the desk','on the window · in the desk','by the desk · under the lamp'],'靠窗用 by the window，摆在桌面上用 on the desk。灯在桌上，不是桌在灯下面。')}
 <p>“在……旁边”是两个词，合起来补一次。</p>${fill('next','next to','补成完整的短语：____ ______（在……旁边）','第一个词以 x 结尾')}`,
 talk:({model,hear,mic})=>`<h2>从门口往里说一遍</h2><p>带人看房间，照一个顺序走：先门口，再窗边，最后是那些容易被忘在角落的小东西。</p>${model('There’s a lamp next to the bed.','床边有盏灯。')}${model('The keys are in the bowl.','钥匙在小碗里。')}
 <p>把这两行藏起来。看着你现在的桌子，说三句：一句 There’s…，一句 The … is on…，一句说“平时在哪儿、今天在哪儿”。录下来回听，每句只留一样东西，别把两件挤进一句。</p>${mic()}
 ${fold('第一次提到，和再一次提到','<p>第一次告诉别人房间里有灯：There’s a lamp…。两个人都清楚说的是哪盏灯了，就可以让它打头：The lamp is on the desk. 别再来一句 There’s the lamp…。</p>')}`,
 follow:({hear,note,mic})=>fold('房东忽然回头问',`${hear('And where are your keys now?','听她追问')}<p>你刚把小碗放回门边，钥匙却还在你外套口袋里。别答成平时的地方。</p>${mic()}${note('now','照今天的情况答一句。')}${fold('核对','<p>They’re in my coat pocket. 钥匙是复数，用 They’re 开头。若说 It’s in my pocket，就不止一处不对了。</p>')}`),
 write:()=>`<h2>给室友留两句话</h2><p>室友今晚第一次来。写两句话贴门上：第一句告诉他小碗平时放在哪儿，第二句说今天钥匙换了地方。位置词至少用两个。</p>`,placeholder:'There’s …\nToday the keys are …',
 edit:({card})=>`<blockquote lang="en">There’s a small bowl by the door.<br>My keys are usually in it. Today they’re in the door.</blockquote>`+card('There’s a small bowl by the door. My keys are usually in it, but today they’re in the door.','门边有只小碗，我的钥匙平时放在里面，今天插在门上。','用 it 指那只碗，省得再说一遍 bowl。today 和 usually 摆在一起，读的人就知道是在对比。别写 in the door 为 on the door，插在锁孔里用 in。'),
 translate:()=>`<p>先说有什么：<b>There’s a chair by the window.</b> 第二句换成“我的包”打头：<b>My bag is under the chair.</b> 第二句里包已经确定，就不必再用 there is。</p><p><s>There has a chair by the window. My bag is under the chair.</s> 中文的“有”不能译成 there has。若写 My bag is in the chair，就变成在椅子里面了。</p>`,
 extra:({extension})=>extension('为了不让室友把钥匙锁在屋里，房东在门边的小碗旁贴了一张便条，提醒大家出门前摸一摸口袋。','<p>So that nobody would lock a key in the room, the landlord left a note next to the little bowl by the door, reminding everyone to check their pockets before going out.</p><p>“提醒”用现在分词 reminding 接在便条后面，逻辑主语是 note。“不让某人做某事”用 so that ... not 或 so that nobody would，直接写 for not locking 不合英文习惯。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一间房</h2><p>周末你去朋友的新住处。她发来一条语音，房间里换了样子。</p>${hear('There’s a small table by the door. The key is under the blue cup.','听朋友的语音')}
 ${pick('place','钥匙在哪儿？',['门边的小桌下面，蓝杯子底下','门边的小桌上面，蓝杯子旁边','蓝杯子里面'],'under the blue cup 压在杯子底下；小桌在门边 by the door。')}
 ${fill('table','under the blue cup','写出钥匙的位置，三个词','不是 on，也不是 next to')}
 <p>朋友还没到，你只能靠这段话自己找。把这段话说给另一位同伴听，请他按你的话在纸上画一个圈，标出钥匙。</p>${mic()}${note('tell','用两句话转述。')}${fold('核对','<p>There’s a small table by the door. The key is under the blue cup. 两句都说全，同伴才画得对。若只讲 The key is under the blue cup，他还不知道桌子在哪儿。</p>')}`,
 tomorrow:({fill})=>`<p>不看书，补出房间里“有什么”。</p><p lang="en">There ____ two boxes under the bed.</p>${fill('be','are','只写缺的动词','boxes 是复数')}${fold('核对','<p>are。boxes 是复数，用 There are。若写 There is two boxes，就近的 two boxes 和动词对不上。</p>')}`
};

readerChapters['A1-04']={
 open:()=>`<p class="leadline">水豚和姐姐合开一家早餐店。平日八点，卷帘门哗啦一声拉起来，咖啡机先响。</p><p>周日早上九点，你站在门口，里面黑着灯。水豚正往门上贴一张手写的营业时间，看见你，指了指最后一行。</p><p>读完后，找出它平时几点做哪件事，又是哪天完全不开门。</p>`,
 read:({hear,pick})=>`<p><i>I open the café at eight. My sister starts at nine.</i> 说每天都做的事用一般现在时，主语是她，动词后面就多一个 s。</p>
 <p>${hear('She makes the sandwiches.','听姐姐做什么')}　${hear('I make the coffee.','听“我”做什么')}</p>
 <h2>门上那张营业牌</h2><blockquote lang="en">OPEN　Mon–Sat　8:00<br>COFFEE　me　·　SANDWICHES　my sister<br>CLOSED　Sunday</blockquote>
 ${pick('board','哪一句和营业牌对得上？',['周日没有三明治。','姐姐八点开店。','周日早上还卖咖啡。'],'周日 CLOSED，整店不开，三明治自然也没有。平日八点开门的是“我”，做三明治的是姐姐。')}
 <p><i>On Sundays we don’t open at all.</i> do not 缩成 don’t，后面的 open 保持原形。at all 把否定推到“一点也”。<i>That’s when we go out for breakfast.</i> 那天他们才出门，去吃别人的早饭。</p>
 ${fold('doesn’t 后面的动词为什么变回原形','<p>主语是 he、she、it 时，否定的第三人称任务交给 does：She doesn’t make coffee. 已经有一个词背着 s，make 就光着回来。写 She doesn’t makes 是常见错。</p>')}
 ${fold('频率副词站在哪儿','<p>always, usually, often, never 站在实义动词前面：We usually open at eight. 放在 be 后面：It’s usually quiet. on Sundays 这类时间放句尾或句首，放句首时别漏了 on。</p>')}`,
 intro:'水豚把今天的班表念了一遍。三个人名、三个时间、三件活儿，先听清谁在哪一天不在。',
 voice:'隔壁桌的常客打听班表 · 三句，先说工作日，再说周末。',
 zh:'米娅工作日八点上班，周六十点才来。周日她不工作。',
 sound:'Mia starts work at eight on weekdays. / On Saturdays she starts at ten. / She doesn’t work on Sundays. weekdays 是工作日，不是“周末”。Saturdays 和 Sundays 都带 s，表示每个周六、每个周日。doesn’t work 里的 doesn’t 很清楚，别漏听。',
 dictate:({fill})=>`<p>替常客记下米娅的时间。</p>${fill('sat','ten','周六几点上班？写英文数字','On Saturdays 后面紧跟的时间')}${fill('sun','Sundays','她哪一天不上班？写星期（可加复数）','Sunday 加 s 表示每个周日','Sunday')}`,
 listen:({hear,pick,note,mic})=>`<h2>约一顿早饭</h2><p>你想约新同学吃早饭。她发来一条语音，说自己哪天有空。</p>${hear("I work on weekdays, but I'm free on Sunday. What about you?",'听新同学的作息')}${pick('day','她哪一天有空？',['周日','周六','工作日'],'but 前面说工作日在上班，but 后面才是空出来的 Sunday。')}
 <p>翻回自己的安排，找出你们都空的那一天，回她一句，并约上时间。</p>${mic()}${note('meet','说自己的空档，再约一个时间。')}${fold('核对','<p>I’m free on Sunday too. Let’s meet at nine. 若你周日也不行，就直说：I work on Sunday. How about Saturday? 别只回一个 OK，让对方猜你哪天有空。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">水豚在写新的班表，动词后面那个 s 总跟它捉迷藏。</p>
 <p>“姐姐九点上班。”主语是姐姐，动词要变样。</p>${fill('starts','starts','My sister ____ at nine. (start) 写完整的词','第三人称单数加 s')}
 <p>“她做三明治。”同理。</p>${fill('makes','makes','She ____ the sandwiches. (make) 写完整的词','词尾只加一个字母')}
 <p>换到否定句：我们周日不开门。</p>${fill('dont',"don't",'We ____ open on Sundays. 写缺的词','do 的否定缩写，撇号在 n 前')}
 ${pick('doesnt','哪一句写对了？',["She doesn't work on Sunday.","She doesn't works on Sunday.","She don't work on Sunday."],'doesn’t 已经带着第三人称的 s，work 回原形。don’t 只跟 I, you, we, they。')}
 <p>贴在门上的“休息”是哪个词？从 close 变过来。</p>${hear('closed','听门牌上的词')}${fill('closed','closed','写出完整的词：clo___（关着的）','close 后面加一个字母')}`,
 talk:({model,hear,mic})=>`<h2>先讲自己，再换成姐姐</h2>${model('I open the café at eight.','我八点开店。')}${model('My sister starts at nine.','我姐姐九点上班。')}
 <p>把两行藏起来。先说两件你每天做的事，再挑一件换成“我朋友”来讲，时间不变。录完回听：换成第三人称后，那个 s 有没有跟上去？</p>${mic()}
 <p>说完加一句周末的变化，不用 every day，用 on Saturdays 或 on Sundays。</p>`,
 follow:({hear,note,mic})=>fold('姐姐从后厨探出头',`${hear('Do you work here too?','听她问')}<p>你只是来吃早饭的。别只答 No，把你是谁、来做什么说清楚。</p>${mic()}${note('no','否认，再说你来做什么。')}${fold('核对','<p>No, I don’t. I’m just here for breakfast. 答 Do you…? 的否定用 I don’t；说“只是来吃早饭”就解释了为什么站在这儿。</p>')}`),
 write:()=>`<h2>写一页你的一天</h2><p>替自己写一份简短安排：几件每天做的事（起床、出门、开始干活或上课），再加一句周末哪里不同。至少用三个一般现在时的动词，主语有 I 也有 he、she 或 my friend。</p>`,placeholder:'I …\nMy … \nOn Sundays …',
 edit:({card})=>`<blockquote lang="en">I get up at seven. My friend Mei starts work at eight.<br>She makes coffee, and I make the tea.<br>On Sundays we don’t work at all.</blockquote>`+card('I get up at seven, and my friend Mei starts work at eight. She makes the coffee, but I make the tea. On Sundays we don’t work at all.','我七点起床，我朋友梅八点上班。她煮咖啡，我泡茶。周日我们完全不干活。','两个主语各带各的动词形式：Mei starts，I make。用 but 写出分工的对照。at all 放在句尾，别写成 at all don’t work。'),
 translate:()=>`<p>第一句是“她”的日常：<b>She makes coffee every day.</b> 第二句换回“我”的否定，后面不必重复 make coffee：<b>I don’t.</b> 想写全就是 I don’t make coffee.</p><p><s>She make coffee every day. I not do.</s> 第三人称的 s 落在 makes 上；I 的否定要请助动词 do 来，写成 I don’t。</p>`,
 extra:({extension})=>extension('因为周日店里不开门，水豚和姐姐才有空去街角那家小店，慢慢吃一顿别人的早饭。','<p>Because the café is closed on Sundays, the capybara and her sister have time to go to the little shop on the corner and enjoy a slow breakfast someone else has made.</p><p>“店里不开门”是被动状态 is closed，不是 does not close。“才有空”用 have time to 接不定式；enjoy a slow breakfast 比 eat breakfast slowly 更贴合“慢慢吃”的意思，但两种都可以。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一个人，换一摊活儿</h2><p>集市上，另一家店的 Ben 也想找人帮早晨的忙。听他的作息。</p>${hear("Ben opens the shop at seven. He makes the bread. They don't open on Mondays.",'听 Ben 的店')}
 ${pick('ben','哪一句是真的？',['Ben 七点开店，他们周一不营业','Ben 周一烤面包','Ben 的店每天都开'],'opens at seven 和 makes the bread 说的是平时；don’t open on Mondays 把周一排掉了。')}
 ${fill('they',"don't open",'替换练习：They ____ on Mondays. 写缺的两个词','do 的否定加动词原形')}
 <p>现在把 Ben 的事讲给水豚听。先说他们几点开门、谁烤面包，再说周一怎么样。主语换成 he 和 they，动词别跟着错。</p>${mic()}${note('tell-ben','三句话。')}${fold('核对','<p>Ben opens the shop at seven. He makes the bread. They don’t open on Mondays. 一个 he 两个动作都带 s；they 后面回到原形。</p>')}`,
 tomorrow:({fill})=>`<p>不翻前页，补一处动词。</p><p lang="en">My sister ____ sandwiches every day. (make)</p>${fill('next','makes','写完整的动词','主语是 she')}${fold('核对','<p>makes。every day 说的是日常，主语 she 让动词带 s；只有放进 doesn’t 后面，它才回到 make。</p>')}`
};
