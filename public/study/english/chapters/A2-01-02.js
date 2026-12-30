"use strict";
readerChapters['A2-01']={
 open:()=>`<p class="leadline">傍晚，教学楼走廊里贴着一张旧海报。金毛站在海报前，手里攥着刚打印的通知，两张纸上的字对不上。</p><p>今晚的摄影活动还在老地方吗？旧海报写十三室，通知写三十室，时间都是六点。第一个走来的同学已经朝十三室拐过去了。</p><p>读完后，把“没变”和“变了”的各写成一栏。</p>`,
 read:({hear,pick})=>`<p><i>Room thirteen is full of boxes, so we’re in Room thirty, across the hall.</i> so 后面才是新安排；across the hall 是“走廊对面”。<i>We still start at six.</i> still 一出现，就说明六点没变。</p>
 <p>${hear('We still start at six.','听没变的部分')}　${hear('across the hall','听新地点怎么走')}</p>
 <h2>旧海报与新通知</h2><blockquote lang="en">POSTER　Photo Night · Thu 6:00 · Room 13<br>MESSAGE　Still Thursday, still 6:00. Room 30 now (across the hall).</blockquote>
 ${pick('changed','两张纸对照，变了的是什么？',['只有教室，从 13 室换到 30 室','教室和时间都变了','只有时间，改成六点半'],'POSTER 和 MESSAGE 都写着 Thursday 6:00；MESSAGE 里 now 后面才跟着新教室 Room 30。')}
 <p>通知里还有一件事：<i>If you see the old sign, could you take it down?</i> 旧告示还贴在十三室门口，请看见的人顺手摘下来。</p>
 ${fold('thirteen 和 thirty 差在一个尾巴','<p>thirteen /ˌθɜːˈtiːn/ 重音在后，结尾有 /n/；thirty /ˈθɜːti/ 重音在前，结尾是 /ti/，没有鼻音。十三十四这几个 -teen 都往后使劲，二十三十这些 -ty 把力气放在前头。</p>')}
 ${fold('from…to、still 和 across','<p>from Friday to Thursday 标出移动的两头；房间换了就说 We’ve moved from Room 13 to Room 30。still 放在动词前，让旧信息继续成立：We still start at six。across the hall 是走廊对面，across from the lift 是电梯对面。</p>')}`,
 intro:'走廊广播连着放了两遍今晚的通知，背景里有搬箱子的声音。先记两个数字和开场时间，再想哪一样没变。',
 voice:'摄影社的通知 · 三句。第一句给出旧安排，后面只改一样。',
 zh:'我们把讲座从周五改到了周四。教室和时间不变。也就是周四六点，十三室。',
 sound:'We’re moving the talk from Friday to Thursday. / Same room, same time. / That’s Thursday at six in Room thirteen. same 出现两次，是在提醒你别改别的。Thursday 开头是 /θ/，舌尖轻放在齿间。thirteen 结尾的 /n/ 要留住。',
 dictate:({fill})=>`<p>通知只动了一项。把改动写下来。</p>${fill('day','Thursday','改到了星期几？写全称','from Friday to …')}${fill('room','thirteen','在几号教室？写英文数词','That’s … at six in Room …')}${fold('核对','<p>Thursday / thirteen。Same room, same time 说明地点时间都保留；from Friday 是旧日期，to 后面才是新日期。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>临时换站台</h2><p>站台上广播响了一下，车还是那班车。这一次要听的数字更长。</p>${hear('The ten fifteen to York will leave from Platform four, not Platform fourteen. Sorry for the change.','听站台广播')}${pick('platform','这班车从哪个站台开？',['四号站台','十四号站台','十号站台'],'not Platform fourteen 把旧站台排除了。ten fifteen 是车次时间，不是站台号。')}
 <p>把广播转告给刚到的同学：车次时间、新站台、旧站台不能去。录一段简短的。</p>${mic()}${note('told','车次 / 新站台 / 别去旧的')}${fold('核对','<p>The ten fifteen to York leaves from Platform four, not Platform fourteen. 说站台号用 Platform + 数字，不用 the fourth platform。别漏掉 not，同学才会改道。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">金毛在改海报，几个数词和介词拿不准。</p>
 <p>“三十”，结尾是 -ty，没有 u。</p>${fill('thirty','thirty','写出完整的词：thir___（三十）','t-h-i-r-t-y')}
 <p>“十三”，结尾有 teen。</p>${fill('thirteen','thirteen','写出完整的词：thir___（十三）','t-h-i-r-t-e-e-n')}
 <p>“走廊对面”，across 结尾两个 s。</p>${fill('across','across','写出完整的词：acr___（穿过；在……对面）','两个 s')}
 <p>“大厅，走廊”，结尾两个 l。</p>${fill('hall','hall','写出完整的词：h__l（走廊）','双写 l')}
 ${pick('moved','哪一句是在说“已经搬到了 30 室”？',['We’ve moved to Room 30.','We moved from Room 30.','We’re moving in Room 30.'],'from 后面是旧地方，to 后面才是新地方；We’ve moved 说现在人已经换过去了。')}
 ${pick('num','哪个是 13 的英文？',['thirteen','thirty','threeteen'],'thirteen 是十三，thirty 是三十；没有 threeteen 这个词。')}`,
 talk:({model,mic})=>`<h2>只确认拿不准的数字</h2>${model("Hi, it's Jo from the photo club.",'我是摄影社的乔。')}${model('We still start at six.','我们还是六点开始。')}
 <p>把两行藏起来。给同学留三条信息：换到 30 室、就在走廊对面、还是六点。录一遍，听 thirteen、thirty 和 six 有没有说清。</p>${mic()}
 <p>不确定对方的数字时，用一个短问题确认：Room thirty, across the hall, right? 或 You said Room thirty?</p>`,
 follow:({hear,note,mic})=>fold('同学在旧教室门口回头',`${hear('Room thirteen or thirty?','听同学确认')}<p>他已经走到十三室门口了。告诉他是三十，再指给他怎么走。</p>${mic()}${note('where','一句更正，一句指路。')}${fold('核对','<p>Thirty. Room thirty, across the hall. 更正时先说对的数，再补位置。只说 No, not thirteen 还不够，他会愣在原地。</p>')}`),
 write:()=>`<h2>写一条能直接照办的消息</h2><p>给今晚要来的同学写一条消息：时间（含星期）有没有变，教室换到哪、怎么找，看见旧告示该怎么办。三到四句，星期和数字写清楚。</p>`,placeholder:'Photo Night: still … at …\nWe’re in Room …\nIf you see …',
 edit:({card})=>`<blockquote lang="en">Photo Night still starts at six this Thursday.<br>We’re in Room 30, across the hall from Room 13.<br>If you see the old sign, please take it down.</blockquote>`+card('Photo Night still starts at six on Thursday, but we’re in Room 30 now, across the hall from Room 13. If you see the old sign, please take it down.','摄影之夜还是周四六点开始，不过现在换到 30 室，就在 13 室走廊对面。如果你看见旧告示，请顺手摘下来。','but 把没变和变了的分开。星期名首字母大写：Thursday。across the hall from Room 13 比单说 across the hall 更清楚。'),
 translate:()=>`<p>最近刚换完地方，常用现在完成时：<b>We’ve moved to Room 30.</b> 时间没变，把 still 放在动词前：<b>We still start at six.</b></p><p><s>We moved to Room 30, but still start at six o’clock.</s> 两句缺少主语。可以合成 We’ve moved to Room 30, but we still start at six. 写 <i>to Room 30</i>，不用 in。</p>`,
 extra:({extension})=>extension('由于原教室临时堆放器材，本周讲座改到走廊对面的阶梯教室，时间不变。','<p>Because the original room is being used to store equipment, this week’s talk has been moved to the lecture room across the hall. The time is unchanged.</p><p>“临时堆放”用 is being used to store 表示眼下的情况。“时间不变”还可以写 at the same time，或 keep the same time；“改到”用 has been moved to，to 后面跟新地点。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一条站台广播</h2><p>周末坐车去邻镇。站台上的广播只说了一遍。</p>${hear('Attention, please. The six forty train to West Town will leave from Platform nine, not Platform nineteen. It is still at six forty.','听新广播')}
 ${pick('which','这班车该去哪个站台？',['九号站台','十九号站台','六号站台'],'not Platform nineteen 排掉了旧站台；six forty 是发车时间，不是站台号。')}
 ${fill('time','six forty','发车时间是几点？写两个英文数词','It is still at …')}
 <p>把这条广播讲给刚进站的朋友听：车次时间、新站台、别去旧站台。录下来。</p>${mic()}${note('platform','两句。')}${fold('核对','<p>The six forty train to West Town leaves from Platform nine, not Platform nineteen. It’s still at six forty. 数字九和十九只差一个尾音，把两个数都念清楚。</p>')}`,
 tomorrow:({fill})=>`<p>写出 30 的英文。</p>${fill('next','thirty','只写一个词','-ty 结尾，没有 u')}${fold('核对','<p>thirty。13 是 thirteen，结尾有 /n/；30 是 thirty，没有 n，也没有 u。</p>')}`
};

readerChapters['A2-02']={
 open:()=>`<p class="leadline">快递点柜台边，伯恩山犬把一只纸箱推到一边，接起电话。它走不开，只能托电话那头的人跑一趟。</p><p>它说得很快：pick it up、drop it off、send it to you，几个小词夹在动词和代词中间。站在旁边的你只听见了前半句。</p><p>读完后，帮它把每一句里的 it 对号入座。</p>`,
 read:({hear,pick})=>`<p><i>Could you pick it up for me?</i> could you 说得快，常缩成 /kʊdʒə/。重音落在 pick 和 up，中间的 it 很轻，可它不能被丢掉。</p>
 <p>${hear('pick it up','听代词夹在中间')}　${hear('drop it off','听另一组')}</p>
 <h2>一段对话记录</h2><blockquote lang="en">A: Could you pick it up for me?<br>B: What is it?<br>A: A parcel. It’s at the desk by the lift.<br>B: Sure. Do I need a code?<br>A: Yes. I’ll send it to you now.</blockquote>
 ${pick('last','最后一句 I’ll send it to you 里的 it 是什么？',['取件码','包裹','电梯'],'最早的 it 是包裹。可前一句刚问了 Do I need a code?，话题已经换成了取件码。')}
 <p>用代词时，它要夹在动词和小品词中间：<b>pick it up</b>、<b>drop it off</b>、<b>send it to you</b>。不说 pick up it；但换成名词就两边都行：pick up the parcel / pick the parcel up。</p>
 ${fold('先标重读，再补小词','<p>自然语速里，实词重读：PICK、UP、CODE、NOW；could、you、it、to、for 这些读得很轻。听第一遍只抓重读词，就能猜出“谁要取什么、给谁”；第二遍再把轻的小词补上。漏掉 for me，就不知道是帮谁取的。</p>')}
 ${fold('before they close','<p>before they close 是“在他们关门前”。they 指的是快递点的人，close 是动词“关门”，读 /kləʊz/，和形容词 close /kləʊs/ 不一样。I won’t get back before they close. 是“他们关门前我赶不回来”。</p>')}`,
 intro:'快递点的电话录音里，顾客请人帮忙送包裹。先听清楚：送到哪，别拿去干什么。',
 voice:'顾客和店员 · 三句。一句请求，一句限制，一句留给以后。',
 zh:'你能帮我把它放到前台吗？别拿上楼。我晚点自己来取。',
 sound:'Could you drop it off at the front desk? / Don’t take it upstairs. / I’ll pick it up later. drop it off 连读成 /dɹɑpɪˈtɔːf/，it 几乎听不见，但意思在。Don’t take it upstairs 是明确的“不”。pick it up 是以后自己取。',
 dictate:({fill})=>`<p>现在要送到哪儿？什么不能做？</p>${fill('place','the front desk','放到哪里？写两个词，前加 the','drop it off at …')}${fill('never','upstairs','被禁止的是去哪里？只写一个词','Don’t take it …')}${fold('核对','<p>the front desk / upstairs。drop it off 是送到并放下；take it upstairs 是被否定的一项；以后 pick it up 才由对方来做。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>到了那儿交给谁</h2><p>对方又补了一句，语气很轻。听这回要把东西交给谁。</p>${hear('Could you give it to Sam for me when you see him?','听一句新的请求')}${pick('who','东西最后交给谁？',['Sam','说话人自己','前台'],'give it to Sam 是明说的接收人；for me 是替说话人帮忙。')}
 <p>你是答应帮忙的人。确认取什么、交给谁、什么时候给，用三句话录下来。</p>${mic()}${note('check','要取什么？给谁？何时？')}${fold('核对','<p>I’ll pick it up and give it to Sam when I see him. 或 Could you tell me what it is first? 先确认对象再答应。give it to Sam，代词 it 放在 to 前面。</p>')}`,
 spell:({hear,pick,fill})=>`<p class="leadline">快递单上有几个词被水笔蹭花了。伯恩山犬请你照着音补。</p>
 <p>“包裹”，par 开头。</p>${hear('parcel','听第一个词')}${fill('parcel','parcel','写出完整的词：par___（包裹）','p-a-r-c-e-l')}
 <p>“取件码”，四个字母。</p>${fill('code','code','写出完整的词：c__e（取件码）','中间是 o')}
 <p>pick 加 ing：</p>${fill('picking','picking','写出 -ing 形式：pick → ____','直接加 ing，不用双写')}
 <p>drop 加 ing：</p>${fill('dropping','dropping','写出 -ing 形式：drop → ____','双写 p')}
 ${pick('pron','哪一句把代词放对了位置？',['Could you pick it up for me?','Could you pick up it for me?','Could you pick for me up it?'],'代词必须夹在动词和小品词中间：pick it up。名词才可以放在后面：pick the parcel up。')}
 ${pick('mean','Could you drop it off at the desk? 是在请你做什么？',['把它送到前台并放下','把它从前台拿走','去前台找一张桌子'],'drop it off 是送到目的地放下；take it away 才是拿走。')}`,
 talk:({model,hear,mic})=>`<h2>请人帮忙的三件事</h2><p>一句请求里，说清动作（pick up / drop off）、对象（it / the parcel）和受益人（for me）。</p>${model('Could you pick it up for me?','你能帮我去取一下吗？')}${model('Could you drop it off at the front desk for me?','你能帮我把它送到前台吗？')}
 <p>把两行藏起来。选一个场景：请人替你取快递，或者替你把包送到某处。录音里把 it 读清，把 for me 补上，否则对方不知道在帮谁。</p>${mic()}
 <p>${hear('Sure. Where should I take it?','对方答应了，问送哪儿')} 回答里给地点，不用重复物品名。</p>`,
 follow:({hear,note,mic})=>fold('对方想再确认一次',`${hear('And where should I leave it?','听对方追问')}<p>东西不能随便搁。告诉对方一个具体位置，再说一句别放哪儿。</p>${mic()}${note('where','交给谁、放在哪。')}${fold('核对','<p>Leave it at the front desk, next to the lift. Don’t leave it upstairs. 用 at the desk, by the lift 指位置，别只说 here 或 there。</p>')}`),
 write:()=>`<h2>写一条帮忙请求</h2><p>你走不开，请室友替你取一个包裹。写三句：请他做什么、包裹在哪儿、什么时候能取到交给谁。用上代词 it，并检查它有没有夹在短语中间。</p>`,placeholder:'Could you … for me?\nIt’s at …\nI’ll …',
 edit:({card})=>`<blockquote lang="en">Could you pick up a parcel for me? It’s at the desk by the lift.<br>They close at six, so I won’t get back in time.<br>Could you bring it to our room after six?</blockquote>`+card('Could you pick up a parcel for me? It’s at the desk by the lift. They close at six, so I won’t get back in time.','你能帮我取个包裹吗？就在电梯旁的前台。他们六点关门，我赶不回来。','第一句用名词 a parcel 放在 pick up 后面；后文再提用代词 it。won’t get back in time 是“赶不回来”。'),
 translate:()=>`<p>“你能帮我……”用 <b>Could you…for me?</b>。<b>把它取回来</b>写成 pick it up，it 夹在中间；“把它送到前台”是 drop it off at the front desk。”</p><p><s>Could you pick up it for me? Could you drop off it at the desk?</s> 两句都把代词放末尾了。代词要夹在中间：pick it up, drop it off；只有接名词时才可以放后面。</p>`,
 extra:({extension})=>extension('如果取件码在关门前失效，请让前台先把包裹留到第二天早上，不要退回寄件人。','<p>If the code expires before closing time, please ask the front desk to keep the parcel until the next morning instead of sending it back to the sender.</p><p>“让前台留包裹”是 ask sb to do sth，keep the parcel until…；“不要退回”用 instead of + 动名词 sending，而不是 don’t send 硬接。expire 是“失效、到期”。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一句请求</h2><p>这次是楼上的一份文件，需要带下去交给另一个人。听新请求。</p>${hear('Could you bring the folder down to the office on the first floor? Leave it with Mia at the desk.', '听新请求')}
 ${pick('action','对方请你做什么？',['把文件夹带下一楼，交给前台的 Mia','把文件夹拿到楼上给 Mia','去一楼取一份文件回来'],'bring the folder down 是带下去；Leave it with Mia 说明交给谁。')}
 ${fill('who','Mia','文件夹最后交给谁？只写名字','Leave it with …')}
 <p>你是被拜托的人。复述你要做的事：带什么、带去哪儿、交给谁。再用一句话确认时间。</p>${mic()}${note('repeat','动作 / 对象 / 地点 / 人')}${fold('核对','<p>I’ll bring the folder down to the office on the first floor and leave it with Mia. What time do you need it? 对象是 folder，动作是 bring down，地点是一楼办公室，人是 Mia。</p>')}`,
 tomorrow:({fill})=>`<p>“取”这个短语动词里，代词放在哪儿？</p>${fill('next','pick it up','写三个词','不要用 the parcel')}${fold('核对','<p>pick it up。也可以写 pick up the parcel，但代词只能夹在中间，不能写 pick up it。</p>')}`
};
