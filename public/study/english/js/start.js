"use strict";
const hearingSets=[
 ['P04','A1-07','A2-11','B1-08'],
 ['P06','A1-11','B1-07','B2-06'],
 ['P08','A2-02','B1-02','B2-04'],
 ['P11','A1-05','B1-10','B2-10'],
 ['P02','A2-08','B1-03','B2-08'],
 ['P03','A2-06','B1-09','C1-03']
];
const hearingScores=t=>[t.picks.filter(a=>a.first===0).length,t.picks.filter(a=>a.next===0).length];
function hearingLog(){
 const list=S.profile.hearings||[];
 if(!list.length)return '';
 return '<h2 class="gap">两遍的变化</h2><div class="toc-list">'+list.slice(0,6).map(v=>{const [a,b]=hearingScores(v);return link('<span class="folio">第 '+(v.set+1)+' 组</span><div><h3>初听 '+a+' / 4　重听 '+b+' / 4</h3><p>'+esc(v.date)+'</p></div><div class="status">看详情</div>'+arrow(),'check/'+v.id,'toc-row')}).join('')+'</div>'
}
function hearingLanding(){
 const c=S.profile.listening;
 return sectionHead('听力　/　约 4 分钟','不看画面，能听懂多少？')+
 '<div class="unit-body"><p>试四段声音。第一次听完再看问题，选最接近的一项。第二次可以带着问题听，保持原来的答案也可以。</p><p>先不看原文，两次都没把握就选「没听清」。做完再一起对照，看自己是漏了一个词，还是没跟上整句话。</p><div class="actions">'+
 btn(icon('play',19)+(c?'接着做第 '+(c.picks.length+1)+' 段':'试第一段'),'hearing-start','primary')+(c?btn('换一组','hearing-change'):'')+link('去练容易听混的音','ear')+'</div><p class="quiet">共六组，由课内录音选编，以正常速度播放。不同组的材料难度有差异，结果只供自己调整练习顺序。</p>'+hearingLog()+'</div>'
}
function hearingPage(key){
 const t=S.profile.hearings?.find(a=>a.id===key);
 return '<div class="page textpage hearing">'+backTitle('学习计划','plan')+(t?hearingResult(t):key==='now'&&S.profile.listening?hearingCard(S.profile.listening):hearingLanding())+'</div>'
}
function hearingCard(c){
 const i=c.picks.length,u=unitData(hearingSets[c.set][i]),second=c.first!=null;
 return sectionHead('第 '+(c.set+1)+' 组　/　第 '+(i+1)+' 段，共 4 段',second?'带着问题重听':'先只听声音')+
 '<div class="unit-body"><div class="actions">'+btn(icon('play',20)+(second?'听第二遍':'听第一遍'),'hearing-play','primary')+'<span class="quiet" id="hear-state" role="status">'+(second?'这一遍可以改答案。':'听完才会出现问题。')+'</span></div><div id="hear-choices" tabindex="-1">'+(second?'<p>'+esc(u.ask)+'</p>':'')+'</div></div>'+
 '<div class="endpage">'+link('退出并保留进度','check')+btn('声音没放出来','hearing-help','quiet')+'</div>'
}
act['hearing-start']=()=>{
 if(!S.profile.listening){
  const arr=S.profile.hearings??=[],set=arr.length?(arr[0].set+1)%hearingSets.length:0;
  S.profile.listening={set,picks:[]};save();
 }
 go('check/now')
};
act['hearing-change']=()=>confirmAction('换一组录音？','这一组尚未完成的选择会清空。已经做完的记录不受影响。','换一组',()=>{
 const c=S.profile.listening;
 S.profile.listening={set:((c?.set??-1)+1)%hearingSets.length,picks:[]};save();go('check/now')
});
act['hearing-help']=()=>{stopSound();popup('检查声音','<p>调高设备音量，确认标签页没有静音。先用这句试音。如果试音也不响，检查网站是否已完整解压，audio 文件夹是否和 index.html 放在一起。</p><div class="actions">'+soundBtn('Look at the camera.','试音')+btn('回到这段，重新播放','hearing-reset','primary')+'</div>','',stopSound)};
act['hearing-reset']=()=>{dismiss();redraw()};
act['hearing-play']=async b=>{
 const c=S.profile.listening,i=c.picks.length,second=c.first!=null;
 const u=unitData(hearingSets[c.set][i]),choices=$('#hear-choices'),state=$('#hear-state');
 b.disabled=true;state.textContent='正在播放…';
 await playLine(u.clip,b,1/S.settings.speed,true);
 if(!b.isConnected||S.profile.listening!==c)return;
 state.textContent=second?'听完了，选好再继续。':'按第一印象选一次。';
 const n=keyIndex('listening'+u.id,3);
 choices.innerHTML='<fieldset class="quiz"><legend>'+esc(u.ask)+'</legend>'+[0,1,2,3].map(j=>{
   const k=j===3?3:(n+j)%3;
   return btn('<span class="letterchoice">'+(j===3?'—':String.fromCharCode(j+65))+'</span>'+esc(u.answers[k]||'没听清'),'hearing-pick','choice',attrs({value:k}))
 }).join('')+'<div class="feedback"></div></fieldset>';
 choices.focus({preventScroll:true})
};
act['hearing-pick']=b=>{
 const c=S.profile.listening;if(!c||!b.isConnected)return;
 const k=+b.dataset.value;
 if(c.first==null)c.first=k;
 else{
  c.picks.push({first:c.first,next:k});delete c.first;
  if(c.picks.length===4){
   const row={...c,id:idgen(),date:day()};
   (S.profile.hearings??=[]).unshift(row);S.profile.hearings=S.profile.hearings.slice(0,36);
   delete S.profile.listening;save();go('check/'+row.id);return
  }
 }
 save();redraw()
};
function hearingResult(t){
 const [first,next]=hearingScores(t);
 const list=hearingSets[t.set].map(id=>unitData(id));
 const stuck=t.picks.findIndex(x=>x.next!==0),again=t.picks.findIndex(x=>x.first!==0&&x.next===0);
 const focus=list[stuck>=0?stuck:again>=0?again:3],more=stuck>=0;
 const rec=more?'再听第 '+(stuck+1)+' 段。把原文里每个词都认得、连起来却没听见的地方划出来。先慢放，再回到原速。':again>=0?'重听时你抓到了第 '+(again+1)+' 段的关键信息。等明天忘掉选项，再只听原句，说出大意。':'换一段没听过的，在听完后先口头复述。试着把时间、地点、改口或限制条件一并说清楚。';
 const follow=more?'read/'+focus.id+'/listen':again>=0?'read/'+focus.id+'/talk':'test/4L1';
 return sectionHead('第 '+(t.set+1)+' 组　/　'+esc(t.date),'初听 '+first+' / 4，重听 '+next+' / 4')+
 '<div class="unit-body"><p>'+esc(rec)+'</p><div class="actions">'+link((more?'拆开听这一段':again>=0?'试着自己说':'试一组四级听力')+' '+arrow(),follow,'primary inline')+link('排进今天的练习','plan')+'</div><p class="quiet">第二遍已经看过问题。两次的差别可能来自熟悉了问题或猜测，不能据此换算英语等级和考试分数。</p>'+
 list.map((u,i)=>{
  const a=t.picks[i],label=k=>esc(u.answers[k]||'没听清')+(k===0?'　✓':'');
  return '<section class="work-block"><h3>'+(i+1)+'　'+esc(u.ask)+'</h3><p>初听　'+label(a.first)+'<br>重听　'+label(a.next)+'</p><p class="quote-line" lang="en">'+esc(u.clip)+'</p><div class="actions">'+soundBtn(u.clip,'原速',1/S.settings.speed)+soundBtn(u.clip,'慢听',.76/S.settings.speed)+btn(icon('mic',18)+'跟读','shadow','',attrs({line:u.clip}))+pin(u.clip,u.why,0)+'</div><p><strong>'+esc(u.answers[0])+'</strong>　'+esc(u.why)+'</p>'+link('回到 '+u.id+' 听写 '+arrow(),'read/'+u.id+'/listen')+'</section>'
 }).join('')+'</div><div class="endpage">'+link('查看记录','check')+btn(S.profile.listening?'继续未完成的一组':'换一组录音','hearing-start','primary')+'</div>'
}
pages.check=hearingPage;

