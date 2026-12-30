"use strict";
const UNITS=[],LOCATIONS=[],PRACTICE=[],READINGS=[],SOUNDS=Object.create(null);
const act=Object.create(null),forms=Object.create(null),pages=Object.create(null),inputs=Object.create(null);
const KEY='englishReader.2026.local',idgen=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const stamp=()=>new Date().toISOString();
function day(d=new Date()){const z=new Date(d);return [z.getFullYear(),String(z.getMonth()+1).padStart(2,'0'),String(z.getDate()).padStart(2,'0')].join('-')}
function after(n){const d=new Date();d.setDate(d.getDate()+n);return day(d)}
function emptyData(){return {version:1,notes:[],units:{},drafts:{},answers:{},log:{},texts:[],dialogues:{},worldMemory:{},visited:{},work:[],scores:[],settings:{speed:1,conceal:false,mode:'day',text:1,goal:30,level:'Pre-A1',recognize:false},last:'',lastScene:'camera',shelf:[],reviews:[],profile:{}}}
const S=emptyData();
let persistOK=true;
try{const local=JSON.parse(localStorage.getItem(KEY)||'{}');Object.assign(S,local,{settings:{...S.settings,...local.settings}})}catch{persistOK=false}
let savedTimer,toastTimer,lastWrite=0;
function save(now=true){
 clearTimeout(savedTimer);
 if(!now){savedTimer=setTimeout(()=>save(),250);return}
 try{localStorage.setItem(KEY,JSON.stringify(S));persistOK=true;lastWrite=Date.now()}
 catch{persistOK=false;toast('浏览器没有写入数据。请到积累本导出备份，或为浏览器腾出空间。',6500)}
}
function toast(s,m=2600){const t=$('#notice');clearTimeout(toastTimer);t.textContent=s;t.classList.add('show');toastTimer=setTimeout(()=>t.classList.remove('show'),m)}
function setSettings(){document.documentElement.dataset.tone=S.settings.mode;document.documentElement.style.setProperty('--zoom',String(S.settings.text))}
function daylog(){return S.log[day()]??={sec:0,spoken:0,heard:0,add:0,tried:0,correct:0,finished:[]}}
let recentInteraction=Date.now(),lastTick=Date.now();
for(const ev of ['pointerdown','keydown','scroll','touchstart'])window.addEventListener(ev,()=>{recentInteraction=Date.now()},{passive:true,capture:true});
function tick(depart=false){const now=Date.now();if((depart||document.visibilityState==='visible')&&now-recentInteraction<120000){daylog().sec+=Math.max(0,Math.min(16,Math.round((now-lastTick)/1000)));save(false)}lastTick=now}
setInterval(tick,15000);document.addEventListener('visibilitychange',()=>{if(document.hidden){tick(true);save()}else lastTick=Date.now()});
window.addEventListener('pagehide',()=>{tick();save()});
const activeUnit=id=>S.units[id]??={seen:[],pass:[],completed:false,last:'',date:day()};
function unitById(id){return BOOK.courses.find(l=>l.id===id)}
function current(){return location.hash.slice(1)||'home'}
function where(){try{return current().split('/').map(decodeURIComponent)}catch{return ['book']}}
function go(route){if(current()===route)redraw();else location.hash=route}
const modal=$('#sheet');
let modalClean=null;
function cleanModal(){const note=$('#notice');if(note&&modal.contains(note))document.body.append(note);if(modalClean){const fn=modalClean;modalClean=null;fn()}}
function popup(title,body,kind='',onClose=null){
 cleanModal();modalClean=onClose;modal.className=kind;modal.setAttribute('aria-labelledby','pop-title');modal.innerHTML='<div class="sheet-top"><h2 id="pop-title">'+esc(title)+'</h2>'+btn(icon('close',25),'close','dismiss','aria-label="关闭"')+'</div><div class="sheet-body">'+body+'</div>';
 modal.append($('#notice'));if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function dismiss(){cleanModal();if(modal.open)modal.close()}
act.close=dismiss;modal.addEventListener('close',()=>{if(!modal.open){cleanModal();modal.innerHTML=''}});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}});
function confirmAction(title,desc,label,cb){popup(title,'<p>'+esc(desc)+'</p><div class="actions">'+btn('取消','close')+btn(esc(label),'confirm','primary')+'</div>');act.confirm=()=>{dismiss();cb()}}
function norm(t){return String(t||'').normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").replace(/[^\p{L}\p{N}'-]+/gu,' ').trim()}
function normLight(t){return norm(t).replace(/['-]/g,'').replace(/\s+/g,' ')}
function matchText(a,b){return normLight(a)===normLight(b)}
const countWords=t=>(t.trim().match(/[a-zA-Z0-9]+(?:[’'\-][a-zA-Z]+)*/g)||[]).length;
const attrs=(obj)=>Object.entries(obj).map(([k,v])=>'data-'+k+'="'+esc(v)+'"').join(' ');
function options(arr,val){return arr.map(z=>{const [v,k]=Array.isArray(z)?z:[z,z];return '<option value="'+esc(v)+'" '+(String(v)===String(val)?'selected':'')+'>'+esc(k)+'</option>'}).join('')}
function fold(title,body,open=false,cls=''){return '<details class="fold '+cls+'" '+(open?'open':'')+'><summary>'+title+icon('more',18)+'</summary><div class="fold-body">'+body+'</div></details>'}
function noteArea(id,placeholder,rows=4){return '<div class="draft"><textarea aria-label="'+esc(placeholder)+'" rows="'+rows+'" data-draft="'+esc(id)+'" maxlength="35000" placeholder="'+esc(placeholder)+'">'+esc(S.drafts[id])+'</textarea><div class="rowline"><small class="quiet wordcount">'+countWords(S.drafts[id]||'')+' 词</small>'+btn('存入积累本','draft-save','ink-link',attrs({draftkey:id}))+'</div></div>'}
const errorMsg=e=>{console.error(e);toast('这一步没有完成，请检查浏览器权限或可用空间。')};
document.addEventListener('click',e=>{
 const item=e.target.closest('[data-act]');if(item&&!item.disabled){e.preventDefault();const action=act[item.dataset.act];if(action){try{Promise.resolve(action(item,e)).catch(errorMsg)}catch(err){errorMsg(err)}}return}
 const a=e.target.closest('a[href^="#"]');if(a&&!e.ctrlKey&&!e.shiftKey&&!e.metaKey){if(modal.open)dismiss();if(a.hash===location.hash){e.preventDefault();redraw()}}
});
document.addEventListener('submit',e=>{const f=e.target;if(!f.matches('form[data-form]'))return;e.preventDefault();const fn=forms[f.dataset.form];if(fn)Promise.resolve(fn(f,Object.fromEntries(new FormData(f)),e)).catch(errorMsg)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.draft){S.drafts[t.dataset.draft]=t.value;save(false);const badge=$('.wordcount',t.closest('.draft')||t.parentElement);if(badge)badge.textContent=countWords(t.value)+' 词 · 草稿已暂存'}
 if(t.dataset.input&&inputs[t.dataset.input])inputs[t.dataset.input](t)});
let voiceDB=null;
function openSoundStore(){
 if(!('indexedDB' in window))return Promise.reject(new Error('IndexedDB unavailable'));
 if(!voiceDB)voiceDB=new Promise((resolve,reject)=>{const r=indexedDB.open('ReaderMedia_v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('audio');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 return voiceDB
}
async function audioStore(method,id,blob){const db=await openSoundStore();return new Promise((resolve,reject)=>{let tr=db.transaction('audio',method==='get'?'readonly':'readwrite');const obj=tr.objectStore('audio'),r=method==='put'?obj.put(blob,id):obj[method](id);tr.oncomplete=()=>resolve(r.result);tr.onerror=()=>reject(tr.error);tr.onabort=()=>reject(tr.error)})}
const openBook=()=>{if(S.last&&S.last.startsWith('read/'))return S.last;return 'read/P01'};
const backTitle=(text,route)=>link(icon('prev',18)+esc(text),route,'back');
function sectionHead(over,title,desc='',aside=''){return '<header class="section-head"><div><div class="kicker">'+over+'</div><h1>'+esc(title)+'</h1>'+(desc?'<p>'+desc+'</p>':'')+'</div>'+aside+'</header>'}
function subnav(entries,active){return '<nav class="subnav">'+entries.map(([url,text,key])=>link(esc(text),url,(key??url)===active?'selected':'')).join('')+'</nav>'}
function siteSettings(){
 popup('阅读和声音','<form data-form="prefs" class="stack"><label>页面色调<select name="mode">'+options([['day','暖纸'],['shade','柔和灰绿'],['night','夜读']],S.settings.mode)+'</select></label><label>课文与习题字号<select name="text">'+options([[.95,'稍小'],[1,'标准'],[1.15,'大'],[1.28,'更大']],S.settings.text)+'</select></label><label>平时的朗读速度<select name="speed">'+options([[.7,'0.7 倍'],[.85,'0.85 倍'],[1,'正常'],[1.15,'1.15 倍']],S.settings.speed)+'</select></label><label>每日计划<select name="goal">'+options([10,15,20,25,30,45,60].map(n=>[n,n+' 分钟']),S.settings.goal)+'</select></label><label class="checkline"><input type="checkbox" name="conceal" '+(S.settings.conceal?'checked':'')+'> 进入街区时先隐藏字幕</label><label class="checkline"><input type="checkbox" name="recognize" '+(S.settings.recognize?'checked':'')+'> 允许浏览器尝试语音转文字</label><p class="quiet">需要时才请求麦克风。默认只在本机录音。转文字由浏览器提供，可能把声音传到其在线服务。不开启也能录音、回放和打字。</p><button class="primary">保存设置</button></form>');}
act.preferences=siteSettings;forms.prefs=(f,d)=>{if(!!d.conceal!==S.settings.conceal)scene=null;Object.assign(S.settings,{mode:d.mode,text:+d.text,speed:+d.speed,goal:+d.goal,conceal:!!d.conceal,recognize:!!d.recognize});save();dismiss();setSettings();redraw(true);toast('设置已保存')};
function toolbar(){return '<div class="rowline tools">'+link(icon('list',18)+' 课程目录','book')+btn('阅读设置','preferences')+'</div>'}

