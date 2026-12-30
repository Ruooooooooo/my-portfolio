"use strict";
// Two simple ink drawings, always labelled by position rather than the English answer.
function marketPair(reverse=false){
 const pen='<path d="M18 51l6-13L85 9l6 13-61 28zM24 38l6 12M75 14l6 12M45 23L76 8"/>',pan='<path d="M10 32q6 22 30 21t29-21M67 27l37-14q8 1 3 7L69 33"/><ellipse cx="39" cy="30" rx="30" ry="12"/>';
 return '<div class="actions">'+(reverse?[pan,pen]:[pen,pan]).map((s,i)=>`<svg role="img" aria-label="${i?'右':'左'}边是${s===pen?'笔':'锅'}" width="122" height="68" viewBox="0 0 122 68" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`).join('')+'</div>';
}
readerChapters.P03={
 open:()=>`<p class="leadline">相框挂上了。小熊猫在展签上写了个“摄”字，写到右边第二个“又”，笔没水了。</p>
 <p>周末集市就在窗外。你下楼找到深色长毛三花猫。摊子上什么都有，旧书压着旧报纸，报纸上压着一口锃亮的平底锅。</p><p>你说了一句。三花猫把锅柄转向了你。</p><p>读到最后，找出你举了哪两个地方，才让她把爪子从锅柄上挪开。</p>`,
 read:({hear,pick,model})=>`<h2>要是只剩两个价签</h2>${marketPair()}
 <p>风把价签吹反了。纸背透出三个字母，开头是 P，末尾是 N。一个写着 PEN，一个写着 PAN。</p>${pick('labels','从左到右，标签怎么放？',['PEN · PAN','PAN · PEN'],'左边有笔尖，是 pen；右边有锅柄，是 pan。P 和 N 都对，只有中间能帮你选。')}
 <p>${hear('pen','pen /pen/')}　${hear('pan','pan /pæn/')}</p>
 <p>先把两唇合好，轻轻放开。念 pen，舌尖最后抵住上门牙后面，让气从鼻子走。舌尖别动，试着把中间的声音留长一点。换成 pan，下巴再往下松一点，舌头前部放低。两个词都只拍一下，别给 n 添个“呢”。</p>
 <p>第一次没听清，三花猫只问了 <i>A pan?</i> 她在把自己的猜测递给你。你可以说 <i>No, a pen.</i> 也可以省掉 No，直接补一句：</p>${model('For my desk.','给我书桌上用的。')}
 <p>如果你买的偏偏是口小锅，打算拿来当笔筒呢？那就别靠房间猜了。把纸上的字母指给她看，或像上一课那样拼出来。${hear('P^A^N','听锅的拼法')}</p>
 ${fold('词典里的两道斜线',`<p>在 <a href="https://dictionary.cambridge.org/dictionary/english/pen" target="_blank" rel="noopener noreferrer">pen 的词条</a> 找到 UK 或 US 旁边的 /pen/，再去看 <a href="https://dictionary.cambridge.org/dictionary/english/pan" target="_blank" rel="noopener noreferrer">pan</a> 的 /pæn/。斜线里记读音，查字时输入斜线外的拼写。别把 æ 抄到价签上。</p><p>有的词典把 pen 的元音标作 /ɛ/。这里按 /e/ 这套标法来读。换一部词典，先对照它给的示例词和发音，不要把两套记号当成两个生词。</p>`)}`,
 intro:'你把笔装进口袋。摊主把一条没听完的订货留言递给你。先别看货架，听听这位客人到底要什么。',
 voice:'另一位顾客 · 一句话。按意思可以在物品名后停一下，再听用途和礼貌用语。',
 zh:'请给我一口厨房用的平底锅。',
 sound:'A pan / for the kitchen / please. 第一个 a 很轻，常读 /ə/。for 也不必用力；把前半截压低音量，仍能靠 kitchen 核实。但只听见 kitchen 还不能排除厨用的笔，最后要找回 pan 的元音。',
 dictate:({fill})=>`<p>只写下订的那件东西，不写房间名。</p>${fill('order','pan','三个字母','第一个词是冠词，不算进来。')}`,
 listen:({hear,pick,note,mic})=>`<h2>三花猫只听到后半句</h2><p>她问是不是给书桌用的。把你听到的东西和用途一起转告她。尽量别看原文。</p>${mic()}${note('relay','给摊主留几个字。')}${fold('听懂了就可以换词说','<p>A pan. For the kitchen. 两小句就够。也可以说 They want a pan for the kitchen. 留言没说锅的尺寸，别替人选大号。</p>')}
 <h2>没有厨房给你猜了</h2>${marketPair()}<p>听一个词，指一件东西。先指，后点答案。</p>
 ${hear('pan','第一位')}${pick('one','递左边还是右边？',['右边','左边'],'pan，右边有锅柄。')}${hear('pen','第二位')}${pick('two','这次递哪边？',['左边','右边'],'pen。只听末尾的 n，两件都像。')}
 <h3>换个地方，还是听中间</h3><p>车站长椅上放着一张纸条。纸条上的 <i>sit</i> 是“坐下”这个动作，<i>seat</i> 是“座位”。</p>
 ${hear('sit','sit /sɪt/')}　${hear('seat','seat /siːt/')}<p>念 sit，舌头稍松；念 seat，舌面前部抬得更高些。即使有人把 sit 拖长，也不会自动变成 seat。</p>
 ${hear('seat^sit^sit','依次听三声')}${pick('seat','第几声是“座位”？',['第一声','第二声','第三声'],'seat / sit / sit。开头都是 s，结尾都是 t。第一声里听到的是 /iː/。')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">小熊猫拿到笔，先在废纸上写了 P_N。“就差这一下。”</p><p>盖住两个价签。点一次声音，只填中间一个字母。</p>
 ${hear('pen','第一张')}${fill('gap1','e','P _ N','写字的那件东西')}${hear('pan','第二张')}${fill('gap2','a','P _ N','煎蛋用的那件东西')}
 ${fold('写对了，再看第三张',`<p>pen → pan，只换 e 和 a。现在把中间换成 i，变成一枚别针。</p>${hear('pin','听新词')}${fill('pin','pin','这次写全词','/pɪn/，和 sit 的中间一样。')}<p>如果把 pen 写成 pin，你写出来的恰好也是一个真词。拼写检查未必会画红线，可别拿别针去写展签。</p>`)}
 <h2>一个音，可能要写两格</h2>${hear('seat','听后选择')}${pick('select','录音里是哪个词？',['seat','sit','set'],'seat 里的 ea 合在一起读 /iː/。sit 是 /ɪ/，set 的元音和 pen 相同。')}
 <p>把上面的选择题滚出屏幕。听完四拍，合起来写一个词。</p>${hear('S^E^A^T','听拼读')}${fill('seat-full','seat','写全四个字母','ea 在中间')}
 <p>再听这一对。第一个是装茶叶的金属罐，第二个是数字十。只靠中间一个字母把它们分开。</p>${hear('tin^ten','先后两个词')}${fill('tin','tin ten','依次写两个词，用空格分开','t 和 n 中间分别放 i、e')}${fold('读给自己听','<p>tin /tɪn/ → ten /ten/。把 pin 的 p 换成 t 得到 tin，把 pen 的 p 换成 t 就得到 ten。认得其中一个，就可以借来读另一个。</p>')}`,
 talk:({model,hear,mic})=>`<p class="leadline">隔着摊子，有人问“锅吗？”你两手抱着相框，指不了。试试只用声音把笔买回来。</p><p>先说 <b>A pen.</b> 再添一点礼貌。</p>${model('A pen, please.','请给我一支笔。')}<p>先跟一遍。收住 n，停一下再说 please。再把手背挡在字前，换成一支蓝笔。</p>${mic()}${fold('再听一次',model('A blue pen, please.','请给我一支蓝笔。'))}
 <h2>现在你站在摊子里</h2><p>顾客嘴里含着一颗糖，你只听见了开头和结尾。把两种可能都问出来，请他自己选。</p>${hear('A pan?','先听你猜的那个词')}`,
 follow:({hear,mic,note})=>fold('刚转身，摊主又问',`${hear('What color?','听追问')}<p>展签上最后半个字是红色的。你要把它接着写完。</p>${mic()}${note('color','这次怎么回答？')}${fold('她问的是颜色','<p>What color? 什么颜色？可以说 Red, please. 或 A red pen, please. 再拼 P-E-N 也没有告诉她该拿哪种颜色。</p>')}`),
 write:()=>`<h2>收摊前留一张纸条</h2><p>红笔刚好卖完了。请摊主明天帮你留一支红笔，给摄影社用。路过取货的人不一定是你，别写成今天就来拿。</p>`,
 placeholder:'留什么？给谁？留到什么时候？',
 edit:({card})=>card('Could you set aside a red pen for the photography club until tomorrow?','能帮摄影社留一支红笔到明天吗？','set aside 是留出来，for 后面说给谁，until 后面说留到什么时候。口头约好了，只写 One red pen for the photography club, please. 也能提醒她留货，但单看纸条就不知道要留多久。')+'<p>如果是替自己留座，换成 Could you save me a seat? 不必把“留”永远译成同一个词。</p>',
 translate:()=>`<p>说话的人是 I。I’d like 是 I would like，表达现在的愿望。a 交代一支，red 紧贴在 pen 前。这里的 would 没把买笔这件事推到过去。</p><p>在文具摊前，说 <b>Could I have a red pen, please?</b> 也合适。若你只是想借用，改成 <i>Could I borrow a red pen?</i> 借完得还。</p><p><s>I like red pens.</s> 语法没错，却成了“我喜欢红笔”。摊主完全可以点点头，然后继续收摊。</p>`,
 extra:({extension})=>extension('为免把两位顾客的东西弄混，摊主在每个纸袋上都写了顾客的名字。','<p>To avoid mixing up the two customers’ orders, the stallholder wrote each customer’s name on their bag.</p><p>把纸袋放到前面也行：The stallholder put a name on each paper bag so the two orders wouldn’t get mixed up. 第一版点明名字归谁，第二版点明袋子是纸做的。想两处都保留，就把第一版的 their bag 改成 their paper bag。注意 each 后用单数，别把两个名字都写在每只袋上。</p>'),
 apply:({hear,pick,mic,note})=>`<p class="leadline">摊位挪到了树荫下。早上的价签已经收起来了，这回还有个陌生的声音。</p>${marketPair(true)}<p>以下是另一种合成音色。两次都先指图，别照搬上午的左右顺序。</p>${hear('p03-alt-pen','第一单')}${pick('alt1','第一件在哪边？',['右边','左边'],'A pen, please. 笔换到了右边。')}${hear('p03-alt-pan','第二单')}${pick('alt2','第二件在哪边？',['左边','右边'],'A pan, please. 锅在左边。')}
 <p>轮到你出题。任选一样，背对屏幕说给同伴听，请对方在纸上圈图。圈错了，先慢念中间的音，再把整个词放回句子里。独自练习时，录两条不同的订单，明天只听录音再画。</p>${mic()}${note('result','记下初听指对几次；如果改口，用了哪个词？')}<p>两次初听都能指对，再让别人凭声音拿对一件，就可以收摊了。要是只有加上 desk 或 kitchen 才能听懂，明天单独重听那一对。</p>`,
 tomorrow:({hear,fill})=>`${hear('sit^seat','听两声，不看词表')}${fill('again','sit seat','先后写两个词','一个动作，一个座位')}<p>再把这两个词各放回一个空：Please ___ down. / This ___ is free.</p>${fold('核对','<p>Please sit down. 请坐。This seat is free. 这里没人坐。前一句需要动作，后一句 this 后面要放一个东西的名称。</p>')}`
};

