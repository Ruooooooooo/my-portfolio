"use strict";
readerChapters['A1-07']={
 open:()=>`<p class="leadline">你站在街口，手机没电了，手里只剩一张画得歪歪扭扭的地图。长毛德牧在站台边看报，抬眼看你来回走了两趟。</p><p>它伸出爪子，在空中点了四个地方：银行、第二个红绿灯、左边、花店旁边。你照着走到一半，才发现“左”和“右”用反了。</p><p>读完后，替自己画出它真正指的路线。</p>`,
 read:({hear,pick})=>`<p><i>Go straight past the bank.</i> 先直走，<b>经过</b>银行。到哪儿转弯由 at 管：<i>Turn left at the second light.</i> 序数词 second 说的是第二个，不是两个。</p>
 <p>${hear('Go straight past the bank.','听第一步')}　${hear('Turn left at the second light.','听第二步')}</p>
 <h2>楼层索引</h2><blockquote lang="en">1F　Exit　·　Information　·　Lockers<br>2F　Café　·　Restrooms (behind the lift)<br>3F　Meeting Room A　·　Meeting Room B (between the stairs and the lift)</blockquote>
 ${pick('floor','你在二楼，想找洗手间，索引让你去哪儿？',['二楼，电梯后面','二楼，电梯对面','三楼，楼梯和电梯之间'],'behind the lift 是电梯后面；across from 才是在对面；between the stairs and the lift 说的是三楼的两间会议室。')}
 <p><i>It’s on your right, next to a flower shop.</i> 转弯时说的 left、right 是你转的方向；on your right 说的是转过去以后，目的地在身体的哪一侧。两句话不是同一个意思，别混着用。</p>
 ${fold('turn left 和 on your left','<p>Turn left 是动作：往左拐。It’s on your left 是位置：目标在你左手边。已经左转了，目的地还会在你右边——比如左转后往回看的那一侧。听路时先记动作，再记位置。</p>')}
 ${fold('across from、next to、between','<p>across from 是隔着路或在对面：The bank is across from the park. next to 是并排挨着。between 是夹在两者之间，常跟 and：between the café and the post office。past 是走过，不是走到对面。</p>')}`,
 intro:'站台广播里夹着一段慢速指路。它一步一句，句子短，介词多。第一遍先抓住几个地标，别急着背整句。',
 voice:'站务员 · 三句。先走过，再右转，最后说目的地在哪一侧。',
 zh:'走过咖啡馆。在银行那儿右转。博物馆在左手边。',
 sound:'Walk past the café. / Turn right at the bank. / The museum is on the left. past 的 t 和后面的辅音挨得近。at the bank 的 at 弱读成 /ət/，它说明在哪转弯，不是让你走进银行。on the left 是目的地的位置。',
 dictate:({fill})=>`<p>在地图旁记下两件事。</p>${fill('turn','at the bank','在哪里转弯？写两个词加一个介词','at 后面跟地标')}${fill('side','left','博物馆在路的哪一侧？只写方向词','on the …')}`,
 listen:({hear,pick,note,mic})=>`<h2>四步路的最后一句</h2><p>有位旅客只听见最后半句。把整条路再听一遍，每一步在纸上画一小段线。</p>${hear('Go out of the station. Turn left and walk past the post office. Cross the road at the lights. The library is on your right.','听四步')}${pick('last','图书馆最后落在哪儿？',['路的右手边','邮局对面','红绿灯左侧'],'最后一句是 The library is on your right。十字路口只是过马路的地点，邮局是路过的地标。')}
 <p>把整条路线讲给还站在入口的人听。讲到转弯的地方停一下，确认他走到哪儿了。</p>${mic()}${note('route','四步，按顺序写。')}${fold('核对','<p>Go out of the station, turn left and walk past the post office. Cross the road at the lights. The library is on your right. 四步之间用 and 接，或者干脆拆成四句。少一步，听的人就会在错的街角停住。</p>')}`,
 spell:({fill,pick})=>`<p class="leadline">手绘地图上几个方向词印糊了。德牧让你把它们重新描一遍。</p>
 <p>“笔直地走”，中间是两个元音，尾巴上的 gh 不发音。</p>${fill('straight','straight','写出完整的词：str__ght（直走）','缺的是两个元音字母，以 t 收尾')}
 <p>“左边”，四个字母。</p>${fill('left','left','写出完整的词：l__t（左边）','中间两个字母，f 在里面')}
 <p>“在……对面”，结尾两个 s。</p>${fill('across','across','写出完整的词：acr___（在……对面）','两个 s')}
 <p>“在……之间”，结尾是 een。</p>${fill('between','between','写出完整的词：bet____（在……之间）','结尾三个字母是 een')}
 ${pick('at','哪一句是在说“在银行那儿转弯”？',['Turn right at the bank.','Turn right in the bank.','Turn right on the bank.'],'at 后接转弯的地标点。in the bank 会听成走进银行里面；on the bank 像是在说河岸上。')}
 ${pick('opp','书店在邮局对面。哪一句对？',['The bookshop is across from the post office.','The bookshop is across the post office.','The bookshop is between the post office.'],'across from 表示在对面；between 要两样东西才夹得住。')}`,
 talk:({model,mic})=>`<h2>一步一步指给人听</h2>${model('Go straight past the bank.','直走，经过银行。')}${model('Turn left at the second light.','在第二个红绿灯左转。')}
 <p>把两行藏起来，站在你现在的位置，把从门口到桌子那头的路说成三四步：一直走，经过什么，在哪儿转弯，最后在哪一侧。</p>${mic()}
 <p>每说完一步，等一拍，让对方画完这一段再往下说。别一口气把四步念完。</p>`,
 follow:({hear,note,mic})=>fold('同伴走到银行门口，停下来回头',`${hear('At the bank or after it?','听他确认')}<p>他问的是在银行这儿转弯，还是过了银行再转。德牧的说法是 at the bank。</p>${mic()}${note('when','回答他，再把下一步补上。')}${fold('核对','<p>At the bank. Turn left when you get there. 或者更直白：Turn left just at the bank, not after it. 用 when you get there 把动作和地点绑在一起，对方就不会走过站。</p>')}`),
 write:()=>`<h2>写两条路标</h2><p>工作室搬到了新楼层。给来访的人写两条贴在电梯口的指示：第一条说明直走经过什么，第二条说明在哪儿左转或右转、目的地在哪一侧。用祈使句开头，left 和 right 各出现一次。</p>`,placeholder:'Go straight …\nTurn … at … It’s on your …',
 edit:({card})=>`<blockquote lang="en">Go straight past the lifts.<br>Turn right at the café. The studio is next to the stairs.</blockquote>`+card('Go straight past the lifts and turn right at the café. The studio is next to the stairs, on your left.','直走经过电梯，在咖啡店右转。工作室挨着楼梯，在左手边。','祈使句直接用动词开头，不需要主语。地点说明里 next to 和 on your left 可以同时用，一个说挨着谁，一个说在身体的哪一侧。'),
 translate:()=>`<p>两个动作接起来，中间用 and：<b>Go past the bookshop and turn left at the post office.</b> “走过”用 go past，不用 go across；在邮局转弯用 at。</p><p><s>Go across the bookshop, turn left in the post office.</s> across 是横穿到对面，书铺走成了一条马路；in 又把转弯放进了邮局里面。想更客气，句首加 Excuse me，句尾加 please。</p>`,
 extra:({extension})=>extension('因为主楼正门正在维修，访客需要从侧门进入，绕过花坛后到前台登记。','<p>Because the main entrance is under repair, visitors need to use the side door, walk around the flower bed and sign in at the reception desk.</p><p>“正在维修”用 under repair 或 is being repaired 都行；“绕过花坛”是 walk around，不是 walk past（走过）。三个动作共用 need to，后面的 use、walk、sign 都保持原形。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换一个起点</h2><p>这次从图书馆出发。听一条新的指路，看地图是不是还认得。</p>${hear('Start at the library. Go across the square and turn right at the clock. The bank is between the café and the post office.','听新路线')}
 ${pick('bank','银行在哪儿？',['在咖啡店和邮局之间','在钟楼对面','在图书馆旁边'],'最后一句 The bank is between the café and the post office 才给出它的位置。广场和钟楼是路上的地标。')}
 ${fill('start','Start at the library','第一步从哪儿出发？写三个词','第一条里藏着起点')}
 <p>把这条路线说给站在图书馆门口的人听。讲到广场和钟楼时停一下，再告诉对方银行夹在哪两间店中间。</p>${mic()}${note('route2','四步。')}${fold('核对','<p>Start at the library. Go across the square and turn right at the clock. The bank is between the café and the post office. 起点换了，后面的地标也全换了，别把上一条路线的银行、花店带进来。</p>')}`,
 tomorrow:({fill})=>`<p>补全这句指路。</p><p lang="en">____ past the bank, then turn left.</p>${fill('next','Go','只填句首的动词','动词原形；写 Walk 也可以','Walk')}${fold('核对','<p>Go / Walk。祈使句用动词原形开头，后面直接接 past the bank，不加 to 或 the。</p>')}`
};

readerChapters['A1-08']={
 open:()=>`<p class="leadline">工作室里，长毛德牧正盯着一块屏幕。屏幕里一只猫趴在台面上，光只照着墙。</p><p>它一手推灯，一手按鼠标，嘴里不停报着自己正在做的事。你被叫来帮忙盯着：它每说一句，你就得在屏幕上看出来是不是真的发生了。</p><p>读完后，说说灯最后落在了哪儿，又是什么先走掉了。</p>`,
 read:({hear,pick})=>`<p><i>I’m moving the light.</i> 说的是此刻正在发生的事：先选 am、is、are，再加动词的 ing 形式。move 末尾的 e 先去掉。<i>It’s getting darker.</i> 是“正在变暗”，get 加形容词写变化。</p>
 <p>${hear('The light is on the cat now.','听灯在哪儿')}　${hear('The cat is leaving.','听谁要走')}</p>
 <h2>软件里那几行动词</h2><blockquote lang="en">Open…　·　Save　·　Close<br>Copy　·　Paste　·　Delete<br>Zoom in　·　Zoom out</blockquote>
 ${pick('menu','哪一条是让你按住某个东西、拖到别处再松手？',['Drag the layer to the right.','Click the layer once.','Drop the file here.'],'drag 是按住拖着走；click 只点一下；drop 是松手放下。菜单里的 Open 是打开，Close 是关闭。')}
 <p>菜单里的动词都以原形开头，是祈使句。说正在做，就把同一个动词换成 be + ing：Move the light. → I’m moving the light.</p>
 ${fold('am、is、are 跟谁','<p>I am, he / she / it is, you / we / they are。口语常缩写：I’m, it’s, they’re。别写 I moving the light——进行时少了 be 只剩半句。</p>')}
 ${fold('ing 什么时候去 e、什么时候双写','<p>以不发音的 e 结尾，去 e 加 ing：move → moving, make → making, write → writing。重读闭音节只多一个元音、一个辅音结尾的，双写最后那个辅音：run → running, sit → sitting, drag → dragging。play, open 直接加 ing。</p>')}`,
 intro:'录音里是德牧边操作边说的话。先听清它说“在动什么”，再分辨哪一个动作被 not 否掉了。',
 voice:'工作室的德牧 · 两句，第一句先排除一个东西。',
 zh:'我没有在动相机。我在把灯移得离墙更近。',
 sound:'I’m not moving the camera. / I’m moving the light closer to the wall. I’m not 连在一起，not 常常只留很轻的 /n/。closer to 里的 to 弱读成 /tə/。第一句被否掉的是 camera，第二句才是正在做的事。',
 dictate:({fill})=>`<p>它现在到底在动什么？</p>${fill('what','the light','只写正在移动的东西，两个词','not 后面那个被否掉了')}${fold('核对','<p>the light。第一句 moving the camera 前面有 not，被排除了；第二句 moving the light 才是正在发生的动作。</p>')}`,
 listen:({hear,pick,note,mic})=>`<h2>屏幕操作的四步</h2><p>德牧打开了另一段演示录音。这一遍屏幕是黑的，只靠耳朵听它做了什么。</p>${hear('Now click the blue box. Drag it to the right. Good. Drop it there.','听操作口令')}${pick('ops','第二步是做什么？',['把蓝色方块拖到右边','用鼠标点一下蓝色方块','把方块放下'],'第一步 click 是点，第二步 drag 是按住拖到右边，第三步 drop 才是松手放下。')}
 <p>你来当那个操作的人。照着刚才的顺序，一步一步说出你正在做什么，每两步停一下，等同伴跟上。</p>${mic()}${note('doing','I’m clicking … / I’m dragging … / I’m dropping …')}${fold('核对','<p>I’m clicking the blue box. I’m dragging it to the right. I’m dropping it there. 动词后加 ing，别漏了前面的 am。说给同伴听时，每一步说完就问一句 Ready?</p>')}`,
 spell:({hear,fill,pick})=>`<p class="leadline">德牧要写一份操作说明，几处 ing 拼不准，请你照着音写下来。</p>
 <p>move 去 e 加 ing。</p>${fill('moving','moving','写出 -ing 形式：move → ____','去掉 e 再加 ing')}
 <p>run 要双写。</p>${fill('running','running','写出 -ing 形式：run → ____','双写 n 再加 ing')}
 <p>write 也要先去 e。</p>${fill('writing','writing','写出 -ing 形式：write → ____','不发音的 e 不出现')}
 ${pick('drag','哪一句写对了？',['She is dragging the box.','She is draging the box.','She dragging the box.'],'drag 是重读闭音节，双写 g 再加 ing；进行时前面不能少了 is。')}
 <p>“用鼠标点一下”，五个字母，结尾是 ck。</p>${fill('click','click','写出动词：____（点一下）','以 ck 收尾')}
 <p>“松手放下”，四个字母，末尾的辅音要双写才加 ing。</p>${fill('drop','drop','写出动词原形：____（放下）','d-r-o-p，四个字母')}`,
 talk:({model,hear,mic})=>`<h2>边做边说</h2>${model("I'm moving the light.",'我在移灯。')}${model("It's getting darker.",'越来越暗了。')}
 <p>把这两行藏起来。手里随便拿一样东西，做三个小动作：拿起、放下、推到一边。每做一个，用 I’m … 说一句。录完回听，查 be 有没有漏，ing 有没有拼对。</p>${mic()}
 <p>${hear('Can you see it?','对方问')} 回答 Yes, I can. 或 Not yet. 再把你正在做的那句补一遍。</p>`,
 follow:({hear,note,mic})=>fold('同伴在屏幕那头喊停',`${hear('Stop there. What are you doing now?','听他喊停')}<p>你正把蓝色方块往左边挪。停下来，告诉他你刚才在做什么、现在停在哪一步。</p>${mic()}${note('stopped','一句回答。')}${fold('核对','<p>I’m moving the blue box to the left. 或 I’m putting it on the left side. 被叫停时仍可用进行时说刚才正在做的那一下；别只答 Stop，他问的是你在做什么。</p>')}`),
 write:()=>`<h2>给三张截图配说明</h2><p>德牧要交一份过程记录，三张截图各配一句现在进行时。①光标停在一个文件上，文件刚打开。②画面里出现第一张照片。③你把窗口拖到屏幕左边。每句一个动作，别加时间词。</p>`,placeholder:'1　I’m …\n2　I’m …\n3　I’m …',
 edit:({card})=>`<blockquote lang="en">1　I’m opening the file.<br>2　I’m looking at the first picture.<br>3　I’m moving the window to the left.</blockquote>`+card('In the first picture, I’m opening the file. In the second, I’m looking at the first picture. In the third, I’m moving the window to the left.','第一张里我正在打开文件；第二张里我在看第一幅照片；第三张里我在把窗口移到左边。','to the left 表示方向；on the left 表示已经在左边。moving the window to the left 是把它挪过去，不是 it is on the left。'),
 translate:()=>`<p>“正在转动”用现在进行时：<b>I’m turning the camera.</b> turn 直接加 ing，不用双写。“你能看见门吗”是 <b>Can you see the door?</b>，can 后面跟动词原形。</p><p><s>I turning the camera. Can you see the door?</s> 前一句漏了 am；后一句语法没错，但若要强调“现在看得见吗”，说 Can you see the door now? 更贴切。别写 I’m turn the camera。</p>`,
 extra:({extension})=>extension('为了让猫在镜头里待得久一点，德牧把灯慢慢移近墙面，又把相机的光圈调小了一档。','<p>To keep the cat in the frame a little longer, the shepherd slowly moved the light closer to the wall and turned the camera’s aperture down by one stop.</p><p>“为了让……待得久一点”用 To keep… 不定式表目的。slowly moved 描述完成的动作；若还在做，就用 is moving。“调小一档”是 turned … down by one stop，by 表示幅度。</p>'),
 apply:({hear,pick,fill,mic,note})=>`<h2>换成整理桌面</h2><p>拍摄结束，桌上摊着一堆东西。德牧一边收，一边报出动作。</p>${hear("I'm putting the blue cup on the left. Now I'm moving the books under the desk.",'听整理口令')}
 ${pick('cup','蓝色杯子被放到哪儿？',['左边','桌子底下','书上'],'putting the blue cup on the left 说的是杯子；桌子底下是后来那些书去的地方。')}
 ${fill('books','under the desk','书被移到了哪儿？写两个词加一个介词','不是桌上')}
 <p>轮到你收：先说一样东西正在被移到哪儿，再说第二样。让同伴听完以后，在三样东西里只动你说的那一件。</p>${mic()}${note('tidy','两句。')}${fold('核对','<p>I’m putting the red pen in the box. I’m moving the notebooks next to the lamp. 移动的对象放在动词后面，位置放在最后。in、on、under、next to 别丢。</p>')}`,
 tomorrow:({fill})=>`<p>把“我在移灯”写成现在进行时。</p>${fill('next',"I'm moving the light.",'写完整句子','be + 动词 ing')}${fold('核对','<p>I’m moving the light. 或 I am moving the light. 不能少了 am；move 去 e 才有 moving。</p>')}`
};
