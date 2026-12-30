"use strict";
const earGroups=Array.from(new Set(EAR_PAIRS.map(x=>x[0])));
function soundRoute(index,mode='hear'){return 'ear/'+index+'/'+mode}
function earMenu(group,mode){
 return '<nav class="levels ear-nav">'+earGroups.map((v,i)=>link(v,soundRoute(i,mode),i===group?'current':'')).join('')+'</nav>'
}
function shuffled(list){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let earSet=null;
function earPage(n='0',mode='hear'){
 const group=earGroups[+n]!=null?+n:0;
 if(!['hear','spell','pairs'].includes(mode))mode='hear';
 const list=EAR_PAIRS.map((p,i)=>p[0]===earGroups[group]?i:-1).filter(i=>i>=0);
 const header='<div class="page unitpage ear"><div class="rowline">'+backTitle('字母与发音','alphabet')+toolSettings()+'</div>'+sectionHead('听力与拼写','把两个音分开','听到哪个就选哪个。要拼写时，把选项也藏起来。每次一组，先用耳朵判断，再看发音提示。')+earMenu(group,mode)+
 subnav([['hear','听音选词'],['spell','听音拼写'],['pairs','两边对照']].map(([k,s])=>[soundRoute(group,k),s,k]),mode);
 const focus=mode!=='pairs'?'<section id="ear-session" class="ear-session">'+startEar(list,group,mode)+'</section>':'<div class="pair-list">'+list.map(i=>pairExplanation(i)).join('')+'</div>';
 return header+focus+toolbar()+'</div>'
}
function pairExplanation(idx){
 const row=EAR_PAIRS[idx];
 return '<div class="pair-explain"><div class="compare">'+[1,4].map(k=>'<div>'+soundBtn(row[k],row[k],1,'term')+'<p>'+esc(row[k+1])+'　'+esc(row[k+2])+'</p><div class="actions">'+btn('跟读','shadow','',attrs({line:row[k]}))+pin(row[k],row[k+2]+' '+row[k+1],1)+'</div></div>').join('')+'</div><p class="listening-tip">'+esc(row[7])+'</p></div>'
}
function startEar(indices,group,mode){
 earSet={indices,group,mode,pos:0,hits:0,wrong:[],list:shuffled(indices).map(idx=>({idx,k:Math.random()<.5?1:4}))};
 return earCard()
}
function earCard(){
 const {pos,list,mode,group,hits,wrong}=earSet;
 if(pos>=list.length)return '<div class="kicker">这一组结束了</div><h2>这次听对 '+hits+' / '+list.length+' 组</h2><p class="muted">'+(wrong.length?'再把刚才那几个音放回去。每组会重新抽一边，别背选项。':'下次可以换到拼写，或者换一组音。')+'</p><div class="actions">'+(wrong.length?btn('重练没分清的音','ear-repeat','primary'):link('下一组 '+arrow(),soundRoute((group+1)%earGroups.length,mode),'primary inline'))+btn('整组重来','ear-start')+link('看看积累本','notes/c1')+'</div>';
 const f=list[pos],p=EAR_PAIRS[f.idx];f.played=false;f.done=false;
 return '<div class="rowline"><span class="kicker">本轮　'+(pos+1)+' / '+list.length+'</span><span class="quiet">听对 '+hits+' 组</span></div><div class="actions">'+btn(icon('play',20)+'听一个词','ear-audio','primary')+btn('慢速','ear-audio','',attrs({rate:.77}))+'</div>'+
 (mode==='hear'?'<div class="choices-inline">'+[1,4].map(k=>btn(esc(p[k]),'ear-answer','',attrs({answer:p[k]}))).join('')+'</div>':'<form data-form="ear" class="quick-write"><div class="actions"><input type="text" name="word" placeholder="听音写单词" aria-label="听音写单词" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="50" required><button class="primary">核对</button></div></form>')+
 '<div class="actions">'+btn('没听出来，看看两个词','ear-giveup','ink-link')+'</div><div id="ear-back" role="status"></div>'
}
function paintEar(html){stopSound();const target=$('#ear-session');if(target){target.innerHTML=html;target.scrollIntoView({block:'nearest'});updatePins()}}
act['ear-audio']=b=>{
 const f=earSet.list[earSet.pos];f.played=true;playLine(EAR_PAIRS[f.idx][f.k],b,+b.dataset.rate||1,true)
};
function answerEar(value,giveUp=false){
 const a=earSet,f=a.list[a.pos],p=EAR_PAIRS[f.idx],correct=p[f.k];
 if(!f.played&&!giveUp){toast('先点「听一个词」。');return}
 if(f.done)return;f.done=true;stopSound();
 const hit=matchText(value,correct);
 rememberAttempt('pair-'+a.mode+'-'+f.idx+'-'+correct,hit);
 if(hit)a.hits++;
 else{a.wrong.push(f.idx);autoMistake(correct,p[f.k+2]+' '+p[f.k+1],(value?'这次答了 '+value+'。':'没听出来。')+p[7],1)}
 const record=(S.profile.ears??={})[a.group]??={tried:0,hit:0};
 record.tried++;if(hit)record.hit++;save();
 $$('.choices-inline button,.ear-session form input,.ear-session form button,[data-act="ear-giveup"]').forEach(b=>b.disabled=true);
 $('#ear-back').innerHTML='<p class="ear-feedback">'+(hit?'听对了。':'刚才是 ')+soundBtn(correct,correct)+(value&&!hit&&a.mode==='spell'?'　<span class="spelling">'+spellMarks(value,correct)+'</span>':'')+'</p>'+pairExplanation(f.idx)+'<div class="actions">'+btn((a.pos===a.list.length-1?'查看本轮结果':'下一个')+arrow(),'ear-next','primary')+'</div>';
 $('#ear-back').scrollIntoView({block:'nearest'})
}
act['ear-answer']=b=>answerEar(b.dataset.answer);act['ear-giveup']=()=>answerEar('',true);
forms.ear=(f,d)=>{if(d.word.trim())answerEar(d.word.trim())};
act['ear-next']=()=>{earSet.pos++;paintEar(earCard())};
act['ear-repeat']=()=>paintEar(startEar([...earSet.wrong],earSet.group,earSet.mode));
act['ear-start']=()=>redraw(true);
pages.ear=earPage;
function personalSpelling(){
 const cur=String(S.profile.nickname||'').replace(/[^a-z]/gi,'');
 return '<div class="spelling-name"><h2>用自己的名字练一次</h2><p>输入昵称或一串英文字母。先听它们一个个念出来，再藏起来写。可以用自己的昵称，也可以虚构一个。</p><form data-form="myletters" class="quick-write"><div class="actions"><input name="code" maxlength="22" required placeholder="例如 Lin，或者你常用的单词" aria-label="昵称或英文单词" autocorrect="off" spellcheck="false" autocomplete="off" value="'+esc(cur)+'"><button class="primary">听拼读</button></div></form><div id="name-sound"></div></div>'
}
forms.myletters=(f,d)=>{
 const code=d.code.toUpperCase().replace(/[^A-Z]/g,'');
 if(!code){toast('请输入英文字母。');return}
 const z=$('#name-sound');f.elements.code.hidden=false;
 z.innerHTML='<div class="letter-strip">'+[...code].map(ch=>btn(esc(ch),'say','',attrs({say:ch}))).join('')+'</div><div class="actions">'+btn('重听','letters-play','',attrs({code}))+btn('藏起来，试写一次','hide-code')+'</div>'+writeCheck('custom-'+code,'用字母拼回来',code,true,'自选单词')+'<p class="quiet">用于练习字母名，重听会逐个拼读。写错时会自动记进积累本。</p>';
 playLine([...code],$('.letter-strip',z),.97,true)
};
act['hide-code']=b=>{const panel=$('#name-sound'),t=$('.letter-strip',panel),v=$('.spelling-name input[name=code]');v.hidden=t.hidden=!t.hidden;b.textContent=t.hidden?'看看字母':'藏起来，试写一次';if(t.hidden)$('input[name=entry]',panel)?.focus()};
function practiceStrip(l){
 const map={P01:0,P02:2,P03:0,P04:3,P05:4,P06:4,P07:2,P08:3,P09:1,P10:1,P11:4,P12:4};
 return '<div class="actions">'+link('拼自己的名字 '+arrow(),'alphabet/spell')+link('分清两个相近的音 '+arrow(),soundRoute(map[l.id]||0))+'</div>'
}
