"use strict";
readerChapters['B1-07']={
 open:()=>`<p class="leadline">阶梯教室里，金毛把一支铅笔竖在桌上，又举起台灯从侧面照过去。随后它只抬高灯，铅笔纹丝不动，墙上的影子却缩短了。</p><p>它说了句“这个例子的用意是……”，才把整堂课要讲的东西点出来。</p><p>读完后，把“变了的”和“没变的”各记一栏。</p>`,
 read:({hear,pick})=>`<p><i>The point of this example is to separate two things we often change together, the position of an object and the position of the light.</i> 听到 the point of… 就知道讲者要给目的了；<i>keeping the pencil in the same place</i> 是实验里控制住的条件。</p>
 <p>${hear('keep in place','听“保持不动”')}　${hear('the point of','听“用意”')}</p>
 <h2>讲义上的对应段落</h2><blockquote lang="en">NOTES HANDOUT<br>1　Light direction: the angle between light and object changes shadow length.<br>2　Controlled test: change one variable, keep the others fixed.<br>　 Example: pencil upright, raise the light, keep the pencil still.</blockquote>
 ${pick('which','录音里的铅笔实验，对应讲义哪一条？',['第 2 条：只改变一个变量','第 1 条：光线方向与影子长短','讲义里没有对应内容'],'铅笔不动、只抬灯，正是第 2 条“只变一个、其余固定”的例子；第 1 条只是一般规律。')}
 <p>课堂笔记只记三列：<b>什么变了 / 什么没变 / 看到了什么</b>。听到 The point of… / That is to say… 时，把目的写在三列上方；没跟上的词先留空，下课前再补。</p>
 ${fold('名词性从句：how、what、when','<p>show / explain / test 后面常接一个“什么”：The point is to show how shadows change.（how 引导，语序陈述）；We are testing what happens when only the distance changes.（what 作 happens 的主语）；It shows that the light matters.（that 只起连接作用，从句完整）。</p>')}
 ${fold('笔记里的小符号','<p>→ 表示导致或下一步；↑↓ 表示升高降低；= 表示“相当于”；? 标住没听懂的地方。比如“灯↑ → 影子↓”三笔就能记下整句 The shadow gets shorter when the light is raised.</p>')}`,
 intro:'一段物理课的录音，讲者在讲一个很简单的实验。先记什么变了、什么没变，最后听他的结论。',
 voice:'讲课人 · 三句。先给动作，再给条件，最后给结论。',
 zh:'让相机保持不动。把灯移近球。我们正在测试：只改变灯和球之间的距离时，会发生什么。',
 sound:'Keep the camera still. / Move the lamp closer to the ball. / We are testing what happens when only the distance between the lamp and the ball changes. still 在这里是“静止不动”。only 落在 distance 前：只改这一样。what happens when… 是一个整体，作 testing 的宾语。',
 dictate:({fill})=>`<p>按录音填。</p>${fill('fixed','the camera','哪个东西不能动？两个词','Keep … still')}${fill('changed','the distance','只改变的是什么？两个词','only … between the lamp and the ball')}${fold('核对','<p>the camera / the distance。相机不动，只改灯与球之间的距离，这就是控制变量。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>一节课的三个信号</h2><p>新的一段课堂录音里，有定义、有例子、有总结。逐一认出来。</p>${hear('First, a definition. A variable is something you can change. For example, the distance between the lamp and the ball. To sum up, change one thing and watch what happens.', '听课堂录音')}${pick('def','哪一句是在下定义？',['A variable is something you can change.','For example, the distance between the lamp and the ball.','To sum up, change one thing and watch what happens.'],'First, a definition 后面那句是定义；For example 引出例子；To sum up 收尾总结。')}
 <p>只看你的三列笔记，把这节课讲给没来的同学听：定义一句、例子一句、结论一句。录下来。</p>${mic()}${note('notes','定义 / 例子 / 结论')}${fold('核对','<p>A variable is something you can change. In our test, it was the distance between the lamp and the ball. The point is that you change one thing and watch what happens. 用自己的话复述，不照抄原句；没听懂的地方单独标问号。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">金毛在整理课堂笔记，几个词请你核对。</p>
 <p>“阴影”，六个字母。</p>${fill('shadow','shadow','写出单词：____（阴影）','s-h-a-d-o-w')}
 <p>“直立的”，up + right。</p>${fill('upright','upright','写出单词：____（直立的）','up + right')}
 <p>“分开”，se + pa + rate。</p>${fill('separate','separate','写出动词：____（分开）','s-e-p-a-r-a-t-e')}
 ${pick('keep','哪一句是“让铅笔保持不动”？',['Keep the pencil in the same place.','Keep the pencil at the same place.','Keep the pencil on same place.'],'“在原来的地方不动”用 in the same place；place 前要有 the。')}
 ${pick('noun','哪一句的从句语序对？',['The point is to show how shadows change.','The point is to show how do shadows change.','The point is to show how shadows does change.'],'show 后的从句用陈述语序，主语 shadows 后直接跟动词 change。')}`,
 talk:({model,mic})=>`<h2>只看笔记，讲给没来的人</h2>${model('The point of this example is to show how shadows change.', '这个例子是想让大家看到阴影是怎么变的。')}${model('Keep the pencil in the same place.', '让铅笔保持不动。')}
 <p>把两行藏起来。合上讲义，只用自己的三列笔记讲：定义、例子、结论。再补一个问题——你还没弄懂的那一处，直接说 I’m still not sure why…。</p>${mic()}
 <p>笔记里的箭头符号（灯↑ → 影子↓）读出来时要换成完整句：When the light goes up, the shadow gets shorter.</p>`,
 follow:({hear,note,mic})=>fold('同伴听完，复述给你听',`${hear('So the pencil moves up and the shadow gets shorter?','听同伴复述')}<p>他把变的那一样弄反了。用一句“不是……是……”纠正，再说清结论。</p>${mic()}${note('correct','纠正 + 结论。')}${fold('核对','<p>Not quite. The pencil stays still; the light moves up. When the light is higher, the shadow gets shorter. 把 who moves 和 what happens 分开说，听的人才不会再把变量弄混。</p>')}`),
 write:()=>`<h2>写一段课程摘要，再写一个问题</h2><p>用三到四句写下今天的课：定义是什么、实验怎么做、结论是什么。最后单独写一句你还没弄懂的问题，用 I’m still not sure why / what / how… 开头。</p>`,placeholder:'Definition: …\nTest: …\nConclusion: …\nQuestion: I’m still not sure …',
 edit:({card})=>`<blockquote lang="en">A variable is something you can change. In the test, the pencil stayed still while the light moved higher, and the shadow got shorter. This shows that the position of the light affects the length of the shadow.<br>I’m still not sure why the shadow gets softer when the light moves away.</blockquote>`+card('A variable is something you can change. In the pencil test, only the height of the light changed, and the shadow got shorter. This shows how the position of the light affects the length of the shadow. I’m still not sure why the edge of the shadow gets softer when the light moves away.','变量是可以改变的东西。在铅笔实验里，只有灯的高度变了，影子变短。这说明光源的位置怎样影响影子的长短。我还没弄明白，为什么灯移远时影子边缘会变虚。','摘要三句：定义、操作、结论；最后一句单独写自己的疑问，用 I’m still not sure why… 标出这是猜测之外的问题。'),
 translate:()=>`<p>“这个例子是为了说明光源的位置怎样改变阴影”：<b>The point of this example is to show how the position of the light affects the shadow.</b> how 从句用陈述语序（the position … affects…），不用疑问语序。</p><p><s>The point of this example is to show how does the position of the light change the shadow.</s> show 后面的从句不倒装，去掉 does，动词用第三人称 affects。</p>`,
 extra:({extension})=>extension('为了只观察光源高度对影子长度的影响，实验过程中铅笔的位置必须保持不变，而灯则每次只抬高一点点。','<p>In order to observe only the effect of the light’s height on the length of the shadow, the pencil had to stay in the same place while the light was raised a little each time.</p><p>“为了只观察”用 In order to observe only；“保持不变”用 stay in the same place；“每次一点点”用 each time。</p>'),
 apply:({hear,pick,note,mic})=>`<h2>换一门通识课</h2><p>夜晚的广场上，讲者在说月亮。听她的说法，分清哪些是事实、哪些是解释。</p>${hear("The Moon looks bigger near the horizon, but it isn't. It's an illusion. Hold your thumb up next to it and compare.", '听一段讲解')}
 ${pick('fact','哪一句是作者想让你验证的事实？',['月亮在地平线附近看起来更大，但并没有变大','月亮真的在地平线附近变大','用拇指量月亮是迷信'],'but it isn’t 否定了“真的变大”；It’s an illusion 是解释；Hold your thumb up… 是让你验证的办法。')}
 ${note('class','这节课的定义 / 例子 / 结论 + 你还想问的问题',3)}
 <p>只看你的笔记，把这段讲解复述给没听到的人，再说一个你自己还想追问的问题。</p>${mic()}${fold('核对','<p>The Moon looks bigger near the horizon, but it is only an illusion: more or less the same size. You can check by holding your thumb up next to it. My question is why our eyes are tricked. 区分事实、解释和自己的猜测。</p>')}`,
 tomorrow:({fill})=>`<p>“让铅笔保持不动”：Keep the pencil ____ the same place.</p>${fill('next','in','只写一个介词','in / at / on')}${fold('核对','<p>in。in the same place 是固定说法，表示“在原处不动”；at the same place 听起来像“碰巧在同一个地点”。</p>')}`
};

