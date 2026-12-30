"use strict";
const sectionsEx={cet4:'四级',cet6:'六级',academic:'雅思 · 学术类',general:'雅思 · 培训类',ielts:'雅思'};
const skillsEx={listen:'听力',read:'阅读',write:'写作',translate:'汉译英',speak:'口试'};
const examsFor=k=>PRACTICE.filter(t=>t.exam===k||(t.exam==='ielts'&&['academic','general'].includes(k)));
const examById=id=>PRACTICE.find(t=>t.id===id);
function examMenu(which){
 return subnav([['exam/cet4','四级','cet4'],['exam/cet6','六级','cet6'],['exam/academic','雅思学术类','academic'],['exam/general','雅思培训类','general'],['exam/log','练习记录','log'],['article/a17','题型与十二周安排','guide']],which)
}
function exerciseHistory(t){return S.scores.filter(s=>s.test===t.id)}
function examPage(which='cet4'){
 if(!['cet4','cet6','academic','general','log'].includes(which))which='cet4';
 const panel='<div class="page collection exam"><div class="rowline"><h1>考试中心</h1>'+backTitle('教材','book')+'</div>'+examMenu(which);
 if(which==='log')return panel+scoreLog()+'</div>';
 const cet=which.startsWith('cet'),tasks=examsFor(which);
 const done=tasks.filter(x=>exerciseHistory(x).length).length;
 const next=tasks.find(x=>!exerciseHistory(x).length)||tasks[0];
 return panel+'<div class="booktop"><div><div class="kicker">'+(cet?sectionsEx[which]+' 600+ · 分项训练':'IELTS · 分项训练')+'</div>'+link('接着练 · '+next.title+' '+arrow(),'test/'+next.id,'resume')+'<p class="muted">已练 '+done+' / '+tasks.length+' 组　·　'+(cet?'按题型拆开练，第一次只听一遍。':'听说共用，阅读和写作分考试类别。')+'</p></div>'+vignette(cet?1:8)+'</div>'+
 '<p class="exam-caption">以下是原创专项练习。计时按这组练习的长度安排。原始正确数、重听和改稿分开记录，不折算正式分数。</p>'+
 Object.entries(skillsEx).map(([key,v])=>{
  const items=tasks.filter(t=>t.skill===key);if(!items.length)return '';
  return '<section class="exam-block"><h2>'+v+'</h2><div class="toc-list">'+items.map(t=>{
   const scores=exerciseHistory(t),first=scores.at(-1);
   const tag=first?(first.total?'首做 '+first.correct+' / '+first.total:'已练 '+scores.length+' 次'):'';
   return link('<span class="folio">'+t.minutes+' 分钟</span><div><h3>'+esc(t.title)+'</h3><p>'+esc(t.type)+(t.items.length?'　/　'+t.items.length+' 题':'')+'</p></div><div class="status">'+tag+'</div>'+arrow(),'test/'+t.id,'toc-row')
  }).join('')+'</div></section>'
 }).join('')+
 '<div class="endpage">'+link('题型说明、外部样题和备考周表 '+arrow(),'article/a17')+btn('记录一套自备题','custom-score')+'</div></div>'
}
const pad2=n=>String(Math.max(0,Math.floor(n))).padStart(2,'0');
const clockDisplay=s=>pad2(s/60)+':'+pad2(s%60);
const examParts=t=>t.exam==='ielts'?S.profile.ielts||'academic':t.exam;
const mistakes=['没听清声音','没认出熟词','拼写','漏掉改口或否定','听错数字','跟错说话人','错看指代','限定范围','同义改写','推断过头','时间不够','漏译','表达不自然','论据不足','其他'];
function scoreLog(){
 const past=S.scores;
 const first=past.filter(s=>s.total&&s.round===1),repeat=past.filter(s=>s.total&&s.round>1);
 const summary=arr=>arr.length?arr.reduce((n,x)=>n+x.correct,0)+' / '+arr.reduce((n,x)=>n+x.total,0):'—';
 const errors=mistakes.map(v=>[v,past.filter(x=>x.reason===v).length]).filter(v=>v[1]).sort((a,b)=>b[1]-a[1]);
 return '<div class="booktop"><div><div class="kicker">客观题　/　正确数与总题数</div><h2>首做 '+summary(first)+'　·　重做 '+summary(repeat)+'</h2><p class="muted">按每组材料的作答次数汇总。'+(errors.length?'最近记录里最常见的错因是「'+esc(errors[0][0])+'」。':'可以给每条记录补一个最值得回看的原因。')+'</p></div>'+btn('记录自备练习','custom-score','primary')+'</div>'+
 (past.length?'<div class="score-list">'+past.map(s=>{
 const t=examById(s.test);return '<article class="log-item"><div class="rowline"><span class="kicker">'+esc(sectionsEx[s.exam]||'个人练习')+'　/　'+esc(skillsEx[s.skill])+'　/　'+esc(s.date.slice(0,10))+'</span>'+btn('记录错因','log-comment','ink-link',attrs({id:s.id}))+'</div>'+
 '<h3>'+(t?link(esc(t.title)+' '+arrow(),'test/'+t.id):esc(s.title))+'</h3><p>'+esc((s.round===1?'首次':'第 '+s.round+' 次')+'　·　'+clockDisplay(s.seconds)+(s.total?'　·　答对 '+s.correct+' / '+s.total:'　·　已记录')+(s.guessed?'　·　猜测 '+s.guessed+' 题':'')+(s.skill==='listen'&&t?'　·　播放 '+s.plays+' 次':''))+'</p>'+
 (s.reason||s.note?'<p class="memo">'+esc(s.reason)+'　'+esc(s.note)+'</p>':'')+
 (t&&s.items?.length?fold('查看当时的答案',detailResult(t,s,false)):'')+
 (s.submission?fold('查看当时的稿子','<p class="original" dir="auto">'+esc(s.submission)+'</p>'):'')+'</article>'
 }).join('')+'</div>':'<div class="empty"><h3>先留一次原始结果</h3><p>做完一组练习就会出现在这里。用自己找到的历年题，也能记下来源和用时。</p></div>')
}
const positiveInput=(name,label,init,min=0,max=400)=>'<label>'+label+'<input name="'+name+'" type="number" min="'+min+'" max="'+max+'" step="1" value="'+init+'" required></label>';
act['custom-score']=()=>popup('记录自备练习','<form data-form="custom-score" class="stack"><label>材料名称与来源<input name="title" maxlength="150" required placeholder="例如　某年六月第一套 · 阅读"></label><div class="form-pair"><label>考试<select name="exam">'+options(Object.entries(sectionsEx).slice(0,4),where()[1])+'</select></label><label>单项<select name="skill">'+options(Object.entries(skillsEx),'listen')+'</select></label></div><div class="form-pair">'+positiveInput('minutes','实际用时（分钟）',30,1)+positiveInput('round','第几次做',1,1)+positiveInput('total','题数，写译可填 0',0)+positiveInput('correct','答对题数',0)+positiveInput('guessed','含猜测题数',0)+'</div><label>记录<textarea name="note" rows="3" maxlength="1600" placeholder="原始成绩、错题或下次想改的地方"></textarea></label><p class="warning" role="status"></p><button class="primary">保存记录</button></form>');
forms['custom-score']=(f,d)=>{
 if(!d.title.trim()||+d.guessed>+d.total||+d.correct>+d.total){$('.warning',f).textContent='请填写材料名，检查答对或猜测的数量是否超过总题数。';return}
 S.scores.unshift({id:idgen(),date:stamp(),title:d.title.trim(),note:d.note,exam:d.exam,skill:d.skill,round:+d.round,seconds:+d.minutes*60,total:+d.total,correct:+d.correct,guessed:+d.guessed});save();dismiss();go('exam/log')
};
act['log-comment']=b=>{
 const s=S.scores.find(v=>v.id===b.dataset.id);if(!s)return;
 popup('这次卡在哪里','<form data-form="comment-score" class="stack" '+attrs({id:s.id})+'><label>选一个最主要的原因<select name="reason">'+options([['','暂不分类'],...mistakes],s.reason)+'</select></label><label>原来怎么想的，下次要注意什么？<textarea rows="6" name="note" maxlength="1600">'+esc(s.note)+'</textarea></label><button class="primary">保存</button></form>')
};
forms['comment-score']=(f,d)=>{const s=S.scores.find(z=>z.id===f.dataset.id);if(!s)return;s.note=d.note;s.reason=d.reason;save();dismiss();if(where()[0]==='exam')redraw(true);toast('这次的记录已补充。')};
function examQuestion(t,q,i){
 const v=[q.answer,...q.options],p=keyIndex(t.id+i,v.length),choices=q.options.length?v.slice(p).concat(v.slice(0,p)):t.bank;
 const control=q.typed?'<input type="text" aria-label="第 '+(i+1)+' 题答案" name="x'+i+'" spellcheck="false" autocomplete="off" placeholder="写出答案">':t.bank?'<select name="x'+i+'" aria-label="第 '+(i+1)+' 题"><option value="">请选择</option>'+options(choices,'')+'</select>':choices.map((a,j)=>'<label class="option"><input type="radio" name="x'+i+'" value="'+esc(a)+'"><span>'+String.fromCharCode(65+j)+'</span><span lang="en">'+esc(a)+'</span></label>').join('');
 return '<fieldset class="exam-question"><legend><span class="folio">'+String(i+1).padStart(2,'0')+'</span> '+esc(q.ask)+'</legend>'+control+'<label class="checkline guessed"><input type="checkbox" name="g'+i+'">这题把握不大</label></fieldset>'
}
const paragraphs=s=>String(s||'').split('^').map(x=>'<p lang="en">'+esc(x)+'</p>').join('');
function materialTable(table){return '<div class="table-wrap" tabindex="0"><table>'+table.map((row,i)=>'<tr>'+row.map((k,j)=>i&&j?'<td>'+esc(k)+'</td>':'<th>'+esc(k)+'</th>').join('')+'</tr>').join('')+'</table></div>'}
function examSource(t){
 if(t.clip)return '<div class="listen-row">'+btn(icon('play',20)+'播放听力','play-test','primary')+btn('慢速练习','play-test','',attrs({rate:.78}))+'<span class="quiet" id="played">尚未播放</span></div><p class="quiet">建议第一遍先交卷。答完以后可看原文、重听，另做一次记录。</p>';
 if(t.passage)return '<article class="exam-text">'+paragraphs(t.passage)+'</article>'+(t.bank?'<p class="bank">'+t.bank.map(v=>esc(v)).join('　 · 　')+'</p>':'');
 const words=t.min?' 建议'+(t.max?' '+t.min+'–'+t.max:'至少 '+t.min)+' 词。':'';
 return '<div class="exam-text"><p dir="auto">'+esc(t.question||t.speak)+'</p>'+(t.table?materialTable(t.table):'')+'</div>'+
 (t.skill==='speak'?'<div class="actions">'+soundBtn(t.speak,'听问题')+btn(icon('mic',19)+'开始口答','exam-mic','primary')+'</div><p class="quiet">录好后在跟读窗口保存。录音会归入积累本，这里可以写提纲。</p>':'<p class="quiet">'+(t.skill==='translate'?'把整段中文译成自然英文。保留事实、时间、数量和逻辑。':'先审题，写完再看对照。'+words)+'</p>')
}
function detailResult(t,s,add=true){
 return '<div class="breakdown">'+s.items.map((z,i)=>{
  const q=t.items[i];if(!q)return '';
  return '<div><div class="kicker '+(z.ok?'right':'wrong')+'">第 '+(i+1)+' 题　'+(z.ok?'正确':'再看一下')+(z.guessed?'　·　当时把握不大':'')+'</div><p>'+esc(q.ask)+'</p><p class="muted">你选的答案　'+esc(z.answer||'留空')+'</p>'+(!z.ok?'<p>参考答案　'+esc(q.answer.split('~')[0])+'</p>':'')+'<p>'+esc(q.why)+'</p>'+(add?pin(q.answer.split('~')[0],q.ask+'　'+q.why,5):'')+'</div>'}).join('')+'</div>'
}
function modelAnswer(t){
 const key='test-'+t.id;
 return '<div class="exercise-model"><h2>'+(t.skill==='speak'?'一段示范回答':t.skill==='translate'?'一种译法':'一篇参考稿')+'</h2><article class="exam-text">'+paragraphs(t.response)+'</article><div class="actions">'+soundBtn(t.response,'听一遍')+pin(t.response.replaceAll('^','\n\n'),t.question||t.speak,3)+'<small>'+countWords(t.response)+' 词</small></div><h3>对照自己的这一稿</h3><p>'+esc(t.guide[0])+'</p><div class="self-checks">'+t.guide.slice(1).map((s,j)=>'<label class="checkline"><input type="checkbox" data-input="revise" '+attrs({key:key+j})+(S.answers[key+j]?.checked?' checked':'')+'>'+esc(s)+'</label>').join('')+'</div>'+t.words.map(pair=>phrase(...pair)).join('')+'<h3>留一份修改稿</h3>'+noteArea('revision-'+key,'保留你原来的想法，只改刚才发现的问题。',7)+'</div>'
}
inputs.revise=el=>{S.answers[el.dataset.key]={checked:el.checked};save(false)};

