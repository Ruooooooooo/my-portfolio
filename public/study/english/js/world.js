"use strict";
const routeModes=[['live','在现场'],['call','打电话'],['letter','回留言'],['gap','问线索']];
const locationOf=id=>LOCATIONS.find(l=>l.id===id)||LOCATIONS[0];
const sceneTitle=id=>locationOf(id).title;
const stageNumber=id=>Math.max(0,levels.findIndex(l=>l.id===id));
const worldRoute=(id,n=0,m='live')=>'place/'+id+'/'+n+'/'+m;
const worldKey=(id,n,mode='live')=>id+'-'+n+'-'+mode;
const clearTask=(id,n)=>routeModes.some(([m])=>S.dialogues[worldKey(id,n,m)]?.done);
const visits=l=>l.tasks.filter((_,n)=>clearTask(l.id,n)).length;
function nearestTask(place,level){
 const l=locationOf(place);let n=0,diff=20;
 l.tasks.forEach((s,i)=>{const x=Math.abs(stageNumber(s.level)-stageNumber(level));if(x<diff){diff=x;n=i}});
 return n
}
const worldLink=u=>worldRoute(u.scene,nearestTask(u.scene,unitById(u.id)?.level));
function streetPage(spot){
 const l=spot?locationOf(spot):null;
 const along=locationOf(S.lastScene);
 const selected=LOCATIONS.reduce((sum,x)=>sum+visits(x),0),count=LOCATIONS.reduce((sum,x)=>sum+x.tasks.length,0);
 if(l)return '<div class="page collection">'+backTitle('整个街区','street')+'<div class="section-head"><div><div class="kicker">'+esc(l.speaker)+'</div><h1>'+l.title+'</h1><p>'+l.intro+'</p></div>'+toolSettings()+'</div><div class="street-spot '+l.id+'">'+sceneArtOnly(l.id,l.desc)+'</div><div class="incident-list">'+l.tasks.map((s,i)=>'<article><div class="rowline"><div class="kicker">'+s.level+(clearTask(l.id,i)?'　·　已完成':'')+'</div>'+link('在现场 '+arrow(),worldRoute(l.id,i))+'</div><h2>'+link(s.title,worldRoute(l.id,i))+'</h2><p>'+s.goal+'</p><div class="actions">'+routeModes.slice(1).map(([m,t])=>link(t,worldRoute(l.id,i,m))).join('')+'</div></article>').join('')+'</div>'+streetHelp()+'</div>';
 return '<div class="page collection street"><div class="rowline"><h1>街区</h1>'+toolSettings()+'</div><div class="rowline street-status">'+link('回到'+along.title+' '+arrow(),'world')+'<span class="quiet">办过 '+selected+' / '+count+' 件事</span></div>'+
 '<figure class="street-map"><img src="images/street-district.png" alt="从老校舍沿河走到集市，车站在街区的另一端。">'+mapStops()+'</figure>'+
 '<div class="location-list">'+LOCATIONS.map((z,i)=>'<div class="spot">'+link('<span class="folio">'+String(i+1).padStart(2,'0')+'</span><strong>'+z.title+'</strong>'+arrow(),'street/'+z.id)+'<p>'+z.intro+'</p><div class="rowline">'+link(z.tasks.find((_,n)=>!clearTask(z.id,n))?.title||'再去一次',worldRoute(z.id,Math.max(0,z.tasks.findIndex((_,n)=>!clearTask(z.id,n)))))+'<span class="quiet">'+visits(z)+' / '+z.tasks.length+'</span></div></div>').join('')+'</div>'+streetHelp()+
 (S.work.length?'<h2 class="gap">带回来的东西</h2><div class="guide-links">'+S.work.slice(0,24).map(w=>link(esc(w.object)+'　'+esc(w.date),worldRoute(w.id,w.index,w.mode))).join('')+'</div>':'')+'</div>';
}
function mapStops(){
 const marks=[['campus',15,38],['station',83,25],['camera',56,49],['market',70,60],['library',90,49],['home',67,15],['diner',35,47]];
 return marks.map(([id,x,y])=>'<a class="map-stop" href="#street/'+id+'" style="left:'+x+'%;top:'+y+'%"><i></i><span>'+sceneTitle(id)+'</span></a>').join('')
}
function streetHelp(){return fold('怎么玩这个街区','<p>想看着场景听，选「在现场」。只听电话会先藏起画面和字幕。「回留言」可以先读便条，再听消息，写一条英文回复。「问线索」要先向同伴打听，再和店员核对。</p><p>听不清可以说 <span lang="en">Again, please.</span> 或 <span lang="en">A little slower, please.</span> 有些开头只需一个词。点提示，先看你要做的事，再按需要翻出关键词和例句。</p><p>这些是写好的分支对话，按英文里的关键信息接话。它可能漏掉同义表达，也可能接住一句语法不完整的话。可以自己核对，再接着往下说。录音会先给你回听。未开启语音转写时，用键盘写下说过的关键词。</p><div class="actions">'+link('把街区和教材配起来 '+arrow(),'article/a18')+'</div>')}
let scene=null;
function getTurn(){
 const {place,task,st,index}=scene;
 if(st.done)return null;
 const i=st.step,turn={...task.turns[i]};
 if(place.id==='studio'&&index===1&&i>0&&DIFFERENT[st.branch]){
  const [answer,rule,retry,hint]=DIFFERENT[st.branch][i-1], key=i===1?st.branch:st.branch==='shade'?'look':'weigh';
  return {...turn,answer,rule,retry,hint,prompt:REACTIONS[key][0],cn:REACTIONS[key][1]}
 }
 if(place.id==='diner'&&index===0&&i===1&&REACTIONS[st.branch])return {...turn,prompt:REACTIONS[st.branch][0]+' '+turn.prompt,cn:REACTIONS[st.branch][1]+turn.cn};
 if(place.id==='studio'&&index===1&&i===1&&st.branch==='file')return {...turn,prompt:REACTIONS.file[0],cn:REACTIONS.file[1]};
 return turn
}
function sceneSpeech(){
 if(!scene)return {line:''};
 const {place,task,st,mode}=scene;
 const turn=getTurn();let line=st.done?task.end:st.lastRetry||turn.prompt;
 if(st.done&&place.id==='camera'&&scene.index===0&&['one','two'].includes(st.copies))line=REACTIONS[st.copies][0]+' '+line;
 return {speaker:place.speaker,line,sub:scene.show,speed:scene.slow}
}
function createScene(id,n,m){
 const place=locationOf(id),same=place.id===S.lastScene&&S.profile.visit?.id===place.id;
 const index=Number.isInteger(+n)&&String(+n)===n&&place.tasks[+n]?+n:same&&n==null?S.profile.visit.index:0;
 const mode=routeModes.some(([k])=>m===k)?m:same&&n==null&&S.profile.visit?.mode||'live';
 const key=worldKey(place.id,index,mode);
 const task=place.tasks[index]||place.tasks[0];
 const st=S.dialogues[key]??={step:0,history:[],branch:'',lastRetry:'',done:false};
 const remembered=scene?.key===key?scene:null;
 scene={place,task,index,key,mode,st,show:remembered?.show??(mode!=='call'&&!S.settings.conceal),slow:remembered?.slow??false};
 S.lastScene=place.id;S.profile.visit={id:place.id,index,mode};
 S.visited[key]=day();save(false);
 return showScene()
}
function sceneControls(){
 const {place,task,index,mode,st}=scene, speech=sceneSpeech();
 const translated=st.done?'':st.lastRetry?getTurn()?.hint:getTurn()?.cn;
 if(st.done)return '<div class="conversation farewell"><div class="speech"><div class="speaker">'+place.speaker+'<i></i></div>'+readLink(speech.line,'say world-line')+'</div>'+btn('回看这段对话 '+arrow(),'scene-log','primary')+'</div>';
 const part=talkBar(speech).replace('data-say=', 'data-rate="'+(scene.slow?.74:1)+'" data-say=');
 const userAsked=st.lastRetry||st.again;
 const message=mode==='letter'?part.replace('打字回答','写回复').replace(/<button[^>]+data-act="speak"[\s\S]*?<\/button>/,''):part;
 return message+(userAsked?'<div class="under-prompt"><span class="quiet">'+(st.lastRetry?'对方还有点不明白。':'现在再听一次。')+'</span>　'+btn(st.lastRetry?'换个说法':'听完了，继续','original-line')+(st.lastRetry?'　'+btn('自己核对','self-check'):'')+'</div>':'')+
 (st.showCN?'<div class="under-prompt">'+esc(translated)+'</div>':'')
}
function precedingNote(){
 const {place,mode,task,st}=scene;
 if(mode==='live')return sceneArt(place.id,place.desc);
 if(mode==='call')return '<div class="voice-only">'+backTitle('回到街区','street')+'<div class="call-zone"><div class="kicker">通话练习　/　'+place.title+'</div><h1>'+esc(task.title)+'</h1><p>'+esc(task.goal)+'</p><div class="actions">'+btn(icon('sound',21)+'接听这句','repeat','primary')+'</div></div></div>';
 const gap=mode==='gap';
 return '<div class="voice-only">'+backTitle('回到街区','street')+'<div class="call-zone"><div class="kicker">'+(gap?'和同伴确认':'收到一张便条')+'　/　'+place.title+'</div><h1>'+esc(task.title)+'</h1>'+
 (gap&&!st.asked&&!st.done?'<p>你只听到了现场的问题。先问一下同伴，他知道更多细节。</p><form data-form="clue" class="quick-write"><div class="actions"><input name="message" aria-label="用英文询问同伴" placeholder="Do you know…?" maxlength="400" required><button class="primary">问同伴</button>'+btn('帮我开个头','ask-example')+'</div><p role="status" class="feedback"></p></form>':
 '<p class="quote-line" lang="en">'+esc(task.clue)+'</p><div class="actions">'+soundBtn(task.clue,'听便条')+pin(task.clue,task.goal,3)+'</div>')+'</div></div>'
}
forms.clue=(f,d)=>{
 if(!/[a-z]{2}/i.test(d.message)||!/\b(who|where|what|when|how|which|why|can|may|could|do|does|tell|check|need|please|is|would|any|will|have|help)\b/i.test(d.message)){$('.feedback',f).textContent='用英语提出问题，例如 What do I need to know?';return}
 scene.st.asked=d.message.trim();save();redraw(true);playLine(scene.task.clue,null)
};
act['ask-example']=b=>{b.form.elements.message.value=REACTIONS.clue[0];b.form.elements.message.focus()};
function showScene(){
 const {place,task,index,mode,st}=scene,next=place.tasks[index+1],lastHere=S.worldMemory[place.id];
 const recommendations=UNITS.filter(u=>u.scene===place.id).sort((a,b)=>Math.abs(stageNumber(unitById(a.id).level)-stageNumber(task.level))-Math.abs(stageNumber(unitById(b.id).level)-stageNumber(task.level))).slice(0,3);
 return '<section class="world '+(mode!=='live'?'compact-world':'')+'">'+precedingNote()+
 (mode==='gap'&&!st.asked&&!st.done?'<div class="need-clue quiet">问过同伴，再接着和'+place.speaker+'聊。</div>':'<div id="talking" aria-live="polite">'+sceneControls()+'</div>')+
 '<div class="scene-more"><div class="rowline"><div class="kicker">'+link(place.title,'street/'+place.id)+'　/　'+task.level+'　/　'+(st.done?'已完成':(st.step+1)+' of '+task.turns.length)+'</div><div class="actions">'+btn('对话记录','scene-log')+btn('重来','scene-reset')+toolSettings()+'</div></div>'+
 '<h2>'+esc(task.title)+'</h2><p class="muted">'+esc(st.done?'你带回了'+task.object+'。可以在下面回看，挑一句下次还想用的话。':mode==='gap'&&!st.asked?'先打听一下发生了什么。':task.goal)+'</p>'+
 (lastHere&&!st.done?'<p class="quiet">上次在这里　'+esc(lastHere.object)+(place.id==='camera'&&S.profile.nickname?'　名牌上写着 '+esc(S.profile.nickname):'')+(place.id==='diner'&&S.profile.order?'　'+esc(S.profile.order):'')+'</p>':'')+
 (st.done?'<div class="actions">'+(next?link('下一件事 · '+esc(next.title)+' '+arrow(),worldRoute(place.id,index+1,mode),'primary inline'):'')+link('去别处走走 '+arrow(),'street')+'</div>'+transcriptBody(true):'')+
 '<h3>换个方式试试</h3>'+subnav(routeModes.map(([m,t])=>[worldRoute(place.id,index,m),t,m]),mode)+
 '<div class="actions">'+link('这里的全部情境 '+arrow(),'street/'+place.id)+(st.done?'':btn(st.showCN?'收起中文':'看看中文','translation-world'))+'</div>'+
 '<h3>想翻教材时</h3>'+listUnits(recommendations.map(u=>unitById(u.id)))+streetHelp()+'</div></section>'
}
pages.world=()=>createScene(S.lastScene||'camera');pages.place=createScene;pages.street=streetPage;
function updateTalk(play=false){
 const area=$('#talking');if(!area)return;
 area.innerHTML=sceneControls();
 if(play)act.repeat()
}
act.repeat=()=>playLine(sceneSpeech().line,$('#talking .say'),scene.slow?.74:1,true);
act.slower=()=>{scene.slow=!scene.slow;updateTalk(true)};
act.subtitles=()=>{scene.show=!scene.show;updateTalk(false)};
act['translation-world']=b=>{scene.st.showCN=!scene.st.showCN;save();b.textContent=scene.st.showCN?'收起中文':'看看中文';updateTalk()};
act['original-line']=()=>{scene.st.lastRetry='';scene.st.again=false;save();updateTalk(true)};
act['scene-reset']=()=>confirmAction('从这件事的开头再来？','这一轮的对话会清空。已收藏的句子和录音仍然保留。','重新开始',()=>{delete S.dialogues[scene.key];save();redraw()});

