"use strict";
readerChapters.P07={
 open:()=>`<p class="leadline">展厅的讲解员是一只浅灰杏色的长毛三花猫。她领你去看一张街景。你退了两步，想把整张照片收进眼里，她忽然叫你停下。</p><p>是怕你撞上身后的展柜，还是画里有东西值得细看？先听。找一找，最后是谁看见了谁。</p>`,
 read:({hear,pick})=>`<p>最后一句是你说的。照片里还有一只猫，在屋顶上。<i>Stop here.</i> 只告诉你脚停在哪儿，<i>Look up.</i> 才把目光领上去。至于身后有没有展柜，对话没说。</p>
 <h2>三扇门</h2><p>展厅另一头的门长得一模一样。你站在外面，想进去看看。对照门上的字，哪一扇能走？</p>
 <svg role="img" aria-label="甲 ENTRANCE，OPEN，PUSH；乙 EXIT ONLY；丙 ENTRANCE，CLOSED" viewBox="0 0 336 142" width="100%" style="max-width:510px"><g fill="currentColor" font-size="12" text-anchor="middle">${[['ENTRANCE','OPEN','PUSH'],['EXIT','ONLY',''],['ENTRANCE','CLOSED','']].map(([a,b,c],i)=>`<g transform="translate(${i*112+56} 0)"><rect x="-44" y="9" width="88" height="105" stroke="currentColor" fill="none"/><text y="33">${a}</text><text y="57">${b}</text><text y="86">${c}</text><circle cx="34" cy="76" r="2"/><text y="134">${'甲乙丙'[i]}</text></g>`).join('')}</g></svg>
 ${pick('door','从外面进展厅，怎么做？',['推甲门','拉甲门','走乙门','推丙门'],'甲是入口，OPEN 表示正在开放，PUSH 让你推门。EXIT ONLY 只许出。丙虽是入口，CLOSED 告诉你目前不开放。')}
 <div class="actions">${['open','closed','exit','push','pull'].map(t=>hear(t,t)).join('')}</div>
 <p>从甲门进来，回头一看，门内侧印着 <b>PULL</b>。同一扇门，从外面往里推，从里面就得往自己这边拉。伸出手掌做一次推的动作，再把手指弯过来，想象抓住门把手。</p>
 ${fold('门明明关着，为什么还写 OPEN？','<p>店里的牌子写 OPEN，通常是“营业中”。玻璃门关着挡风也不矛盾。听到 <i>Open the door.</i> 时，open 却是请你动手把门打开。<i>The door is open.</i> 才是在说门已经开着。</p>')}`,
 intro:'闭馆前，讲解员发来一段找东西的语音。先让两根手指在桌面上走，书脊当作墙，橡皮当作门。别真的边走边看手机。',
 voice:'讲解员 · 三个短句。听到句号就让手指做完一个动作。',zh:'一直往前走。到门口停。往下看。',sound:'Go straight. / Stop at the door. / Look down. 第二句的 at 常读 /ət/，紧跟在 stop 后，听着像连在一起。door 是停下的位置，并没有请你开门。',
 dictate:({fill})=>`<p>只写最后一句，两词。</p>${fill('last','Look down','写下你听见的原话','先写动作，再写方向')}`,
 listen:({note,mic,hear,pick})=>`<h2>同伴只赶上最后一句</h2><p>他站在出发的地方，低头看了半天。把漏掉的两步补给他。第一次可以指路，第二次把手放回口袋。</p>${mic()}${note('relay','补出头两句。')}${fold('听一听顺序有没有走反','<p>Go straight. Stop at the door. 也可以合成 Go straight to the door and stop. 只说 Stop here. 会让还没出发的人停在原地。</p>')}
 <p>现在手指放在门把手上。听另一条口令。</p>${hear('Open the door.','听口令')}${pick('open','这次动作到哪儿才结束？',['把门打开','站在门口','把门关上'],'Open the door. 这次 door 是你要动手打开的东西。上一条的 at the door 只说地点。')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">展厅的门牌磨掉了右半边，两扇门都只剩 PU。偏偏这两个字母读起来也一样。</p>${hear('push^pull','先听一对')}<p><b>push /pʊʃ/</b> 收在一声“嘘”上，最后是 fish 里的 sh。<b>pull /pʊl/</b> 结尾是 /l/，可以让舌尖轻触上牙龈。两个 l 只发一个音。</p>
 ${hear('pull','闭眼听一次')}${pick('pull','要补哪一块门牌？',['PULL','PUSH','POOL'],'pull 末尾没有摩擦声；pool 通常读 /puːl/，元音不同，意思也变成水池。')}
 <p>把上面的字盖住。两块牌子先只补后半截。</p>${hear('push','第一块')}${fill('sh','sh','PU__','词尾是两个字母合写的摩擦音')}${hear('pull','第二块')}${fill('ll','ll','PU__','同一个字母写两遍')}
 ${hear('closed','听营业牌')}${fill('closed','closed','请写整个词','从 close 再加一个字母')}${fold('写成 CLOSE 可以吗？','<p>写 <i>Close the door.</i> 是请人关门。要宣布今天不营业，写 CLOSED。close 已经有 e，接一个 d 就够了。/kləʊzd/ 结尾挤着两个辅音，不要另加一拍。</p>')}`,
 talk:({model,hear,mic})=>`<h2>借一支笔当指挥棒</h2><p>笔尖朝前。让同伴听指令移动笔，或者自己录完再照做。最短说 <b>Stop.</b> 指定位置再说：</p>${model('Please stop here.','请在这里停一下。')}
 <p>顺着声音做，开门时摊开手掌，关门时轻轻合上。把示范收起来，再自己当一次带路人。</p>${hear('Open the door.^Close the door.','两条口令')}${mic()}${fold('核对动作','<p>Open the door. / Close the door. 一开一关。要人往前走，说 Go straight. 要他停，说 Stop. 试着在两句间等到对方走了两步再开口。</p>')}`,
 follow:({hear,mic,note})=>fold('同伴走到岔口突然回头',`${hear('Left or right?','他问什么？')}<p>出口在他左边。你和他面对面，别按自己的左右答。</p>${mic()}${note('direction','站在他的角度答。')}${fold('核对','<p>Left or right? 左还是右？答 Left. 或 Turn left. 如果你还没看清，说 One moment, please. 先别指。</p>')}`),
 write:()=>`<h2>给小展厅写一块牌子</h2><p>从走廊看，门朝你这边打开。今天正常开放。用两个英文单词分别写出营业状态和开门动作。再给清洁人员留一句话，提醒离开时关门。</p>`,placeholder:'营业状态 / 门把手旁 / 给同事的便条',
 edit:({card})=>`<blockquote>OPEN<br>PULL</blockquote>`+card('Please close the door when you leave.','离开时请把门关上。','朝自己开要拉。门把手旁一个 PULL 就很清楚；给同事留言，写上 please 和具体时间更体贴。换成关灯：Please turn off the lights when you leave. 不要写 Close the lights.'),
 translate:()=>`<p>面对听你说话的人，英语常省去主语 you，用动词 stop 起头，here 放在动作后。<b>Stop here, please.</b> 也自然。如果对方正往车道上走，先喊 <b>Stop!</b> 更及时。</p><p><s>Please stop at here.</s> 多放了 at。here 自己就能说位置；换成具体的门，才说 <i>at the door</i>。<i>Please wait here.</i> 带有留下来等的意思，不一定等于停一下。</p>`,
 extra:({extension})=>extension('由于正门暂时关闭，请参观者从花园旁的侧门进入展厅。','<p>As the main entrance is temporarily closed, please enter the gallery through the side door next to the garden.</p><p>把行动放在前头也行：Please use the side entrance by the garden. The main entrance is temporarily closed. 不能只写 The gallery is closed，那会把一扇门关着说成整个展厅停业。enter 后直接接 the gallery，通道才用 through。</p>'),
 apply:({hear,pick,note,mic})=>`<h2>没有人给你比手势了</h2><p>在纸上画一个十字。用笔尖代表视线，起初朝上。听第一句后让笔转向，第二句只动眼睛，别再转笔。先做再看选项。</p>${hear('Turn right.','第一条')}　${hear('Look down.','第二条')}
 ${fold('检查最后的位置',pick('map','现在笔尖和视线分别朝哪儿？',['笔朝右，视线向下','笔朝下，视线向右','笔朝左，视线向下'],'Turn right. 先往右转。Look down. 只让你往下看。两条都按顺序做完才算走对。'))}
 <p>把路线改给下一个人：向左转，再抬头看。只录声音，让同伴照做；独自练习就把纸翻面再听自己的录音。</p>${mic()}${note('send','写一份简短路条。')}${fold('另一条路','<p>Turn left. Look up. 要说看屋顶上什么，可以补 Look at the cat on the roof. 不要把 up 和 at 当成二选一的方向词。</p>')}`,
 tomorrow:({hear,fill})=>`${hear('Close the door.^pull','两块牌子：第一处要做什么？第二处怎样开门？')}${fill('day','close pull','只写两个动词，用空格隔开','第一句取首词')}${fold('核对','<p>close / pull。若你第一格写成 closed，回想一下它挂在门上时说的是状态，还是在让你动手。</p>')}`
};