readerChapters.P04={
 open:()=>`<p class="leadline">车门快关时，你总算想起来，刚才为了腾出手看时刻表，把包搁在了长椅上。</p><p>红项圈的德牧替你捡到了。他已经把包提到了窗口。听完你说的第二句话，他又轻手轻脚地把包放下了。</p><p>是什么让他突然这么小心？先读对话。注意这一次，听岔的地方不在词中间。</p>`,
 read:({hear,pick})=>`<p>${hear('cap','cap /kæp/')}　${hear('cat','cat /kæt/')}</p><p>要真有一只猫在里面，倒也难怪他轻拿轻放。</p><p>对着手机的黑屏慢说 <i>cap</i>。最后一瞬间，镜子里的人闭上了嘴。换成 <i>cat</i>，双唇不用碰，舌尖在上门牙后面把气堵住。试试各自停在那儿，两秒后再松开。</p>
 <h2>没听见“爆”一下呢？</h2><p>读到句尾，有人只把气截住，不特意把最后一下放出来。记得自己做了哪个动作就好，不必为了让人听见，给 cap 加一声“普”。一顶帽子只念一拍。</p>
 <p>${hear('back','back /bæk/')}　${hear('bag','bag /bæɡ/')}</p><p>这回嘴唇帮不上忙。两个词都先合唇发 /b/，最后都是舌头后部抬起来。/k/ 是清辅音，/ɡ/ 是浊辅音。英语词尾的 /ɡ/ 未必从头到尾都能摸到振动。听同一个人、同样语速时，<i>bag</i> 里前面的元音往往会比 <i>back</i> 稍长一点。别只拿秒数做决定。</p>
 <p>失物柜上贴着两张纸：<b>BLACK BAG</b> 和 <b>BLACK CAP</b>。站员又递给你一张照片，背面写着 <b>on the back</b>。</p>${pick('shelf','哪张标签是黑包？',['BLACK BAG','BLACK CAP','on the back'],'两张标签都说黑色；第二个词才是物品。第一课照片的背面是 back，不是 bag。')}`,
 intro:'下一班车进站了。有人托站员找东西。你帮忙开一张失物登记条，听见的颜色不要急着往第一件东西上填。',
 voice:'旅客口述 · 一条录音。按物品拆成两段听。',zh:'一顶黑帽子，放在一个红色的包里。',
 sound:'A black cap / in a red bag. cap 的 p 一收，紧跟着就到了 in；in a 常连成 /ɪnə/。把 in 换成 and，登记条就只说有两样东西，没说一件在另一件里面。',
 dictate:({fill})=>`<p>写下听到的两个物品名，按出现顺序，中间空一格。</p>${fill('nouns','cap bag','先后两件东西','不写颜色和冠词')}`,
 listen:({hear,pick,note,mic})=>`<p>站员只剩一张空白标签。帮他用一句话交代：什么在什么里面？</p>${note('relay','把颜色贴近各自的名词。')}${mic()}${fold('站员把字条念回来','<p>The black cap is in the red bag. 也可以写 Red bag with a black cap inside. 第二种像货架标签，先告诉别人该找哪个包。写成 A red cap in a black bag，颜色都对，却贴反了。</p>')}
 <h2>先不看嘴唇</h2><p>每组听两遍。第一次指物品，第二次把最后的动作做出来。</p>${hear('cat^cap','一、听两个词')}${pick('ends','哪一声需要在最后闭唇？',['第二声','第一声','两声都要'],'cat → cap。第二声以 /p/ 收住。')}${hear('bag^back','二、再听两个')}${pick('bag','哪一声能填进 on the ___ of the photo？',['第二声','第一声'],'第一声 bag 是包。第二声 back 正好能填进“照片的背面”。')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">同一批失物里有一枚鱼形别针。吊牌上的 FISH 被雨淋掉了一半，只剩 FI。</p>${hear('fish','听吊牌')}${fill('fish','sh','只补 FI 后的字母','两个字母合写 /ʃ/')}<p>把手指放在嘴唇前轻轻“嘘”。fish 最后可以把 /ʃ/ 延长，不用另加一个元音。换到词头试试 ${hear('shop','shop')}。</p>
 <p>听 ${hear('chip','chip /tʃɪp/')}，开头像先拦住、再放出一小段摩擦声。写的时候，ch 一起圈。下面两张标签也各有两个字母合写一个辅音。</p><p>${hear('thin','thin /θɪn/')}　${hear('this','this /ðɪs/')}</p><p>舌尖轻触上门牙边缘，让气从窄缝出来。thin 开头只有气流声，this 开头通常还带振动。看见 th，不能只凭拼写就断定是哪一个。</p>
 ${pick('digraph','FISH · CHIP · THIN，从左到右圈哪三组？',['SH · CH · TH','IS · HI · IN','FI · IP · TH'],'fish 的组合在结尾，另两组在开头。两个字母合写一个音，不一定都在同一个位置。')}
 <h3>不必把鼻音写成两次</h3><p>${hear('sing','sing /sɪŋ/')} 末尾的 ng 在这里合写一个鼻音。对比 ${hear('pin','pin /pɪn/')}：一个在舌头后部堵住，一个在舌尖堵住，鼻子里都还有气。</p>
 ${hear('cap','听完补 CA_')}${fill('cap','p','只填最后一格','最后要闭上嘴唇')}${hear('back','听完写全词')}${fill('back','back','写出四个字母','/k/ 在这里写 ck')}${fold('若写成了 bak','<p>读音猜得很接近，拼法要存成一整块：back、black 都收在 ck。拿掉 black 的 l，正好留下 back。bag 换成 g 收尾，不要写成 bagg。</p>')}`,
 talk:({mic,hear,model})=>`<h2>给包拍一段只有声音的照片</h2><p>慢读下面三件东西。每说完一个，停下来看看嘴巴停在哪儿。</p>${hear('bag^fish^desk','听三件东西')}<p>bag：舌后收住。fish：摩擦声停下。desk：/s/ 后面还有 /k/，别读成两个音节。点录音，回听时每个词敲一下桌面，找找多出来的那一拍。</p>${mic()}
 <p>站员确认：</p>${hear('A cat?','听他问')}<p>最短说 <b>Cap.</b> 也行。口型看不清，伸手指指自己的头顶。</p>${model('No, my cap!','不是，是我的帽子！')}<p>现在换你站在柜台外面。窗口里有两个包，一红一黑。收起提示，说清要哪一个。</p>`,
 follow:({hear,note,mic})=>fold('站员还想核实一处',`${hear('Is there a name on it?','听追问')}<p>包上没写名字，只有一条鱼的图案。怎么让他认出来？</p>${mic()}${note('fish-tag','你可以用两句短话。')}${fold('核对','<p>Is there a name on it? 上面有名字吗？可以说 No. Just a fish. 或 No, but there’s a picture of a fish on it. 如果只说 A fish in it，站员就得把包打开了。</p>')}`),
 write:()=>`<h2>失物登记本</h2><p>你捡到了一个黑包，里面有一顶红帽子。写两行，第一行让站员一眼认出包，第二行留一个只有失主容易说对的细节。别把第二行贴到公开告示上。</p>`,placeholder:'Found: …\nInside: …',
 edit:({card})=>card('Found: a black bag. Inside: a red cap.','拾到黑包一个，内有红帽子一顶。','登记表的栏名已经替你交代了关系。给朋友发消息就补全：I found a black bag with a red cap inside. 写成 a black bag and a red cap 也有两样东西，却没说放在一起。'),
 translate:()=>`<p><b>My cap</b> 是要找的东西，只有一顶，所以后面是 <b>is</b>。<b>in the bag</b> 才交代位置，the 表示双方知道说的是哪个包。要是刚提过帽子，就说 <i>It’s in the bag.</i></p><p><s>My cap in the bag.</s> 可以当照片下的一行说明，作为回答位置的完整句却少了 is。写成 <i>on the bag</i>，帽子就搁在包上了。</p>`,
 extra:({extension})=>extension('失物招领处没有公布包里有什么，以便核实来认领的人是不是失主。','<p>The lost property office didn’t say what was in the bag so staff could check whether the person claiming it was the owner.</p><p>把目的提前，意思更容易跟上：To check who the bag belonged to, staff kept its contents private. 后一版更短，却省掉了“来认领的人”。正式核对材料时用前一版。didn’t say 是没有公开说，didn’t know 就变成工作人员不知情了。</p>'),
 apply:({hear,pick,note,mic})=>`<p class="leadline">关窗前又来了一张新单子。架子上，左边是红帽和黑包，中间是红猫玩偶和黑包，右边是黑帽子和红色的包。</p>${hear('A red cap and a black bag.','听新失物单 · 另一位旅客')}${pick('transfer','哪一组先拿给他看？',['左边','中间','右边'],'A red cap and a black bag. 左边颜色和物品都对。中间把 cap 换成了 cat，右边颜色反了。')}
 <p>把 <b>cap / cat / bag / back</b> 分写在四张卡上，打乱。挑一组只差词尾的词，连说两次，可以说同一个。请同伴依次翻卡，或自己录下来，隔半天再翻。两次都能翻对才算听出了这一组。</p>${mic()}${note('cards','留下实际翻出的两张卡。')}`,
 tomorrow:({hear,fill})=>`${hear('back^bag^cat','听写三个词')}${fill('next','back bag cat','用空格隔开','照片的一面、包、小动物')}${fold('核对','<p>back、bag、cat。若前两个颠倒，只回到第一屏听 /k/ 和 /ɡ/。若 cat 写成 cap，把两种收尾动作各做一次再录。</p>')}`
};