function transcriptBody(all=false){
 const {st,task,place,mode}=scene;
 const accepted=st.history.filter(x=>x.ok);
 const entries=all?accepted:st.history;
 const opening=st.asked?'<p class="quiet">我问同伴　'+esc(st.asked)+'</p><p>'+esc(task.clue)+'</p>':'';
 return '<div class="transcript">'+opening+(entries.length?entries.map(x=>'<article><div class="rowline"><div class="kicker">'+place.speaker+'</div>'+pin(x.prompt,x.cn,0)+'</div>'+readLink(x.prompt,'say transcript-line')+'<p class="quiet">'+esc(x.cn)+'</p><div class="rowline"><div class="kicker">我'+(x.manual?'　·　自行核对':x.assist?'　·　看过示例':x.ok?'':'　·　当时的尝试')+'</div>'+pin(x.reply,x.cn,3)+'</div><p class="my-line">'+esc(x.reply)+'</p>'+
 (x.ok&&x.example&&!matchText(x.example,x.reply)?fold('另一种说法','<p lang="en">'+esc(x.example)+'</p><div class="actions">'+soundBtn(x.example,'听一遍')+pin(x.example,x.cn,3)+'</div>'):'')+'</article>').join(''):'<p class="quiet">回答之后可以在这里回听、对照和收藏。分支根据关键信息判断，没被接住时也可以自己核对。</p>')+'</div>'+(st.done?'<h3>下次怎么说？</h3>'+noteArea('visit-'+scene.key,'补上一点你没来得及说的信息，或者把当时卡住的地方重写一遍。',3):'')
}
act['scene-log']=()=>popup(scene.task.title,transcriptBody(),'wide',stopSound);
function openReply(message='',withTake=false){
 if(!scene||scene.st.done)return;
 const {mode,task,st}=scene,speech=sceneSpeech(),turn=getTurn();
 const ask=scene.show?readLink(speech.line,'say transcript-line'):soundBtn(speech.line,'再听一遍');
 const k='answer-'+scene.key+'-'+st.step;stopSound();
 popup(mode==='letter'?'回一条消息':'回答'+speech.speaker,
 (message?'<p class="warning">'+esc(message)+'</p>':'')+
 '<div class="actions">'+ask+'</div><p class="quiet">'+esc(task.goal)+'</p>'+
 (withTake?takeHTML()+'<p class="quiet">先回听。'+(S.settings.recognize&&canRecognize?'如果没有转出文字，可以手动输入。':'用英语写下你刚才说的关键词，或自行核对。')+'</p>':'')+
 '<form data-form="answer" class="stack" '+attrs({key:k})+'><label>'+ (mode==='letter'?'你的英文留言':'用英语回答')+(mode==='letter'?'<textarea name="reply" id="reply-input" rows="4" maxlength="1600" data-draft="'+k+'" required>'+esc(S.drafts[k])+'</textarea>':
 '<input type="text" id="reply-input" name="reply" autocomplete="off" spellcheck="false" value="'+esc(withTake?'':S.drafts[k]||'')+'" placeholder="'+(st.step===0&&scene.place.id==='camera'&&scene.index===0?'可以直接拼自己的昵称':'也可以只说关键词')+'" maxlength="700" required data-draft="'+k+'">')+'</label><div class="actions"><button class="primary">发送</button>'+btn('提示','hint')+btn('自己核对','self-check')+'</div></form>'+
 (turn.quick&&mode==='live'?'<div class="fast"><p class="quiet">也可以选一句</p>'+turn.quick.map(t=>btn(esc(t),'quick-answer','quick-option',attrs({value:t}))).join('')+'</div>':''),
 '',clearTake);
 if(!withTake)$('#reply-input').focus();
}
act.type=()=>openReply();
act['quick-answer']=b=>{const input=$('#reply-input');input.value=b.dataset.value;input.form.dataset.quick='1';input.form.requestSubmit()};
act.hint=()=>{
 const {place,task,st}=scene,t=getTurn();
 if(modal.open&&$('#reply-input')){
  if($('#inner-hint')){$('#inner-hint').scrollIntoView({block:'center'});return}
  $('.sheet-body',modal).insertAdjacentHTML('beforeend','<div id="inner-hint">'+sceneHint(t)+'</div>');$('#inner-hint').scrollIntoView({block:'nearest'});return
 }
 popup('要做的事','<div class="kicker">'+esc(task.title)+'</div><p>'+esc(task.goal)+'</p>'+sceneHint(t)+'<div class="actions">'+btn('我来试试','type','primary')+btn('先听一遍','hint-audio')+'</div>','',stopSound);
};
function sceneHint(t){
 return fold('对方在问什么','<p>'+esc(t.cn)+'</p>'+soundBtn(t.prompt,'听原句'))+
 fold('给我一点提示','<p>'+esc(t.hint)+'</p>')+
 fold('看看完整说法','<p class="quote-line">'+esc(t.answer)+'</p><div class="actions">'+soundBtn(t.answer,'听示例')+btn('填入回答框','fill-world','',attrs({value:t.answer}))+pin(t.answer,t.cn,3)+'</div>')+
 '<p class="quiet">没听清时</p><div class="actions">'+btn('Again, please.','again-please')+btn('A little slower, please.','slow-please')+'</div>'
}
act['hint-audio']=()=>playLine(getTurn().prompt,null,scene.slow?.74:1,true);
act['fill-world']=b=>{const txt=b.dataset.value;if(!$('#reply-input'))openReply();const input=$('#reply-input');input.value=txt;input.form.dataset.quick='1';input.dispatchEvent(new Event('input',{bubbles:true}));input.focus()};
act['again-please']=()=>acceptWords('Again, please.',true);
act['slow-please']=()=>acceptWords(REACTIONS.slow[0],true);
act['self-check']=()=>{
 const {st}=scene,t=getTurn(),last=st.history.at(-1);
 const attempt=$('#reply-input')?.value.trim()||((last&&!last.ok&&!last.clarify)?last.reply:'');
 const target='<div class="kicker">你要表达的意思</div><p>'+esc(t.hint)+'</p><div class="kicker top-gap">一种说法</div>'+readLink(t.answer,'say transcript-line')+
 '<form data-form="self-answer" class="stack"><label>自己刚才说了什么？<textarea name="reply" maxlength="1600" rows="2" placeholder="用英语记下你的意思" required>'+esc(attempt)+'</textarea></label><p class="quiet">你可以自行判断这句话是否传达了需要的信息。这一步会记为「自行核对」。</p><div class="actions"><button class="primary">意思达到了，继续</button>'+btn('再说一次','type')+'</div></form>';
 if($('#reply-input')){if(!$('#manual-check'))$('.sheet-body',modal).insertAdjacentHTML('beforeend','<div id="manual-check">'+target+'</div>');$('#manual-check').scrollIntoView({block:'nearest'});return}
 popup('自己核对',target,'',stopSound)
};
forms['self-answer']=(f,d)=>{if(!/[a-z]/i.test(d.reply)){toast('写下英文关键词就行。');return}acceptWords(d.reply,false,true)};
function plainMatch(s,v){return (' '+s+' ').includes(' '+normLight(v)+' ')}
function gradeMessage(rule,words){
 const s=normLight(words).replace(/(\d)(?:st|nd|rd|th)\b/g,'$1');
 const found=(...opts)=>opts.some(x=>plainMatch(s,x));
 const no={ok:false};
 if(!s)return no;
 if(rule==='@name'||rule==='@lin'){
  let target=words.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/^(?:(?:yes|yeah|sure|ok(?:ay)?|of course|hello|hi|certainly)[,.! ]+)+/,'').replace(/^(?:(?:i am|i'm|im|it's|its|my (?:last )?name is|that's|that is|call me|the name is|i spell it|you spell it|this is)[ ,.:]+)+/,'').replace(/(?:[., ]+(?:please|thanks|thank you))[.! ]*$/,'').trim();
  const spell=target.match(/(?:\b[a-z](?:[,\s.-]+|$)){2,}[a-z]?[.,!?]*$/);
  if(spell)target=spell[0];
  if(!spell&&/^(?:i|my|we|you|please|it|no|not|the|a|can|could|what|do|give|want|tell|show|say|sorry|need|have|help|i'd|don't|i'm)\b/i.test(target))return no;
  if(/^(yes|no|okay|ok|yeah|sure|hey|hello|hi|i can|what|why|sorry|thanks|thank you|name|the|idk|dont know|please|nope|again|of course|i dont know|no thanks|nothing|fine|later)[.!?]*$/.test(target)||!/^[a-z, .'-]+$/.test(target))return no;
  const name=target.replace(/[^a-z]/g,'').toUpperCase();
  if(name.length<2||name.length>22||!spell&&target.split(/\s+/).length>3)return no;
  return {ok:rule==='@lin'?name==='LIN':true,nickname:name}
 }
 if(rule==='bike/bicycle/cycle/cat'){
  const positive=s.replace(/\b(?:not|dont want|do not want|no|without|isnt|is not) (?:the |a |any )?(?:one (?:with|showing) (?:a |the )?)?(?:bike|bicycle|cycle|cat)\b/g,' ');
  return {ok:/\b(bike|bicycle|cycle|cat)\b/.test(positive)}
 }
 if(rule==='@code')return {ok:s.replaceAll('double zero','00').replaceAll('double oh','00').replaceAll('oh','0').replaceAll('zero','0').replaceAll('six','6').replaceAll('eight','8').replaceAll(' ','').replace(/^(?:its|code|thecodeis|number|mycodeis)/,'')==='0068'};
 if(rule==='@chilli'){
  if(found('too much','too hot','too spicy','less','went too far','too many','broth','milder','too salty','a bit much'))return {ok:true,branch:'mild'};
  if(found('enough','no','nope','stop','fine','perfect','dont','do not','good','thats all','no more'))return {ok:true,branch:'stop'};
  if(found('more','a little','yes','yeah','please','a bit','extra','another','one more'))return {ok:true,branch:'more'};
  return no
 }
 if(rule==='@lighter'){
  const shade=found('colour','color','shade','brighter','brightness','light','lighting','lighter colour','hue','colour value');
  const weight=found('weight','weighs','heavy','mass','lighter material');
  const file=found('file','files','size','download','memory','megabytes','smaller','file size');
  if(file||shade||weight)return {ok:true,branch:file?'file':shade?'shade':'weight'};
  return no
 }
 return {ok:rule.split('+').every(group=>group.split('/').some(x=>plainMatch(s,x)))}
}
forms.answer=(f,d)=>{if(!d.reply.trim())return;acceptWords(d.reply,!!f.dataset.quick)};
function acceptWords(words,assist=false,manual=false){
 if(!scene||scene.st.done)return;
 const {place,task,st,index,mode}=scene,turn=getTurn(),reply=words.trim().slice(0,1600),i=st.step;
 const s=normLight(reply),slower=/\b(slow|slower|slowly|slow down)\b/.test(s);
 const clarify=!manual&&(slower||/^(?:pardon|what|sorry|beg your pardon|again|come again|once more)(?: please)?$/.test(s)||/\b(say (that|it) again|could you repeat|please repeat|repeat (that|it|please)|didnt catch|did not catch|say it once more)\b/.test(s));
 const answer=gradeMessage(turn.rule,reply);
 const ok=!clarify&&(manual||answer.ok);
 st.history.push({prompt:turn.prompt,cn:turn.cn,reply,example:turn.answer,ok,manual,assist,clarify});if(st.history.length>75)st.history.shift();
 delete S.drafts['answer-'+scene.key+'-'+i];st.again=clarify;st.lastRetry='';st.showCN=false;
 if(clarify){if(slower)scene.slow=true}
 else if(!ok){st.lastRetry=place.id==='camera'&&index===0&&i===1&&plainMatch(s,'boat')?REACTIONS.wrong[0]:turn.retry;
 }else{
  if(answer.nickname&&turn.rule==='@name')S.profile.nickname=answer.nickname;
  if(answer.branch)st.branch=answer.branch;
  if(place.id==='camera'&&index===0&&i===2)st.copies=['two','both','2'].some(w=>plainMatch(s,w))?'two':'one';
  if(place.id==='diner'&&index===0&&i===0)S.profile.order=({stop:'两勺就好',more:'多加一点辣',mild:'加汤冲淡一些'})[answer.branch]||'自己选的口味';
  st.step++;st.done=st.step>=task.turns.length;
  if(st.done){
   const info={id:place.id,index,mode,object:task.object,date:day()};
   S.worldMemory[place.id]=info;S.work.unshift(info);S.work=S.work.slice(0,150);
  }
 }
 save();dismiss();
 if(st.done){redraw(true);if(mode==='live')$('.conversation')?.scrollIntoView({block:'center'})}
 else updateTalk();
 if(mode!=='letter')act.repeat()
}