function breakfastShelf(order){
 const shapes={blue:['蓝色小杯子','#427c9c','M-19 3h32q0 27-11 27h-10Q-19 30-19 3ZM13 7q18 0 0 16'],red:['红色大杯子','#ac5742','M-26 -5h43q0 37-15 37h-13Q-26 32-26-5ZM17 0q22 0 0 22'],plate:['红盘子','#ac5742','M-32 14a32 11 0 1 0 64 0a32 11 0 1 0-64 0M-24 14a24 7 0 1 0 48 0a24 7 0 1 0-48 0'],fork:['叉子','#74838a','M-6-6V5Q-6 12 0 12T6 5V-6M0-6V34']};
 return `<svg role="img" aria-label="${order.map((t,i)=>(i+1)+'号'+shapes[t][0]).join('，')}" viewBox="0 0 ${80*order.length} 82" width="100%" style="max-width:540px">${order.map((t,i)=>`<g transform="translate(${40+i*80} 15)"><path d="${shapes[t][2]}" fill="none" stroke="${shapes[t][1]}" stroke-width="3" stroke-linecap="round"/><text y="57" font-size="14" fill="currentColor" text-anchor="middle">${i+1}</text></g>`).join('')}</svg>`;
}
readerChapters.P08={
 open:()=>`<p class="leadline">水豚把两把叉子摆得笔直，又拿来两个盘子。你连忙把第二只盘子推了回去。今天只买得起一块蛋糕。</p><p>听听早餐店里的这一小段。两个人、两个杯子，剩下的东西也得成双吗？</p>`,
 read:({hear,pick})=>`<p><i>And two plates?</i> 末尾有个问号。水豚在猜，客人还没有点头。<b>Just one plate.</b> 才是要记在单子上的数。just 在这里把数量压到“只要这么多”。</p>
 <h2>贴错的价签</h2>${breakfastShelf(['plate','blue','fork'])}<blockquote lang="en">A　cup　¥8<br>B　fork　¥3<br>C　plate　¥12</blockquote>
 ${pick('prices','按图从左到右，把价签放回去。',['C A B','A C B','C B A'],'左边浅而平的是 plate，中间有杯把的是 cup，右边有齿的是 fork。数量和价钱分开读，¥8 不表示八只杯子。')}
 <p>听 ${hear('cup^cups','一只和不止一只')}。想说“拿个杯子”，<b>a cup</b> 就够了。对方正要再拿一只，你可以强调 <b>one cup</b>。a 和 one 已经各自占了数量的位置，别写成 a one cup。</p>
 ${fold('蛋糕按块算，还是整个算？','<p>柜台上如果是一个个独立的小蛋糕，one cake 就是一个。切好的大蛋糕，点一片说 a slice of cake。只想尝一点可以说 some cake。这里两人分一个小蛋糕，叉子各拿一把。</p>')}`,
 intro:'隔壁桌也在叫水豚。他把托盘塞给你，自己去救快溢出来的牛奶。请听清那一桌的单子，别按刚才的人数摆。',voice:'隔壁桌的客人 · 一句，三组物品。',zh:'两个盘子，一个杯子，三把叉子。',sound:'Two plates / one cup / and three forks. and 在中间可能只听到很轻的 /ən/。每听到一个名词就停笔一下，把前面的数字留给它，别一路追着数字跑。',
 dictate:({fill})=>`<p>托盘上的空位依次是 cup、plate、fork。按托盘顺序写三个数字，空格隔开。</p>${fill('tray','1 2 3','杯子 盘子 叉子','录音的顺序和托盘不同')}`,
 listen:({hear,pick,note,mic})=>`<h2>找一个有颜色的</h2>${breakfastShelf(['blue','plate','red'])}${hear('One big red cup, please.','听靠窗的客人')}${pick('red','把几号递过去？',['3','1','2'],'One big red cup, please. 是一只红色大杯子。1 也是杯子，但小且蓝；2 颜色对，物件不对。')}
 <p>把前一桌的整份单子转给洗碗台的同伴，按你手边的摆放顺序说。靠窗这位的东西别混进去。</p>${mic()}${note('tray-note','重排顺序，保留原来的数量。')}${fold('和托盘核对','<p>One cup, two plates and three forks. 先说 forks 也可以。若你把刚点的红杯子也数进去，就会多出一只杯子。</p>')}`,
 spell:({hear,pick,fill})=>`<p class="leadline">水豚在进货单上圈了三个 s。你把这三行念完，发现只有最后一行多敲了一拍。</p>
 <p>${hear('cups','cups /kʌps/')}　${hear('bags','bags /bæɡz/')}　${hear('boxes','boxes /ˈbɒksɪz/（英式标法）')}</p>
 <p>cup 的 /p/ 收住后，让气从齿间擦过去，听到 /s/。bag 的 /ɡ/ 后面接 /z/，喉咙通常还带着振动。box 已经以 /s/ 音结束，再接复数时要腾出一个音节，写 es。美音里 box 的元音和这里的英式标法不同，先听词尾。</p>
 ${hear('bags','听写前先选')}${pick('tail','哪一个是录音里的词？',['bags','bag','backs'],'bags 末尾有 /z/；bag 少了复数音。backs 的收尾是 /ks/。')}
 <p>遮住上面三行。仓库里有两只盒子，写成 two box__。</p>${fill('es','es','只写缺的部分','比 cup 多写一个字母')}
 ${hear('cups','听完写全词')}${fill('cups','cups','听到几个音节？写完整词。','一个音节，不要多写 e')}
 <p>换到盘子上。plate 最后本来就有 e，三个盘子怎么写？</p>${fill('plates','three plates','写数量词和名词','名词末尾只添 s')}${fold('别把 e 加两次','<p>plate → plates，不是 platees；词尾 /ts/ 连在一起。fork → forks，也是只加 s，收在 /ks/。</p>')}`,
 talk:({model,mic,hear})=>`<h2>不许用手的那一轮</h2>${breakfastShelf(['blue','red'])}<p>水豚背对你。先说 <i>Cup.</i> 他知道拿杯子了，却还没法选。加上 <i>The blue one, please.</i> 这才知道是左边的。</p>
 <p>他转过身来。把手指放在你想要的杯子下面，说一句：</p>${model('This one, please.','请给我这个。')}<p>收起图。说出两只小蓝杯子。先说几只，再说大小、颜色，最后说东西。</p>${mic()}${fold('对照','<p>Two small blue cups, please. 若说 This one, please.，手指再准确，也只点了一只。</p>')}
 <p>现在同伴也到了。${hear('And two plates?','水豚先问你')} 先澄清盘子只要一个，再说明蛋糕和叉子的数量。</p>`,
 follow:({hear,mic,note})=>fold('水豚把点单纸翻了个面',`${hear('Here you are. Anything else?','听最后一句')}<p>东西齐了。不用再加了。</p>${mic()}${note('end','把这一单结束。')}${fold('核对','<p>Here you are. Anything else? 给你。还要别的吗？答 No, thanks. 或 That’s all, thank you. 只说 Yes，他还会拿着铅笔等下去。</p>')}`),
 write:()=>`<h2>收桌时别漏拿</h2>${breakfastShelf(['blue','fork','plate','blue','fork'])}<p>只看图给洗碗台写一份三行清单。把相同的物品合起来，数量用英文写。杯子和盘子加上颜色。</p>`,placeholder:'每行放一种，数字紧挨着它管的东西。',
 edit:({card})=>card('Two blue cups, two forks and one red plate.','两只蓝杯子、两把叉子、一个红盘子。','顺序可以换，两个 two 后面的词都别漏掉 s。one red plate 也可以写 a red plate。若写成 two blue cups and forks，别人未必知道叉子也有两把。'),
 translate:()=>`<p>这是当面要东西，不必逐字译出“给我”。先交代第一组数量和物品，and 再接第二组，末尾用 please 照顾语气。要写成问句，可以说 <b>Could we have three cups and two plates, please?</b> 只有自己就把 we 换成 I。</p><p><s>Three cup and two plate.</s> 意思猜得到，但两个名词都缺复数词尾。若写 three cups of tea，则多点了茶。</p>`,
 extra:({extension})=>extension('为了减少一次性杯子的使用，早餐店开始给自带杯子的顾客打折。','<p>To cut down on disposable cups, the café started offering a discount to customers who brought their own cups.</p><p>顾客带自己的杯子，所以是 their own，不是 the café’s。若是在门口写今天仍在执行的优惠，可改成 Bring your own cup and get a discount. 这句适合招贴，却没译出原句的目的和“开始”。</p>'),
 apply:({hear,pick,mic,note})=>`<p class="leadline">托盘被转了半圈，有人又把自己的杯子落在中间。听新单子，从左到右报出要拿的编号。</p>${breakfastShelf(['blue','fork','red','plate','blue'])}${hear('Two small blue cups and a red plate.','听新订单')}${pick('shelf','按位置依次拿哪几件？',['1、4、5','1、3、4','1、2、5','1、5'],'Two small blue cups and a red plate. 一共三件。1 和 5 是两只小蓝杯；红色的是盘子 4，不能拿红杯 3 来代替。')}
 <p>别报编号，背对同伴再下同一单。换个摆法仍拿到同样三件才算说清。独自练习就把实物名写成五张纸条，洗牌后听自己的录音。</p>${mic()}${note('picked','实拿了几件？多了哪件，少了哪件？')}`,
 tomorrow:({hear,fill})=>`${hear('Two cups, please.^And two plates?','听这两句话')}${fill('known','cups','哪种物品已经确定要两件？填复数。','问句不算确认')}${fold('听语气','<p>Two cups, please. 是要求。And two plates? 仍在征求意见。只写 cups。</p>')}`
};

