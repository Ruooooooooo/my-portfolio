"use strict";
readerProjects['A1']=l=>{
 const key=k=>'project-A1-'+k;
 const hear=(line,label='听一遍',rate=1)=>soundBtn(line,label,rate);
 const pick=(k,prompt,opts,why)=>quiz(key(k),prompt,opts,why);
 const fill=(k,answer,label,hint,alts='')=>writeCheck(key(k),label,answer,false,hint,alts);
 const mic=()=>btn(icon('mic',18)+'录音与回听','record-free');
 const model=(line,zh)=>'<div class="actions">'+readLink(line)+btn('跟读','shadow','',attrs({line}))+pin(line,zh,3)+'</div>';
 return '<div class="page textpage">'+backTitle('A1 课表','book/A1')+sectionHead('A1','阶段作品 · 带新同学逛集市','从打招呼到定见面，把 A1 的问句、价钱、时间和邀请连起来用一遍。',vignette(1))+
 `<article class="prose"><p>周末集市开张。摄影社交给你一个任务：陪一位新同学 Alex 逛一圈，帮她认路、砍价、约好碰头的地方。</p><p>这一页不教新东西。你只管用英语把四件事办成：打招呼、聊喜好、算清价钱、发出最后一条能碰面的消息。</p><p><b>这一页会留下三样东西：</b>一段自我介绍、一份日程或购物清单、一条约见消息。写完按「存入积累本」，它们会归到「长期作品」；录音按「保存录音」，归到「原稿与录音」。</p></article>
 <h2>一 · 先打个招呼</h2><p>Alex 先开口了。听她怎么介绍自己，再回答她的问题。</p>
 ${hear("Hi, I'm Alex. I like old books and maps. I can draw a little. What about you?",'听 Alex 的介绍')}
 ${pick('alex','Alex 喜欢什么？',['旧书和地图','运动和音乐','烧菜和种花'],'old books and maps 跟在 I like 后面；draw a little 是她会一点的事。')}
 <p>轮到你：名字、喜欢的两样东西、会做的一件事，最后把问题还给她。</p>
 ${mic()}${noteArea(key('intro'),'写下你的三句自我介绍。')}
 ${fold('核对','<p>Hi, I’m ___. I like ___ and ___. I can ___ a little. What about you? like 后面接名词或 -ing；can 后面用原形。最后一句 What about you? 才算把话递回给对方。</p>')}
 <h2>二 · 聊到分歧</h2><p>走到咖啡摊前，她一边掏钱一边说她只喝咖啡。</p>
 ${hear("I like coffee, but I don't drink tea. Do you like coffee?",'听她说喜好')}
 ${pick('drink','Alex 喝什么？',['咖啡，不喝茶','茶，不喝咖啡','两样都喝'],'but 前面是 like coffee，but 后面用 don’t drink tea 把茶排掉了。')}
 <p>你也说说自己的：喜欢什么，不喜欢什么。用 but 或 and 接一句，再反问她一个问题。</p>
 ${mic()}${noteArea(key('like'),'I like … but I don’t … . Do you …?')}
 ${fold('核对','<p>I like tea, but I don’t drink coffee. I like drawing, and I can draw maps a little. Do you like old maps? 喜欢用 like + 名词或 -ing；不会、不做用 don’t + 原形。</p>')}
 <h2>三 · 先看海报再掏钱</h2><p>集市入口贴着一张手写海报和两块价签。Alex 想买三本旧书，也想坐下喝一杯。</p>
 <blockquote lang="en">MARKET THIS WEEKEND<br>East gate 9:00　·　West gate 8:30<br>Old Books (Row B): £1 each after 3 p.m. on Sunday<br>Café (Row A): coffee £2　·　tea £1.80</blockquote>
 ${pick('books','三本旧书，周日下午三点以后买，一共多少钱？',['£3','£1','£6'],'£1 each after 3 p.m. on Sunday 是一本一镑，三本就是三镑；£1 是一本，£6 是原价。')}
 ${fill('coffee','two pounds','一杯咖啡多少钱？用英文写出价格','Café 那一行，coffee 后面')}
 ${pick('when','你们想赶在书摊最便宜的时候到，几点以后去合适？',['下午三点以后','上午九点以前','晚上八点半以后'],'海报写着 after 3 p.m.；东门 9:00 才开，下午三点去两边都赶得上。')}
 <h2>四 · 定碰头的地方</h2><p>Alex 说她两点以前到不了，问能不能晚一点。你来定时间和地点。</p>
 ${hear("I can't come before two. Can we meet at three?",'听她的提议')}
 ${fill('time','at three','她提议几点见？写两个词','Can we meet 后面')}
 <p>你想在集市东门见，因为那里挨着自行车棚，离书摊近。用两句话把时间和地点定下来，再补一句让她带什么。</p>
 ${model('Can we meet at the east gate at three?','我们三点在东门见好吗？')}
 ${mic()}${noteArea(key('meet'),'一句提议，一句理由或提醒。')}
 ${fold('核对','<p>Can we meet at the east gate at three? It’s next to the bike racks. Bring a bag for the books. 地点时间用 at；旁边用 next to；带东西用 Bring…，别用 Take…。</p>')}
 <h2>五 · 换一次：换成约看展</h2><p>集市改到下周。这周日你们打算先去看博物馆的摄影展。听新的安排，再自己发一条消息。</p>
 ${hear("Let's visit the museum on Sunday. It opens at nine thirty. Meet me at the main door at ten. Bring your student card.",'听看展的安排')}
 ${pick('museum','博物馆几点开门，你们约几点碰面？',['九点半开门，十点碰面','十点开门，九点半碰面','九点开门，十点碰面'],'It opens at nine thirty 说的是开门；Meet me at the main door at ten 才是碰面的时间。')}
 ${fill('place','at the main door','约在哪儿碰面？写四个词','Meet me 后面')}
 <p>Alex 还没回复。写一条确认消息并念出来：周日几点、哪个门、带什么。她只看这一条也找得到你。</p>
 ${mic()}${noteArea(key('message'),'Let’s meet … / It’s … / Bring …')}
 ${fold('消息样张','<blockquote lang="en">Let’s meet at the main door at ten on Sunday.<br>The museum opens at nine thirty.<br>Bring your student card.</blockquote><p>时间放在最后或开头都行，地点用 at。三个信息各占一行，读的人不会看漏。</p>')}
 <h2>六 · 留下三样东西</h2>
 <h3>1　一段自我介绍</h3><p>回看第一步的录音；也可以重录一遍，用现在更顺的说法。</p>
 <div class="actions">${mic()}</div>
 <h3>2　一份日程或购物清单</h3><p>写你这一天的安排，或者今天的购物清单：时间、事情或东西、价格。至少三条，数字和价格用英文写出来。</p>
 ${noteArea(key('list'),'Sun 3 p.m. — three old books — £3\n…',4)}
 ${fold('清单样张','<blockquote lang="en">Sun 3 p.m.　Old Books, Row B　three books　£3<br>Café, Row A　one coffee　£2<br>Sun 10 a.m.　main door　meet Alex</blockquote>')}
 <h3>3　一条约见消息</h3><p>对照第五步的草稿改到满意。三样都留好，这一阶段就算走完了。</p>
 ${fold('做完之前，自己核对三件事','<p>① 慢而清楚的简单问题，你能听懂并回答，还能反问一句。<br>② 从一句价签或一张海报里，能找到实际要用的那个数字和时间。<br>③ 最后那条消息里，地点、时间、要带的东西都在。</p>')}
 <div class="endpage">${link('查看已存作品','notes/c7')}${link('回到 A1 课表','book/A1')}${link('升到 A2 · 第一课 '+arrow(),'read/A2-01')}</div>
 ${toolbar()}</div>`;
};
