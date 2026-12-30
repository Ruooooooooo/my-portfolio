"use strict";
function libNav(which){
 return subnav([['library','分级读物','reads'],['library/short','课内短文','short'],['library/mine','我的书架','mine'],['library/desk','词句检索','desk'],['article/a20','外部读物与原声','where']],which)
}
const readingById=id=>READINGS.find(x=>x.id===id);
function matchesQuery(q,...vals){return vals.join(' ').toLowerCase().includes(q.toLowerCase().trim())}
function bookFindOptions(which='reads',level='all'){
 const r='library/'+which+'/';
 return '<div class="find-row"><label class="search">'+icon('search',19)+'<input aria-label="搜索读物" type="search" data-input="shelf" placeholder="搜篇名、原句或中文"></label>'+btn(icon('plus',19)+' 自己带一篇','new-text')+'</div>'+
 (which==='mine'?'':'<nav class="levels">'+[['all','全部'],...levels.map(l=>[l.id,l.id])].map(([k,t])=>link(t,r+k,k===level?'current':'')).join('')+'</nav>');
}
function shelfList(which,level='all',q=''){
 const mine=which==='mine',short=which==='short';
 const filtered=x=>(level==='all'||!level||x.level===level);
 const empty=mine&&!S.texts.length?'<div class="empty"><h3>先放一本想读的进去</h3><p>可以粘贴英文、导入纯文本或字幕，再配一段自己的音频。内容保存在这台设备的浏览器中。</p><div class="actions">'+btn('导入材料','new-text','primary')+'</div></div>':'<div class="empty">没有找到。试试改用一个短一点的词，或者切到全部级别。</div>';
 if(mine)return S.texts.filter(x=>matchesQuery(q,x.title,x.text,x.note)).map(x=>link('<span class="folio">'+(x.audio?icon('sound'):'Aa')+'</span><div><h3>'+esc(x.title)+'</h3><p>'+esc(x.note||'本机材料')+'　·　'+esc(x.created.slice(0,10))+'</p></div><span class="quiet">'+countWords(x.text)+' 词</span>'+arrow(),'reader/'+x.id,'toc-row')).join('')||empty;
 if(short){
  const found=BOOK.courses.filter(x=>filtered(x)&&matchesQuery(q,x.id,x.title,x.cn,x.en,unitData(x.id).en,unitData(x.id).cn));
  return found.map(c=>{const u=unitData(c.id);return link('<span class="folio">'+c.id+'</span><div><h3>'+esc(c.title)+'</h3><p lang="en">'+esc(u.en.split('^')[0])+'</p></div><span class="quiet">'+countWords(u.en)+' 词</span>'+arrow(),'story/'+c.id,'toc-row')}).join('')||empty
 }
 const found=READINGS.filter(x=>filtered(x)&&matchesQuery(q,x.title,x.cn,x.text,x.zh.join(' '),x.words.flat(),x.kind));
 return found.map(x=>'<a href="#story/'+x.id+'" class="reading-row"><span class="folio">'+x.level+'</span><div><h3 lang="en">'+esc(x.title)+'</h3><p>'+esc(x.cn)+'　·　'+esc(x.kind)+(S.shelf.includes(x.id)?'　·　读过':'')+'</p></div><span class="quiet">'+countWords(x.text)+' 词</span>'+arrow()+'</a>').join('')||empty
}
function lookupResults(q){
 const lines=[];
 for(const u of UNITS){
  const c=unitById(u.id);
  const matched=u.vocab.filter(([e,z])=>matchesQuery(q,e,z));
  if(q)matched.push(...[[u.ref,u.src],[c.en,c.cn],[CLOSE_READ[u.id].en,CLOSE_READ[u.id].cn]].filter(v=>matchesQuery(q,...v)));
  for(const p of matched)lines.push({p,where:'read/'+c.id,cap:c.id+' · '+c.title});
 }
 for(const r of READINGS)for(const p of r.words)if(matchesQuery(q,...p))lines.push({p,where:'story/'+r.id,cap:r.title});
 for(const t of PRACTICE)for(const p of t.words)if(matchesQuery(q,...p))lines.push({p,where:'test/'+t.id,cap:sectionsEx[t.exam]+' · '+t.title});
 if(!q)lines.sort((a,b)=>a.p[0].localeCompare(b.p[0],'en'));
 return '<div class="quiet lookup-count">'+(q?'找到 '+lines.length+' 处':'共 '+lines.length+' 条教材、读物和考试搭配，输入关键词也能查例句。')+'</div>'+lines.map(o=>'<div class="lookup-row">'+phrase(...o.p)+link(esc(o.cap)+' '+arrow(),o.where)+'</div>').join('')+(lines.length?'':'<div class="empty">这个词还没收在课内词句里。可以自己记一条。</div>')
}
inputs.lookup=t=>{$('#dictionary').innerHTML=lookupResults(t.value)};
function libraryPage(which='reads',lv='all'){
 if(!['mine','short','desk','reads'].includes(which))which='reads';
 const top='<div class="page collection library"><div class="rowline"><h1>图书馆</h1>'+toolSettings()+'</div>'+libNav(which);
 if(which==='desk')return top+'<div class="find-row"><label class="search">'+icon('search',19)+'<input type="search" data-input="lookup" aria-label="查课内词语" placeholder="查中英词语和例句"></label>'+btn('记一条','new-note')+'</div><div id="dictionary">'+lookupResults('')+'</div></div>';
 const next=readingById(S.profile.reading)||(READINGS.find(r=>!S.shelf.includes(r.id))||READINGS[0]);
 return top+(which==='reads'?'<div class="booktop readbook"><div><div class="kicker">'+(S.profile.reading?'接着读':'本期短篇')+'　·　'+esc(next.level)+'</div>'+link(esc(next.title)+' '+arrow(),'story/'+next.id,'resume')+'<p class="muted">'+esc(next.cn)+'　/　'+esc(next.kind)+'</p></div>'+vignette(6)+'</div>':'')+
 bookFindOptions(which,lv)+'<div id="shelf-list" class="'+which+'">'+shelfList(which,lv)+'</div></div>'
}
inputs.shelf=t=>{const x=where();$('#shelf-list').innerHTML=shelfList(x[1]||'reads',x[2],t.value)};
function sentencePanel(en,cn,i,k){
 return '<section class="paragraph" '+attrs({n:i})+'><div class="paragraph-en"><p lang="en">'+esc(en)+'</p><div class="paragraph-actions">'+btn(icon('sound',20),'say','audio-link',attrs({say:en})+' aria-label="朗读第'+(i+1)+'段" title="朗读本段"')+pin(en,cn,4)+'</div></div>'+
 (cn?'<p class="translation" hidden>'+esc(cn)+'</p>':'')+'</section>'
}
function storyPage(id){
 const r=readingById(id),unit=unitData(id);
 if(!r&&!unit)return libraryPage();
 const book=unitById(id),line=r?r.text:unit.en,text=line.split('^'),zh=r?r.zh:unit.cn.split('^'),title=r?r.title:book.title;
 const idx=r?READINGS.indexOf(r):book.n,level=r?r.level:book.level;
 if(r){S.profile.reading=id;save(false)}
 return '<div class="page textpage story">'+
 '<div class="rowline">'+backTitle(r?'分级读物':'课内短文',r?'library':'library/short/'+level)+toolSettings()+'</div>'+
 sectionHead(level+'　/　'+countWords(line)+' 词',title,r?r.cn+'　·　'+r.kind:'课内短文　·　'+id)+
 '<article class="read-passage passage"><div class="reader-tools">'+soundBtn(line,'听全文')+btn('纯听','blind')+btn('对照中文','translations')+btn('摘录选中内容','selection')+'</div>'+
 '<div class="visible-text">'+text.map((t,i)=>sentencePanel(t,zh[i],i,id)).join('')+'</div><div class="blind-text" hidden>先听到结尾。哪一句让你改变了最初的猜想？</div></article>'+
 '<div class="unit-body">'+(r?quiz('story-'+id,r.ask,r.answers,r.why)+'<h2>回到原句</h2>'+r.words.map(p=>phrase(...p)).join('')+'<h3>合上书再想一下</h3><p>'+esc(r.task)+'</p>':closeReading(id)+words(unit)+'<h3>读完后试试</h3><p>'+esc(book.tasks[2])+'</p>')+
 noteArea('story-'+id,'用一两句英语记下你还记得的事。',4)+
 '<div class="actions">'+btn('录一遍复述','record-free')+link('翻到相关课 '+arrow(),'read/'+(r?r.unit:id))+link('去'+sceneTitle(r?r.scene:unit.scene)+' '+arrow(),r?worldRoute(r.scene,nearestTask(r.scene,r.level)):worldLink(unit))+'</div></div>'+
 '<footer class="endpage">'+btn((S.shelf.includes(id)?icon('check')+'读过了':'标为已读'),'story-done','',attrs({id}))+((r?READINGS:BOOK.courses)[idx+1]?link('下一篇 '+arrow(),'story/'+(r?READINGS:BOOK.courses)[idx+1].id,'primary inline'):link('回书架 '+arrow(),'library'))+'</footer></div>'
}
act['story-done']=b=>{const id=b.dataset.id;if(S.shelf.includes(id)){S.shelf=S.shelf.filter(x=>x!==id);b.textContent='标为已读'}else{S.shelf.push(id);b.innerHTML=icon('check')+'读过了'}save()};
act.blind=b=>{
 const p=b.closest('.passage'),text=$('.visible-text',p),speech=$('.blind-text',p);
 text.hidden=!text.hidden;speech.hidden=!text.hidden;b.textContent=text.hidden?'显示原文':'纯听';
 const t=$('[data-act=translations]',p);if(t)t.hidden=text.hidden
};
let selectedText='';
document.addEventListener('selectionchange',()=>{
 const sel=window.getSelection();
 if(sel&&!sel.isCollapsed&&root.contains(sel.anchorNode)&&root.contains(sel.focusNode))selectedText=sel.toString().trim().slice(0,7000)
});
act.selection=()=>noteEditor(null,{category:4,en:selectedText,cn:'',memo:$('.section-head h1')?.textContent||''});
function userTextDialog(x=null){
 popup(x?'编辑材料':'放上我的书架','<form class="stack" data-form="personal" '+attrs({id:x?.id||''})+'><label>导入文本或字幕<input type="file" accept=".txt,.md,.srt,.vtt,text/plain" data-input="paste-text"></label><label>题目<input name="title" maxlength="150" value="'+esc(x?.title)+'" required placeholder="例如　今天看的材质教程"></label><label>来源或备注<input name="note" maxlength="250" value="'+esc(x?.note)+'" placeholder="网址、集数或自己的问题"></label><label>英文原文或字幕<textarea name="text" rows="7" maxlength="150000" placeholder="可以直接粘贴，按换行分段。字幕会保留时间点。">'+esc(x?.text)+'</textarea></label><label>'+(x?.audio?'替换音频，留空保留原文件':'可选的配套音频')+'<input type="file" name="audio" accept="audio/*,.mp3,.wav,.m4a,.webm,.ogg"></label><p class="quiet">本地保存，无需注册。单篇最多十五万字，音频上限 40 MB。请使用有权使用的材料，并定期从积累本导出完整备份。</p><div class="rowline"><button class="primary">保存到书架</button>'+(x?btn('删除材料','delete-personal','danger',attrs({id:x.id})):'')+'</div><p role="alert" class="warning"></p></form>','wide');
}
act['new-text']=()=>userTextDialog();
act['edit-personal']=b=>userTextDialog(S.texts.find(x=>x.id===b.dataset.id));
inputs['paste-text']=async el=>{
 const f=el.files[0];if(!f)return;
 const t=el.form.elements,warning=$('.warning',el.form);if(f.size>850000){warning.textContent='文件太大，可以分章节导入。';el.value='';return}
 const text=await f.text();
 if(text.length>150000){warning.textContent='正文超过十五万字，请分段导入。';el.value='';return}
 if(!t.title.value)t.title.value=f.name.replace(/\.(txt|md|srt|vtt)$/i,'');t.text.value=text;warning.textContent=''
};
function audioMime(file){
 const ext=file.name.split('.').at(-1).toLowerCase();
 return /^audio\/[\w.+-]+$/i.test(file.type)?file.type:({webm:'audio/webm',ogg:'audio/ogg',mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',flac:'audio/flac',opus:'audio/ogg'})[ext]||''
}
forms.personal=async(f,d)=>{
 const old=S.texts.find(x=>x.id===f.dataset.id),warning=$('.warning',f),a=d.audio;
 if(!d.title.trim()||!d.text.trim()&&!a?.size&&!old?.audio){warning.textContent='填写标题，再放一段文字或一段音频。';return}
 if(a.size>40*1024*1024||a.size&&!audioMime(a)){warning.textContent='请选小于 40 MB 的音频文件。';return}
 const x={id:old?.id||idgen(),title:d.title.trim(),created:old?.created||stamp(),text:d.text.trim(),note:d.note.trim(),audio:old?.audio||''};
 const before=S.texts;const send=$('.primary',f);send.disabled=true;
 try{
  if(a.size){x.audio=idgen();await audioStore('put',x.audio,a.slice(0,a.size,audioMime(a)))}
  S.texts=[x,...S.texts.filter(z=>z.id!==x.id)];save();
  if(!persistOK)throw Error();
  if(a.size&&old?.audio)audioStore('delete',old.audio).catch(()=>{});
  dismiss();go('reader/'+x.id)
 }catch{
  S.texts=before;save();send.disabled=false;
  if(a.size&&x.audio&&x.audio!==old?.audio)audioStore('delete',x.audio).catch(()=>{});
  warning.textContent='浏览器的本机存储暂时不可用或已满。原来的材料仍然保留。'
 }
};
act['delete-personal']=b=>{
 const x=S.texts.find(v=>v.id===b.dataset.id);
 if(x)confirmAction('删除这份材料？','正文和配套音频会删掉。已经存入积累本的摘录仍然保留。','删除',()=>{
  const before=S.texts;S.texts=S.texts.filter(d=>d.id!==x.id);delete S.drafts['reader-'+x.id];save();if(!persistOK){S.texts=before;return}if(x.audio)audioStore('delete',x.audio).catch(errorMsg);go('library/mine')
 })
};

function readTime(s){let a=s.replace(',','.').split(':').map(Number);return a.reduce((v,z)=>v*60+z,0)}
function fmtTime(n){if(!isFinite(n))return '—';return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')+'.'+Math.floor(n*10)%10}
function readingLines(str){
 const raw=str.replace(/\r/g,'').trim(),r=[];
 const timed=/(?:\d+:)?\d{1,2}:\d\d[,.]\d+\s*-->/;
 if(timed.test(raw)){
  for(const part of raw.split(/\n\s*\n/)){
   const m=part.match(/((?:\d+:)?\d{1,2}:\d\d[,.]\d+)\s*-->\s*((?:\d+:)?\d{1,2}:\d\d[,.]\d+)[^\n]*\n([\s\S]*)/);
   if(!m)continue;
   const text=m[3].replace(/<[^>]+>/g,'').replace(/\n/g,' ').trim(),start=readTime(m[1]),end=readTime(m[2]);
   if(text&&end>start)r.push({start,end,text})
  }
 }
 if(r.length)return r;
 return raw.split(/\n+/).map(s=>s.trim()).filter(Boolean).flatMap(s=>s.match(/.{1,660}(?:\s+|$)|.{1,660}/gu)||[]).map(s=>({text:s.trim()}))
}
let player=null;
function paintA(){
 if(!player)return;const {start,end,a,repeat}=player;
 const t=$('#repeat-info');
 if(t)t.textContent=(repeat?'循环中　':'')+'A '+(start==null?'—':fmtTime(start))+'　B '+(end==null?'—':fmtTime(end));
 const b=$('[data-act="ab-repeat"]');if(b)b.textContent=repeat?'取消循环':'循环 A–B'
}
act['set-a']=()=>{if(player){player.repeat=false;player.start=player.a.currentTime;player.end=null;paintA()}};
act['set-b']=()=>{if(player){const v=player.a.currentTime;if(player.start==null||v<=player.start+.12){toast('先设好 A，再在后面一点设 B。');return}player.end=v;paintA()}};
function loopAudio(a){stopSound();a.play().catch(()=>toast('声音未能播放，请检查音频格式。'))}
act['ab-repeat']=()=>{
 if(!player)return;
 if(player.repeat){player.repeat=false;paintA();return}
 if(player.start==null||player.end==null){toast('在进度条上选两处，分别设为 A 和 B。');return}
 player.repeat=true;player.a.currentTime=player.start;loopAudio(player.a);paintA()
};
act['cue-audio']=b=>{
 if(!player){toast('声音正在读取，稍后再试。');return}
 const {a}=player;if(+b.dataset.start>=a.duration){toast('这个时间点超出音频长度。');return}
 player.start=+b.dataset.start;player.end=Math.min(+b.dataset.end,isFinite(a.duration)?a.duration:+b.dataset.end);
 player.repeat=true;a.currentTime=player.start;paintA();loopAudio(a)
};
inputs['media-speed']=el=>{if(player)player.a.playbackRate=+el.value};
async function attachMedia(x){
 const a=$('#user-audio');if(!a)return;
 try{
  const file=await audioStore('get',x.audio);
  if(!a.isConnected)return;
  if(!file)throw Error();
  const url=URL.createObjectURL(file);a.src=url;
  let media=player={a,start:null,end:null,repeat:false};
  a.playbackRate=+$('#media-speed').value;
  a.ontimeupdate=()=>{if(media.repeat&&a.currentTime>=media.end)a.currentTime=media.start};
  a.onended=()=>{if(media.repeat){a.currentTime=media.start;loopAudio(a)}};
  a.onerror=()=>{if(a.isConnected)toast('浏览器无法解码这个文件。可以替换成 MP3 或 WAV 再试。',4200)};
  a.onplay=()=>stopSound();
  onLeavePage(()=>{a.pause();a.onerror=null;a.onended=null;a.ontimeupdate=null;a.onplay=null;URL.revokeObjectURL(url);if(player===media)player=null});
  paintA()
 }catch{if(a.isConnected)$('#audio-warning').textContent='这里没有找到配套音频。可以从编辑里再选一份文件。'}
}
let personalLines=[],personalHasFile=false;
function displayPersonal(n=0){
 const lines=personalLines.slice(n,n+60);
 return lines.map((o,i)=>'<section class="paragraph"><div class="paragraph-en"><div class="text-run">'+(o.start!=null?(personalHasFile?btn(fmtTime(o.start),'cue-audio','cue',attrs({start:o.start,end:o.end})+' title="循环播放本句"'):'<span class="quiet cue">'+fmtTime(o.start)+'</span>'):'')+'<p dir="auto">'+esc(o.text)+'</p></div><div class="paragraph-actions">'+btn(icon('sound',20),'say','audio-link',attrs({say:o.text})+' aria-label="浏览器朗读本段" title="浏览器朗读"')+pin(o.text,'',4)+'</div></div></section>').join('')+(n+60<personalLines.length?btn('继续加载 '+arrow(),'more-lines','ink-link',attrs({n:n+60})):'')
}
act['more-lines']=b=>b.outerHTML=displayPersonal(+b.dataset.n);
function personalReader(id){
 const x=S.texts.find(z=>z.id===id);if(!x)return libraryPage('mine');
 personalLines=readingLines(x.text);personalHasFile=!!x.audio;
 if(x.audio)queueMicrotask(()=>attachMedia(x));
 const controls=x.audio?'<div class="media-player"><audio id="user-audio" controls></audio><div class="actions">'+btn('设 A','set-a')+btn('设 B','set-b')+btn('循环 A–B','ab-repeat')+'<select id="media-speed" data-input="media-speed" aria-label="音频倍速">'+options([.6,.75,.85,1,1.15,1.25,1.5].map(n=>[n,n+'×']),1)+'</select></div><span class="quiet" id="repeat-info"></span><span class="warning" id="audio-warning"></span></div>':'';
 return '<div class="page textpage story">'+
 '<div class="rowline">'+backTitle('我的书架','library/mine')+btn(icon('pen',18)+' 编辑材料','edit-personal','',attrs({id}))+'</div>'+
 sectionHead('个人材料　/　'+countWords(x.text)+' 词',x.title,esc(x.note))+controls+
 (personalLines.length?'<article class="read-passage passage"><div class="reader-tools">'+btn('纯听','blind')+btn('摘录选中内容','selection')+btn('自己记一条','new-note')+'</div><p class="quiet">'+(x.audio&&personalLines[0].start!=null?'点时间可以循环听对应片段。':'')+'小喇叭由浏览器朗读英文。</p><div class="visible-text">'+displayPersonal()+'</div><div class="blind-text" hidden>暂时合上文字，先听清要做的事。</div></article>':'')+
 '<h2>回听与复述</h2>'+noteArea('reader-'+id,'先凭印象写一遍，回去找刚才漏掉的词。',6)+
 '<div class="actions">'+btn(icon('mic',20)+'录一遍','record-free')+link('去积累本 '+arrow(),'notes')+'</div></div>'
}
Object.assign(pages,{library:libraryPage,story:storyPage,reader:personalReader});