readerChapters.P09={
 open:()=>`<p class="leadline">报到桌前，戴白色小花的金毛正努力把一张名牌别到自己的毛上。名牌转了半圈，朝向了地面。</p><p>你来得早，先替两位新同学拍合影。听他们第一次见面。哪一句开始，他们聊的不再是彼此的名字？</p>`,
 read:({pick,hear})=>`<p><i>Is that your camera?</i> 说到相机，话题就从打招呼转到了眼前这件东西。<i>Want a photo?</i> 是 Lin 接着提议拍照，不能据此断定 Jo 已经同意。</p>
 <h2>名字倒过来还认得吗？</h2><blockquote lang="en">NAME　Jo　　GROUP　Photo Club<br>NAME　Lin　　GROUP　Campus Radio</blockquote>
 ${pick('badge','要找校园电台的同学，该叫谁？',['Lin','Jo','Radio'],'第二张 GROUP 是 Campus Radio，姓名要回到同一行的 NAME 找。Lin 拿着相机，不代表一定属于摄影社。')}
 <p>走到对方面前，不必先背好一段自我介绍。试着把问候和眼前的事接在一起：<i>Hi, Jo. Is this your badge?</i> 嗨，Jo。这是你的名牌吗？</p>
 <p>${hear('Nice to meet you.','第一次见面')}　${hear('Nice to meet you, too.','听回应')}</p><p>第一次认识，见面双方都可以先说 Nice to meet you. 加上 too，是把这份高兴回给对方。明天又在门口遇见，换成 Good to see you. 或只叫一声 Hi, Jo! 就很好。</p>`,
 intro:'相机架好了，镜头后面却看不清谁在说话。请把话筒交给开口介绍自己的那个人。留意两次报名字前面的声音。',voice:'同学在镜头外 · 两句，先打招呼再介绍别人。',zh:'嗨，我是 Jo。这是我朋友 Lin。',sound:'Hi, I’m Jo. / This is my friend Lin. I’m 只有一拍，嘴唇在 /m/ 合住。This is 里的两个词连起来像 /ðɪsɪz/。听见 my friend 就知道后一个名字属于朋友。',
 dictate:({fill})=>`<p>把两块名牌摆成“说话的人 / 朋友”的顺序。用空格隔开。</p>${fill('order','Jo Lin','两个名字','听名字之前的词；首字母自己检查')}`,
 listen:({hear,pick,note,mic})=>`<h2>这位是来报到，还是要走？</h2>${hear('Bye for now.^Hi, my name\'s Sam.','听两个过路人')}${pick('bye','第几位是在告别？',['第一位','第二位'],'Bye for now. 是先告辞。Hi, my name’s Sam. 是新来的 Sam 在自我介绍。听升降可以帮忙，但别只靠最后声音是高是低。')}
 <p>把最初的两位同学介绍给金毛。刚才说话的是谁？另一位和说话人是什么关系？</p>${mic()}${note('introduce','换成旁观者的口气，别把自己说成他们。')}${fold('镜头外的介绍','<p>This is Jo. And this is Jo’s friend Lin. 也可以说 Jo and Lin are friends. 若你照搬 I’m Jo，就把自己也换了名字。第一种说法还能指出谁是谁。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">名牌背面请你写一句话。你写了 Im，金毛在两个字母中间点了一小滴墨。</p>${hear("I'm Lin.",'听缩在一起的两个词')}<p>I am → I’m。a 省掉的位置留一个撇号。英文里表示“我”的 I 即使夹在一句话中间也大写。</p>
 ${hear("Hi, my name's Sam.",'听另一种自我介绍')}${pick('apostrophe','这里的 name’s 展开是什么？',['name is','names','name has'],'My name is Sam. 这里在说名字是什么，没有几个名字的意思。name’s 后面的 /z/ 很轻，不要把它算进 Sam。')}
 <p>盖住上面的字。写全缩写：I am → ___。键盘用直撇号也行。</p>${fill('im',"I'm",'写缩写','I 和 m 之间有一个符号')}${fold('多看一眼再交名牌','<p>本站普通听写会忽略部分标点和大小写，所以请另外检查 <b>I’m</b>。不能写成 Im、I’am 或小写的 i’m。下面这道题专门查这件事。</p>')}
 ${pick('exact','哪一行可以直接印？',["Hi, I'm Jo.","Hi, Im Jo.","Hi, i'm jo."],'第一行的 I、Jo 都大写，撇号也在。名牌姓名栏单写 Jo 即可，不必塞进一整句。')}
 ${hear('Nice to meet you.','听一遍')}${fill('meet','meet','Nice to m__t you. 写全词。','中间两个相同元音字母')}${fold('听见 meat 了吗？','<p>meet 和 meat 在常见读音里同音。这里说见人，用 meet；菜单上的肉才是 meat。换一句 We meet at ten. 我们十点见。</p>')}`,
 talk:({model,hear,mic})=>`<h2>把名牌翻回正面</h2><p>看见摄影社那位同学，最短说 <b>Hi, Jo!</b> 如果对方先报了名字，就顺着接：</p>${model('Nice to meet you, Jo.','很高兴认识你，Jo。')}
 <p>把这行藏起来。第一轮，对同龄同学说一声 Hi，报自己的昵称。第二轮，面前换成一位没见过的值班老师，说 Hello，再说明你来做什么。</p>${mic()}${fold('两种开场','<p>Hi, I’m Lin. / Hello, I’m Lin. I’m here for the photo walk. 后一句说明你来参加摄影散步。Hello 并非专给老师用，关键是让忙着登记的人知道怎么帮你。</p>')}
 <p>${hear('Hi! Are you new here?','有人先开口了')} 如果你今天第一天来，可以从 Yes, I am. 接下去。再把身边的朋友介绍进来。</p>`,
 follow:({hear,note,mic})=>fold('对方已经背起包，又问了一句',`${hear('See you tomorrow?','听最后一句')}<p>你明天来不了，周五才来。先结束今天的碰面，再约好下一次。</p>${mic()}${note('friday','别答应一个去不了的时间。')}${fold('最后一句为什么要听完','<p>See you tomorrow? 明天见吗？可以说 Not tomorrow. Friday? 或 I can’t make it tomorrow. See you on Friday! 只说 Bye! 能告别，但对方还不知道你明天不来。</p>')}`),
 write:()=>`<h2>留一张不会转过去的名牌</h2><p>在名牌上填常用昵称和所属小组。再在群里写一句自我介绍，让来还镜头的人知道该找谁。你是摄影社今天收镜头的志愿者。</p>`,placeholder:'NAME: …\nGROUP: …\n给群里的消息：',
 edit:({card})=>`<blockquote>NAME: Lin<br>GROUP: Photo Club</blockquote>`+card('Hi, I’m Lin from the photo club. You can return your lens to me.','大家好，我是摄影社的 Lin。镜头可以还给我。','from 后面放所属小组。若只写 I’m Photo Club.，把组织当成了自己的名字。换到电台：I’m Jo from Campus Radio. 不必照抄示例姓名。'),
 translate:()=>`<p>用 <b>I’m</b> 说明我是谁。<i>Nice to meet you.</i> 在会话里常省去 It’s。换成 <i>Hello, my name’s Lin. It’s nice to meet you.</i> 也自然。中文的“叫”在这里用于报名字，不是打电话。</p><p><s>I’m name is Lin.</s> 把 I’m Lin 和 My name is Lin 两种开头叠在了一起。若对方曾经见过你，更合适的是 Nice to see you again.</p>`,
 extra:({extension})=>extension('为方便第一次参加活动的同学找到自己的小组，志愿者在名牌上同时印了姓名和组名。','<p>To help first-time participants find their groups, the volunteers printed both names and group names on the badges.</p><p>若想说清一张名牌只对应一个人，可以写 Each badge showed the participant’s name and group so newcomers could find their teams. 这版把志愿者略去了；题目要求交代谁印的，就保留第一版的主语。</p>'),
 apply:({hear,note,mic})=>`<h2>电梯只到三楼</h2><p>门开了。你和一位陌生同学同时走进去。听他开口，接一句，主动问一件小事，到三楼告别。先别展开示范。</p>${hear("Hi, my name's Sam.",'一楼')} ${mic()}${note('lift','写下你实际上说的三句。')}
 ${fold('三层楼的时间','<p>Hi, Sam. I’m Lin. / Are you here for the photo walk? / This is my floor. See you!</p><p>开头叫对 Sam，报出自己的名字，中间给对方留出回答时间，最后明确告别。只讲完自己的情况就对着电梯门走出去，还差最后一步。</p>')}`,
 tomorrow:({hear,fill})=>`${hear("Hi, I'm Jo. This is Sam.",'听新来的两位')}${fill('tomorrow','Sam','被介绍的人是谁？','不是开口的人')}${fold('对照','<p>说话的是 Jo，被介绍的是 Sam。转向后者说 Nice to meet you, Sam.</p>')}`
};

