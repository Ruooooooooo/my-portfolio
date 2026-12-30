"use strict";
readerChapters['B1-01']={
 open:()=>`<p class="leadline">工作室里，长毛德牧在录一段修图教程。它把屏幕转开，让你只靠耳朵跟一遍：先说哪一层，再说什么先别管。</p><p>听到一半，你发现它跳过了“脚下先有接触阴影”这一步；真正做到 soften 的时候，阴影已经糊成一团。</p><p>读完后，把“现在做”“以后再做”和“别做过头”各找出一处。</p>`,
 read:({hear,pick})=>`<p><i>Don’t worry about the edges yet.</i> yet 把边缘这件事推到以后；<i>We’ll come back to them.</i> 明确说了会回来处理。<i>Once the feet look firmly planted, soften the outside edge.</i> once 像一道门槛：前面做不到，后面先别做。</p>
 <p>${hear('Don’t worry about the edges yet.','听暂缓')}　${hear('Once the feet look firmly planted','听条件')}</p>
 <h2>视频说明页</h2><blockquote lang="en">SHADOW LAYER — README<br>1　Show the Light layer. Copy it. Hide the original.<br>2　Paint on Ground. Soft brush, 40%.<br>3　The figure must already have a contact shadow. If it doesn’t, paint one under each foot first.</blockquote>
 ${pick('skipped','教程直接从“在副本上铺阴影”讲起。说明里哪条前提被跳过了？',['人物脚下得先有接触阴影','要先关掉 Ground 图层','画笔必须调到 100%'],'README 第 3 条写着 must already have，缺了就得先在每个脚下补一块接触阴影。')}
 <p><i>That last step is easy to overdo.</i> overdo 是“做过头”。柔化外缘只要一点点，做过了，阴影就浮起来，人物又站不稳。</p>
 ${fold('祈使句和“先别”','<p>操作步骤让人做事，直接用动词开头：Start with… / Make a copy… / Step back. 暂时别管用 Don’t worry about… yet 或 Leave … alone for now。yet 和 for now 都表示“不是永远不做”。</p>')}
 ${fold('once 和 if 的分工','<p>once 是“一旦……就”，说话人认定这个条件会出现：Once the feet look firmly planted, soften the edge。if 只表示假设：If the figure still seems to float, darken… 条件还没成立时，用 if；按顺序一定会到那一步，用 once。</p>')}`,
 intro:'教程的录音里，讲者在调图层。先只听动作和对象，别管颜色和数值；听完把顺序画成四格。',
 voice:'修图教程 · 三句。先复制，再说先检查什么，最后把柔边留到以后。',
 zh:'选中副本，隐藏原图层。在模糊任何地方之前，先检查脚下的接触阴影。远处那侧边缘我们晚点再柔化。',
 sound:'Select the copy and hide the original. / Before you blur anything, check the contact shadow under the feet. / We’ll soften the far edge later. Before you blur anything 管着后半句该先做什么。later 把柔边放到最后。contact shadow 是接触阴影，/ˈkɒntækt/。',
 dictate:({fill})=>`<p>按录音填两个关键处。</p>${fill('first','the contact shadow','模糊之前先检查什么？三个词','check … under the feet')}${fill('later','later','远侧边缘什么时候柔化？只写时间词','We’ll … later')}${fold('核对','<p>the contact shadow / later。Before you blur… 先检查接触阴影；later 把柔边留到以后，和原文的 yet、for now 是一回事。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>另一段口令，屏幕是黑的</h2><p>这次只看不到画面。听到什么，就在心里排出先后。</p>${hear('Open the Layer menu. Hide the original. Work on the copy. If the shadow looks too hard, soften it a little.', '听口令')}${pick('order','哪个顺序对得上？',['隐藏原层 → 在副本上做 → 太硬才柔化一点','柔化一点 → 隐藏原层 → 打开图层菜单','在副本上做 → 打开图层菜单 → 隐藏原层'],'先 Open the Layer menu，再 Hide the original，然后才 Work on the copy；if 那句是条件，不是第一步。')}
 <p>同学说屏幕共享断了。用三句短指令告诉他接着做什么，每句只说一个动作。</p>${mic()}${note('relay','三句短指令。')}${fold('核对','<p>Work on the copy. Darken the area under the feet. Leave the edges alone for now. 每句一个动词开头，把“先别碰边缘”留在最后提醒。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">说明页上有几个词被擦花了。德牧请你按音补全。</p>
 <p>“图层”，五个字母。</p>${hear('layer','听第一个词')}${fill('layer','layer','写出单词：____（图层）','l-a-y-e-r')}
 <p>“一旦”，四个字母。</p>${fill('once','once','写出单词：____（一旦）','o-n-c-e')}
 <p>“使变软”，soft 后面加两个字母，t 不发音。</p>${hear('soften','听动词')}${fill('soften','soften','写出动词：____（使变软）','soft 加 en')}
 ${pick('yet','哪一句是“先别管边缘”？',["Don't worry about the edges yet.","Don't worry about the edges already.","Don't worry about the edges once."],'yet 和 for now 表示暂时放一放；already 是“已经”，once 是“一旦”。')}
 ${pick('overdo','“这一步很容易做过头”，哪一句对？',['It is easy to overdo this step.','It is easy to do over this step.','It is easy to overdo it this step.'],'overdo 是一个词，意思是做得过分；this step 作宾语时不要再加 it。')}`,
 talk:({model,mic})=>`<h2>把一步拆成动作、对象、程度</h2>${model("Leave the edges alone for now. We'll come back to them.",'边缘暂时别动，一会儿再回来处理。')}${model('Once the feet look firmly planted, soften the outside edge of the shadow.', '等脚踩实了，再把阴影外缘柔化。')}
 <p>把两行藏起来。从空白文件开始，用四五句话把修阴影讲一遍：先做什么，什么先别管，什么条件下才做下一步，哪一步容易过头。录下来，再让同伴照做一次。</p>${mic()}
 <p>讲每个步骤时把“目的”带上一小句：…, so the figure looks grounded. 对方才知道为什么不能先柔边。</p>`,
 follow:({hear,note,mic})=>fold('同伴照做以后，阴影还是飘的',`${hear('My shadow is still floating. What did I miss?','听同伴问')}<p>先别让他重做全部。问清他是在哪一步开始不一样的。</p>${mic()}${note('where','问一句 + 给一个检查点。')}${fold('核对','<p>Did you paint a contact shadow under each foot first? If the feet aren’t planted, softening the edge will only make it float more. 先指出最可能漏掉的前提，再解释为什么后面几步救不回来。</p>')}`),
 write:()=>`<h2>写一份简短操作指南</h2><p>把“前提、步骤、预期结果”分开写：做之前人物脚下必须有什么；按顺序三步该做什么；做完应该看到什么。每部分两三句，别把注意事项混进步骤里。</p>`,placeholder:'Before you start: …\nSteps: 1 … 2 … 3 …\nYou should see …',
 edit:({card})=>`<blockquote lang="en">Before you start: the figure needs a contact shadow under each foot.<br>Steps: 1 Copy the Light layer and hide the original. 2 Paint a broad shadow on Ground. 3 Darken the area directly under the feet.<br>You should see the figure standing firmly. Then, and only then, soften the outer edge.</blockquote>`+card('Before you start, make sure the figure has a contact shadow under each foot. Then copy the Light layer and paint a broad shadow on Ground. You should see the figure standing firmly before you soften the outer edge.','开始之前，确认人物脚下有接触阴影。然后复制 Light 图层，在 Ground 上铺一大片阴影。看到人物稳稳站住之后，再柔化外缘。','Before you start 给前提；Steps 用祈使句；You should see 说预期结果。before you soften 把顺序锁住。'),
 translate:()=>`<p>“先别动边缘。等人物站稳了，再把外侧的阴影柔化”：<b>Leave the edges alone for now. Once the figure looks grounded, soften the outer edge of the shadow.</b> 用 once 把先后定住。</p><p><s>Don’t touch the edge now. After the figure is stand, soften the shadow outside.</s> stand 是动词，被动态要用 stood 或直接用 look grounded；“外侧的阴影”是 the outer edge of the shadow，不是 outside。</p>`,
 extra:({extension})=>extension('在开始柔化阴影边缘之前，请先确认人物脚下已经有一块足够深的接触阴影；否则，后面几步只会让悬浮感更明显。','<p>Before you start softening the edge of the shadow, make sure there is a dark enough contact shadow under the figure’s feet; otherwise, the next few steps will only make it look more like it is floating.</p><p>“足够深”用 dark enough，enough 跟在形容词后；“否则”用 otherwise；“悬浮感更明显”可以写成 make it look more like it is floating，保持 look + 形容词。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一个工具：台灯和墙面</h2><p>同一间工作室，这回不是图层，而是一盏灯和一面墙。听口令。</p>${hear('Turn on the lamp first. Move the light to the left until the wall gets brighter. Leave the camera alone. When the wall is white enough, take a photo.', '听新口令')}
 ${pick('first','第一步做什么？',['开灯','把灯往左移','拍照'],'Turn on the lamp first 把开灯放在最前；移动和拍照都在后面。')}
 ${fill('until','until the wall gets brighter','灯往左移到什么时候？写四个词','Move … until …')}
 <p>把这段话转给没听过的同伴，再指出一个疑点：如果墙一直不够白，该先动灯还是先动相机？说明你的理由。</p>${mic()}${note('doubt','转述三句 + 一个疑点。')}${fold('核对','<p>Turn on the lamp first, then move it to the left until the wall gets brighter. Leave the camera alone. If the wall never gets white enough, move the light closer — the camera is not the problem. 转述保留 first、until、When…；疑点要给出理由。</p>')}`,
 tomorrow:({fill})=>`<p>“先别管它”：Don’t worry about it ____。</p>${fill('next','yet','只写一个词','表示“暂时”')}${fold('核对','<p>yet。yet 放在句尾，常和 not / don’t 一起表示“还没、暂时先别”；for now 也可以。</p>')}`
};

readerChapters['B1-02']={
 open:()=>`<p class="leadline">展厅的长椅上，浅色长毛三花猫讲起昨天的事：它抱着借来的投影仪穿过半座城，赶到礼堂时，门已经关了。</p><p>正要打电话，里面却传来它自己的声音。它顿了顿，又补了一句“是我前一天晚上录的”。</p><p>读完后，按发生的先后顺序，把这件事重新排一遍。</p>`,
 read:({hear,pick})=>`<p><i>By the time I reached the hall, the doors had closed.</i> 到礼堂是后来的事，关门在它之前——更早的事用 had + 过去分词。<i>I was about to call the organiser when I heard my own voice.</i> be about to…when… 把镜头停在“正要”的一刻，意外从 when 后面进来。</p>
 <p>${hear('I’d spent the whole morning carrying a borrowed projector','听更早发生的事')}　${hear('I was about to call the organiser','听“正要”')}</p>
 <h2>两段回忆，分清楚“当时知道”和“后来才知道”</h2><blockquote lang="en">At 9:40 I reached the hall. The doors were closed. I thought the show had been cancelled.<br>Later, the organiser told me it had started at 9:30. My recording was the first thing they played.</blockquote>
 ${pick('knew','9:40 站在门口时，叙述者能确定什么？',['门关着，以为取消了','里面在放自己的录音','开场时间是九点半'],'当时只看到门关着，取消只是 his thought。“九点半开场”和“放录音”都是后来组织者告诉它的。')}
 <p><i>On it, I was counting to ten.</i> 的 on it 指 test recording。<i>I’d sent the night before.</i> 用过去完成时说“更早寄出的”。</p>
 ${fold('过去完成时先交代“更早”','<p>had + 过去分词，用来把一件比主线更早的事放到背景里：By the time I reached the hall, the doors had closed. 主线用一般过去时（reached, heard），背景才用 had closed / had sent。别整篇都用 had，读者会找不到主线。</p>')}
 ${fold('used to 和 was about to','<p>used to + 原形说过去的习惯或状态，现在不再如此：She used to live there。was about to + 原形说“正要、差一点就要”，常和 when 搭配。两者都带过去，但一个是“从前常”，一个是“那一刻正要做”。</p>')}`,
 intro:'录音里是一段倒叙。讲的人先说了结果，又回头补背景。听的时候把“后来发生”和“更早发生”分成两列记。',
 voice:'学员 · 三句。先说到场，再说已经关了，最后说正要做什么时出了意外。',
 zh:'等我赶到礼堂，门已经关了。我整个上午都在搬投影仪。我正要给组织者打电话，这时听见了自己的声音。',
 sound:'By the time I reached the hall, the doors had closed. / I’d spent the whole morning carrying a borrowed projector. / I was about to call the organiser when I heard my own voice. had closed 是截到“到场”之前就已经关。I’d spent 是 I had spent。about to 两个词连读像 /əˈbaʊtə/。',
 dictate:({fill})=>`<p>按时间先后填。</p>${fill('closed','had closed','到礼堂时，门已经怎样了？写两个词','the doors …')}${fill('about','about to call','他正要做什么？写三个词','was … the organiser')}${fold('核对','<p>had closed / about to call。前者比 reached 更早；后者是当时正要做、还没做的事。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>倒叙重排</h2><p>另一段录音也是先讲结果再回头。先把实际顺序排出来。</p>${hear("When I got to the gallery, the talk had finished. I'd left my notes at home, so I ran back. By the time I returned, everyone had gone.", '听这段经历')}${pick('order','实际发生的顺序是？',['把笔记落在家 → 回画廊时讲座已结束 → 跑回去取 → 再回来人都走了','到画廊 → 讲座刚开始 → 跑回家 → 大家还在','讲座结束 → 到画廊 → 大家走了 → 回家取笔记'],'When I got there 时 talk had finished 更早；left notes 又在 ran back 之前；returned 时 everyone had gone。')}
 <p>把这件事用三句话讲给同伴，按真实顺序讲，别照搬倒叙。录完再听一遍：每一处“更早”都用对 had 了吗？</p>${mic()}${note('retell','三句，按先后顺序。')}${fold('核对','<p>First I left my notes at home. When I got to the gallery, the talk had already finished. I ran back to get the notes, but by the time I returned, everyone had gone. 用 First、When、by the time 把时间线排开。</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">三花猫在整理回忆稿，几个过去式请你核对。</p>
 <p>hear 的过去式：</p>${fill('heard','heard','写出过去式：hear → ____','h-e-a-r-d')}
 <p>spend 的过去式：</p>${fill('spent','spent','写出过去式：spend → ____','sp-e-n-t')}
 <p>“组织者”，英式拼写以 -iser 结尾：</p>${fill('organiser','organiser','写出单词：____（组织者）','organise + r')}
 ${pick('past','哪一句写出了“我到的时候门已经关了”？',['By the time I reached the hall, the doors had closed.','By the time I reached the hall, the doors closed already.','By the time I reached the hall, the doors have closed.'],'关在到之前，用过去完成时 had closed；already 不能替代 had。')}
 ${pick('used','哪一句是“这里以前是家旅馆”？',['It used to be a hotel.','It used to being a hotel.','It is used to be a hotel.'],'used to + 原形 be，说的是过去的状况；used to being 是“习惯于”。')}`,
 talk:({model,mic})=>`<h2>三十秒版和两分钟版</h2>${model('By the time I got there, the doors had closed.', '等我赶到那儿，门已经关了。')}${model('I was about to call the organiser when I heard my own voice coming from inside.', '我正要给组织者打电话，这时听见里面传来自己的声音。')}
 <p>把两行藏起来。先用三句话讲一个“出乎意料”的经历——最意外的一刻开口，再补必需的背景；然后用更慢的语速，把同一件事加上时间、地点、后来才知道的信息，讲成两分钟版。两遍都录下来。</p>${mic()}
 <p>讲到“后来才知道”的信息时，加一句 I only found out later that…，听的人就知道这是回补，不是当时就知道的。</p>`,
 follow:({hear,note,mic})=>fold('对方听到一半插了进来',`${hear('Wait, whose projector was it?','听对方追问')}<p>回答完是谁的，别从头再讲。把话接回刚才的位置：你已经讲到“正要打电话”。</p>${mic()}${note('back','一句回答 + 一句回到原处。')}${fold('核对','<p>It was borrowed from the studio. So, where was I? I was about to call the organiser when I heard my voice. 答完用 where was I 或 as I was saying 把线接回被打断的那一步。</p>')}`),
 write:()=>`<h2>从最意外的一刻写起</h2><p>写一段 80 词左右的小经历。第一句就写最意外的那一下，再回头补两到三句背景，最后交代结果。至少用一次过去完成时，标出两个时间信号词（by the time, when, later）。</p>`,placeholder:'… when …\nBy the time …, … had …\nLater, …',
 edit:({card})=>`<blockquote lang="en">I was about to call the organiser when I heard my own voice from inside the hall. By the time I had reached the building, the doors had closed. I had spent the morning carrying a borrowed projector. Later, the organiser told me they had played my test recording first.</blockquote>`+card('I was about to call the organiser when I heard my own voice from inside the hall. By the time I reached the building, the doors had closed; I had spent the whole morning carrying a borrowed projector across town. Later, the organiser told me they had played my test recording first.','我正要给组织者打电话，忽然听见礼堂里传来自己的声音。等我赶到那栋楼时，门已经关了；我整个上午都在把借来的投影仪运过城。后来组织者告诉我，他们最先放的就是我的试音。','最意外的一刻放开头；had closed、had spent 都是比主线更早的事；Later 标出事后才知道。'),
 translate:()=>`<p>“我正准备离开，这时听到有人喊我的名字”：<b>I was about to leave when I heard someone call my name.</b> when 后面接突然发生的过去时，hear sb do sth 用原形 call。</p><p><s>I was about to leaving when I heard someone to call my name.</s> about to 后面跟原形 leave；hear 后面用原形 call，不加 to。</p>`,
 extra:({extension})=>extension('等我赶到礼堂时，演出已经开始了；后来我才知道，他们最先播放的正是我前一天晚上寄来的试音。','<p>By the time I reached the hall, the show had already started. Only later did I find out that the first thing they had played was the test recording I had sent the night before.</p><p>“后来才知道”用 only later did I find out，否定式 only later 放句首要倒装；“正是……的”可以用 the first thing … was …；“前一晚寄来的”用 had sent 或 sent 作定语。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换成一次失误</h2><p>另一个人的意外更简单：一封信，一个错误的地址。</p>${hear("I had already posted the letter when I saw the address was wrong. I ran to the post office, but the last collection had gone.", '听这段失误')}
 ${pick('earlier','哪一件事发生在最前面？',['把信投进了邮筒','发现地址写错了','跑到邮局'],'had already posted 放在 when I saw 前面：投信在先，发现写错在后；last collection had gone 又是到邮局之前的事。')}
 ${fill('result','the last collection had gone','到邮局后发现什么？写四个词','the last …')}
 <p>用三句话把这件事讲给同伴听：先讲最意外的一刻，再补更早的事，最后结果。让别人听完能说出原因、转折和结果。</p>${mic()}${note('slip','三句。')}${fold('核对','<p>I had already posted the letter when I saw the address was wrong. I ran to the post office at once, but the last collection had gone. In the end, I had to wait until the next morning. 原因、转折（but）、结果（so / in the end）三样都在。</p>')}`,
 tomorrow:({fill})=>`<p>“等我到那儿，门已经关了”：By the time I got there, the doors ____ ____.</p>${fill('next','had closed','填两个词','更早发生的事')}${fold('核对','<p>had closed。关门比到那儿早，用过去完成时；别写 have closed 或 closed already。</p>')}`
};