const planNames={life:'日常英语',cet4:'四级',cet6:'六级',academic:'雅思学术类',general:'雅思培训类'};
function planChoice(){
 const pick=S.profile.plan||'life';
 return '<div class="plan-switch">'+Object.entries(planNames).map(([k,v])=>btn(esc(v),'plan-switch',pick===k?'chosen':'',attrs({plan:k})+' aria-pressed="'+(pick===k)+'"')).join('')+'</div>'
}
act['plan-switch']=b=>{
 const pick=b.dataset.plan;S.profile.plan=pick;
 if(pick==='general'||pick==='academic')S.profile.ielts=pick;
 save();redraw(true)
};
function planLines(l){
 const chosen=S.profile.plan||'life',w=(new Date().getDay()+6)%7;
 const t=S.profile.hearings?.[0],weak=t?.picks.findIndex(a=>a.next!==0);
 const left=t&&t.date===day()&&weak>=0?unitById(hearingSets[t.set][weak]):null;
 const c=left||l;
 const lit='read/'+l.id+'/',u=unitData(l.id);
 const daily=[
   !t?['先试试纯听','同样的四段声音，第一遍听完才看问题。','check']:
   ['先听一遍',left?'回到今天没听清的那段。先听，写下关键词，再摊开原文。':'听 '+c.id+' 的一段录音，记下听到的词或大意。','read/'+c.id+'/listen'],
   ['回看和拼写','回到「'+l.title+'」，凭声音写一个词，再补一句。',lit+'spell'],
   ['开口办事','去'+sceneTitle(u.scene)+'，先开口，再核对例句。',worldLink(u)],
   ['回想与积累','回看表达。今天没有到期内容时，可以先收藏刚学会的一句。','review']
 ];
 const talk=['录一段自己的回答','别读答案，停下来想一想也没关系。',lit+'talk'];
 const write=['动手译一句','合上例句，自己先写，再改一处。',lit+'write'];
 if(chosen==='life'){
  if(w===1||w===3||w===5)daily[2]=write;
  if(w===2)daily[1]=['听出相近的音','一对里先听一个，再把这个词拼出来。',soundRoute(0,'spell')];
  if(w===4)daily[1]=['读一篇短文','找一句换个话题也能用的表达，收进笔记。','library'];
  if(w===6)daily[2]=['合上书说一遍','试着把一周里一个印象深的场景录成一小段。','project/'+l.level];
  return daily
 }
 const cet=chosen.startsWith('cet'),type=(cet?['listen','translate','read','listen','write','speak','read']:['listen','speak','read','listen','write','speak','write'])[w];
 const examTask=skill=>{
  const candidates=examsFor(chosen).filter(x=>x.skill===skill);
  return candidates.sort((a,b)=>exerciseHistory(a).length-exerciseHistory(b).length||(exerciseHistory(a)[0]?.date||'').localeCompare(exerciseHistory(b)[0]?.date||''))[0]
 };
 const task=examTask(type);
 daily[1]=examTask('listen')?['听力 · '+examTask('listen').title,'第一次只放一遍，把猜的题单独标出来。','test/'+examTask('listen').id]:daily[1];
 daily[2]=type==='listen'?(w===0?talk:write):[skillsEx[type]+' · '+task.title,
    ({write:'今天先列两个要点，写出第一段。草稿会留在题目里。',translate:'先译前两三句，核对时间、专名和动作有没有漏掉。',speak:'看题准备片刻，录一遍完整的回答。',read:'读完找出支持答案的原句。时间不够，先保留自己的判断。'})[type],'test/'+task.id];
 if(w===6)daily[3]=['整理本周的失分','写下真正卡住的地方。没有练习记录时，可以先记一套自备题。','exam/log'];
 if(w===2||w===5)daily[0]=['听写热身','听懂之后，选两个还拼不准的词写一遍。',lit+'spell'];
 return daily
}
function todayPlan(l){
 const dirs=planLines(l),goal=S.settings.goal,mins=[.2,.26,.33].map(v=>Math.round(v*goal));
 mins.push(goal-mins.reduce((a,b)=>a+b,0));
 return '<div class="rowline middle gap"><h2>给今天留的时间</h2>'+link('纯听小测 '+arrow(),'check')+'</div>'+planChoice()+'<div class="schedule">'+dirs.map(([title,hint,route],i)=>link('<span class="folio">'+mins[i]+' 分钟</span><div><h3>'+esc(title)+'</h3><p>'+esc(hint)+'</p></div>'+arrow(),route,'toc-row')).join('')+'</div>'+
 '<p class="quiet top-gap">每周按天轮换内容，会的可以跳过。计划里的时长是今天分给每项练习的时间，完整专项的计时单独计算。</p>'
}