readerChapters.P10={
 open:()=>`<p class="leadline">早餐店的桌面上有个旧糖罐。水豚把勺子伸进罐子里，停在半空，等你把话说完。</p><p>上一句你刚说了 Yes，下一句又说 No。水豚该不该把糖放进杯子？先分清这两句话各自管什么。</p>`,
 read:({pick,hear})=>`<p><b>Tea with milk?</b> 问话刚停，<i>Yes, please.</i> 就接上了。你答应的是奶。<i>No sugar.</i> 另起一小句，拦住了那把勺子。</p>
 <h2>柜台上四样东西</h2><blockquote lang="en">A　Tea　¥6　　B　Coffee　¥9<br>Extras　 C　Milk　　D　Sugar</blockquote>
 <p>水豚只看得见你的手。左边茶杯里挂着茶包，右边小杯旁放着几粒咖啡豆。后面一只小壶装着牛奶，另一只碟里堆着方糖。</p>
 ${pick('menu','要按刚才的对话做，菜单上该圈哪些字母？',['A、C','A、D','B、C','A、C、D'],'Tea 选 A，with milk 添 C。糖虽在柜台上，No sugar 已把它排除。冷热还得另说。')}
 <p>指着近处的杯子说 <i>This one, please.</i> 远处那杯用 <i>That one, please.</i> 如果隔着电话，伸手指了也看不见。这时还是报出名字可靠：${hear('Tea, please.','听报饮品名')}</p>
 ${fold('不加糖和完全无糖','<p>在这家店，No sugar. 是请水豚别再加糖，不表示牛奶没有乳糖。若饮料可能提前调好了，可以先问 <i>Is it already sweetened?</i>（已经加过糖了吗？）</p>')}`,
 intro:'桌边的朋友把一条语音发给你，想请你顺路带一杯。她要的和刚才那杯一样吗？先听完整条再点单。',voice:'朋友的留言 · 先报饮品，再补两项要求。',zh:'请来杯咖啡。加奶，但不加糖。',sound:'Coffee, please. / Milk, but no sugar. but 在这里可能读得很轻，/bət/ 一带就过去。真正会让订单反过来的是紧贴 sugar 的 no。不要把前面的 milk 一起划掉。',
 dictate:({fill})=>`<p>把 please 后面的补充要求写下来。别补录音里没有说的温度。</p>${fill('extras','Milk, but no sugar.','补充要求','but 前后各有一样配料')}`,
 listen:({hear,pick,note,mic})=>`<h2>水豚问了两次</h2>${hear('Tea or coffee?','第一问')}　${hear('Hot or cold?','第二问')}${pick('unknown','只凭朋友刚才的语音，你能答哪一问？',['只能答第一问','只能答第二问','两问都可以'],'第一问在茶和咖啡之间选，留言中有 Coffee。第二问选冷热，朋友根本没提。不能把课文里 Hot 的答案移给她。')}
 <p>把能确定的部分交代给水豚。剩下一项录成一句话去问朋友。</p>${mic()}${note('relay','给店员的一句 / 发给朋友的一句')}${fold('把两个人分开答','<p>给店员：Coffee with milk, please. No sugar. 给朋友：Hot or cold? 也可以说 Would you like it hot or cold? 还没等到回复，先别替她选。</p>')}`,
 spell:({hear,pick,fill})=>`<p class="leadline">纸杯上只写得下几笔。你打算写 NO S…，又停住了。这个开头像上一课哪个声音？</p>${hear('sugar','听调料名')}${pick('sound','哪个词和它开头的辅音一样？',['shop','sit','cup'],'sugar 开头的 s 读 /ʃ/，跟 shop 的 sh 一样。sit 的 s 是 /s/。并不是一听到 /ʃ/ 就得写 sh。')}
 <p>先把 sugar 看成 sug | ar。盖住它，补 su__r 中间两格。</p>${fill('sugar','ga','只填两个字母','不是 sh 开头')}
 ${hear('coffee','听另一个词')}${fill('coffee','coffee','写全饮品名','两个 f、两个 e')}${fold('若只写了 cofee','<p>把两个重复处标在纸上：co | ff | ee。听到 /f/ 只有一次，不能据此删掉第二个 f。和上一课 meet 一样，听到一个元音，也可能要落两个 e。</p>')}
 <p>从茶换到奶。词尾发 /k/，这里不像 back 那样写 ck。</p>${hear('milk','听后写一遍')}${fill('milk','milk','写全词','l 后只接一个字母')}${hear('No milk, thanks.','听新的要求')}${fill('negative','No milk','只写前两个词','这次拒绝的是哪一种？')}`,
 talk:({model,mic,hear})=>`<h2>指错了可以改</h2><p>水豚以为你在指咖啡。最短的纠正是 <b>Tea, please.</b> 想客气一点，可以说 <i>Sorry, I meant the tea.</i> 先把饮品改回来，再交代偏好。</p>${model('Tea, please. No sugar.','请给我茶，不加糖。')}
 <p>把这句藏起来。现在要一杯热茶，加奶，不加糖。听一问答一问。</p>${hear('Tea with milk?','① 柜台')} ${hear('Hot or cold?','② 柜台')} ${mic()}${fold('说完再看','<p>① Yes, please. No sugar. ② Hot, thanks. 若你只给第二问答 Yes，水豚还不知道该拿热水壶还是冰块。</p>')}`,
 follow:({hear,mic,note})=>fold('盖子扣好了，他还在等你',`${hear('For here or to go?','听追问')}<p>你得把这杯带回摄影社。还需要补什么？</p>${mic()}${note('away','说一句就够。')}${fold('核对','<p>For here or to go? 堂食还是带走？说 To go, please. 或 To take away, please. 这次不是在问饮品冷热。</p>')}`),
 write:({pick})=>`<h2>替朋友填单</h2><p>她后来回了消息：“要冰的。”沿用刚才留言的其他要求。先选一张，再给水豚写一行，不要只写商品编号。</p>${pick('ticket','哪张单可以交？',['☑ Coffee · Cold · Milk · No sugar','☑ Coffee · Hot · Milk · No sugar','☑ Tea · Cold · No milk · Sugar'],'新消息只补温度，既没换掉咖啡，也没有取消牛奶。')}`,
 placeholder:'饮品、温度、加什么、不加什么。',
 edit:({card})=>card('Iced coffee with milk, no sugar, please.','冰咖啡，加奶，不加糖。','iced coffee 通常指加冰或冰镇的咖啡。若只想凉的却不想放冰，可以说 Cold coffee, no ice, please. 只写 No ice. 并不能表明你要热饮。'),
 translate:()=>`<p>先用 hot 修饰 tea，please 放在饮品之后。第二句单说 No milk. 是柜台上常用的短句。合起来也可以：<b>Hot tea without milk, please.</b></p><p><s>I don’t like milk.</s> 说的是平时不喜欢喝奶，不一定是对这杯茶的指令。<i>No tea with milk.</i> 又可能被听成“不要奶茶”，还没明确要热茶。</p>`,
 extra:({extension})=>extension('为了让顾客自己决定加多少糖，店员把糖放在桌上，而没有直接加进茶里。','<p>The server left the sugar on the table instead of adding it to the tea, so customers could decide how much to use.</p><p>instead of 后用 adding，it 代指糖。改成 Customers could add their own sugar. 适合简短告示，却少了位置和店员做了什么。how much 问用量，按整包问才用 how many packets。</p>')+fold('读物 · 另一张早餐单',`<p>去读 ${link('No Milk Today','story/R02')}。读到 Two cups? 时别急着算账。最后到底要几杯、几个蛋糕？</p>${fold('对账','<p>One cup of tea. No milk. 一杯不加奶的茶。And two cakes. 两个蛋糕。Two cups? 是提问，被 One cup, please. 改过了。</p>')}`),
 apply:({hear,pick,mic,note})=>`<h2>菜单转到了背面</h2><blockquote lang="en">Cold　① Coffee　② Tea<br>Hot　③ Coffee　④ Tea<br>+ M　Milk　　+ S　Sugar</blockquote>${hear('Cold tea with milk, please. No sugar.','听另一个客人的单子')}${pick('changes','给厨房传哪一行？',['② + M','④ + M','② + S','① + M'],'Cold tea 限定第二项。with milk 要加 M，No sugar 说明不要 S。')}
 <p>结果端来一杯热的。只改错处，别误删牛奶。</p>${mic()}${note('redo','礼貌地请对方换一杯。')}${fold('复述确认','<p>Sorry, I asked for cold tea. With milk, no sugar. 也可以只说 Cold, please, not hot. 复核饮品、冷热、牛奶、糖四处都对，才把杯子带走。</p>')}`,
 tomorrow:({hear,fill})=>`${hear('Tea, please.^No milk, thanks.','两句短话')}${fill('next','tea without milk','用 without 写成三个词','饮品放在最前')}${fold('核对','<p>tea without milk。只说了不加奶，没说不加糖，也没说冷热。</p>')}`
};

