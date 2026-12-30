"use strict";
readerChapters['B1-09']={
 open:()=>`<p class="leadline">展厅门口贴着一张中文取票须知。旁边是新译的英文告示，浅色长毛三花猫举着红笔，一行一行对。</p><p>中文写“开始前十分钟停止取票”，英文只剩一句 before the show starts；中文说“迟到走侧门”，这句倒还在。</p><p>读完后，指出英文译文漏掉的那条条件和多出来的承诺。</p>`,
 read:({hear,pick})=>`<p><i>Please collect your ticket at the front desk.</i> 中文告示常不写“谁”，英译时得替它补一个主语或语气词：Please… / Visitors should… / You can…。<i>Bring the email we sent you and a form of ID.</i> 把条件直接跟在命令后面。</p>
 <p>${hear('collect your ticket','听“取票”')}　${hear('a form of ID','听“一种身份证件”')}</p>
 <h2>中文原文与英文译文</h2><blockquote lang="zh">中文：演出开始前十分钟停止取票。团体票可由一人到前台统一领取。迟到的观众请直接前往侧门。</blockquote><blockquote lang="en">EN: Please collect your ticket before the show starts. One person can collect all the group tickets. Late arrivals should go to the side entrance.</blockquote>
 ${pick('missing','对照中文，英文漏掉了哪一条？',['“开始前十分钟”的截止时间','团体票可以由一人代领','迟到的观众去侧门'],'before the show starts 只说到开场前，没提“提前十分钟”；另外两条英文都在。')}
 <p>口头提醒可以更松：<i>Try to be in your seat ten minutes before the show starts.</i> 书面的告示用 must / should 更明确。主动、被动、祈使句都能说同一件事，看你想让谁站在句首。</p>
 ${fold('中文无主语，英文补什么','<p>“请于开场前入座”直译成 Please sit before the show starts 也行；更自然的是 Try to be in your seat ten minutes before the show starts. 给访客讲规定时，先给一个行动，再补条件：You can collect your badge at the desk. If you’ve already got one by post, go straight to the hall.</p>')}
 ${fold('代词放回动词和小品词中间','<p>collect all the tickets 用名词时放后面；换成代词 them 就要夹在中间：collect them all / pick them up。不能写 pick up them。a form of ID 是固定说法，别写 an ID form 代替所有情况。</p>')}`,
 intro:'前台录音里在讲取票和邮寄名牌两件事。先听英文，再用中文把关键信息说给自己听；第二遍再核对谁要做什么。',
 voice:'前台工作人员 · 两句。先说柜台能领什么，再说已经收到的人该去哪儿。',
 zh:'你可以到前台领名牌。如果你已经通过邮寄收到了一张，就直接去大厅。',
 sound:'You can collect your badge at the desk. / If you’ve already received one by post, go straight to the hall. badge 是名牌或证件牌。by post 是通过邮寄。one 指的是 badge，不是 desk。若已经收到，If 那句让你跳过前台。',
 dictate:({fill})=>`<p>按录音填。</p>${fill('who','already received one by post','谁不用去前台？写五个词','If you’ve …')}${fill('go','straight to the hall','这些人该去哪儿？写四个词','go …')}${fold('核对','<p>already received one by post / straight to the hall。前一句是条件，后一句才是行动；go straight to 是直接去。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>用中文先说关键信息</h2><p>又来一条规定。先只听、用中文复述关键信息，再看问题。</p>${hear('Visitors with a season ticket do not need to book. Everyone else should book online at least one day in advance.', '听新规定')}${pick('who','谁不需要预约？',['持季票的访客','所有访客','提前一天在网上预约的人'],'with a season ticket 限定了一类人，they do not need to book；Everyone else 才是其余的人，要提前至少一天在线预约。')}
 <p>现在你是前台，用两三句英文把这条规定讲给一位外地访客听，再请他用一句话复述。</p>${mic()}${note('rule','两句规定 + 一句提醒。')}${fold('核对','<p>If you have a season ticket, you don’t need to book. Everyone else should book online at least one day in advance. 用 if 把条件说在前头，再给其余人的做法。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">三花猫在改译文，几个词请你核对。</p>
 <p>“领取”，c + oll + ect。</p>${fill('collect','collect','写出单词：____（领取）','c-o-l-l-e-c-t')}
 <p>“提前”，in ____。</p>${fill('advance','advance','写出单词：____（提前）','a-d-v-a-n-c-e')}
 <p>“名牌、证件牌”。</p>${fill('badge','badge','写出单词：____（名牌）','b-a-d-g-e')}
 ${pick('pronoun','哪一句把代词放对了？',['One person can pick them all up at the desk.','One person can pick up them all at the desk.','One person can pick all them up at the desk.'],'代词夹在动词和小品词中间：pick them up；名词才可以放后面：pick up the tickets。')}
 ${pick('natural','哪一句提醒最自然？',['Try to be in your seat ten minutes before the show starts.','You must to be in your seat ten minutes before the show starts.','Try to be in your seat ten minutes ago before the show starts.'],'Try to be… 是自然的提醒；must 后不加 to；ago 只和过去时连用。')}`,
 talk:({model,hear,mic})=>`<h2>把“中文意思”写成自然英文</h2>${model('You can pick up your ticket at the front desk.', '可以去前台取票。')}${model('The desk closes ten minutes before the show starts.', '演出开始前十分钟停止取票。')}
 <p>把两行藏起来。用英文口头讲一条校园规定（比如图书馆几点闭馆、谁可以借器材），先给行动，再补条件或例外。录三句。</p>${mic()}
 <p>${hear('When exactly does the desk close?','访客追问细节')} 把具体时间补全：Ten minutes before the show starts, at seven twenty if the show begins at half past seven.</p>`,
 follow:({hear,note,mic})=>fold('访客按自己的理解问了一句',`${hear('So I can collect my ticket when the show starts?','听访客问')}<p>他把截止时间听反了。先澄清，再给出他真正该做的。</p>${mic()}${note('wrong','纠正 + 正确时间。')}${fold('核对','<p>Not quite. The desk closes ten minutes before the show starts, so please come early. If you’re late, go straight to the side entrance. 先说明“不是那样”，再给截止时间，最后给迟到时的替代办法。</p>')}`),
 write:()=>`<h2>把一段中文通知译成英文</h2><p>译这三句：①团体票可由一人在前台统一领取。②演出开始前十分钟停止取票。③迟到的观众请直接前往侧门。译完回查：谁来做、什么时间截止、有没有例外。</p>`,placeholder:'Group tickets …\nThe desk closes …\nLate arrivals …',
 edit:({card})=>`<blockquote lang="en">Group tickets can be collected by one person at the front desk.<br>The desk closes ten minutes before the show starts.<br>Late arrivals should go straight to the side entrance.</blockquote>`+card('Group tickets can be collected by one person at the front desk. The desk closes ten minutes before the show starts, and late arrivals should go straight to the side entrance.','团体票可由一人在前台领取。开场前十分钟停止取票，迟到的观众请直接前往侧门。','第一句用被动 can be collected 不必点出谁收；第二句用 The desk closes 说截止；第三句 should go 给迟到的人指路。'),
 translate:()=>`<p>“团体票可由一人到前台统一领取”：<b>One person can collect all the tickets for the group at the front desk.</b> 把“一人”放主语，all the tickets 放前面更清楚。</p><p><s>One person can collect all ticket for the group in the front desk.</s> tickets 是复数；front desk 前用 at；一个团体用 for the group 或 of the group 都可，但不要两种混着写。</p>`,
 extra:({extension})=>extension('请注意：每张票只能在演出当天领取，团体票需由一名代表携带确认邮件和身份证件到前台统一办理，演出开始前十分钟停止受理。','<p>Please note that tickets can only be collected on the day of the show. Group tickets must be collected at the front desk by one representative, who should bring the confirmation email and a form of ID. The desk closes ten minutes before the show starts.</p><p>“只能”用 only；被动 can be collected；“由一名代表”用 by one representative，who 引导非限制性定语从句补条件；“停止受理” translate freely as the desk closes。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换成展览须知</h2><p>展览入口的录音里念的是另一份须知。</p>${hear('Exhibitions are free for students. Please leave large bags in the lockers. Food and drink are not allowed in the galleries.', '听展览须知')}
 ${pick('who','哪一类人免费？',['学生','所有人','带大包的人'],'Exhibitions are free for students 限定了 for students；其余两条讲包和饮食。')}
 ${fill('where','in the lockers','大包要放在哪儿？两个词','leave large bags …')}
 <p>把这三条讲给只看过中文简介的朋友：谁免费、包怎么办、吃的能不能带。录三句，再请他说下一步要做什么。</p>${mic()}${note('museum','三句。')}${fold('核对','<p>Exhibitions are free for students. Leave large bags in the lockers, and don’t bring food or drink into the galleries. 三条各一句；朋友只听到这三句也能决定带不带包、买不买吃的。</p>')}`,
 tomorrow:({fill})=>`<p>“开始前十分钟停止取票”：The desk closes ten minutes ____ the show starts.</p>${fill('next','before','只写一个词','时间先后')}${fold('核对','<p>before。ten minutes before the show starts 是截止点；写成 after 就晚了十分钟。</p>')}`
};

readerChapters['B1-10']={
 open:()=>`<p class="leadline">社区服务处的小会议桌旁，小海豹把一叠刚印好的地图摊开。路线还没定，新路没开通；有人主张一次印一百份，有人摇头。</p><p>讨论绕了一圈，最后落在一句“不如先印二十份试试”。每个人也顺手领了活儿。</p><p>读完后，把“已经定下的”和“只是设想的”分成两栏。</p>`,
 read:({hear,pick})=>`<p><i>We could print a hundred maps now.</i> could 提一个可能；<i>Why don’t we start with twenty copies?</i> 用反问把大家往一个具体做法上带；<i>I’ll stand by the entrance and ask visitors…</i> — 谁、做什么，一旦落到 I’ll，就是分工了。</p>
 <p>${hear('we could start smaller','听提议')}　${hear('why don’t we','听建议的开头')}</p>
 <h2>群聊里哪句算数</h2><blockquote lang="en">Mia: We could print 100 maps now.<br>Ben: The new path isn’t open yet — if the route changes, we’d have to reprint.<br>Ada: Why don’t we start with 20 for the weekend? I’ll ask visitors where they get lost.<br>Mia: OK, 20 for now. Ada, can you do Saturday?<br>Ada: Sure, I’ll do Saturday.</blockquote>
 ${pick('decided','哪一项已经定下来了？',['先印 20 份；Ada 周六去问游客','立刻印 100 份','周一重画地图'],'OK, 20 for now / Sure, I’ll do Saturday 才是敲定。100 份是 Mia 的设想；周一重画是 Ada 的提议，还没人应。')}
 <p><i>If the route changes, we’ll have to print them again.</i> 真实条件句把担心摆出来：用 If 说条件，主句说后果。反对别人时，先接住再补自己的顾虑：I see your point, but…</p>
 ${fold('提建议的三把工具','<p>We could…（留有余地）；Why don’t we…?（把大家拉进来）；I’d rather…（表偏好）。回应可以是 That works for me. / I’m not sure about that — if… / Good idea, but… 别只说 No。</p>')}
 ${fold('会议记录的三样东西','<p>决定、负责人、期限。The group decided to print 20 copies for the weekend. Ada will ask visitors on Saturday. If the route changes, we’ll reprint. 三样缺一，下一次会又得从头吵起。</p>')}`,
 intro:'会议室的录音里，几个人在试新房间。听清楚：先试什么、谁负责看什么、什么条件成立才换。',
 voice:'小组讨论 · 三句。先提议小房间，再安排人手，最后给换场条件。',
 zh:'这周先试试小房间吧。萨姆来数人数。如果来的人超过三十个，下周就换到大厅。',
 sound:'Let’s try the smaller room this week. / Sam will count the visitors. / If more than thirty people come, we’ll move to the hall next week. this week 限定试用时间。more than thirty 是严格大于三十。next week 是换场的条件结果，不是现在。',
 dictate:({fill})=>`<p>按录音填。</p>${fill('who','Sam','谁负责数人数？只写名字','… will count the visitors')}${fill('when','next week','什么时候换大厅？两个词','If more than thirty …')}${fold('核对','<p>Sam / next week。this week 先在小房间试；超过三十人才会在下周换大厅。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>谁支持，谁还在犹豫</h2><p>有人在群里发了一段语音，没有直接说“好”或“不好”。</p>${hear("I'm not sure about printing now. We could wait until the route is open. But if we wait, visitors will still get lost this weekend.", '听这段语音')}${pick('stance','说话人对“现在就印”是什么态度？',['犹豫：想等路线确定，又担心这周末游客迷路','完全支持立刻印','完全反对，建议取消活动'],'I’m not sure… 和 We could wait… 说明还没定；But if we wait… 又把担心的后果摆出来。不是明确的支持或反对。')}
 <p>你在会上要回应这段话：先承认他的顾虑，再提一个折中做法（比如先印少量）。录三句。</p>${mic()}${note('reply','承认 + 折中。')}${fold('核对','<p>I see your point — if the route changes, we’d waste the maps. Why don’t we print twenty for the weekend and wait for the new route before printing more? 用 I see your point 接住，Why don’t we… 给折中。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">小海豹在写会议记录，几个词请你核对。</p>
 <p>“建议”，sug + gest。</p>${fill('suggest','suggest','写出动词：____（建议）','s-u-g-g-e-s-t')}
 <p>“预算”，六个字母。</p>${fill('budget','budget','写出单词：____（预算）','b-u-d-g-e-t')}
 <p>copy 的复数：</p>${fill('copies','copies','写出复数：copy → ____','y 变 i 加 es')}
 ${pick('why','哪一句对？',["Why don't we start with twenty copies?", "Why don't we starting with twenty copies?", "Why not we start with twenty copies?"],'Why don’t we 后面跟原形 start；不用 starting，也不写 Why not we。')}
 ${pick('rather','哪一句表示“我宁愿等到周五”？',["I'd rather wait until Friday.", "I'd rather to wait until Friday.", "I'd rather waiting until Friday."],'would rather 后面直接跟动词原形。')}`,
 talk:({model,hear,mic})=>`<h2>提方案，顺手回应一个担心</h2>${model('We could start smaller and see how it goes.', '可以先把规模做小一点，看看效果。')}${model("Why don't we start with twenty copies for the weekend?", '不如先印二十份周末用？')}
 <p>把两行藏起来。提一个方案，并主动回应一个别人可能有的担心（费用、时间、风险），最后说出谁来做第一步。录三句。</p>${mic()}
 <p>${hear('What if the route changes next week?','有人问')} 用 If it changes, we can… 把后果和应对一起说。</p>`,
 follow:({hear,note,mic})=>fold('负责人的消息：预算减半',`${hear('The budget is cut by half. Can we still do it?','听负责人说')}<p>钱只剩一半。重新协调时间、费用和人力，给出一个仍然做得到的方案。</p>${mic()}${note('budget','新方案 + 少了什么。')}${fold('核对','<p>If the budget is cut by half, we can print ten copies instead of twenty. I can still ask visitors on Saturday, so we’ll have the answers by Monday. 用 instead of 说清删减，保留最要紧的一步。</p>')}`),
 write:()=>`<h2>发一份简短会议记录</h2><p>替刚才的讨论写一份会议记录：决定是什么（含条件）、谁负责什么、什么时候完成。三到四句，负责人和日期写清楚。</p>`,placeholder:'Decided: …\n… will … by …\nIf …, we’ll …',
 edit:({card})=>`<blockquote lang="en">Decided: print 20 maps for this weekend, not 100.<br>Ada will ask visitors where they get lost on Saturday.<br>We’ll meet on Monday to look at her answers and decide on the next print run.</blockquote>`+card('The group decided to print 20 maps for this weekend and wait before printing more. Ada will ask visitors where they get lost on Saturday. On Monday we’ll use her answers to decide on the next print run.','小组决定这周末先印 20 份，之后再印更多。Ada 周六去问游客在哪儿迷路。周一我们用她的反馈决定下一批印量。','Decided 开头放决定；will + 人 + 时间给分工；If/On Monday 说下一步。三条各管一件事。'),
 translate:()=>`<p>“我们可以先印二十份，看看效果”：<b>We could start with twenty copies and see how it goes.</b> could 让建议留有余地；see how it goes 是看看进展如何。</p><p><s>We could to start with twenty copy and see how it go.</s> could 后接原形 start；copy 的复数是 copies；it goes 要带 es。</p>`,
 extra:({extension})=>extension('由于新路线尚未开通，如果现在就把全部地图印出来，一旦路线调整，大家就不得不重新印刷；因此小组决定先用少量试印。','<p>Since the new route is not open yet, printing all the maps now would mean having to reprint them if the route changed; therefore, the group decided to print a small number first.</p><p>“尚未”用 not yet；“如果……就不得不”用 would have to；“因此”用 therefore 或 so；“先印少量”可用 print a small number first。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>有人中途才进来</h2><p>讨论快结束时，一位成员刚到，在门口问了一句。</p>${hear('Sorry I’m late. What did we decide about the maps?', '听迟到的人问')}
 ${pick('answer','哪一句回答最完整？',['先印 20 份；Ada 周六问路，周一再看结果','印 100 份，以后再说','还没决定，等下周开会'],'决定（20 份）+ 负责人（Ada）+ 时间（周六、周一）都在，迟到的人才知道自己要不要做什么。')}
 ${fill('who','Ada','谁负责周六去问游客？只写名字','… will ask visitors')}
 <p>你就是回答的人。用三句话把决定、分工和下一步讲给刚进来的同伴，最后补一句他需要做什么（或不需要做什么）。</p>${mic()}${note('brief','三句 + 他的任务。')}${fold('核对','<p>We decided to print twenty copies for the weekend. Ada will ask visitors where they get lost on Saturday. On Monday we’ll look at her answers. You don’t need to do anything this week. 先决定、再分工、再下一步，最后告诉他自己的位置。</p>')}`,
 tomorrow:({fill})=>`<p>“我们不如先印二十份”：Why ____ we start with twenty copies?</p>${fill('next','don’t','只写缺的词','缩写算一个词')}${fold('核对','<p>don’t 或 donot? 写 don’t：Why don’t we + 动词原形。</p>')}`
};
