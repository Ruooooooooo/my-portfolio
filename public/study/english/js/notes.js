"use strict";
const shelfNames=['原声与听漏处','拼写与词形','词义与搭配','会话与语气','阅读与文化','错题与方法','原稿与录音','长期作品'];
function findNote(en,cn='',cat=null){return S.notes.find(n=>!n.record&&norm(n.en)===norm(en)&&(!cat&&cat!==0||n.category===cat)&&(en||cn===n.cn))}
function addEntry(data,unique=true){
 const old=unique&&findNote(data.en,data.cn,data.category);
 if(old)return old;
 const entry={id:idgen(),en:'',cn:'',memo:'',source:where()[0]==='world'&&scene?worldRoute(scene.place.id,scene.index,scene.mode):current(),category:2,created:stamp(),next:day(),box:0,...data};
 S.notes.unshift(entry);daylog().add++;save();return entry
}
function pin(en,cn='',category=2){
 const on=!!findNote(en,cn,category);
 return btn(icon(on?'kept':'mark',20),'pin','pin',attrs({en,cn,category})+' aria-pressed="'+on+'" title="'+(on?'打开已存笔记':'放进积累本')+'" aria-label="收藏或查看笔记"')
}
function updatePins(){
 for(const b of $$('.pin,.save-icon')){
  const on=b.classList.contains('save-icon')?!!findNote(BOOK.courses[0].en,'',3):!!findNote(b.dataset.en,b.dataset.cn,+b.dataset.category);
  b.innerHTML=icon(on?'kept':'mark',20);b.setAttribute('aria-pressed',String(on));b.title=on?'打开已存笔记':'放进积累本'
 }
}
function toggleEntry(en,cn,category,b){
 const n=findNote(en,cn,category);
 if(n){noteEditor(n);return}
 addEntry({en,cn,category});updatePins();toast('已存入「'+shelfNames[category]+'」')
}
act.pin=b=>toggleEntry(b.dataset.en,b.dataset.cn,+b.dataset.category,b);
function autoMistake(en,cn,memo,category=5){
 if(!en)return;
 let item=findNote(en,cn,category);
 if(item){if(item.memo!==memo)item.lastAttempt=memo;item.next=day();item.box=0;item.lastError=day();save(false)}
 else addEntry({en,cn,category,memo});
}
function noteEditor(note=null,seed={},callback=null){
 const n=note||seed;
 popup(note?'编辑笔记':'写进积累本','<form data-form="edit-note" class="stack" '+attrs({id:note?.id||''})+'><label>放在哪一本<select name="category">'+options(shelfNames.map((t,i)=>[i,t]),n.category??2)+'</select></label><label>原句、单词或自己的作品<textarea name="en" rows="4" maxlength="35000" placeholder="把你想回头再看的话写在这里。" required>'+esc(n.en)+'</textarea></label><label>中文、释义或练习情境<textarea name="cn" rows="2" maxlength="6000" placeholder="下次看见这句提示，试着说出原文。">'+esc(n.cn)+'</textarea></label><label>我的记录<textarea name="memo" rows="2" maxlength="8000" placeholder="我当时听成了什么？下次在哪儿用？">'+esc(n.memo)+'</textarea></label><div class="rowline"><button class="primary">保存笔记</button>'+(note?btn('删除这条','note-delete','danger',attrs({id:note.id})):'')+'</div></form>');
 forms['edit-note']=(f,d)=>{
  if(!d.en.trim()){toast('先写一点想留下的内容。');return}
  const val={en:d.en.trim(),cn:d.cn.trim(),memo:d.memo.trim(),category:+d.category};
  if(note)Object.assign(note,val,{modified:stamp()});else addEntry({...val,source:n.source||current()},false);
  save();dismiss();if(callback)callback();else if(['notes','review'].includes(where()[0]))redraw(true);else updatePins();toast('已保存到「'+shelfNames[val.category]+'」')
 }
}
act['new-note']=()=>noteEditor(null,{category:parseShelf(where()[1])??2});
act['note-edit']=b=>noteEditor(S.notes.find(n=>n.id===b.dataset.id));
act['note-delete']=b=>{const n=S.notes.find(n=>n.id===b.dataset.id);confirmAction('删除这条笔记？',n?.record?'这条笔记和所存录音会一起删除。':'原课文和练习记录会保留。','删除',()=>{S.notes=S.notes.filter(z=>z.id!==n.id);save();if(n.record&&persistOK)audioStore('delete',n.record).catch(errorMsg);redraw(true);toast('已删除笔记')})};
act['draft-save']=b=>{
 const field=b.dataset.draftkey,s=S.drafts[field]?.trim();if(!s){toast('先写下自己的尝试。');return}
 const heading=$('.unit-title h1,.section-head h1,main h1')?.textContent||'我的记录';
 const isWork=/^(project|portfolio|monthly)/.test(field);
 const old=S.notes.find(n=>n.draftKey===field&&n.en.trim()===s);
 if(old){toast('这份稿子已经保存。改完可以再存下一版。');return}
 const reused=where()[0]==='reuse'?S.notes.find(v=>v.id===where()[1]):null;
 addEntry({en:s,cn:heading+' · '+day()+(reused?' · '+reused.en.slice(0,70):''),category:isWork?7:6,memo:'',draftKey:field});toast('这一版已保存，继续改动不会覆盖它。')
};
const parseShelf=k=>/^c[0-7]$/.test(k)?Number(k.slice(1)):null;
function dueNotes(){return S.notes.filter(n=>n.next<=day()&&n.category<6).sort((a,b)=>a.next.localeCompare(b.next)||a.created.localeCompare(b.created))}
const whereFrom=source=>{const [k,id]=String(source||'').split('/');if(k==='read')return unitById(id)?.title||'教材';if(['place','world'].includes(k))return sceneTitle(id||'camera');return({home:'照片背面',exam:'备考练习',test:'备考练习',library:'图书馆',story:'图书馆',notes:'自记',reader:'我的书架',project:'阶段作品',alphabet:'字母与发音',article:'专题',plan:'学习计划',check:'纯听小测',ear:'近音词',reuse:'用进自己的话里'})[k]||'学习记录'};
function sourceLink(n){return n.source&&/^(read|home|article|test|exam|plan|reader|ear|check|reuse|alphabet|project|place|world|story|library)(\/[a-zA-Z0-9_-]+)*$/.test(n.source)?link(esc(whereFrom(n.source)),n.source,'origin'):'自记'}
function noteList(items){
 if(!items.length)return '<div class="empty"><h3>这里还空着</h3><p>读到一句想用的话，点旁边的书签。也可以从自己的难处记起。</p><div class="actions">'+btn('写第一条','new-note')+link('去读一课 '+arrow(),openBook())+'</div></div>';
 return items.map(n=>'<article class="note"><div class="rowline"><div class="quiet">'+esc(shelfNames[n.category])+'　/　'+sourceLink(n)+'　·　'+esc(n.created?.slice(0,10))+'</div>'+btn(icon('pen',18)+'编辑','note-edit','',attrs({id:n.id}))+'</div><p class="note-en" dir="auto">'+esc(n.en)+'</p>'+(n.cn?'<p class="note-cn">'+esc(n.cn)+'</p>':'')+(n.memo?'<p class="memo">'+esc(n.memo)+'</p>':'')+(n.lastAttempt&&n.lastAttempt!==n.memo?'<p class="quiet">最近一次　'+esc(n.lastAttempt)+'</p>':'')+'<div class="actions">'+(n.record?btn(icon('play',20)+'我的录音','play-take','',attrs({audioid:n.record})):(/[a-z]/i.test(n.en)?soundBtn(n.en,'听一遍')+btn('跟读','shadow','',attrs({line:n.en})):''))+(n.category<6&&/[a-z]/i.test(n.en)?link('拿来用 '+arrow(),'reuse/'+n.id,'inline'):'')+(n.category<6?'<span class="quiet">'+(n.next<=day()?'今天可以回看':'下次回看 '+esc(n.next))+'</span>':'')+'</div></article>').join('')
}
function notesPage(k){
 const filter=parseShelf(k),num=dueNotes().length;
 return '<div class="page collection"><div class="rowline"><h1>积累本</h1><div class="actions">'+btn(icon('plus',20)+'新建','new-note')+btn('备份与恢复','backup')+'</div></div>'+
 '<div class="booktop"><div><div class="kicker">'+S.notes.length+' 条记录</div>'+link(num?'今天回看 '+num+' 条 '+arrow():'自由复习 '+arrow(),'review','resume')+'</div><label class="search">'+icon('search',19)+'<input type="search" autocomplete="off" placeholder="搜索单词、中文或想法" aria-label="搜索笔记" data-input="notes"></label></div>'+
 '<div class="notebook"><nav class="shelves">'+[['notes','全部笔记',S.notes.length,null],...shelfNames.map((v,i)=>['notes/c'+i,v,S.notes.filter(x=>x.category===i).length,i])].map(([url,name,n,id])=>link(esc(name)+'<small>'+n+'</small>',url,id===filter?'current':'')).join('')+'</nav><section id="my-notes">'+noteList(S.notes.filter(n=>filter===null||n.category===filter))+'</section></div></div>'
}
inputs.notes=el=>{const q=el.value.trim().toLowerCase(),cat=parseShelf(where()[1]);const found=S.notes.filter(x=>(cat===null||cat===x.category)&&[x.en,x.cn,x.memo].join(' ').toLowerCase().includes(q));$('#my-notes').innerHTML=found.length?noteList(found):'<p class="empty">没有找到，可以试试其他关键词。</p>'};
let review=null;
function reviewPage(mode='due'){
 const selectable=S.notes.filter(n=>n.category<6);
 const all=mode==='all';
 if(!review||review.mode!==mode)review={mode,idx:0,queue:(all?selectable:dueNotes()).map(n=>n.id),again:0};
 const n=S.notes.find(n=>n.id===review.queue[review.idx]);
 let body='';
 if(!n){
  body='<h2>'+(review.idx?'这轮看完了':'今天没有到期的笔记')+'</h2><p>'+(review.idx?'回看了 '+review.idx+' 次，其中 '+review.again+' 条需要再想一遍。':'在课里点书签，或把自己常忘的词写进积累本。')+'</p><div class="actions">'+(selectable.length?btn('从头自由复习','start-all'):'')+link('回教材 '+arrow(),openBook())+'</div>'
 }else{
  const cue=n.cn||n.memo||'先听一遍，试着说出或写出原句。';
  body='<p class="kicker">'+shelfNames[n.category]+'　'+(review.idx+1)+' / '+review.queue.length+'</p><h2>'+esc(cue)+'</h2>'+
  '<div class="actions">'+(/[A-Za-z]/.test(n.en)?soundBtn(n.en,'只听声音'):'')+btn('看原文','reveal-review')+'</div>'+
  (n.en.length<=160?'<label class="recall"><input placeholder="试着写下来，也可以直接开口" spellcheck="false" autocapitalize="off" autocomplete="off" id="recall-answer"></label>':'')+
  '<div id="review-back" hidden><div class="quote-line">'+esc(n.en)+'</div><div id="comparison"></div><p>'+esc(n.memo)+'</p><div class="actions">'+btn('还没想起','grade-review','',attrs({mark:0}))+btn('有点犹豫','grade-review','',attrs({mark:1}))+btn('能用出来','grade-review','primary',attrs({mark:2}))+'</div></div>';
 }
 return '<div class="page textpage">'+backTitle('积累本','notes')+'<div class="review-card">'+body+'</div><p class="quiet">能用出来的表达按 1、3、7、14、30、60 天拉开间隔。犹豫的明天再看，没想起的今天仍可重练。原稿、录音与长期作品另存。</p></div>'
}
act['start-all']=()=>{review=null;go('review/all')};
act['reveal-review']=b=>{b.hidden=true;$('#review-back').hidden=false;const s=$('#recall-answer')?.value,n=S.notes.find(t=>t.id===review.queue[review.idx]);if(s?.trim())$('#comparison').innerHTML=matchText(n.en,s)?'与原句一致。':'<span class="spelling">'+spellMarks(s,n.en)+'</span>'};
act['grade-review']=b=>{const m=+b.dataset.mark,n=S.notes.find(t=>t.id===review.queue[review.idx]);if(!n)return;
 n.box=m===2?Math.min((n.box||0)+1,6):m===1?Math.max(0,n.box-1):0;
 n.next=after(m===2?[0,1,3,7,14,30,60][n.box]:m);if(!m)review.again++;
 S.reviews.push({id:n.id,m,date:day()});S.reviews=S.reviews.slice(-1500);
 review.idx++;save();redraw(true)};
