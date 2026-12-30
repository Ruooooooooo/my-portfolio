"use strict";
readerProjects['A2']=l=>{
 const key=k=>'project-A2-'+k;
 const hear=(line,label='听一遍',rate=1)=>soundBtn(line,label,rate);
 const pick=(k,prompt,opts,why)=>quiz(key(k),prompt,opts,why);
 const fill=(k,answer,label,hint,alts='')=>writeCheck(key(k),label,answer,false,hint,alts);
 const mic=()=>btn(icon('mic',18)+'录音与回听','record-free');
 const model=(line,zh)=>'<div class="actions">'+readLink(line)+btn('跟读','shadow','',attrs({line}))+pin(line,zh,3)+'</div>';
 return '<div class="page textpage">'+backTitle('A2 课表','book/A2')+sectionHead('A2','阶段作品 · 改教室与提前归还','跟着变化走：分清旧安排和新安排，核对借条，定出一个大家都做得到的替代时间。',vignette(2))+
 `<article class="prose"><p>周六的工作坊本来在 21 室。早上八点，群里弹出一条消息：教室改到走廊对面的 30 室；紧接着器材室又打来电话：昨天借的投影仪得提前还。</p><p>这一页不教新东西。你负责三件事：把改动看明白、把借条核对清楚、把新安排通知到人，让同伴只看你写的一条消息就能照做。</p><p><b>这一页会留下三样东西：</b>一次改约对话（录音）、一张修改前后的通知、一段操作说明。写完按「存入积累本」，归到「长期作品」；录音按「保存录音」，归到「原稿与录音」。</p></article>
 <h2>一 · 先分清旧安排和新安排</h2><p>把墙上的旧海报和群里的新消息并排看一遍。</p>
 <blockquote lang="en">POSTER　Workshop · Sat 10:00 · Room 21 · bring a laptop<br>MESSAGE　Change for Saturday: Room 30 now (across the hall). Same day, same time. The laptop is still needed.</blockquote>
 ${pick('changed','哪一项真的变了？',['只有教室，从 21 室换到 30 室','教室和时间都变了','只有时间改了'],'MESSAGE 里 Same day, same time 把日期和时间都保留了；now 后面才跟着新教室。')}
 ${fill('room','30','新教室是几号？只写数字','Room … now')}
 <h2>二 · 核对借条</h2><p>器材室的口头通知和借条放在一起对。</p>
 <blockquote lang="en">BORROWING SLIP<br>Projector　back by Friday 16:00<br>Tripod　back by Saturday 12:00<br>Extension lead　back by Friday 16:00</blockquote>
 ${hear('The office says the projector has to come back on Thursday now, because someone else needs it.','听器材室的电话')}
 ${pick('slip','哪一项比借条上的日期提前了？',['投影仪：从周五提到周四','三脚架：从周六提到周五','延长线：从周五提到周四'],'borrowed slip 上 projector 是 Friday 16:00；电话里说 on Thursday now。三脚架和延长线这通电话没有改。')}
 ${fill('why','someone else needs it','提前归还的原因是什么？写四个词','because …')}
 <h2>三 · 追问漏掉的关键处</h2><p>电话只说了“周四”，没说几点。同伴在群里问了一句，有人回得很含糊。</p>
 ${hear("They didn't say what time on Thursday. Maybe in the morning?", '听同伴的话')}
 ${pick('ask','你想问清几点、交给谁，哪一句最管用？',['Sorry, what time on Thursday, and who should I give it to?','OK, Thursday then. Bye.','I don’t know the projector.'],'一问问清时间点和交接人；只说 OK 就错过了一个还没解决的关键处。')}
 ${fold('核对','<p>Sorry, what time on Thursday do you need it back, and who should I give it to? 两个问号合成一句时，第二个问句用陈述语序：who I should give it to；直接问句才把 should 提前。</p>')}
 <h2>四 · 提一个可行的替代时间</h2><p>对方回电话了。你周四上午满课，下午四点下课。</p>
 ${hear("Can you bring it back on Thursday? I'm in class until four.", '听对方的提议')}
 ${pick('plan','哪个替代时间最可行？',['周四四点半，送到工作室前台','周四上午十点，送到教室','周五上午，等借条到期'],'I’m in class until four 说明四点前都到不了；对方要 Thursday，所以四点半送到前台两边都满足。周五虽然不冲突，却误了提前归还的期限。')}
 ${mic()}${noteArea(key('call'),'写一次改约对话：对方的提议、你的困难、你提的新时间、最后的确认。')}
 ${fold('改约对话样张','<p><b>器材室：</b>Can you bring it back on Thursday?<br><b>你：</b>Thursday morning doesn’t work. I’m in class until four. Could I bring it at half past four?<br><b>器材室：</b>That’s fine. Leave it at the studio desk.<br><b>你：</b>So, Thursday at half past four at the studio desk, right?</p>')}
 <h2>五 · 写一条能让同伴照做的消息</h2><p>把修改前后的通知写成两行，再给同伴发一条确认消息：几点、哪间教室、带什么、投影仪什么时候还到哪儿。</p>
 ${noteArea(key('notice'),'BEFORE: …\nAFTER: …',3)}
 ${noteArea(key('message'),'Let’s meet … / Bring … / The projector …',3)}
 ${fold('通知与消息样张','<blockquote lang="en">BEFORE　Sat 10:00, Room 21, bring a laptop<br>AFTER　Same day, same time, Room 30 (across the hall), still bring a laptop</blockquote><blockquote lang="en">Saturday still starts at ten, but we’re in Room 30 now, across the hall. Bring your laptop. I’ll return the projector at half past four on Thursday at the studio desk.</blockquote>')}
 <h2>六 · 附一段操作说明</h2><p>工作坊要教大家改图片颜色。听一段步骤，把它写成三句英文说明，放进同一页留存。</p>
 ${hear('Copy the file first. If the colours look too strong, turn them down a little. Save a copy at the end.', '听操作步骤')}
 ${pick('steps','哪一组顺序对得上？',['先复制文件 → 颜色太强就调低 → 最后另存副本','先另存副本 → 再复制文件 → 调低颜色','颜色太强就调高 → 复制文件 → 覆盖原件'],'make/take a copy first 放在最前；if 那句是条件；Save a copy 收尾。')}
 ${noteArea(key('howto'),'First … / If … / Last …',3)}
 ${fold('操作说明样张','<blockquote lang="en">First, copy the file.<br>If the colours look too strong, turn them down a little.<br>Last, save a copy.</blockquote>')}
 <h2>七 · 做完之前，自己核对三件事</h2>
 ${fold('核对','<p>① 能分清新旧安排：哪间教室、几点、带什么。<br>② 能追问漏掉的关键处：几点、交给谁。<br>③ 同伴只看你写的那条消息，就知道几点到哪、带什么、那天还要不要跑一趟器材室。</p>')}
 <div class="endpage">${link('查看已存作品','notes/c7')}${link('回到 A2 课表','book/A2')}${link('升到 B1 · 第一课 '+arrow(),'read/B1-01')}</div>
 ${toolbar()}</div>`;
};
