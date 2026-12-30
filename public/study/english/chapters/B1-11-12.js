"use strict";
readerChapters['B1-11']={
 open:()=>`<p class="leadline">图书馆角落，企鹅把一本旧地图册推到桌边。每周五都有一位女士来借同一本，坐到最后一排，手里捏着一支铅笔。</p><p>企鹅起先以为她在书上乱画，直到有一天，她走后留下一张薄薄的描图纸。纸上有一条街，延伸到一片田里就断了。</p><p>读完后，把“馆员以为的”和“后来发现的”分成两栏。</p>`,
 read:({hear,pick})=>`<p><i>At first I thought she was drawing on the pages.</i> 这是“当时以为”，不是事实。<i>One day she left a sheet of thin paper behind.</i> 可核实的事出现了：纸上有条通向田地的街。<i>“My house used to be there,” she said.</i> 直接引语让她的动机自己浮出来。</p>
 <p>${hear('At first I thought','听“起初以为”')}　${hear('leave behind','听“落下”')}</p>
 <h2>按章记：人物想要什么，卡在哪</h2><blockquote lang="en">Ch 1　The librarian: wants to know why the woman borrows the same map book.<br>　 Obstacle: she never speaks, and the map book is old.<br>Ch 2　The woman: wants to find the street where her house used to be.<br>　 Obstacle: the street now ends in a field; the house is gone.</blockquote>
 ${pick('goal','第二章里，女士真正想做的是什么？',['在旧地图上找到老房子原来的位置','把地图册画满','占住最后一排的桌子'],'薄纸上的街和 “My house used to be there” 一起说明了她的目标；在书上画只是馆员一开始的猜测。')}
 <p>读故事时先分清三种句子：<b>事实</b>（left a sheet behind）、<b>推测</b>（I thought she was… / She seemed…）、<b>人物的话</b>（引号里的）。写读后感时把推测写成事实，就把悬念写没了。</p>
 ${fold('used to 和现在的对比','<p>used to be / used to live 说的是过去如此、现在不再：“My house used to be there.” 现在那儿是一片田。还有 be used to doing（习惯于）：注意 to 后面是 -ing，意思完全不同。</p>')}
 ${fold('猜词：先看上下文，再查证','<p>thin paper 前面是 left… behind，后面是 a street on it，可以先猜是一种纸；查了才知道是描图纸（tracing paper）。猜的时候只求“能放回句子里”，别急着背释义。</p>')}`,
 intro:'一段配音里，一个男孩盯着一辆公交看得入神。先听语气和重复的动作，再判断他在做什么。',
 voice:'旁白 · 三句。先说“我起初以为”，再说后来看到的东西，最后点出他的动作。',
 zh:'起初我以为那男孩在等公交。后来他掏出一个本子，在公交拐弯时把同一辆车画了三遍。',
 sound:'At first I thought the boy was waiting for a bus. / Then he opened a notebook and drew the same bus three times as it turned the corner. I thought… 只是推测；Then 引出事实。drew 是 draw 的过去式；as it turned 表示“当它拐弯时”，和画的次数同时发生。',
 dictate:({fill})=>`<p>按录音填。</p>${fill('first','waiting for a bus','起初以为男孩在做什么？四个词','I thought the boy was …')}${fill('then','drew the same bus three times','后来他做了什么？五个词','drew …')}${fold('核对','<p>waiting for a bus / drew the same bus three times。起初是猜，Then 后面的才是事实；three times 是次数，别夸大成 every time。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>听语气，猜关系</h2><p>一段没有画面的对话。听语气和用词，判断两个人是什么关系。</p>${hear("Don't touch it. It's not yours. — I know. I just wanted to look. You always say that.", '听这段对话')}${pick('relation','说话人最可能是什么关系？',['熟人：一方常动对方东西，另一方在制止','第一次见面的陌生人','医生和病人'],'“You always say that” 说明这话不是第一次；Don’t touch it. It’s not yours. 是熟人之间带着点无奈的制止。')}
 <p>选一个你熟悉的人物关系，用两句带情绪的话写出“制止—辩解”，再补一句旁白说明他们为什么这么熟。录下来。</p>${mic()}${note('scene','两句对白 + 一句旁白。')}${fold('核对','<p>对话里没有说他是我弟弟，但 always 透露了长时间相处。写旁白可以用 My little brother always goes through my bag, and I always tell him not to. 用 always 把关系点出来。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">企鹅在写读后笔记，几个词请你核对。</p>
 <p>borrow 的过去式：</p>${fill('borrowed','borrowed','写出过去式：borrow → ____','直接加 ed')}
 <p>think 的过去式：</p>${fill('thought','thought','写出过去式：think → ____','t-h-o-u-g-h-t')}
 <p>“落了东西在后面”里的“落下”，过去式：</p>${fill('left','left','写出过去式：leave → ____','l-e-f-t')}
 ${pick('thought','哪一句是“起初我以为她在隐瞒什么”？',['At first I thought she was hiding something.','At first I thought she hides something.','At first I thought she was hide something.'],'thought 后面说当时正在进行的猜测，用 was + -ing：was hiding。')}
 ${pick('used','哪一句是“我家以前就在这儿”？',['My house used to be there.','My house used to being there.','My house is used to be there.'],'used to + 原形 be，表示过去如此、现在不再。')}`,
 talk:({model,mic})=>`<h2>讲一次“看法变了”的瞬间</h2>${model('At first I thought she was hiding something.', '一开始，我以为她在隐瞒什么。')}${model('My house used to be there.', '我家以前就在那儿。')}
 <p>把两行藏起来。讲一次你对某人看法改变的瞬间：先说你起初以为是什么，再给那个让你改观的细节，最后说你现在的理解。录三到四句。</p>${mic()}
 <p>用 At first I thought… / Then I noticed… / It turned out that… 把三层意思串起来，别一开始就把答案说出来。</p>`,
 follow:({hear,note,mic})=>fold('同伴问：她为什么笑？',`${hear('Why do you think she smiled when she pointed to the field?','听同伴问')}<p>同一个笑，可以有两种解释。各给一个，并各说一句依据——不能只凭感觉。</p>${mic()}${note('two','解释一 + 依据；解释二 + 依据。')}${fold('核对','<p>She might have smiled because she was happy to find the place again. On the other hand, it could be a sad smile: the house is gone. The text says “used to be”, so we know it isn’t there now. 用 might / could 表推测；On the other hand 引出第二种；引用原文用作依据。</p>')}`),
 write:()=>`<h2>写一段不泄露结局的推荐</h2><p>替这个故事写 60–80 词的推荐：说清主人公想要什么、遇到什么阻碍、一个让人想读下去的细节，但别写出结局。引用原文里的一个细节（比如那张薄纸），不要编。</p>`,placeholder:'This is a story about …\nShe keeps …, but …\nOne day …\nI won’t tell you how it ends, but …',
 edit:({card})=>`<blockquote lang="en">This is a short story about a woman who borrows the same book of maps every Friday. The librarian can’t understand why. One day she leaves a thin sheet of paper behind, with a street on it that ends in the middle of a field. I won’t tell you what the woman says, but it changes how you read the whole story.</blockquote>`+card('This is a short story about a woman who borrows the same book of maps every Friday. The librarian cannot understand why, until one day she leaves a thin sheet of paper behind. On it is a street that ends in the middle of a field. I won’t tell you what she says, but it changes how you read the story.','这是一个短篇：一位女士每周五都来借同一本地图册。馆员不明白为什么。直到有一天，她留下一张薄纸，上面有一条街，延伸到一片田里就断了。她说了什么我不剧透，但你会因此重新理解整个故事。','who / until 引出的细节 / that ends… 定语从句，都不泄露结局；最后一句用 I won’t tell you 留悬念。'),
 translate:()=>`<p>“起初我以为她在隐瞒什么”：<b>At first I thought she was hiding something.</b> thought 后面用过去进行时说当时正在进行的猜测。</p><p><s>At first I thought she hides something.</s> 主句是过去时，从句也要用过去的时态：was hiding。hides 是一般现在时，和 at first 打架。</p>`,
 extra:({extension})=>extension('直到她走后，馆员才发现桌上留着一张薄纸，上面画着一条通向田地的街道，像是从地图册上一点点描下来的。','<p>It was not until she had left that the librarian noticed a thin sheet of paper on the table, with a street leading to the field, as if it had been traced carefully from the map book.</p><p>“直到……才”用 It was not until… that… 强调句；“像是……描下来的”用 as if it had been traced（过去完成时的被动）；a street leading to… 现在分词作定语。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一篇没读过的故事</h2><p>听一个新故事的开头，然后判断：哪种推测有依据？</p>${hear("Every night the old man fed the birds on his balcony. One morning he found a small key in the feeding box. He didn't tell anyone.", '听故事开头')}
 ${pick('guess','哪种推测最站得住？',['有人把钥匙放进了喂鸟盒','老人自己弄丢了钥匙','鸟自己会开锁'],'found a small key in the feeding box 是事实；盒子里的钥匙不是老人放的（他也不知道），更像是别人放的。鸟会开锁没有依据。')}
 ${fill('why','it was in the feeding box','你判断“是别人放的”，依据是什么？写五个词','key …')}
 <p>再猜一次：老人为什么“没告诉任何人”？给出两种可能，各带一句依据，再说你更相信哪一种。</p>${mic()}${note('guess','两种可能 + 你的选择。')}${fold('核对','<p>Maybe he was afraid, or maybe he wanted to find out who put it there himself. I think the second is more likely, because he feeds the birds every night and would notice a stranger. 用 maybe / might 说推测，because 后面引故事里的事实。</p>')}`,
 tomorrow:({fill})=>`<p>“我家以前就在那儿”：My house ____ ____ be there.</p>${fill('next','used to','只填两个词','过去的状况')}${fold('核对','<p>used to。used to + 原形 be，表示过去如此、现在不再。</p>')}`
};

readerChapters['B1-12']={
 open:()=>`<p class="leadline">工作室里，长毛德牧站在屏幕前做展示。屏幕上是它做的小书店：午后的光落在柜台上，一封拆开的信摊在旁边。</p><p>它说第一版“窗户全亮着，大家都在看街”，后来压暗了远墙，只留一小片阳光。“测试时有三个人注意到了那封信，其中一个问是谁写的。”</p><p>读完后，把它的“目标—改动—证据”各写一句。</p>`,
 read:({hear,pick})=>`<p><i>I wanted this little bookshop to feel quiet, even at noon.</i> wanted…to feel 说的是目标。<i>I darkened the far wall and left a single patch of sunlight on the counter.</i> 这是改动。<i>In the next test, three people noticed the open letter there.</i> 这是证据，而且带着人数和场合。</p>
 <p>${hear('a patch of sunlight','听“一小片阳光”')}　${hear('instead of the books','听偏差在哪儿')}</p>
 <h2>反馈该分三类看</h2><blockquote lang="en">1　“Could you make the window on the left less bright?”<br>2　“Why is there only one lamp?”<br>3　“I liked the quiet corner best.”<br>4　“The letter is too small to read — is that on purpose?”</blockquote>
 ${pick('feedback','哪一条是偏好（不是建议，也不是提问）？',['“I liked the quiet corner best.”','“Could you make the window…?”','“Why is there only one lamp?”'],'1 是建议（could you + 改动）；2 是疑问；4 是提问加意图确认；3 用 I liked… 表达个人偏好。')}
 <p>介绍作品时把三样分开说：<b>目标</b>（wanted…to）、<b>改动</b>（darkened…, left…, instead of…）、<b>证据</b>（three people noticed…）。证据要保留限制：是“三个人”，不是“所有人”。</p>
 ${fold('不定式表目的，比 because 更常用','<p>I darkened the far wall so that viewers would notice the letter. / I lowered the camera to keep the sign in the frame. to + 原形 说目的最省字；so that 后面接完整句子，常带 would / could。</p>')}
 ${fold('比较句解释“为什么改”','<p>People looked at the street instead of the books. 用 instead of 把“原来跑偏的行为”和“想要的行为”并排；The room felt too busy, so I removed one light. 用 too + 形容词说问题。</p>')}`,
 intro:'一段同学展示的录音。听清楚：他做了什么改动，为什么改，测试结果又是多少。',
 voice:'展示者 · 三句。先说改动原因，再说新的测试结果。',
 zh:'我把相机放低了，因为告示被架子挡住了。第二次测试里，六位访客中有四位在进门之前就读了告示。',
 sound:'I lowered the camera because the sign was hidden behind a shelf. / In the second test, four of the six visitors read the sign before they entered. was hidden 是被动：告示被挡住。four of the six 把结果限定在这六个人里；before they entered 说明读告示发生在进门之前。',
 dictate:({fill})=>`<p>按录音填。</p>${fill('why','hidden behind a shelf','为什么要放低相机？三个词','the sign was …')}${fill('result','four of the six visitors','测试结果是？五个词','In the second test, …')}${fold('核对','<p>hidden behind a shelf / four of the six visitors。原因是被挡，结果只涉及六人中的四人，别扩大成“大家都”。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>做了什么，为什么</h2><p>另一位同学也在展示。听清她改动的原因和观察到的人数。</p>${hear('I removed one light because the room felt too busy. In the second test, five of the eight visitors noticed the letter within a minute.', '听展示')}${pick('record','哪条笔记记对了？',['去掉一盏灯（房间太杂）；第二次测试 8 人里 5 人一分钟内注意到信','加了一盏灯（房间太暗）；8 人里 5 人没注意到','去掉一盏灯（省钱）；所有访客都注意到了'],'because the room felt too busy 是原因；five of the eight / within a minute 是人数和时间限制。')}
 <p>用“目标—改动—证据”三句话替她总结这次展示，录下来，再补一个你想追问的问题。</p>${mic()}${note('sum','三句 + 一个问题。')}${fold('核对','<p>She wanted visitors to notice the letter sooner, so she removed one light because the room felt too busy. In the second test, five of the eight visitors noticed it within a minute. How did she decide which light to remove? 证据保留数字和时间窗，追问落在没讲清的取舍上。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">德牧在写作品说明，几个词请你核对。</p>
 <p>“安静的”，六个字母。</p>${fill('quiet','quiet','写出单词：____（安静的）','q-u-i-e-t')}
 <p>“注意到”，六个字母。</p>${fill('notice','notice','写出单词：____（注意到）','n-o-t-i-c-e')}
 <p>want 的过去式：</p>${fill('wanted','wanted','写出过去式：want → ____','直接加 ed')}
 ${pick('want','哪一句对？',['I wanted the room to feel quiet.','I wanted the room feel quiet.','I wanted the room feeling quiet.'],'want sb/sth to do：to feel 不能省，也不用 feeling。')}
 ${pick('purpose','哪一句是“我想让观众注意到那封信”？',['I wanted viewers to notice the letter.','I wanted viewers notice the letter.','I wanted viewers noticing the letter.'],'want sb to do sth；viewers 后面跟 to notice。')}`,
 talk:({model,hear,mic})=>`<h2>两分钟展示：目标、改动、证据</h2>${model('I wanted the scene to feel quiet, even in daylight.', '我当时想让画面在白天也显得安静。')}${model('I darkened the far wall so that viewers would notice the letter.', '我把远处的墙调暗，好让观众注意到那封信。')}
 <p>把两行藏起来。选一件你熟悉的作品或一次生活改造，做一段两分钟的展示：目标是什么、第一版哪里不对、你改了什么、有什么看得见的结果。录下来。</p>${mic()}
 <p>${hear('Can you say more about the first version?','有人问第一版')} 回答时补一个具体细节，别只用 a bit / better 带过：In the first version every window was bright, so…</p>`,
 follow:({hear,note,mic})=>fold('现场有人问了没准备的问题',`${hear('Why didn’t you change the colour of the counter?','听现场提问')}<p>这个问题你没准备。先确认自己听对了，再诚实回答：要么给理由，要么承认还没试。</p>${mic()}${note('answer','确认问题 + 回答。')}${fold('核对','<p>You mean why I kept the counter the same colour? I haven’t tested a different one yet, but I’d like to try a darker wood next. 先用 You mean…? 把问题读回去；没试过就承认，再给下一步，不硬编理由。</p>')}`),
 write:()=>`<h2>写作品说明，再回一封信</h2><p>第一段：作品说明，60 词左右，写清目标、一至两处改动和一条具体证据。第二段：给一位问“为什么只有一个灯泡”的观众回信，先回答问题，再谢他。</p>`,placeholder:'Goal: I wanted …\nChange: I … so that …\nEvidence: In the test, …\nReply: Thank you for asking …, I kept only one lamp because …',
 edit:({card})=>`<blockquote lang="en">I wanted the bookshop to feel quiet even at noon. In the first version people looked at the street instead of the books, so I darkened the far wall and left a single patch of sunlight on the counter. In the next test, three people noticed the open letter there, and one asked who had written it.<br>Thank you for asking about the lamp. I kept only one because two lamps made the corner feel busy.</blockquote>`+card('I wanted the bookshop to feel quiet even at noon. In the first version, people looked at the street instead of the books, so I darkened the far wall and left a single patch of sunlight on the counter. In the next test, three people noticed the open letter, and one asked who had written it. Thank you for asking about the lamp — I kept only one because two lamps made the corner feel busy.','我想让书店即使在正午也显得安静。第一版里，大家看的是街而不是书，所以我压暗了远墙，只在柜台上留一小片阳光。第二次测试时，有三个人注意到了那封信，其中一个问是谁写的。谢谢你问起那盏灯——我只留一盏，是因为两盏灯会让角落显得杂乱。','说明里三样齐全：目标（wanted…to）、改动（darkened…, left…）、证据（three people noticed…）；回信先答问题再说原因。'),
 translate:()=>`<p>“我把远处的墙调暗，好让观众注意到那封信”：<b>I darkened the far wall so that viewers would notice the letter.</b> so that 引目的，后面常带 would / could。</p><p><s>I darkened the far wall so that viewers will notice the letter.</s> 整句是过去时，目的从句也常用过去时 would notice；若说现在仍有效，用 so that visitors notice it 也行，但要一致。</p>`,
 extra:({extension})=>extension('为了让读者在正午也能感觉到安静，作者压暗了远处的墙，只在柜台上留下一小片阳光，结果三个人注意到了那封信。','<p>To make the bookshop feel quiet even at noon, the designer darkened the far wall and left only a small patch of sunlight on the counter. As a result, three people noticed the letter.</p><p>“为了让”用 To make… 放句首表目的；“结果”用 As a result；“只在柜台上留下一小片阳光”用 left only… on the counter。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>讲给完全不懂的人听</h2><p>一位来访的阿姨没做过设计。她听完你的展示，提了一个很基础的问题。</p>${hear("Sorry, I don't know much about light. What does 'the room felt busy' mean?", '听来访者问')}
 ${pick('explain','哪一句解释最让她听得懂？',['房间里东西和光太多，眼睛不知道看哪儿。','它指视觉复杂度与信息层级不足。','就是灯太多了。'],'用日常经验解释“觉得乱、不知道看哪儿”，再回到作品里改了什么；术语和猜一个原因都不算解释。')}
 ${fill('say','too much to look at','用三个词说明“busy”是什么感觉','too much …')}
 <p>不用专业词，把整件作品再讲一遍给没接触过的人听：你想让人感觉到什么、你怎么改的、结果怎么样。录三句，最后请她说出她理解的目的和一处取舍。</p>${mic()}${note('plain','三句，不用术语。')}${fold('核对','<p>I wanted people to feel calm in the shop. First every window was too bright, so I made the back wall darker and kept only a little sunlight. Then three people noticed a letter on the counter. I chose calm over bright, even though the shop looked less lively. 用 feel calm / too bright / a little sunlight 这些日常词，末尾点出取舍（calm over bright）。</p>')}`,
 tomorrow:({fill})=>`<p>“我本想让它显得安静”：I wanted it ____ feel quiet.</p>${fill('next','to','只写一个词','want sb/sth to do')}${fold('核对','<p>to。want sth to feel…：to 不能省，后面跟动词原形。</p>')}`
};
