"use strict";
readerChapters['A2-11']={
 open:()=>`<p class="leadline">工作室里，长毛德牧把椅子拉给新人，屏幕上是一张有点暗的侧脸照片。它不碰鼠标，只动嘴：先打开，看见左边那个小太阳了吗？往下拖一点。</p><p>新人照着做，脸忽然黑成一块。德牧不急，接着往下说：太暗就往回拖一点。背景先别动。最后另存一份。</p><p>读完后，把这几步按顺序写成三个动作。</p>`,
 read:({hear,pick})=>`<p><i>Drag it down a bit.</i> 祈使句直接用动词开头；a bit 是“一点”，比 a lot 轻。<i>If the face gets too dark, move it back up.</i> if 前半句给条件，后半句给做法；back 表示往原来的方向回。</p>
 <p>${hear('drag it down a bit','听第一步')}　${hear('move it back up','听怎么调回来')}</p>
 <h2>亮度工具那一页</h2><blockquote lang="en">Open: select a photo.<br>Drag the sun: left = darker, right = brighter.<br>Undo: go back one step.<br>Save a copy: keeps the original safe.</blockquote>
 ${pick('drag','太阳图标往左拖，照片会怎样？',['变暗','变亮','被保存'],'left = darker, right = brighter；往左是暗。Save a copy 是按钮，不跟拖动方向走。')}
 <p><i>Leave the background alone for now.</i> for now 是“先、暂时”，不是永远不管。<i>Last of all, save a copy.</i> a copy 是另存一份副本，原件不动。</p>
 ${fold('祈使句和 if 祈使句','<p>给操作步骤时，主语 you 不写：Open the picture. / Don’t touch the original. 加条件时 if 从句用一般现在时，主句照样用祈使句：If it’s too bright, turn it down a little. 别写 If it will be too bright。</p>')}
 ${fold('down / up 和 a little / a bit too','<p>turn down 调低，turn up 调高，drag down 往下拖；back 是往回：move it back up。a little、a bit 都表示幅度小，口语里 a little 更常见。too 放在形容词前表示“太”：too dark 是“太暗了”，不只是暗。</p>')}`,
 intro:'教程录音里，老师在调照片颜色。先听清楚他担心的结果是什么，再看操作就明白哪一步在防它。',
 voice:'工作室的老师 · 三句。先复制，再给条件，最后给禁区。',
 zh:'先打开文件，复制一份。如果颜色看起来太浓，就把它们调低一点。别碰原件。',
 sound:'Open the file and make a copy first. / If the colours look too strong, turn them down a little. / Don’t touch the original. make a copy first 把“先”放在句尾。turn them down 里的 them 指 colours，代词夹在中间。original 是原件。',
 dictate:({fill})=>`<p>开工第一步和禁区各是什么？</p>${fill('first','make a copy','调整颜色之前先做什么？三个词','first 前面')}${fill('never','the original','不能碰的是什么？两个词','Don’t touch …')}${fold('核对','<p>make a copy / the original。先把副本做出来，原件从头到尾都不动。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>先猜结果，再看动作</h2><p>另一段口令没有画面。先听，再猜屏幕上会发生什么。</p>${hear('Click the picture twice. Drag the corner to the right. Then press Save.', '听操作口令')}${pick('result','三步做完，图片会怎样？',['被放大，然后保存','被删除','颜色变淡'],'click 两下是放大；拖动角往右继续放大；最后 press Save 保存。')}
 <p>你来当老师，给看不到屏幕的同伴讲这三步：先做什么，再做什么，最后做什么。录下来。</p>${mic()}${note('steps','First… Then… Last…')}${fold('核对','<p>First, click the picture twice. Then drag the corner to the right. Last, press Save. 用 First / Then / Last 排序，每步一个动词开头；最后补一句 If it’s too big, drag it back.</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">德牧在写工具说明，几个词请你核对。</p>
 <p>“亮度”，bright + ness。</p>${fill('brightness','brightness','写出单词：____（亮度）','bright + ness')}
 <p>“撤销”，un + do。</p>${fill('undo','undo','写出单词：____（撤销）','u-n-d-o')}
 <p>“副本”，四个字母。</p>${fill('copy','copy','写出单词：____（副本）','c-o-p-y')}
 ${pick('if','哪一句写对了？',["If it's too dark, turn it up a little.","If it's too dark, turning it up a little.","If it will be too dark, turn it up a little."],'if 从句用一般现在时，主句用祈使句，直接以动词开头。')}
 ${pick('down','哪一句是“太亮就调低一点”？',["If it's too bright, turn it down a little.","If it's too bright, turn it up a little.","If it's too bright, turn down it a little."],'turn down 调低；代词 it 夹在 turn 和 down 中间。')}`,
 talk:({model,hear,mic})=>`<h2>三步加一条撤销</h2>${model('Drag it down a bit.','往下拖一点。')}${model('If the face gets too dark, move it back up.','如果脸太暗，就往回调一点。')}
 <p>把两行藏起来。给看不到屏幕的人讲三步操作：打开、拖动、另存；中间补一句如果太暗怎么办，最后说怎么撤销。</p>${mic()}
 <p>${hear('And if I make a mistake?','对方问弄错了怎么办')} 答的时候把 undo 和 back 一起说出来。</p>`,
 follow:({hear,note,mic})=>fold('同伴把方向弄反了',`${hear('Wait, left or right? I dragged it the other way.','听同伴说')}<p>他把小太阳往右拖了，画面越来越亮。别重复 left / right 那一句，换成他能对照的东西。</p>${mic()}${note('redo','换一种说法纠正他。')}${fold('核对','<p>You made it brighter. Drag the sun back to the left, towards the darker side. 不靠左右，用 brighter 和 darker 两个结果对照，或者让他一点点往回拖、看屏幕变化再停。</p>')}`),
 write:()=>`<h2>给三张步骤图配英文图注</h2><p>三步：①选中照片，工具面板在右边 ②把小太阳往下拖了一点点 ③按了 Save a copy。每张写一句英文，用祈使句或现在进行时都行，但要有一个副词说明幅度。</p>`,placeholder:'1　…\n2　…\n3　…',
 edit:({card})=>`<blockquote lang="en">1　Open the photo. The tool panel is on the right.<br>2　Drag the little sun down a bit.<br>3　Press Save a copy.</blockquote>`+card('First, open the photo; the tool panel is on the right. Then drag the little sun down a bit. If the picture gets too dark, move it back up. Last of all, press Save a copy.','先打开照片，工具面板在右边。接着把小太阳往下拖一点。如果画面太暗，就往回调。最后按“另存副本”。','三个动作各用动词开头；a bit 写幅度；Last of all 收尾，方位和副词不要漏。'),
 translate:()=>`<p>“如果太暗，就把亮度调高一点”：<b>If it’s too dark, turn the brightness up a little.</b> if 从句用一般现在时，主句用祈使句。</p><p><s>If it too dark, turn up the brightness a bit.</s> it 后面少了 is；turn up 和 the brightness 之间放名词可以分开写，但别把 up 丢掉。a little 和 a bit 都行。</p>`,
 extra:({extension})=>extension('如果不小心把原图的颜色改坏了，请立刻按撤销键，再另存一份副本，以免覆盖原始文件。','<p>If you accidentally change the colours of the original picture, press Undo at once and then save a copy so that you do not overwrite the original file.</p><p>“不小心”用 accidentally；“立刻”是 at once；“以免”用 so that … not，后接完整句子。overwrite 是“覆盖”。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一件家电：录音笔</h2><p>不是电脑，而是一支录音笔。听它怎么用。</p>${hear('To record a message, press and hold the red button. Speak after the beep. Let go when you finish. If you want to hear it again, press Play.', '听录音笔用法')}
 ${pick('hold','什么时候可以松手？',['说完以后','按下立刻松手','听到提示音以前'],'press and hold 是按住；Let go when you finish 说完了才松手；提示音之后才开始说。')}
 ${fill('after','after the beep','什么时候开始说？写三个介词加名词','Speak …')}
 <p>把用法讲给刚借到录音笔的同伴：怎么开始录、什么时候说、怎么回放。录三句，再补一句录错了怎么重来。</p>${mic()}${note('howto','三步 + 一句补救。')}${fold('核对','<p>Press and hold the red button. Speak after the beep, and let go when you finish. If you want to hear it again, press Play. 按顺序用祈使句；保鲜步骤放最后用 if 补上。</p>')}`,
 tomorrow:({fill})=>`<p>“把它调低”：turn ____ ____。</p>${fill('next','it down','填两个词','代词加方向副词')}${fold('核对','<p>it down。代词放中间：turn it down；名词可前可后：turn the light down / turn down the light。</p>')}`
};

readerChapters['A2-12']={
 open:()=>`<p class="leadline">摄影社窗口前，小熊猫把相机、三脚架和一块备用电池并排摆在桌上。Jo 今天没来，托人来问借的东西哪天还。</p><p>小熊猫把口头安排讲了一遍，又抽出一张借用单。纸上的日期和它刚说的有一处对不上。</p><p>读完后，把“口头”和“纸上”的归还时间摆在一起比一比。</p>`,
 read:({hear,pick})=>`<p><i>We can keep the camera until Monday, but the tripod has to go back tomorrow.</i> until Monday 是“一直到周一为止”；has to go back 是“必须还回去”。同一句话里两样东西两个期限，别只记一个。</p>
 <p>${hear('until Monday','听相机能用到什么时候')}　${hear('has to go back tomorrow','听三脚架哪天还')}</p>
 <h2>借用单</h2><blockquote lang="en">BORROWING SLIP<br>Camera　back by Monday 16:00<br>Tripod　back by Tuesday 12:00<br>Lights　back by Friday 16:00<br>NOTE　the spare battery stays with the camera.</blockquote>
 ${pick('slip','口头说三脚架明天还，借用单写周二中午。哪里对不上？',['三脚架：口头说“明天”，单子写周二中午','相机：口头说周一，单子写周二','灯：口头说周五，单子写周四'],'单子上三脚架是 Tuesday 12:00，口头却说 tomorrow。两处冲突，得回去问清以哪个为准。')}
 <p><i>Could you tell Jo to bring the spare battery?</i> tell 后面先放接收消息的人（Jo），再放动作（to bring…）。<i>Sam will return it on his way to class.</i> on his way to + 地点，顺路去做什么；it 指的是三脚架。</p>
 ${fold('until 和 by','<p>until Monday 是“一直留到周一”，动作可以持续到那一刻：keep it until Monday。by Monday 是“不晚于周一”，是截止线：return it by Monday。一个说能用多久，一个说最晚何时交。</p>')}
 ${fold('tell、say 和 asked','<p>转述别人让你做什么：tell sb to do sth（Tell Jo to bring…）；ask sb to do sth 更客气（She asked me to bring…）；say 后面不能直接接人，要说 say to sb that… 或 said that…。别写 tell that、say me to。</p>')}`,
 intro:'两条语音都是托人带话。听的时候分三栏：谁、什么东西、什么时候还。',
 voice:'器材室的人 · 三句。灯一个期限，相机一个期限，最后点名交代。',
 zh:'灯我们可以留到周五。相机明天必须还。告诉萨姆带相机来，别带灯。',
 sound:'We can keep the lights until Friday. / The camera is due back tomorrow. / Tell Sam to bring the camera, not the lights. due back 是“到期该还”。最后一句 bring the camera, not the lights，重音落在 not 和 lights 上，别听成两样都带。',
 dictate:({fill})=>`<p>两样东西分别什么时候还？</p>${fill('lights','Friday','灯可以留到周几？只写星期','until …')}${fill('camera','tomorrow','什么明天必须还？只写名词','due back …')}${fold('核对','<p>Friday / camera。until Friday 是灯；The camera is due back tomorrow 是相机；最后一句还特意提醒要带的是相机。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>谁，什么，哪天</h2><p>器材室又发来一条语音，两个人、两件东西。</p>${hear('Mia, the lights are due back on Thursday. Ben, you can keep the projector until Friday.', '听第二条语音')}${pick('who','谁可以留到周五？',['Ben：投影仪','Mia：灯','Ben：灯'],'你可以留到周五的是 Ben 的 projector；Mia 的 lights 周四到期。')}
 <p>把这条语音整理成三栏，念给身边的同伴听：人名、物品、期限。再补一句“别记反”。</p>${mic()}${note('table','人名 / 物品 / 时间')}${fold('核对','<p>Mia’s lights are due back on Thursday. Ben can keep the projector until Friday. 转述时把所属关系写清：Mia’s lights，别把两个人的东西混成一句。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">借用单上几个词被撕掉了一角。小熊猫请你照着音补。</p>
 <p>“三脚架”，tri + pod。</p>${fill('tripod','tripod','写出单词：____（三脚架）','t-r-i-p-o-d')}
 <p>“直到”，五个字母。</p>${fill('until','until','写出单词：____（直到）','u-n-t-i-l')}
 <p>“备用的”，五个字母。</p>${fill('spare','spare','写出单词：____（备用的）','s-p-a-r-e')}
 ${pick('until','哪一句是“可以借到周一”？',['We can keep it until Monday.','We can keep it by Monday.','We can keep it for Monday.'],'keep 这个持续动作到周一为止，用 until。by Monday 是截止线，for Monday 说“为了周一”。')}
 ${pick('tell','哪一句写对了？',['Tell Sam to bring the camera.','Tell Sam bring the camera.','Say Sam to bring the camera.'],'tell sb to do sth；say 后面不能直接接人。')}`,
 talk:({model,mic})=>`<h2>把决定和没解决的分开说</h2>${model('We can keep the camera until Monday, but the tripod has to go back tomorrow.', '相机能留到周一，但三脚架明天得还。')}${model('Sam will return it on his way to class.', '萨姆上课路上会去还。')}
 <p>把两行藏起来。Jo 托你问东西能借多久。用三句话回答她：相机、三脚架各到什么时候，谁来还、怎么还。</p>${mic()}
 <p>说的时候每一句都把物品名再说一遍，别连续两个 it——听的人会分不清哪个 it 指相机、哪个指三脚架。</p>`,
 follow:({hear,note,mic})=>fold('对方自己也拿不准',`${hear('Did I say Tuesday? Let me check the slip again.','听对方改口')}<p>口头和单子对不上。追问清楚三脚架到底哪天到期，并让对方回头给一个明确的答复。</p>${mic()}${note('ask','把冲突摆出来，问哪个为准。')}${fold('核对','<p>You told me tomorrow, but the slip says Tuesday at noon. Which one is right? Could you check and let me know before six? 先说两个时间，再问哪个为准，最后限个时间要答复。</p>')}`),
 write:()=>`<h2>写一条确认消息</h2><p>替小熊猫给 Jo 发一条消息：相机能借到什么时候，三脚架哪天必须还，由谁在哪儿交给你，备用电池要不要带来。四样都写清，让她只看这一条就不会弄错。</p>`,placeholder:'Camera: until …\nTripod: back by …\n… will return it at …\nPlease bring …',
 edit:({card})=>`<blockquote lang="en">Hi Jo, we can keep the camera until Monday.<br>The tripod has to go back by tomorrow; Sam will return it at the equipment desk on his way to class.<br>Could you bring the spare battery tomorrow?</blockquote>`+card('Hi Jo, we can keep the camera until Monday, but the tripod has to go back tomorrow. Sam will return it at the equipment desk on his way to class. Could you bring the spare battery?','Jo，你好：相机能留到周一，但三脚架明天必须还。萨姆上课路上会把它交回器材室。你能把备用电池带来吗？','until 和 by 各用一次，期限就分清了。at the equipment desk 给地点，on his way to class 说明怎么还。'),
 translate:()=>`<p>“请告诉乔明天把三脚架带回来”：<b>Please tell Jo to bring the tripod back tomorrow.</b> tell 后面先接人，再接 to do。</p><p><s>Please tell Jo bring back the tripod tomorrow.</s> tell 后面少了 to：tell sb to do sth。若把 speak 当成 tell，句子也接不上；强调带回来说 bring … back。</p>`,
 extra:({extension})=>extension('器材室提醒，借用单上的到期日只是一个估计，如果拍摄延期，必须先打电话确认能否续借，不能直接把东西留下不还。','<p>The equipment room reminds borrowers that the date on the slip is only an estimate. If a shoot is delayed, they must call to check whether the item can be renewed rather than simply keeping it.</p><p>“提醒某人”用 remind sb that…；“续借”是 renew；“而不是直接留着”用 rather than + doing。must 后面的 call、check 保持原形。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换成拍摄延期</h2><p>短片拍摄临时推迟到周日。器材室打来电话，说可以晚一天还。</p>${hear('The shoot is moved to Sunday, so we need the camera one more day. Can we bring it back on Tuesday morning, at the studio desk?', '听新的安排')}
 ${pick('newdeal','最后定的归还时间和地点是？',['周二上午，工作室前台','周日，摄影社窗口','周一下午，教室'],'bring it back on Tuesday morning 是新期限；at the studio desk 是交回地点。')}
 ${fill('when','on Tuesday morning','写新的归还时间，三个词','Can we bring it back …')}
 <p>给 Jo 发一条更新后的语音：改到哪天还、在哪儿交、原来的周一安排作废。录下来。</p>${mic()}${note('update','新时间 + 地点 + 旧安排取消。')}${fold('核对','<p>The shoot is moved to Sunday, so we can bring the camera back on Tuesday morning at the studio desk. The Monday plan is off. 把新时间、地点和“旧安排取消”都说全，同伴才不会按旧条子跑一趟。</p>')}`,
 tomorrow:({fill})=>`<p>“借到周一”里的“到”：keep it ____ Monday。</p>${fill('next','until','只写一个词','by 还是 until？')}${fold('核对','<p>until。keep 是持续动作，能一直用到周一；说截止交回才用 by：return it by Monday。</p>')}`
};
