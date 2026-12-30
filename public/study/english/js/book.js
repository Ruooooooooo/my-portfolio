"use strict";
const levels=BOOK.levels;
const groupFor=id=>levels.find(l=>l.id===id)||levels[0];
const trackInfo=()=>S.settings.level||'Pre-A1';
const unitData=id=>UNITS.find(x=>x.id===id);
function pageTabs(active){return subnav([['book','分级教材'],['topics','专题索引'],['exam','考试中心'],['plan','学习计划'],['alphabet','字母与发音'],['check','纯听小测']],active)}
function toolSettings(){return btn('阅读设置','preferences','quiet')}
const covers=[['animals',5,321,285,281],['animals',622,648,309,237],['animals',639,931,269,274],['pets',5,7,295,273],['cats',4,432,341,390],['dogs',10,12,883,776],['cats',349,495,522,332],['dogs',977,12,794,776],['animals',923,967,329,235]];
function vignette(i=0){
 const [name,x,y,w,h]=covers[i%9],a=['animals','pets'].includes(name)?[1254,1254]:[1774,887];
 return '<div class="vignette" aria-hidden="true" style="aspect-ratio:'+w+'/'+h+'"><img alt="" src="images/'+name+'.png" style="width:'+a[0]/w*100+'%;height:'+a[1]/h*100+'%;left:'+(-x/w*100)+'%;top:'+(-y/h*100)+'%"></div>'
}
function currentBook(){return groupFor(where()[1]||trackInfo())}
const arrow=()=>icon('next',21);
function listUnits(list,short=false){
 return '<div class="toc-list">'+list.map(l=>{const st=S.units[l.id];return '<a href="#read/'+l.id+'" class="toc-row"><span class="folio">'+l.id+'</span><div><h3>'+esc(l.title)+'</h3><p lang="en">'+esc(l.en)+'</p></div><div class="status">'+(st?.completed?icon('check',19)+' 已读':st?.last?'继续':'')+'</div>'+arrow()+'</a>'}).join('')+(list.length?'':'<p class="empty">没有找到这一课。可以搜课号、中文标题或一个英文单词。</p>')+'</div>'
}
function unitList(lv){
 const list=BOOK.courses.filter(l=>l.level===lv.id);
 return '<section class="catalog-section"><header><div><h2>'+esc(lv.title)+'</h2><p>'+esc(lv.focus)+'</p></div>'+vignette(levels.indexOf(lv))+'</header>'+lv.sectors.map((label,i)=>'<h3 class="small-title">'+label+'</h3>'+listUnits(list.slice(i*4,i*4+4))).join('')+'<div class="endpage">'+link('本阶段作品 '+arrow(),'project/'+lv.id)+((levels.indexOf(lv)<6)?link('下一阶段　'+levels[levels.indexOf(lv)+1].id+' '+arrow(),'book/'+levels[levels.indexOf(lv)+1].id):link('回看个人进度 '+arrow(),'plan'))+'</div></section>'
}
function bookPage(){
 const lv=currentBook(),l=unitById(S.last?.split('/')[1])||BOOK.courses[0];
 S.settings.level=lv.id;save(false);
 return '<div class="page collection"><div class="rowline middle"><h1>教材</h1>'+toolSettings()+'</div>'+pageTabs('book')+
 '<div class="booktop"><div><div class="kicker">'+(S.last?'接着读':'从第一课开始')+'</div>'+link(l.title+' '+icon('next',25),openBook(),'resume')+'</div><label class="search">'+icon('search',19)+'<input type="search" placeholder="搜课名、英语或练习内容" autocomplete="off" aria-label="搜索全部课程" data-input="course"></label></div>'+
 '<nav class="levels" aria-label="教材级别">'+levels.map((e,i)=>link((i?e.id:'零起步 · Pre-A1'), 'book/'+e.id,lv===e?'current':'')).join('')+'</nav><div id="catalog">'+unitList(lv)+'</div></div>'
}
inputs.course=el=>{
 const q=el.value.trim().toLowerCase(),lv=currentBook();
 const found=BOOK.courses.filter(l=>{const u=unitData(l.id);return [l.id,l.title,l.cn,l.en,l.goal,...l.tasks,u.en,u.cn,u.how,u.ref,u.clip,u.src,u.reply,CLOSE_READ[l.id].en,CLOSE_READ[l.id].cn,u.vocab.flat().join(' ')].join(' ').toLowerCase().includes(q)});
 $('#catalog').innerHTML=q?'<p class="muted top-gap">全部阶段有 '+found.length+' 课符合</p>'+listUnits(found):unitList(lv);
};
function topicList(){
 const ls=BOOK.articles.filter(a=>a.part==='专题');
 return '<div class="page collection"><div class="rowline"><h1>专题索引</h1>'+toolSettings()+'</div>'+pageTabs('topics')+'<p class="lede">按你今天想解决的事找课。可以随时回到原来的进度。</p><div class="topic-index">'+ls.map((a,i)=>link('<span class="folio">'+String(i+1).padStart(2,'0')+'</span><div><h2>'+a.title+'</h2><p>'+['从字母、词音到第一句话','把认识的词变成会用的词','从短句到时态和长句','纯听、重放和漏音记录','跟读、澄清和主动接话','分级阅读与长篇作品','句子、段落与修改','汉译英与语气选择','出行、居住、购物和沟通','文献、课堂、报告与答辩','技术美术、协作和求职','习惯、幽默与言外之意','四六级、雅思与备考安排','街区里的现场与异步练习','八本笔记与间隔回看','读物、原声与外部资源'][i]+'</p></div>'+arrow(),'article/'+a.id,'topic')).join('')+'</div></div>'
}
function cleanHTML(str){
 return str.replace(/<p>\s*(?:　|·|\s)*<\/p>/g,'').replace(/<a href="#read\/(P\d\d|[ABC]\d-\d\d)">/g,'<a href="#read/$1">')
}
function articlePage(id){
 const a=BOOK.articles.find(v=>v.id===id);if(!a)return topicList();
 const related={a17:['exam','进入考试中心'],a18:['street','去街区'],a19:['notes','打开积累本'],a20:['library','选英文读物'],a21:['plan','查看计划'],a22:['plan','打开进度记录'],a23:['notes','自己写一条']};
 const next=related[id];
 return '<div class="page textpage"><div class="rowline">'+backTitle(a.part==='专题'?'专题索引':'学习计划',a.part==='专题'?'topics':'plan')+toolSettings()+'</div>'+sectionHead(a.part,a.title,next?link(next[1]+' '+arrow(),next[0]):'')+'<article class="prose">'+cleanHTML(a.html)+'</article>'+toolbar()+'</div>'
}
function projectPage(id){
 const l=groupFor(id);
 if(typeof readerProjects!=='undefined'&&readerProjects[l.id])return readerProjects[l.id](l);
 return '<div class="page textpage">'+backTitle(l.id+' 课表','book/'+l.id)+sectionHead(l.id,'阶段作品','可以写一份稿子，也可以直接录下你的讲述。',vignette(levels.indexOf(l)))+'<article class="prose">'+l.work+'</article>'+noteArea('project-'+l.id,'把这个阶段的成果留在这里',10)+'<div class="actions">'+btn(icon('mic')+'口头呈现','record-free')+link('查看已存作品','notes/c7')+'</div>'+toolbar()+'</div>'
}
act['record-free']=()=>shadowPanel('','说完可以回放，满意后存入「原稿与录音」。');
function alphabet(){
 const names='eɪ biː siː diː iː ef dʒiː eɪtʃ aɪ dʒeɪ keɪ el em en əʊ piː kjuː ɑː es tiː juː viː ˈdʌbəljuː eks waɪ zed'.split(' ');
 const words='apple bike cat desk egg fish gate hat ink jam key lamp map name orange pen queen room sun tea up van water box yes zoo'.split(' ');
 return '<div class="page collection"><div class="rowline"><h1>字母与发音</h1>'+toolSettings()+'</div>'+pageTabs('alphabet')+'<p class="lede">先点大字母听名称，再点下面的词。比如 B 叫 /biː/，在 bike 里只发开头短短的 /b/。box 里的 x 在结尾。</p><div class="actions abc-tip">'+link('听音、选词和拼写 · 40 组近音词 '+arrow(),'ear')+link('我想先拼自己的名字','alphabet/spell')+'</div>'+(where()[1]==='spell'?personalSpelling():'')+'<div class="letters">'+names.map((n,i)=>{const ch=String.fromCharCode(i+65);return '<div>'+btn('<strong>'+ch+' '+ch.toLowerCase()+'</strong> <span>/'+n+'/</span>','say','letter',attrs({say:ch})) + soundBtn(words[i],words[i])+'</div>'}).join('')+'</div><p class="quiet">这里用英式字母名。R 的美式读法有卷舌音，Z 在美式英语中常读 /ziː/。</p>'+(where()[1]!=='spell'?personalSpelling():'')+'<section class="work-block"><h2>随机听写</h2><div id="letter-drill">'+letterDrill()+'</div></section>'+link('回到第一课 '+arrow(),'read/P01/back')+'</div>'
}
function letterDrill(){
 const ch=()=>String.fromCharCode(65+Math.floor(Math.random()*26));
 const code=ch()+ch()+ch();
 return '<p>听三次字母名，写下听到的三个字母。不分大小写。</p><div class="actions">'+btn(icon('play',19)+'听一组','letters-play','',attrs({code}))+btn('换一组','letters-next')+'</div>'+writeCheck('abc'+code,'三个字母',code,true)
}
act['letters-play']=b=>playLine(b.dataset.code.split(''),b,.83);
act['letters-next']=()=>{stopSound();$('#letter-drill').innerHTML=letterDrill()};
function planPage(){
 const today=daylog(),done=Object.values(S.units).filter(v=>v.completed).length,history=Object.keys(S.log).sort().slice(-7).reverse(),l=unitById(S.last?.split('/')[1])||BOOK.courses[0];
 const recent=Object.values(S.units).filter(s=>s.last).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4).map(s=>unitById(s.last.split('/')[1])).filter(Boolean);
 return '<div class="page collection"><div class="rowline"><h1>学习计划</h1>'+toolSettings()+'</div>'+pageTabs('plan')+
 '<div class="booktop"><div><div class="kicker">今天 · '+day()+'</div><h2>已学习 '+Math.floor(today.sec/60)+' 分钟，计划 '+S.settings.goal+' 分钟</h2><p class="muted">已读完 '+done+' / 84 课　·　今天听了 '+today.heard+' 次，录了 '+today.spoken+' 次</p></div>'+vignette(7)+'</div>'+
 '<progress value="'+today.sec+'" max="'+(S.settings.goal*60)+'"></progress>'+todayPlan(l)+
 (recent.length?'<h2 class="gap">最近读过</h2>'+listUnits(recent):'')+
 '<h2 class="gap">近七个学习日</h2><div class="table-wrap"><table><thead><tr><th>日期</th><th>分钟</th><th>听音</th><th>录音</th><th>客观题答对 / 提交</th><th>新增笔记</th></tr></thead><tbody>'+history.map(d=>{const a=S.log[d];return '<tr><td>'+d+'</td><td>'+Math.floor(a.sec/60)+'</td><td>'+a.heard+'</td><td>'+a.spoken+'</td><td>'+a.correct+' / '+a.tried+'</td><td>'+a.add+'</td></tr>'}).join('')+'</tbody></table></div><p class="quiet">只计当前打开页面的活跃时长。连续两分钟没有操作会暂停记录。重复答题也计入提交次数。</p>'+
 '<h2 class="gap">使用手册</h2><div class="guide-links">'+BOOK.articles.filter(a=>a.part!=='专题').map(a=>link(a.title+arrow(),'article/'+a.id)).join('')+'</div>'+noteArea('monthly-'+day().slice(0,7),'这个月第一次听懂了什么？还想再练什么？',4)+'</div>'
}
Object.assign(pages,{book:bookPage,topics:topicList,article:articlePage,project:projectPage,alphabet,plan:planPage});