let activeTest=null;
function testPage(id){
 const t=examById(id);if(!t)return examPage();
 const key=examParts(t),history=exerciseHistory(t);
 const state=activeTest={t,start:Date.now(),limit:t.minutes*60,frozen:false,plays:0,sent:false,elapsed:0};
 const tickTimer=()=>{
  if(state!==activeTest||state.frozen||state.sent)return;
  const now=state.elapsed+Math.max(0,Math.floor((Date.now()-state.start)/1000)),left=state.limit-now;
  const label=$('#clock');if(!label)return;label.textContent=(left<0?'超时 ':'剩余 ')+clockDisplay(Math.abs(left));label.classList.toggle('warning',left<0)
 };
 const timer=setInterval(tickTimer,600);onLeavePage(()=>{clearInterval(timer);if(state===activeTest)activeTest=null});
 const source=examSource(t);
 const data=t.items.length?t.items.map((q,i)=>examQuestion(t,q,i)).join(''):noteArea('exam-'+t.id,t.skill==='speak'?'写几个关键词，或者记下口头回答。':'在这里写下英文初稿。',t.skill==='speak'?5:13);
 return '<div class="page textpage test"><div class="rowline">'+backTitle(sectionsEx[key]+'专项','exam/'+key)+toolSettings()+'</div>'+
 sectionHead(sectionsEx[t.exam]+'　/　'+t.type,t.title,'原创练习　·　'+(history.length?'第 '+(history.length+1)+' 次':'第一次')+'　·　约 '+t.minutes+' 分钟')+
 '<div class="timer-line"><span id="clock">剩余 '+clockDisplay(t.minutes*60)+'</span>'+btn('暂停计时','timer-pause')+'<span class="quiet">'+link('过往记录','exam/log')+'</span></div>'+
 '<div id="test-source">'+source+'</div><form data-form="test" id="test-form">'+data+
 '<div class="actions hand-in"><button class="primary">'+(t.items.length?'提交并查看解析':'保存这次练习')+'</button>'+(t.items.length?'':btn('只看示范','example-only'))+'</div></form>'+
 '<div id="test-result" tabindex="-1"></div><div class="endpage">'+link('回教材 · '+esc(unitById(t.unit)?.title||t.unit),'read/'+t.unit)+link('换一项 '+arrow(),'exam/'+key)+'</div></div>'
}
function nowElapsed(){const x=activeTest;return x.elapsed+(x.frozen?0:Math.max(0,Math.floor((Date.now()-x.start)/1000)))}
act['timer-pause']=b=>{const x=activeTest;if(x.frozen){x.frozen=false;x.start=Date.now();b.textContent='暂停计时'}else{x.elapsed=nowElapsed();x.frozen=true;b.textContent='继续计时'}};
act['play-test']=b=>{const x=activeTest;if(!x)return;
 if(currentEl!==b&&!x.sent){x.plays++;$('#played').textContent='已播放 '+x.plays+' 次'}
 playLine(x.t.clip,b,+b.dataset.rate||1)
};
act['exam-mic']=()=>{if(!activeTest)return;const {t}=activeTest;shadowPanel('',t.speak)};
act['example-only']=()=>{const x=activeTest;if(!x)return;const area=$('#test-result');area.innerHTML='<p class="quiet">已展开示范，这一步不会产生练习记录。</p>'+modelAnswer(x.t);x.seen=true;area.scrollIntoView({block:'start'})};
function submitPractice(f,d){
 const x=activeTest;if(!x||x.sent)return;stopSound();
 const {t}=x;const submission=(S.drafts['exam-'+t.id]||'').trim();
 if(!t.items.length&&!submission&&t.skill!=='speak'){toast('写几句再交，或者点「只看示范」。');return}
 const seconds=nowElapsed();x.sent=true;x.frozen=true;
 const items=t.items.map((q,i)=>{const answer=(d['x'+i]||'').trim();const ok=!!answer&&q.answer.split('~').some(k=>matchText(k,answer));return {answer,ok,guessed:!!d['g'+i]}});
 const result={id:idgen(),date:stamp(),test:t.id,title:t.title,exam:t.exam,skill:t.skill,round:exerciseHistory(t).length+1,seconds,total:t.items.length,correct:items.filter(o=>o.ok).length,guessed:items.filter(o=>o.guessed).length,items,submission,plays:x.plays,seen:!!x.seen};
 S.scores.unshift(result);
 items.forEach((a,i)=>{
  const item=t.items[i];
  if(!a.ok||a.guessed){
   const ans=item.answer.split('~')[0],why=item.why;
   autoMistake(t.bank&&ans.length===1?item.ask+' → '+ans:ans,item.ask+'　'+why,t.title+' · '+(a.guessed?'当时不确定。':'')+'我填的是 '+(a.answer||'空白'),5);
  }
  const log=daylog();log.tried++;if(a.ok)log.correct++
 });
 if(submission)addEntry({en:submission,category:6,cn:t.title+'　·　第 '+result.round+' 稿',memo:day()+'　'+t.type,source:'test/'+t.id},false);
 save();$$('input,select,textarea,button',f).forEach(el=>el.disabled=true);
 $('[data-act=timer-pause]').hidden=true;$('#clock').textContent='用时 '+clockDisplay(seconds);
 const out=$('#test-result');
 out.innerHTML='<div class="result-top"><div class="kicker">'+(result.round===1?'首次记录':'重做 '+(result.round-1)+' 次')+'　·　'+clockDisplay(seconds)+(t.clip?'　·　播放 '+result.plays+' 次':'')+'</div><h2>'+(items.length?'答对 '+result.correct+' / '+result.total:'已保存这次练习')+'</h2>'+
 (items.length?'<p class="muted">错题和标记为没把握的题已经放进积累本。</p>':'<p class="muted">'+(submission?'原稿已存入积累本。':'录音需要在录制窗口单独保存。')+(x.seen?' 这次看过示范。':'')+'</p>')+
 '<div class="actions">'+btn('补充错因','log-comment','',attrs({id:result.id}))+btn('重新做一次','test-again','',attrs({id:t.id}))+link('练习记录 '+arrow(),'exam/log')+'</div></div>'+
 (t.clip?'<h3>听力原文</h3>'+t.clip.split('^').map((l,i)=>'<div class="sound-excerpt"><p lang="en">'+esc(l)+'</p><div class="actions">'+soundBtn(l,t.clip.includes('^')?'听第 '+(i+1)+' 句':'重听')+soundBtn(l,'慢速',.76)+pin(l,t.title,0)+'</div></div>').join(''):'')+
 (items.length?detailResult(t,result):modelAnswer(t))+'<div class="actions">'+btn('再练一次','test-again','primary',attrs({id:t.id}))+link('回专项页 '+arrow(),'exam/'+examParts(t))+'</div>';
 out.focus({preventScroll:true});out.scrollIntoView({block:'start'});updatePins()
}
forms.test=(f,d)=>{
 const x=activeTest;if(!x||x.sent)return;
 const missed=x.t.items.filter((q,i)=>!d['x'+i]?.trim()).length;
 if(missed)confirmAction('还有 '+missed+' 题留空','空着的题按未答对记录。','仍然提交',()=>submitPractice(f,d));
 else submitPractice(f,d)
};
act['test-again']=b=>{delete S.drafts['exam-'+b.dataset.id];save();go('test/'+b.dataset.id)};
pages.exam=which=>{if(['academic','general'].includes(which))S.profile.ielts=which;save(false);return examPage(which)};
pages.test=testPage;