readerChapters.P11={
 open:()=>`<p class="leadline">站台上的行李车碾过一道缝。咣当一声，正好把广播里最后半个词盖住了。</p><p>红项圈的长毛德牧已经指了方向。往左是 14，往右是 40。你停在两支箭头中间。听听旅客是在哪一句之后才敢迈步的。</p>`,
 read:({hear,pick})=>`<p>德牧没有把第一句喊得更响。他说 <b>One, four.</b> 把一个数拆成了两位。14 要写 1 再写 4；40 却是 4 再写 0。只要第一位听准了，就已经能排掉一个。</p>
 <p>${hear('fourteen','fourteen · 14')}　${hear('forty','forty · 40')}</p><p>单独报数时，four<b>teen</b> 常把力气放在后面，结尾还有 /n/；<b>for</b>ty 常把力气放在前面。实际连着说，重音会变，周围也会吵。信不过自己的耳朵，就请对方按位读。</p>
 <h2>屏幕底下有四个键</h2><div class="actions">${['help','back','next','repeat'].map(t=>hear(t,t.toUpperCase())).join('')}</div>
 ${pick('key','没听清这一条，想再放一次，按哪个？',['REPEAT','BACK','NEXT','HELP'],'REPEAT 重播当前内容。BACK 回上一页，NEXT 去下一页，HELP 进入帮助说明。这里按的是重播，不是撤销上一步。')}
 ${fold('车站里三处不同的号码','<p>platform 是上车的站台，gate 是进出的门，seat 是座位。纸票上印着 Gate 2 / Platform 14 / Seat 40，三个数字都可能是对的，先问自己站在哪一处。</p>')}`,
 intro:'朋友打来电话。广播把地名盖住了，只剩下一小截指示。听见哪个词就先写哪个词，别沿用刚才的站台号。',voice:'打电话的朋友 · 先报位置，再逐位核实。',zh:'十五号门。也就是一、五。',sound:'Gate fifteen. / That’s one, five. That’s 后面不是又来了一个地点，而是把刚才的数拆开。fifteen 有末尾的鼻音 /n/，five 没有。',
 dictate:({fill})=>`<p>抄进接人用的小纸条，写英文地点名和阿拉伯数字。</p>${fill('gate','Gate 15','地点 数字','先听号码前面的词')}`,
 listen:({hear,note,mic,fill})=>`<h2>有一个词没学过</h2><p>下一条消息比刚才长。先记见面的大位置，暂时给陌生词留个空。</p>${hear('Meet me by the kiosk at gate forty.','听新留言')}${note('gap','我听到了…… / 我还要确认……')}
 ${fold('先请对方只重复号码',`${hear('Gate forty. Four, zero.','听对方逐位回答')}${fill('forty','40','写下这一次的两位数','不要把刚才的 15 搬过来')}${fold('再补上空处','<p>Meet me by the kiosk at gate forty. 在 40 号门的小亭子旁见。by 在这里是“在旁边”；kiosk 可以指小亭或服务亭。重复时只说了 Gate forty. Four, zero. 门号弄清了，具体站哪儿还要回头听第一条。</p>')}`)}
 <p>把集合地点转告同伴。若还没弄清那个陌生词，先说你能确定的部分，问能不能在地图上指给你看。</p>${mic()}${fold('两种进度','<p>只听清门号：Gate forty. Can you show me on the map? 全听清了：Meet us by the kiosk at gate forty. us 表示你和其他人都在那里等。</p>')}`,
 spell:({hear,pick,fill})=>`<p class="leadline">屏幕上只有两个格子，纸上却要写整个英文数词。最容易出错的那个字母偏偏没什么声音。</p>
 ${hear('forty','听完选拼法')}${pick('forty-word','该抄哪一个？',['forty','fourty','fourteen'],'four 变成 forty 时，u 不跟过去。fourteen 却留着 u。读音不够你反推每个字母，要把这个例外单独记住。')}
 <p>看一眼就往下滚：four → fourteen，four → forty。补 for_y，再写另一整个数。</p>${fill('t','t','只写缺的字母','末尾是 ty')}${hear('fourteen','听写')}${fill('teen','fourteen','写成一个英文单词','保留 four，再接 teen')}
 <h3>姓名被车声盖住时</h3><p>第一次只传来首尾，中间是杂音。先把听到的位置原样保留，不猜。</p>${hear('L','开头')}　…　${hear('N','结尾')}${noteArea('P11-fragment','写三格，用下划线表示听漏的那一格。',2)}
 ${fold('等他拼第二遍',`${hear('L^I^N','听完整拼读')}${fill('lin','Lin','补全这个姓','中间不是 /e/')}<p>第一次只能确定 L _ N。第二次中间听到 /aɪ/，才能写 Lin。若对方只又说了一次整个姓，可问 Could you spell that?</p>`)}`,
 talk:({model,hear,mic})=>`<p class="leadline">有时听不明白，是因为对方说得太快。有时速度合适，只漏掉一个词。这两次，开口求助的办法不必一样。</p>
 <p>${hear('Sorry?','最短的一问')} 疑问语气往上走，说完停一下，给对方再说的机会。要明确请他慢一点：</p>${model('Slowly, please.','请慢一点。')}
 <p>把文字挡住。先听，自己问一句，数两拍等对方回应，再点第二条。</p>${hear('Platform fourteen.','① 站员')}${mic()}${hear('Fourteen. One, four.','② 站员再说一次')}${hear('Thank you.','听一句收尾')}
 <p>听回自己的录音。sorry 前一拍重，again 重在后面；slowly 别把 ly 拆成另一个词。Thank you. 是听明白之后才说的。</p>`,
 follow:({hear,note,mic})=>fold('同伴这时赶到',`${hear('Which gate?','他问哪一处？')}<p>按第一条电话回答，不要按课文里的站台或后来小亭子的号码回答。</p>${mic()}${note('friend','先说地点名，再逐位念。')}${fold('核对','<p>Which gate? 哪个门？Gate fifteen. One, five. 如果只记得站台，就直说 I know the platform, not the gate. 不确定时别拿站台号代替门号。</p>')}`),
 write:()=>`<h2>一条能得到有用回复的消息</h2><p>有人发来语音，你只听清了 platform。14 和 40 都像。写一句话请对方确认，顺便请他直接把数字打出来。</p>`,placeholder:'说出你已知的部分，把两种可能摆出来。',
 edit:({card})=>card('Is it platform 14 or 40? Could you type the number, please?','是 14 站台还是 40 站台？能把号码打出来吗？','一个 or 把疑问缩小到两种可能。只写 I don’t understand.，对方可能原封不动地再发一段。换到时间：Did you say Tuesday or Thursday?'),
 translate:()=>`<p><b>Could you</b> 是礼貌请求，不是追问过去做没做到。say 后的 it 是刚才那句话。again 要求重复，more slowly 说明希望怎么重复。插入短暂停顿也可以：<i>Could you say that again, a little more slowly?</i></p><p><s>Could you again?</s> 少了说话这个动作。面对面赶时间，反而可以干脆省成 <i>Again, please.</i> 但它只要求再说，没明确请对方放慢。</p>`,
 extra:({extension})=>extension('考虑到站内噪声较大，工作人员除了广播，还把变更后的站台号显示在屏幕上。','<p>Because the station was noisy, staff displayed the new platform number on the screen as well as announcing it over the loudspeakers.</p><p>as well as 后面是补充手段。也可以写 Staff announced the new platform number and put it on the screen because the station was noisy. 写成 instead of announcing it 会变成没有广播，事实相反。</p>'),
 apply:({hear,note,mic})=>`<p class="leadline">自助机坏了，临时改走人工通道。你听到一句不完整的话。缺的那一截，这次真的不会自动播放。</p>${hear('The second floor.','听工作人员说的楼层')}<p>你知道上哪一层，却还不知道房间。先向他问房号。没听明白时可以再请他指给你看。</p>${mic()}${note('ask','先写你要问的话。')}
 ${fold('问过再听他的回答',`${hear('Room three oh five.','他补了一句')}<p>把两项信息念回去，最后道谢。楼层和房间号是分别听到的，即使编号看起来不像，也不要自己改楼层。</p>${note('map','楼层 / 房间 / 给站员的回答')}${fold('核对','<p>Which room? → Room three oh five. → Second floor, room 305, right? Thank you. 他补的是 305 室。能自己指出缺的是房号、问出来、复述两项，才算完成。若仍犹豫，就说 Can you show me? 请他指给你看。</p>')}`)}`,
 tomorrow:({hear,fill})=>`${hear('one^four^zero','听三位编号')}${fill('number','140','写三位数字','别从熟悉的 14 或 40 里随便挑一个')}${fold('核对','<p>One, four, zero. 是 140。若只听见末尾两位，可问 What’s the first digit? 第一个数字是什么？</p>')}`
};