act['play-take']=async b=>{stopSound();const data=await audioStore('get',b.dataset.audioid);if(!data){toast('本机找不到这段音频。');return}
 const url=URL.createObjectURL(data);popup('我的录音','<audio controls autoplay src="'+url+'"></audio><p class="muted">可以一边回听，一边记下想再练的地方。</p>', '',()=>URL.revokeObjectURL(url))};
function downloadBlob(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}
function readDataURL(blob){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(blob)})}
function mediaKeys(data){return [...new Set([...data.notes.map(n=>n.record),...data.texts.map(t=>t.audio)].filter(Boolean))]}
function mdNotes(){return '# 我的英语积累本\n\n'+S.notes.map(n=>'## '+shelfNames[n.category]+' · '+n.created.slice(0,10)+'\n\n'+n.en+'\n\n'+n.cn+'\n\n'+n.memo+(n.lastAttempt?'\n\n最近一次　'+n.lastAttempt:'')).join('\n\n---\n\n')}
act.backup=()=>popup('备份与恢复','<div class="stack"><p>进度、笔记和草稿保存在当前浏览器里。换浏览器、移动网站或清理缓存前，先下载一份完整备份。</p>'+btn('下载完整备份（含本机录音）','export','primary')+btn('导出 Markdown 笔记','export-md')+'<label>从完整备份恢复<input type="file" id="restore-file" accept="application/json,.json" data-input="restore"></label><p class="quiet">恢复前会显示记录数量。请只选择你自己导出的文件。</p></div>');
act['export-md']=()=>downloadBlob(new Blob([mdNotes()],{type:'text/markdown;charset=utf-8'}),'英语积累本-'+day()+'.md');
async function exportAll(){
 const data=JSON.parse(JSON.stringify(S)),media={};
 let missing=0;
 for(const id of mediaKeys(data)){
  const raw=await audioStore('get',id);
  if(raw)media[id]=await readDataURL(raw);
  else{
   missing++;
   for(const n of data.notes)if(n.record===id){delete n.record;n.memo+='　导出时没有找到原录音。'}
   for(const t of data.texts)if(t.audio===id)t.audio='';
  }
 }
 const json=JSON.stringify({format:'EnglishReader1',exported:stamp(),data,media});
 downloadBlob(new Blob([json],{type:'application/json'}),'EnglishReader-'+day()+'-'+Date.now()+'.json');
 if(missing)toast('已备份现有内容，其中 '+missing+' 段音频在本机缺失。',5600)
}
act.export=async b=>{b.disabled=true;b.textContent='正在整理录音…';try{await exportAll();b.textContent='再下载一份'}catch{toast('备份没有完成，请检查可用空间和音频权限。',5500);b.textContent='重新备份'}finally{b.disabled=false}};
function validateBackup(str){
 const pack=JSON.parse(str,(k,v)=>{if(['__proto__','constructor','prototype'].includes(k))throw Error();return v});
 const d=pack?.data,object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 const check=v=>{if(!v)throw Error('Invalid reader backup')};
 const text=v=>typeof v==='string',flag=x=>typeof x==='boolean';
 const integer=(n,max=1e9)=>Number.isInteger(n)&&n>=0&&n<=max;
 const fields=(o,keys,fn)=>object(o)&&keys.every(k=>fn(o[k]));
 const id=v=>text(v)&&/^[-a-z0-9]{1,90}$/i.test(v);
 const date=v=>text(v)&&/^\d{4}-\d{2}-\d{2}$/.test(v);
 const time=v=>text(v)&&date(v.slice(0,10))&&Number.isFinite(Date.parse(v));
 const unique=arr=>arr.every(z=>id(z.id))&&new Set(arr.map(x=>x.id)).size===arr.length;
 const place=spot=>LOCATIONS.find(l=>l.id===spot);
 const visit=v=>object(v)&&integer(v.index)&&place(v.id)?.tasks[v.index]&&routeModes.some(([k])=>k===v.mode);
 const lesson=v=>!v||text(v)&&/^read\/[A-Z0-9-]+(?:\/[a-z-]+)?$/.test(v)&&unitById(v.split('/')[1]);
 const optional=(o,k,fn)=>!(k in o)||fn(o[k]);
 check(object(pack)&&pack.format==='EnglishReader1'&&object(d)&&d.version===1&&object(pack.media));
 for(const [k,v] of Object.entries(emptyData()))check(k in d&&d[k]!=null&&typeof v===typeof d[k]&&Array.isArray(v)===Array.isArray(d[k]));
 const prefs=d.settings,p=d.profile;
 check(lesson(d.last)&&place(d.lastScene)&&levels.some(l=>l.id===prefs.level));
 check(['day','shade','night'].includes(prefs.mode)&&[.95,1,1.15,1.28].includes(prefs.text)&&[.7,.85,1,1.15].includes(prefs.speed)&&[10,15,20,25,30,45,60].includes(prefs.goal)&&flag(prefs.conceal)&&flag(prefs.recognize));
 check(unique(d.notes)&&unique(d.texts)&&unique(d.scores));
 for(const n of d.notes)check(integer(n.category,7)&&fields(n,['en','cn','memo','source'],text)&&time(n.created)&&date(n.next)&&integer(n.box,6)&&optional(n,'record',id));
 for(const x of d.texts)check(fields(x,['title','text','note','audio'],text)&&time(x.created)&&(!x.audio||id(x.audio)));
 for(const [k,x] of Object.entries(d.log))check(date(k)&&fields(x,['sec','spoken','heard','add','tried','correct'],v=>integer(v))&&Array.isArray(x.finished)&&x.finished.every(k=>unitById(k)));
 for(const [k,u] of Object.entries(d.units))check(unitById(k)&&Array.isArray(u.seen)&&u.seen.every(s=>stages.some(([v])=>v===s))&&Array.isArray(u.pass)&&u.pass.every(n=>integer(n,4))&&flag(u.completed)&&time(u.date)&&text(u.last)&&lesson(u.last));
 check(Object.values(d.drafts).every(text)&&Object.values(d.answers).every(v=>object(v)&&(flag(v.checked)||integer(v.attempts)&&flag(v.ok))));
 check(d.shelf.every(k=>readingById(k)||unitById(k))&&d.reviews.every(z=>id(z.id)&&integer(z.m,2)&&date(z.date)));
 check(d.work.concat(Object.values(d.worldMemory)).every(w=>visit(w)&&text(w.object)&&date(w.date)));
 check(Object.values(d.visited).every(date));
 const states=new Map();
 LOCATIONS.forEach(l=>l.tasks.forEach((t,i)=>routeModes.forEach(([m])=>states.set(worldKey(l.id,i,m),t.turns.length))));
 for(const [k,s] of Object.entries(d.dialogues)){
  check(states.has(k)&&integer(s.step,states.get(k))&&s.done===(s.step===states.get(k))&&Array.isArray(s.history)&&['','mild','more','stop','file','shade','weight'].includes(s.branch));
  check(s.history.every(r=>fields(r,['prompt','reply','cn','example'],text)&&flag(r.ok))&&text(s.lastRetry)&&optional(s,'asked',text));
 }
 check(optional(p,'nickname',text)&&optional(p,'order',text)&&optional(p,'reading',k=>readingById(k))&&optional(p,'visit',visit)&&optional(p,'plan',v=>Object.hasOwn(planNames,v))&&optional(p,'ielts',v=>['academic','general'].includes(v)));
 check(optional(p,'ears',v=>object(v)&&Object.values(v).every(n=>integer(n.hit)&&integer(n.tried)&&n.hit<=n.tried)));
 const listening=(t,done)=>object(t)&&integer(t.set,hearingSets.length-1)&&Array.isArray(t.picks)&&(done?t.picks.length===4&&id(t.id)&&date(t.date):t.picks.length<4&&optional(t,'first',k=>integer(k,3)))&&t.picks.every(a=>integer(a.first,3)&&integer(a.next,3));
 check(optional(p,'hearings',v=>Array.isArray(v)&&v.every(t=>listening(t,true)))&&optional(p,'listening',v=>listening(v,false)));
 for(const z of d.scores){
  check(time(z.date)&&text(z.title)&&Object.hasOwn(sectionsEx,z.exam)&&Object.hasOwn(skillsEx,z.skill)&&integer(z.round)&&integer(z.seconds)&&integer(z.total)&&integer(z.correct,z.total)&&integer(z.guessed,z.total));
  if(z.test)check(examById(z.test)&&Array.isArray(z.items)&&z.items.length===z.total&&z.items.every(v=>text(v.answer)&&flag(v.ok)&&flag(v.guessed))&&text(z.submission));
 }
 const expected=mediaKeys(d);
 check(expected.length===Object.keys(pack.media).length);
 for(const key of expected){
  const v=pack.media[key];
  check(id(key)&&text(v)&&/^data:audio\/[a-z0-9.+_-]+(?:;codecs=[\w.-]+)?;base64,[a-z0-9+/]+={0,2}$/i.test(v));
 }
 return pack
}
async function restorePack(pack){
 // Keep the previous metadata and blobs intact until every new blob has been written.
 const old=mediaKeys(S),staged=new Map(),d=pack.data;
 try{
  for(const [id,data] of Object.entries(pack.media)){
   const [info,raw]=data.split(','),bytes=Uint8Array.from(atob(raw),c=>c.charCodeAt(0)),key=idgen();
   await audioStore('put',key,new Blob([bytes],{type:info.slice(5,-7)}));staged.set(id,key);
  }
  d.notes.forEach(n=>{if(n.record)n.record=staged.get(n.record)});
  d.texts.forEach(t=>{if(t.audio)t.audio=staged.get(t.audio)});
  clearTimeout(savedTimer);localStorage.setItem(KEY,JSON.stringify(d));
 }catch(error){
  for(const key of staged.values())await audioStore('delete',key).catch(()=>{});
  throw error
 }
 Object.assign(S,d);persistOK=true;scene=null;review=null;lastTick=Date.now();setSettings();
 go('notes');
 for(const key of old)await audioStore('delete',key).catch(()=>{});
}
inputs.restore=async el=>{
 const file=el.files[0];if(!file)return;
 let p;try{p=validateBackup(await file.text())}catch{toast('无法读取这份备份，现有记录没有改动。',5000);el.value='';return}
 confirmAction('恢复这份备份？','将用备份里的 '+p.data.notes.length+' 条笔记、'+p.data.texts.length+' 份材料、'+Object.keys(p.media).length+' 段声音和学习进度替换当前内容。恢复前会先下载一份当前记录。','备份当前并恢复',async()=>{
  popup('正在恢复','<p>先保存当前记录，再取出备份里的音频。请暂时留在此页。</p>');
  try{await exportAll();await restorePack(p);dismiss();toast('备份已恢复。')}
  catch{dismiss();toast('恢复未完成，原有记录仍然保留。请检查文件和剩余空间。',5500)}
 })
};
Object.assign(pages,{notes:notesPage,review:reviewPage});
function reusePractice(id,k='daily'){
 const n=S.notes.find(z=>z.id===id);
 if(!n)return notesPage();
 const prompts={
  daily:['生活里说','想一位具体的收件人。借用这个词或这句话的说法，发一条明天就用得上的短消息。','消息的第一句话能让对方知道你想做什么吗？时间、地点和请求够具体吗？'],
  essay:['写进作文','选一个你亲身遇到的小麻烦，先写观点，再用这个表达给出例子。两三句就够。','读者能从例子看出你为什么这么想吗？试着把“人们”“很多”“有帮助”换成具体的人、次数或动作。'],
  translate:['换句话译','先用中文另写一句。保留这条笔记里你想学的说法，把人、东西或条件换掉。','回头核对主语、数字、时间、否定和范围。最后再读一次英语，看看中文的语序有没有跟着挤进来。'],
  speak:['开口接话','想一个会让你说出这句话的提问。合上原句，先答，再录第二遍。','回放时，先听自己把哪几个词说重了。第二遍把重音放在那条最想让对方记住的信息上。']
 };
 if(!Object.hasOwn(prompts,k))k='daily';
 const name='reuse-'+n.id+'-'+k,topic=prompts[k];
 const drafts=S.notes.filter(v=>v.draftKey===name);
 const sentence='<p lang="en" class="quote-line">'+esc(n.en)+'</p><div class="actions">'+soundBtn(n.en,'听原句')+btn(icon('mic',18)+'跟读','shadow','',attrs({line:n.en}))+sourceLink(n)+'</div>';
 const history=drafts.length?'<section class="work-block"><h2>保留下来的稿子</h2>'+drafts.map((d,i)=>'<p class="quiet">第 '+(drafts.length-i)+' 稿　·　'+esc(d.created.slice(0,10))+'</p><p class="note-en" dir="auto">'+esc(d.en)+'</p>').join('')+'</section>':'';
 return '<div class="page textpage reuse"><div class="rowline">'+backTitle(shelfNames[n.category],'notes/c'+n.category)+toolSettings()+'</div>'+
 sectionHead('积累本','用进自己的话里')+subnav(Object.keys(prompts).map(v=>['reuse/'+n.id+'/'+v,prompts[v][0],v]),k)+
 '<div class="unit-body top-gap"><p class="leadline">'+esc(topic[1])+'</p><p>'+esc(n.cn||n.memo)+'</p>'+fold('看看原句',sentence,!['translate','speak'].includes(k))+
 (k==='translate'?noteArea('cn-'+name,'留一句准备翻译的中文。',3):'')+
 '<section class="work-block"><h3>'+esc(k==='speak'?'试着先开口':'现在换你来写')+'</h3>'+(k==='speak'?'<div class="actions">'+btn(icon('mic')+'录下回答','record-free','primary')+link('回听已保存的回答','notes/c6')+'</div>':'')+
 noteArea(name,k==='speak'?'记下临时想不起来的说法。':'写下你的英文。满意的一版可以另存，接着再改。',k==='essay'?8:4)+
 '<p class="quiet">'+esc(topic[2])+'</p></section>'+history+
 '<div class="endpage">'+link('再选一句','notes')+link('去街区试试 '+arrow(),'street')+'</div></div></div>'
}
pages.reuse=reusePractice;