readerChapters['B1-08']={
 open:()=>`<p class="leadline">车站候车室里，长毛德牧摊开两张纸：末班车时刻表和演出的节目单。演出拖场是常事，末班车却不等人。</p><p>它在纸角写了两行字：准时怎么走，拖场怎么走。旅馆只剩一间房，还能免费留到七点。</p><p>读完后，分别写出“准时”和“拖场”两种情况下你们的走法。</p>`,
 read:({hear,pick})=>`<p><i>If the show finishes on time, we can walk to the station.</i> if 从句用一般现在时表将来，主句用 can / will。<i>We can hold it until seven without paying.</i> hold 是保留，until seven 是保留的截止时间——不是七点入住。</p>
 <p>${hear('on time','听“准时”')}　${hear('run late','听“拖场”')}</p>
 <h2>两张时刻表与一条公告</h2><blockquote lang="en">SHOW　ends 21:05 (was 21:15) · walk to station: 8 min<br>LAST TRAIN　21:20 from Central Station<br>BUS　22:05 from West Gate → 22:40<br>NOTICE　West Gate bus stop closed tonight. Use East Gate.</blockquote>
 ${pick('plan','看了公告，哪个方案必须改？',['晚场坐公交：西门站关了，得去东门','走路去赶火车：21:20 的末班车赶不上了','两个方案都得取消'],'演出提前到 21:05，走 8 分钟到车站正好赶上 21:20 的末班车；西门的公交站今晚关闭，只能改去东门。')}
 <p><i>If it runs late, we’ll take the bus from the west gate.</i> 这句的前提“拖场”已经因为演出提前而变化——计划没有错，是信息更新了。</p>
 ${fold('真实条件句：if 这边用现在时','<p>说将来可能的条件：If the show runs late, we will take the bus. if 从句用一般现在时（runs），主句用 will / can。别写 If it will run late。条件在前时，两句之间加逗号。</p>')}
 ${fold('until、by 和时间窗','<p>hold it until seven：一直保留到七点。return it by seven：最晚七点前还。from … to … 给区间：from 22:05 to 22:40。转述时把“预计”和“确定”分开：is expected to 只是预估。</p>')}`,
 intro:'车站广播里在说今晚的车。先记哪些车没了、哪些改道，再听最后一个时间。',
 voice:'站务通知 · 三句。先说取消，再说替代，最后说末班。',
 zh:'四点半开往海边的火车取消了。替代的巴士四点五十从侧门出发。今晚的末班车是十点。',
 sound:'The four thirty train to the coast has been cancelled. / A replacement bus will leave at four fifty from the side entrance. / The last train tonight is at ten. has been cancelled 是已经确定取消。replacement bus 是替代巴士。four fifty 和 at ten 都是发车时间，别和到达时间混。',
 dictate:({fill})=>`<p>按广播填。</p>${fill('bus','four fifty','替代巴士几点出发？两个词','will leave at …')}${fill('last','ten','今晚末班车几点？只写数字词','The last train tonight is at …')}${fold('核对','<p>four fifty / ten。被取消的是 four thirty 那班；四点五十是替代巴士；十点是末班。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>取消还是晚点：两种条件两种计划</h2><p>听这段安排，注意 if 后面的两种不同情况。</p>${hear("If the ferry is cancelled, we'll stay by the harbour. If it's only delayed, we'll wait in the café and take the next boat.", '听这段安排')}${pick('delay','如果只是晚点，怎么安排？',['在咖啡馆等下一班船','在港口住一晚','直接回家'],'cancelled 是取消，对应住一晚；only delayed 是推迟，对应在咖啡馆等下一班。')}
 <p>把这段话转给同行的人：两种如果、两种走法。录三句，检查 if 从句里用的是现在时。</p>${mic()}${note('two-plans','If …we’ll … / If …we’ll …')}${fold('核对','<p>If the ferry is cancelled, we’ll stay by the harbour. If it’s only delayed, we’ll wait in the café and take the next boat. 条件用现在时，结果用 will；两个计划不混。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">德牧在写行程单，几个词请你核对。</p>
 <p>“过夜”，over + night。</p>${fill('overnight','overnight','写出单词：____（过夜）','over + night')}
 <p>“被取消的”，英式拼写双写 l。</p>${fill('cancelled','cancelled','写出过去分词：cancel → ____','双写 l 加 ed')}
 <p>“保留”，四个字母。</p>${fill('hold','hold','写出动词原形：____（保留）','h-o-l-d')}
 ${pick('if','哪一句对？',['If the train is late, we will take the bus.','If the train will be late, we will take the bus.','If the train is late, we take will the bus.'],'if 从句用一般现在时表将来，主句用 will + 原形。')}
 ${pick('hold','哪一句是“可以免费保留到七点”？',['We can hold it until seven without paying.','We can hold it by seven without paying.','We can hold it for seven without paying.'],'保留到某个时刻为止用 until；by 是“最晚到”，for 接时长。')}`,
 talk:({model,hear,mic})=>`<h2>首选和备用，各说一句</h2>${model("If we miss the last train, we'll stay overnight.", '要是没赶上末班车，我们就在那儿住一晚。')}${model('We can hold it until seven without paying.', '可以先保留到七点，不用付钱。')}
 <p>把两行藏起来。说今晚的安排：首选怎么走、出什么情况就换备用、为什么这样选。录三句，让别人一听就知道两个方案各自的触发条件。</p>${mic()}
 <p>${hear('What if the show ends early?','同伴问')} 用 If it ends early, we can… 接一句，把条件说完整。</p>`,
 follow:({hear,note,mic})=>fold('同伴拖着一大箱行李',`${hear("Could we take a direct bus instead? With all these bags, I can't change trains.", '听同伴说')}<p>他不想换乘。找一个少换乘的方案，并说明代价（时间或钱）。</p>${mic()}${note('plan','方案 + 代价。')}${fold('核对','<p>There’s a direct bus from the East Gate at ten past ten. It takes twenty minutes longer, but we don’t have to change. 给方案也给代价，同伴才知道为什么值得。</p>')}`),
 write:()=>`<h2>写一则行程变更通知</h2><p>演出提前结束，末班车来得及；但西门的公交站今晚关闭。给同行的人写四句通知：改动是什么、现在怎么走、备用方案、记得写上“当地时间”。</p>`,placeholder:'Change: …\nWe’ll …\nIf …, …\n(local time)',
 edit:({card})=>`<blockquote lang="en">The show now ends at 21:05, so we can walk to Central Station (8 min) and catch the 21:20 train.<br>If it runs late, take the bus from East Gate instead — West Gate is closed tonight.<br>The last bus leaves at 22:05, local time.</blockquote>`+card('The show now ends at 21:05, so we can walk to Central Station and catch the 21:20 train. If it runs late, take the bus from East Gate instead; West Gate is closed tonight. The last bus leaves at 22:05 local time.','演出现在 21:05 结束，我们可以走到中央车站赶 21:20 的火车。如果拖场，就改从东门坐公交——西门今晚关闭。末班公交 22:05（当地时间）发车。','先写改了什么，再给两个方案，最后标当地时间。so 接结果，if 引条件，instead 表示改道。'),
 translate:()=>`<p>“要是没赶上末班车，我们就在那儿住一晚”：<b>If we miss the last train, we’ll stay overnight.</b> if 从句用一般现在时，主句用 will。</p><p><s>If we will miss the last train, we stay overnight there.</s> if 从句不用 will；主句说将来的应对要用 will stay。overnight 本身就是副词，前面不再加 in。</p>`,
 extra:({extension})=>extension('如果渡轮因天气取消，我们就在港口附近住一晚；如果只是延误，我们就在咖啡馆等下一班船，不必改住处。','<p>If the ferry is cancelled because of the weather, we’ll stay overnight near the harbour. If it is only delayed, we’ll wait in the café for the next boat, so we don’t need to change our accommodation.</p><p>两种条件对应两种结果，if 从句都用一般现在时；前半用 cancelled，后半用 is only delayed；so 引出结果，不必改住处。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>新的延误消息来了</h2><p>替代巴士又晚点了。听最新消息，重新算一遍时间。</p>${hear('The replacement bus is delayed by forty minutes. It will now leave at five thirty. The ferry is still at six.', '听最新消息')}
 ${pick('new','现在几点发车？赶得上渡轮吗？',['五点三十发车，六点的渡轮还赶得上','四点五十发车，赶不上渡轮','五点三十发车，渡轮改到六点半'],'delayed by forty minutes 后改到 five thirty；The ferry is still at six 说渡轮没改。')}
 ${fill('delay','forty minutes','巴士晚点了多久？两个词','delayed by …')}
 <p>给同行者留一条新语音：延误了多少、现在几点发、渡轮变没变、你们打算怎么办。</p>${mic()}${note('update','四句。')}${fold('核对','<p>The replacement bus is delayed by forty minutes and will leave at five thirty. The ferry is still at six. We’ll take the bus and go straight to the ferry. 先报变化，再报不变，最后给决定。</p>')}`,
 tomorrow:({fill})=>`<p>“如果演出拖场，我们就坐公交”：If the show ____ late, we will take the bus.</p>${fill('next','runs','只写一个动词','一般现在时，第三人称')}${fold('核对','<p>runs。if 从句用一般现在时表将来；run late 是“超出预定时间”。</p>')}`
};
