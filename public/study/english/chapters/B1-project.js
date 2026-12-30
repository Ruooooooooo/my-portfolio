"use strict";
readerProjects['B1']=l=>{
 const key=k=>'project-B1-'+k;
 const hear=(line,label='听一遍',rate=1)=>soundBtn(line,label,rate);
 const pick=(k,prompt,opts,why)=>quiz(key(k),prompt,opts,why);
 const fill=(k,answer,label,hint,alts='')=>writeCheck(key(k),label,answer,false,hint,alts);
 const mic=()=>btn(icon('mic',18)+'录音与回听','record-free');
 const note=(k,label,rows=3)=>noteArea(k,label,rows);
 const model=(line,zh)=>'<div class="actions">'+readLink(line)+btn('跟读','shadow','',attrs({line}))+pin(line,zh,3)+'</div>';
 return '<div class="page textpage">'+backTitle('B1 课表','book/B1')+sectionHead('B1','阶段作品 · 借来的器材出了故障','看懂教程、问清同伴、处理变动，再把你们的成果讲给社团听。',vignette(3))+
 `<article class="prose"><p>周五晚上社团要放一场小展映。你们借来一台投影仪，试到一半，它突然不亮了。同伴说他按教程弄过，可还是没反应。</p><p>这一页不教新东西。你要把四件事做完：听懂教程的主要步骤，问出同伴卡在哪一步，处理一个临时变动，最后向社团做一次短展示并接住提问。</p><p><b>这一页会留下三样东西：</b>一份操作指南、一篇有修改痕迹的短文、一次短展示的录音与问答。写完按「存入积累本」，归到「长期作品」；录音按「保存录音」，归到「原稿与录音」。</p></article>
 <h2>一 · 先听懂教程的主要步骤</h2><p>器材盒里有一张语音版说明。听三遍以内，把步骤记下来。</p>
 ${hear('First, switch the projector off and wait a minute. Then hold the reset button for five seconds. When the light turns green, let go.', '听重启说明')}
 ${pick('step1','第一步做什么？',['关掉投影仪，等一分钟','按住重置键五秒','看指示灯变绿'],'First 后面是关机等待；Then 才是按住重置键；When the light turns green 才是松手。')}
 ${fill('then','hold the reset button for five seconds','第二步做什么？写六个词','Then 后面')}
 ${fold('核对','<p>First, switch the projector off and wait a minute. Then hold the reset button for five seconds. When the light turns green, let go. 三个信号词把先后排好：First → Then → When …，每步一个动作。</p>')}
 <h2>二 · 问出同伴卡在哪一步</h2><p>同伴试了一遍，还是没亮。他说自己也说不清哪里错了。</p>
 ${hear("Mine still doesn't start. I think I skipped a step — which one?", '听同伴说')}
 ${pick('ask','哪一句最能问出他卡在哪儿？',['Which step did you get to before it stopped working?','Did you follow the tutorial?','Maybe it’s broken.'],'问“做到哪一步为止”能定位；问“你看教程了吗”像在责怪；说可能坏了又太早下结论。')}
 ${mic()}${note(key('ask'),'问一句定位 + 一句下一步。')}
 ${fold('定位问题时的说法','<p>Which step did you get to? / What happens when you hold the button? / Does the light turn green at all? 一次问一个变量，别一口气问三句，对方会漏答。</p>')}
 <h2>三 · 处理一个临时变动</h2><p>器材好不容易好起来，群里又来了两条消息。</p>
 <blockquote lang="en">MESSAGE 1　The tripod is broken, so we’ll use the small stand. The show starts at 7:00, but the room only opens at 6:30.<br>MESSAGE 2　Update: the show has been moved to 8:00. The room will still open at 6:30.</blockquote>
 ${pick('change','第二条消息改变了哪一件事？',['开场时间改到 8:00，开门时间不变','开门时间改到 8:00','三脚架修好了'],'has been moved to 8:00 改的是开场；will still open at 6:30 说明开门时间保留；三脚架只能用小支架代替。')}
 ${fill('fixed','6:30','房间几点开门？只写时间','still open at …')}
 ${hear('Actually, the show has been moved to eight. The room will still open at half past six.', '听第二条更新')}
 <p>把两条变动合成两句话，录给社团成员听：什么变了、什么没变、你们换成了什么。</p>${mic()}${note(key('update'),'两句。')}
 <h2>四 · 写一份操作指南</h2><p>把第一部分的步骤整理成英文操作指南，另加一句“如果还不行怎么办”。</p>
 ${noteArea(key('guide'),'First, … / Then, … / When …, … / If it still doesn’t work, …',4)}
 ${fold('指南样张','<blockquote lang="en">First, switch the projector off and wait a minute.<br>Then hold the reset button for five seconds.<br>When the light turns green, let go.<br>If it still doesn’t work, check the cable at the back first.</blockquote>')}
 <h2>五 · 一篇有修改痕迹的短文</h2><p>写一段 80 词左右的短文，讲这次故障和你们怎么解决的。先写初稿，再按下面的检查改一版：两版都留在页面上。</p>
 ${noteArea(key('draft1'),'初稿：…',4)}
 ${fold('修改时只查四件事','<p>① 时间顺序（First / Then / When / In the end）；② 被动是否用对（was broken, has been moved）；③ 有没有一句结论（In the end, we …）；④ 有没有下一步（Next time, we’ll …）。</p>')}
 ${noteArea(key('draft2'),'二稿：…',4)}
 <h2>六 · 短展示与问答</h2><p>对着社团做两分钟展示：出了什么问题、你们做了什么、结果怎样、下次怎么避免。说完请人提一个问题，再回答。录音。</p>
 ${model('The point of this example is to show how one step can change everything.', '这个例子的用意是让大家看到一步之差会改变结果。')}
 <div class="actions">${mic()}</div>
 ${note(key('qa'),'写下你被问到的问题和你的回答。',3)}
 ${fold('接住意外提问的说法','<p>Good question — let me check if I understood: you’re asking about …? 先确认问题再答；没准备就承认：I haven’t tested that yet, but I think … because … 最后把已知的依据说清。</p>')}
 <h2>七 · 换一次：换一件设备</h2><p>下次借的是相机。听它的启动说明，做对步骤后再说做什么。</p>
 ${hear('Turn the dial to M. Press the button halfway down to focus. When the square turns green, press it all the way down.', '听相机说明')}
 ${pick('cam','最后一步是什么？',['方形变绿后把按钮按到底','把转盘转到 M','按到一半对焦'],'Turn the dial to M 是第一步；halfway down 是对焦；When the square turns green 之后才 press it all the way down。')}
 ${fill('when','when the square turns green','什么时候按到底？写五个词','When …')}
 <h2>八 · 做完之前，自己核对四件事</h2>
 ${fold('检验','<p>① 能听懂清楚说明的主要步骤。<br>② 不照稿讲完来龙去脉。<br>③ 面对一个意外问题能接话。<br>④ 能写清结论和下一步。</p>')}
 <div class="endpage">${link('查看已存作品','notes/c7')}${link('回到 B1 课表','book/B1')}${link('升到 B2 · 第一课 '+arrow(),'read/B2-01')}</div>
 ${toolbar()}</div>`;
};