const pickupNumbers='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
readerChapters.P05={
 open:()=>`<p class="leadline">取件机上有四个空格。你把号码念完，伯恩山犬只按了一个键。那一格里亮着 4，光标还在慢慢闪。</p><p>你口袋里有两张小票。一张是到柜台排队用的，另一张能开柜门。</p><blockquote lang="en">QUEUE　04<br>LOCKER CODE　0442</blockquote><p>听听他最后念回来的是哪一张。每听到一位，就把手指往右挪一格。</p>`,
 read:({hear,pick})=>`<h2>那个零没丢</h2><p>你开头说 ${hear('zero','zero')}，他念回来的却是 ${hear('oh','oh')}。在这串号码里，它们都占一个格。<i>Oh!</i> 要是单独出现在一句话前面，也可能只是一声“哦”。这次有四个格子帮你核实。</p><p>${hear('Zero, four, four, two.','逐个念')}　${hear('Oh, double four, two?','听回读')}</p>
 <p>把一枚硬币放在两个 4 之间。听见 <i>double four</i> 就往硬币左右各写一个 4。别算成 8，也别把后面的 2 一起重复。拿不准时，逐个念最稳。</p>
 <h3>电梯也有个 4</h3><blockquote lang="en">LIFT　[ 3 ] [ 4 ] [ 5 ]<br>NOW SERVING　04<br>LOCKER　[ _ ][ _ ][ _ ][ _ ]</blockquote>
 ${pick('lift','听见 Number four? 就能断定该按电梯吗？',['不能，先看对方指的是哪一处','能，只有电梯写着 4','能，04 和 0442 是同一个号'],'排队屏也可能把 04 叫作 number four。楼层、排队号和柜门密码用途不同，不能拿一个替另一个。')}
 ${fold('从 0 念到 20 · 点一个，听一个',`<div class="actions">${pickupNumbers.map((n,i)=>hear(n,i+' · '+n)).join('')}</div><p>eleven 和 twelve 是 11 和 12。13 到 19 的写法都以 teen 结尾；20 是 twenty。票面若印的是柜号 12，工作人员可能叫 twelve。四位码 0012 则可以逐个报 zero, zero, one, two。</p>`)}`,
 intro:'柜台电话响了。伯恩山犬两只前爪都压着封箱纸，请你把电话里的号码先记在废纸上。只用虚构练习码，别填自己的密码。',
 voice:'电话里的取件人 · 一条录音，三小段。',zh:'零、七、两个二。',sound:'Oh / seven / double two. 听起来只有三组，最后一组却占两格。double 的第二个音节很轻，别因为听见开头的 d 就凭空添一位。',
 dictate:({fill})=>`<p>写成机器会接受的格式，四位连写。</p>${fill('locker','0722','□□□□','第一格也要填')}`,
 listen:({hear,fill,note,mic})=>`<h2>先拆开，再转告</h2><p>快递点信号不太好。把电话里听到的号码逐位报给同伴，这次不用 double。</p>${mic()}${note('digits','用英文单词把四位写出来。')}${fold('对照口述',`${hear('zero^seven^two^two','逐位示范')}<p>Zero, seven, two, two. 若只记得 722，先问 <i>Zero at the start?</i>（开头有个零吗？）别自己补。</p>`)}
 <p>下面换两张排队小票。数字各念成一个数，不是四位码。听到哪一张，就写哪一张。</p><blockquote>12　·　17　·　20</blockquote>${hear('seventeen','第一声叫号')}${fill('queue1','17','写数字','听词尾 teen')}${hear('twelve','第二声叫号')}${fill('queue2','12','写数字','不是 two')}${fold('核对叫号','<p>17 是 seventeen，12 是 twelve。没叫到的是 20，twenty。要是你手里拿的正是 20，先别起身。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">柜门上已经印着 0。轮到你给新来的同学写一张“这个怎么念”的小纸条。</p>${hear('zero','听这个词')}${fill('zero','zero','写完整的英文单词','第一个字母是 z')}
 <p>zero 最后是字母 o，不是数字 0。<s>zer0</s> 看着很像，抄到机器里就不是同一串了。把它拼回来：${hear('Z^E^R^O','逐个听字母')}。</p>
 ${hear('double','听完选词')}${pick('double','哪个拼法对？',['double','dubble','doubel'],'开头听见 /dʌ/，拼写却是 dou；末尾保留 ble 的顺序。double 这个词自己没有两个 b。')}
 <p>盖住上一行，补 dou__e 中间两格。</p>${fill('ble','bl','只补两个字母','最后三位是 ble')}
 <h3>把四借给十四</h3>${hear('four^fourteen','听两个数')}<p>先写 four，再把 teen 接上去，别漏掉 u。换成 five 就没这么省事了。</p>${hear('fifteen','听新的叫号')}${fill('fifteen','fifteen','用英文拼出这个数','开头是 fif')}${fold('如果你写了 fiveteen','<p>five → fifteen，前半段变成 fif。可以把单词分两段盖住，先写 fif，再补 teen。另一个容易多写一格的是 eight → eighteen，交界处只有一个 t。</p>')}`,
 talk:({model,hear,mic})=>`<h2>把手指放在第二格和第三格之间</h2><p>号码是 <b>04｜42</b>。第一口气念 04，停一下，第二口气念 42。两个 4 恰好在停顿两侧，都得读出来。</p>${model('Zero, four, four, two.','取件码 0442。')}<p>这次把屏幕盖住。有人念回了另一个号码。</p>${hear('zero^four^two^two','听他按键')}${mic()}${fold('先叫停，再给正确的','<p>最短说 No. Four, four. 更保险的是 <b>No, it’s zero, four, four, two.</b> 他刚才按了 0422，第三位不对。若四位都对，回 Yes, that’s right. 就行。</p>')}<p>换一张取件条，试试把中间的两格合起来念。</p>`,
 follow:({hear,mic,note})=>fold('机器刚响，他又转过头来',`${hear('Which size are you expecting?','听他的追问')}<p>你订的是小相框。先答，再看他问了什么。</p>${mic()}${note('size','这回还需要报数字吗？')}${fold('核对','<p>Which size are you expecting? 你等的是哪个尺寸？说 The small one. 或 A small box. 之前的数字只管开柜，不表示大小。</p>')}`),
 write:()=>`<h2>替同伴分清两张票</h2><p>同伴在队尾给你发消息：“是不是把 04 输进去？”请回一条英文短信，分别标出排队号 04 和柜门码 0442。只在这份练习里写。</p>`,placeholder:'Queue number: …\nLocker code: …',
 edit:({card})=>card('Your queue number is 04. Use 0442 to open the locker.','排队号是 04。开柜用 0442。','Use … to … 让人知道拿什么做什么。换到相机旁：Use this button to take a photo. 若只写 04 / 0442，两个数都对，收消息的人还得问你哪个开门。'),
 translate:()=>`<p><i>My number</i> 是一个完整号码，哪怕里面有四个数字，也用 <b>is</b>。先说号码属于谁，再按顺序念。开头两个零一个都不能省。</p><p><i>My number is double zero, eight, five.</i> 意思也对；题目要逐位写，第一版更便于核对。<s>My number is eighty-five.</s> 少了两位，放到柜门上就不管用了。</p>`,
 extra:({extension})=>extension('为减少输入错误，工作人员请每位访客在按确认键前把四位数的号码再念一遍。','<p>To reduce typing errors, staff asked each visitor to read the four-digit code aloud again before pressing the confirm button.</p><p>ask someone to do something，谁来读？访客。若写 Staff read the code aloud，动作换了人。four-digit 放在 code 前面共同作修饰语，digit 不加 s。也可以把末尾写成 before they pressed Confirm，直接用按钮上的字。</p>'),
 apply:({hear,fill,mic,note})=>`<p class="leadline">刚才那台机器不再亮了。隔壁柜台要你先报号码，再听一遍工作人员的回读。第一遍别急着点确认。</p>${hear('Zero, double six, nine.','听新取件条')}${fill('new','0669','先记四位数字','double 只管它后面那一位')}
 ${fold('柜台回读',`${hear('Zero, six, nine, nine?','他念对了吗？')}<p>说 yes 或 no；不对就把四位完整念回来。让同伴按你说的写，或者把录音放一遍，另抄一行。</p>${mic()}${note('copy','原号码 / 柜台回读 / 最后确认')}${fold('核对两张纸','<p>Zero, double six, nine. 是 0669。回读 Zero, six, nine, nine? 是 0699。第三位错了。<b>No. Zero, six, six, nine.</b> 以最后两张纸上都写着 0669 为准。')}`)}`,
 tomorrow:({hear,fill})=>`${hear('Double zero, six, eight.','只听一次')}${fill('tomorrow','0068','填进四个格子','有连续相同的数字')}${fold('核对','<p>Double zero, six, eight. 开头两个 0，合起来是 0068。听到重复部分，手指先点两格再去追下一位。</p>')}`
};