readerChapters.P12={
 open:()=>`<p class="leadline">周末的摄影活动要招志愿者。摄影社的窗口前摆开一叠空白入场证，小熊猫正一个一个登记。</p><p>轮到你。她问完名字，笔尖在格子里停住了：L 后面那个字母，她拿不准是 I 还是 E。你看着她写，又慢慢报了一遍。证递出来时，上面还印着房间和时间。</p><p>她停笔的时候，你补报了什么？为什么报名字也得会念字母？</p>`,
 read:({hear,pick})=>`<p><i>Your name?</i> 省掉了开头的动词，只留两个词。你答 <b>Lin.</b> 她落笔时写的却是三个字母：<b>L, I, N.</b></p><p>Lin、Lynn、Lyn 听上去一样，写出来却可能不是同一个名字。她停笔，就是在等你自己拼。${hear('L^I^N','听三个字母')} 三个字母各占一拍，中间略停，别连成一个词。</p>
 <h2>两张活动卡</h2><blockquote lang="en">Photo Walk　·　Sat　·　Room 2　·　10:00<br>Camera Check　·　Fri　·　Room 12　·　2:00</blockquote>
 <p>小熊猫递证之前，先让你看了一眼这周的两场活动。证上只写着 <i>Room two, at ten.</i> 别把两张卡上的数字看串。</p>
 ${pick('card','你领到的是哪一场的证？',['Photo Walk · Sat','Camera Check · Fri','两张都少不了'],'Room two 是 2 号房，at ten 是十点。Room 12 是十二号房，2:00 是两点——两个数字挪了位置，就是另一张证。')}
 <p>她交代完，你把这句原样念回去：<i>Room two at ten. Right?</i> 她点头说 <i>Right.</i> 证才交到你手里。用 <b>Right?</b> 收尾，等于把听到的两个信息一起摆回对方面前核对。</p>
 ${fold('Room two 为什么这么写','<p>在房间里说 in Room two，几点说 at ten。两句合成一条信息，先房间后时间：Room two at ten。房间是编号，数字留在后面，不用 the second room（第二间房）这样的序数词。写在证上时，Room、活动名和星期首字母常大写。</p>')}
 ${fold('Right? 往上扬才算问','<p>末尾扬起，是在请对方确认；平平地念成 <i>Room two at ten. Right.</i>，听起来像你在宣布，对方未必接话。想更客气一点，整句可以换成 <i>Is it Room two at ten?</i></p>')}`,
 intro:'小熊猫把手机放在柜台上，屏幕朝下。这一条说得快，房间号和时点挨得很近。证上的 ROOM 和 TIME 两格还空着，先听完整句再落笔。',
 voice:'窗口的工作人员 · 三句。第三句把房间号一个数字一个数字拆开重说。',
 zh:'这是你的入场证。十二号房，两点。也就是房间号一、二。',
 sound:'Here’s your pass. / Room twelve at two. / That’s room one, two. pass 收在 /s/ 上，别漏掉；twelve 以 /v/ 收尾。room 后紧跟的是房间号 twelve，at 后跟的是时间 two。最后那句 one, two 不是二楼，也不是两间房，是把 12 拆成一位一位再念一遍。',
 dictate:({fill})=>`<p>证上两个空，按你听到的填。</p><p lang="en"><b>ROOM</b> ____　　<b>TIME</b> ____</p>${fill('room','twelve','ROOM 一格，用英文数字写房间号','以 tw 开头，以 ve 结尾')}${fill('time','two','TIME 一格，用英文数字写时间','这一课里房间号里也有它，别填反')}`,
 listen:({hear,pick,note,mic})=>`<h2>电话里念回给她听</h2><p>回到住处，你才想起还没告诉同伴在哪儿集合。你照着证念了一遍，电话那头传来她自己的复述。</p>${hear('Room two at twelve?','听同伴复述')}${pick('swap','她哪里听错了？',['房间号和时间换了位置','房间号少听了一位','时间晚了整整一小时'],'你念的是 Room twelve at two：十二号房，两点。她复述成 Room two at twelve：二号房，十二点，两个数字调了个头。')}
 <p>把位置换回来，再请她念一遍确认。录下你的纠正。</p>${mic()}${note('fix','先纠正，再请她复述。')}${fold('听她跟上没有','<p>No, Room twelve at two. Twelve is the room, two is the time. Can you say it back? 她该回你：Room twelve at two. Right? 如果她还在犹豫，就把数字拆开：One, two, for the room. Two for the time.</p>')}`,
 spell:({hear,pick,fill})=>`<p class="leadline">窗口旁边贴着一张手写的词表，是给新来的志愿者照着写证的。小熊猫拿红笔圈了四处，请你自己再听一遍。</p>
 <p>${hear('pass','pass /pæs/')}　${hear('room','room /ruːm/')}　${hear('right','right /raɪt/')}　${hear('twelve','twelve')}</p>
 <p>pass 中间有两个 s，收尾是清音 /s/。room 的两个 o 连读长音 /uː/，别读成 book 里的短音。twelve 以 ve 收尾，别漏了 v。right 里的 g、h 都不出声；它也是“对的”那个 right。</p>
 ${hear('right','听写前先选')}${pick('spell-right','写“对的”那个 right，哪一行对？',['right','rite','write'],'right 里的 g、h 都不发音。rite 指仪式；write 是“写”，和 right 同音。')}
 <p>盖住上面的词。先补一个容易漏的字母。</p>${hear('pass','第一块牌')}${fill('pass','pass','写出完整的词：pa__（请出示的“通行证”）','结尾有两个相同的 s')}
 <p>房间一词里有两个 o，写的时候别省。</p>${hear('room','第二块牌')}${fill('room','room','写出完整的词：r__m（房间）','中间两个 o')}
 <p>递东西的那句话也常写，补上最后一个词：</p>${hear("Here's your pass.",'听一句完整的')}${fill('here-pass','pass','写出完整的词：Here’s your pa__','收尾两个 s')}
 ${fold('right 和 write 听不出区别怎么办','<p>两个词同音 /raɪt/，靠句子的意思分辨。指方向、说“对吗”，写 right；说“写下、写作”，写 write。换一句：Write your name here. 和 Turn right here.</p>')}`,
 talk:({model,hear,mic})=>`<h2>窗口前，把名字交代清楚</h2><p>轮到你登记。最短只答一个姓或名：<b>Lin.</b> 对方拿着笔等你拼，就一个字母一个字母念出来：</p>${model("I'm Lin. L, I, N.",'我是 Lin。L、I、N。')}
 <p>把这行藏起来。先轻声说给自己听一遍，再按下录音：报名字，停半拍，三个字母中间各留一点空隙。</p>${mic()}
 <p>小熊猫在本子上写下活动时间，抬起眼睛等你确认。你原样念回去，句尾稍稍扬起：</p>${model("I'm Lin. Friday at four, right?",'我是 Lin。周五四点，对吗？')}
 ${fold('字母名别再添元音','<p>L 读 /el/，I 读 /aɪ/，N 读 /en/，每个字母本身就是一个音节。别念成“艾勒、爱、恩”。名字里两个字母相同，也要分开报：A, N, N。</p>')}`,
 follow:({hear,note,mic})=>fold('小熊猫抬头追问',`${hear('Same room as last time?','听她的追问')}<p>你上周没来，不知道“上次”是哪一间。别顺口答 Yes。</p>${mic()}${note('first','说明你上次没来，再请她告诉你。')}${fold('核对','<p>Sorry, this is my first time. Which room is it? 也可以说 I wasn’t here last time. Could you show me on the map? 把“上次没来”说清楚，她才不会顺着旧房间号写下去。</p>')}`),
 write:()=>`<h2>填一张空证</h2><p>小熊猫递来一张没填的表。它只有三栏：姓名、组别、编号。用你自己的昵称或拼音填姓名，组别写 Volunteers，编号自己编一个三位数（别用真实证件号码）。填完再写一句给签到桌的话：你是谁，几点到。</p>`,placeholder:'NAME　…\nGROUP　…\nNUMBER　…\n给签到桌的一句话：',
 edit:({card})=>`<blockquote lang="en">NAME　Lin<br>GROUP　Volunteers<br>NUMBER　042</blockquote>`+card('I’m Lin from Volunteers. My number is 042, and I’ll be there at ten.','我是志愿者组的 Lin，编号 042，十点到。','编号逐位读：oh, four, two，零在号码里常读作 oh，也可以读 zero。组别写全称。姓名和组别各占一栏，别把两句挤进 NAME 栏。换到摄影社，把组别换成 Photo Club。'),
 translate:()=>`<p>先报自己是谁 <b>I’m Lin.</b>，再按“房间、时间”的顺序把两样信息挨着放：<i>Room three at five</i>。房间号前不加 the，也不用序数词。句尾的 <b>right?</b> 轻轻往上扬。</p><p><s>I am Lin, in the room three, on five o’clock, right?</s> 房间号不加 the；钟点用 at，不用 on；five 前也不必再加 o’clock。想更正式，可以写 <i>I’m Lin, in Room three. Is that at five?</i></p>`,
 extra:({extension})=>extension('为了帮助第一次参加活动的同学顺利找到教室，志愿者在入口处逐一核对了姓名和房间号。','<p>To help first-time participants find their rooms, volunteers checked each participant’s name and room number at the entrance.</p><p>check 后面直接接核对的东西。若想强调“逐一”，可以写 checked every name and room number one by one。写成 looked for each name 就变成“到处找名字”，不是核对。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一套名牌和路线图</h2><p>活动当天，窗口又摆出一叠新证。这回除了房间和时间，还要听清领什么、留下什么。别拿上一张证的印象来套。</p>${hear('Jo, number thirteen. Take a sticker and a camera. Room six at ten.','听 Jo 的交代')}
 ${pick('jo','Jo 要领哪两样东西？',['贴纸和相机','贴纸和钥匙','相机和地图'],'Take a sticker and a camera. 两样都领。number thirteen 是她的编号，不是房间号。')}
 ${fill('jo-room','Room six at ten','替 Jo 写房间和时间','先写房间，后写时间')}
 <p>你去替他们看路。出电梯，右手边从近到远是 6 号、7 号；左手边从近到远是 9 号、10 号。</p>
 ${pick('route','Jo 该往哪边走？',['出电梯右转，第一间','出电梯左转，第一间','出电梯右转，第二间'],'Room six 在右手边最近的 6 号，不是第二间 7 号。')}
 <p>再听 Lin 的。这一回多了一样要留下的东西。</p>${hear('Lin, number thirty. Take a sticker. Leave the camera here. Room seven at two.','听 Lin 的交代')}
 ${pick('lin','Lin 的相机怎么处理？',['留在这儿，不带走','领一台带走','交给 Jo 保管'],'Take a sticker. Leave the camera here. 他只领贴纸，相机留在窗口。')}
 <p>现在你是门口指路的人。把刚才两位各自的房间和时间分别转告同伴，再请对方念回来。录下你的转述。</p>${mic()}${note('pass-on','Jo：……　/　Lin：……')}${fold('核对','<p>Jo is in Room six at ten. She has a sticker and a camera. Lin is in Room seven at two. He has a sticker, and the camera stays here. 两个人各说各的，别把 Jo 的相机说到 Lin 头上。</p>')}`,
 tomorrow:({hear,fill})=>`${hear('Lin. Room three at five.','听另一张证')}${fill('next','Room three at five','写下这张证上的房间和时间','从 Room 写起，用英文数字')}${fold('核对','<p>Room three at five：三号房，五点。若只写 three five，别人分不出哪一个是房间、哪一个是时间。</p>')}`
};