const campusWeek='Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' ');
readerChapters.P06={
 open:()=>`<p class="leadline">摄影社约你来拍一张空教室。小熊猫发来消息，附了一张闹钟截图。钟面上短针指着 5，长针指着 12。</p><p>你看了看窗外。要是他想拍日出，你还得提前一晚借钥匙。</p><p>对话里哪一句让你放心把闹钟关了？</p>`,
 read:({hear,pick})=>`<p><i>Friday at five?</i> 问的是周五五点行不行。单看钟面，早晚都说得通。对方先猜 <i>Five in the morning?</i> 真正把时间定下来的，是后来那句 <b>Five in the afternoon.</b></p>
 <h2>钟面上没有的两个字母</h2><blockquote lang="en">FRI　5:00 am　Sunrise walk<br>FRI　5:00 pm　Photo club<br>SAT　5:00 pm　Film club</blockquote>
 ${pick('agenda','临走前，把哪一行转给摄影社？',['第二行','第一行','第三行'],'前两行都是周五。am 是上午，pm 是午后到午夜前；第三行时间一样，日期却是周六。')}
 <p>看英文日历，先找熟悉的前三个字母。Mon 是星期一，别当成 month。试着按从周一到周日的顺序念一遍。</p><div class="actions">${campusWeek.map((d,i)=>hear(d,d.slice(0,3)+' · 周'+'一二三四五六日'[i])).join('')}</div>
 ${fold('摊开日历',campusWeek.map(d=>`<p>${d.slice(0,3)} → ${d}</p>`).join('')+'<p>也会看到 Tue 写成 Tues、Thu 写成 Thurs。12 pm 通常指正午，12 am 指午夜。约人时直接写 noon 或 midnight；若过了午夜，顺手把日期也写清楚。</p>')}`,
 intro:'另一个社团来借同一间教室。这条留言和刚才的拍照安排分开记。听一遍，决定是否需要把两拨人分开。',
 voice:'借教室的同学 · 一句，两处时间信息。',zh:'在星期天，上午九点。',sound:'It’s on Sunday / at nine in the morning. on 紧接在 It’s 后，at 常轻读 /ət/。先守住 Sunday 和 nine，再等 morning 说完才落笔。',
 dictate:({fill})=>`<blockquote lang="en">Sat　9 am ｜ 9 pm<br>Sun　9 am ｜ 9 pm</blockquote><p>手指先停到那一格。再把星期写全，开头记得大写。</p>${fill('day','Sunday','填星期全称','不是缩写；核对时请自行看首字母')}`,
 listen:({note,mic,hear,pick})=>`<h2>转给管钥匙的同学</h2><p>把新约定写成一行，再把它念一遍。别把原来的摄影时间一并报过去。</p>${note('relay','Day / Time / am or pm')}${mic()}${fold('和借用簿对照','<p>Sun 9 am. 念作 Sunday at nine in the morning. 另一个预约是 Fri 5 pm，日期就不同，不撞时间。只写 9:00，下一班值守的人可能得多等十二小时。</p>')}
 <p>还有一个人来确认。他问的和原来周五的拍摄时间一样吗？</p>${hear('Are we still meeting at four?','听问话')}${pick('four','哪一处需要纠正？',['钟点','星期','地点'],'Are we still meeting at four? 他只问是不是仍在四点见。没有说日期和地点。答 No, at five. 或加一句 Five in the afternoon. 就行。')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">你给值班表写了五个字母：Fridy。看着挺像，最后一格却还空着。</p>${hear('Friday','听一下重音')}<p>把词分成 <b>Fri · day</b>。第一拍重，像 /fraɪ/；第二拍的 day 常读 /deɪ/，有人读得更轻。别把第一拍的 /aɪ/ 拼成字母 y，也别把第二拍的 a 漏掉。</p>
 ${hear('Friday^five','这两个词开头一样吗？')}${pick('first','哪一个在 f 后还紧挨着 r？',['Friday','five','两个都有'],'Friday 开头 /fr/ 一起走，不在中间添元音；five 直接从 /f/ 滑到 /aɪ/。')}
 <p>不看上面一行，补 Fri_ay。再听另一天，试着把这个结尾整个借过去。</p>${fill('gap','d','只补一个字母','和 day 的开头一样')}${hear('Monday','听另一天')}${fill('mon','Monday','写全词','Mon 后接 day')}
 <p>最容易被读音骗过的，可能是星期三。</p>${hear('Wednesday','先听后写')}${fill('wed','Wednesday','星期三','写的时候拆成 Wed · nes · day')}${fold('写成 Wensday 了？','<p>常见读法 /ˈwenzdeɪ/ 只有两拍，写的时候却可以在纸上分成 Wed | nes | day 三块。先遮住中间补 nes，再遮住前面补 Wed。这里按字母核对，首字母要自己检查：星期名即使在句子中间也大写。</p>')}`,
 talk:({model,mic,hear})=>`<p class="leadline">你站在教室门口。墙上的钟是五点整，窗外有人在收晾了一天的照片。</p><p>问你几点开始，可以只说 <b>At five.</b> 对方要设提醒，就多给两处线索：<b>At five on Friday afternoon.</b></p>${model('Friday at five.','周五五点。')}
 <p>指着下面的钟面，先只报钟点，再带上早晚。桌上小钟没有秒针，长针都指 12。</p><p style="font-size:2em" aria-label="上午八点，下午四点">🕗 am　　🕓 pm</p>${mic()}${fold('核对','<p>Eight in the morning. / Four in the afternoon. 也可以说 Eight a.m. / Four p.m. 若要说整点，可以说 four o’clock；不必把 o’clock 和 p.m. 都塞到一起。</p>')}
 <p>合上钟面，听另一位同学说 ${hear('seven','一个时间')}。还缺什么信息？</p>`,
 follow:({hear,note,mic})=>fold('他翻出借用簿，再问你',`${hear('Thursday or Friday?','听问题')}<p>按摄影社最初的约定回答，把早晚也说全。</p>${mic()}${note('friday','说完再记下这行约定。')}${fold('对照','<p>Thursday or Friday? 问的是周四还是周五。只答 Friday. 就能选日子。说全是 Friday at five in the afternoon. 如果听成时间问题只答 Five，星期仍没定。</p>')}`),
 write:()=>`<h2>有人只想知道门几点开</h2><blockquote lang="en">Sat　3:00 pm　Doors open<br>Sat　4:00 pm　Talk starts</blockquote><p>把星期写全，给门口留一张英文告示。开门和讲座是两件事，来摆椅子的人需要第一行。</p>`,placeholder:'写星期和开门时间。若两行都写，给每个钟点配上动作。',
 edit:({card})=>card('Doors open at 3 pm on Saturday.','周六下午三点开门。','这是已经排好的日程，用一般现在时。若再写 The talk starts at 4 pm.，读者就知道两件事差一小时。把 open 改成 close，钟点没错，动作反了。')+'<p>换成图书馆，主语是单数：The library opens at nine. 别把 doors 后面的 open 原封不动搬过去。</p>',
 translate:()=>`<p>一起商量用 <b>Let’s meet</b>，包括说话人和对方。on 后接星期，at 后接钟点，两个时间块换位置也行：<i>Let’s meet at four on Saturday.</i></p><p>原话没分早晚。若指告示里的讲座，就可以写 <i>Let’s meet at 4 pm on Saturday.</i> 脱离这张告示，别擅自添上 pm。<s>Let’s meet in Saturday.</s> 错在介词；泛指下午说 in the afternoon，具体到周六下午说 on Saturday afternoon。</p>`,
 extra:({extension})=>extension('由于教室周五下午另有安排，原定于五点开始的讲座改到了周六下午四点。','<p>Because the room was booked for another event on Friday afternoon, the talk was moved from 5 pm on Friday to 4 pm on Saturday.</p><p>先圈 from 的旧时间，再圈 to 的新时间。通知也可以让读者先看到变化：The talk will now start at 4 pm on Saturday instead of 5 pm on Friday. The room is booked for another event on Friday afternoon. 改期不等于取消，不能只写 was cancelled。</p>'),
 apply:({hear,note,mic,pick})=>`<p class="leadline">电台的周历横着排，而且从星期天开始。约采访的声音在这里。</p><div class="table-wrap"><table lang="en"><thead><tr><th>Time</th><th>Sun</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th></tr></thead><tbody><tr><th>8 am</th><td>A</td><td>B</td><td>C</td><td>D</td><td>E</td><td>F</td><td>G</td></tr><tr><th>8 pm</th><td>H</td><td>I</td><td>J</td><td>K</td><td>L</td><td>M</td><td>N</td></tr></tbody></table></div>
 ${hear('Thursday at eight in the evening.','听采访时间')}${pick('grid','哪一格要画圈？',['L','E','M','K'],'Thursday at eight in the evening. 周四晚上八点在 Thu 列、8 pm 行。E 是早上，M 已经到了周五，K 是周三。')}
 <p>把纸转给第三个人，指着格子报时间。对方不看你的手，也应能写对星期、钟点、早晚三项。</p>${mic()}${note('return','请对方在这一行回填，或听自己的录音后再填。')}`,
 tomorrow:({hear,fill})=>`${hear('Monday at nine in the morning.','听一条新的开门通知')}${fill('again','Mon 9 am','格式：星期前三字母 数字 am/pm','用空格分开')}${fold('对照','<p>Monday at nine in the morning. → Mon 9 am。若只漏了 am，下回听到数字先别停，再等一个时间词。</p>')}`
};
