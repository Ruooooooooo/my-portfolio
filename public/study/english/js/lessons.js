"use strict";
const stages=[['text','读课文'],['listen','听一遍'],['spell','练拼写'],['talk','开口说'],['write','写作与翻译'],['apply','换一次']];
function keyIndex(key,len){return [...key].reduce((a,c)=>(a*17+c.codePointAt(0))%991,7)%len}
const rememberAttempt=(key,correct)=>{const log=daylog();log.tried++;if(correct)log.correct++;const old=S.answers[key]||{attempts:0};S.answers[key]={attempts:old.attempts+1,ok:correct,first:old.first??correct,date:day()};save()};
function quiz(key,prompt,answers,why,source='',translation=''){
 const n=keyIndex(key,answers.length);
 return '<fieldset class="quiz" '+attrs({key,why,source,translation,correct:answers[0]})+'><legend>'+esc(prompt)+'</legend>'+answers.map((_,i)=>{const j=(i+n)%answers.length;return btn('<span class="letterchoice">'+String.fromCharCode(65+i)+'</span>'+esc(answers[j]),'choice','choice',attrs({correct:j===0?'1':'0'}))}).join('')+'<div class="feedback" role="status"></div></fieldset>'
}
act.choice=b=>{
 const q=b.closest('.quiz'),{key,why,source,translation,correct}=q.dataset,ok=b.dataset.correct==='1',status=$('.feedback',q);
 if(q.dataset.finished)return;
 if(b.classList.contains('miss'))return;
 rememberAttempt(key,ok);b.classList.add(ok?'hit':'miss');
 if(!ok){
  status.innerHTML='再想一下。'+(source?'可以先重听，再选一次。 ':'')+btn('查看解析','reveal-quiz','ink-link');
  if(source)autoMistake(source,translation||why,'听辨 · '+$('legend',q).textContent,0);
  else autoMistake(correct,$('legend',q).textContent,'理解练习　'+why);
 }else{q.dataset.finished='1';status.innerHTML='<b>答对了。</b> '+esc(why);$$('button.choice',q).forEach(v=>v.disabled=true)}
};
act['reveal-quiz']=b=>{const q=b.closest('fieldset');q.dataset.finished='1';$('.feedback',q).innerHTML='参考答案　<strong>'+esc(q.dataset.correct)+'</strong><br>'+esc(q.dataset.why);$$('button.choice',q).forEach(v=>{v.disabled=true;if(v.dataset.correct==='1')v.classList.add('hit')})};
function writeCheck(key,label,value,compact=false,clue='',alt=''){
 return '<form class="quick-write" data-form="spell" '+attrs({key,answer:value,compact:compact?'1':'',clue,alt})+'><div class="actions"><input type="text" aria-label="'+esc(label)+'" placeholder="'+esc(label)+'" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off" maxlength="350" required name="entry"><button class="primary">核对</button>'+btn('提示','spelling-hint','quiet')+'</div><div role="status" class="feedback"></div></form>'
}
function spellMarks(got,want){
 const a=Array.from(normLight(got)),c=Array.from(normLight(want));if(a.length>90||c.length>90)return esc(want);
 const m=Array.from({length:a.length+1},(_,i)=>Array.from({length:c.length+1},(_,j)=>i?j?0:i:j));
 for(let i=1;i<=a.length;i++)for(let j=1;j<=c.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===c[j-1]?0:1));
 let i=a.length,j=c.length,parts=[];
 while(i||j){if(i&&j&&a[i-1]===c[j-1]){parts.unshift(esc(c[--j]));i--}else if(i&&m[i][j]===m[i-1][j]+1){parts.unshift('<del>'+esc(a[--i])+'</del>')}else if(j&&m[i][j]===m[i][j-1]+1){parts.unshift('<ins>'+esc(c[--j])+'</ins>')}else{parts.unshift('<del>'+esc(a[--i])+'</del><ins>'+esc(c[--j])+'</ins>')}}
 return parts.join('')
}
forms.spell=(f,d)=>{
 const {key,answer,compact,clue,alt}=f.dataset,st=$('.feedback',f);
 if(!d.entry.trim())return;
 const cmp=v=>compact?normLight(v).replaceAll(' ',''):normLight(v);
 const ok=([answer,...alt.split('~').filter(Boolean)]).some(v=>cmp(v)===cmp(d.entry));
 if(ok&&f.dataset.passed){st.innerHTML='<b>正确。</b> '+esc(answer);return}
 rememberAttempt(key,ok);
 if(ok){f.dataset.passed='1';st.innerHTML='<b>正确。</b> '+esc(answer)+' '+icon('check',18)}
 else{autoMistake(answer,clue||'拼写练习','我写的是 '+d.entry,1);st.innerHTML='对照一下　<span lang="en" class="spelling">'+spellMarks(d.entry,answer)+'</span>　'+btn('盖住再写','retry-spell','ink-link');f.elements.entry.focus();f.elements.entry.select()}
};
act['retry-spell']=b=>{const f=b.form;f.elements.entry.value='';$('.feedback',f).textContent='';f.elements.entry.focus()};
act['spelling-hint']=b=>{const f=b.form,a=f.dataset.answer,t=$('.feedback',f);t.innerHTML=b.dataset.shown?'原文　'+esc(a):'首字母　'+esc(a.replace(/[A-Za-z]+/g,x=>x[0]+'·'.repeat(x.length-1)))+'　再点一次看答案。';b.dataset.shown='1'};
function dictation(u,c){
 return '<div class="listen-row">'+soundBtn(u.clip,'播放录音',1,'primary')+soundBtn(u.clip,'慢速',.75)+pin(u.clip,u.why,0)+'</div>'+
 quiz('listen-'+u.id,u.ask,u.answers,u.why,u.clip,u.why)+
 '<h3>你听出了哪些词？</h3><p>先写听到的一小段，漏掉的地方可以空着。</p>'+noteArea('heard-'+u.id,'听到的内容',2)+
 fold('对照录音原文','<p lang="en" class="quote-line">'+esc(u.clip)+'</p><p>'+esc(u.why)+'</p>'+btn(icon('mic',19)+'跟着说一遍','shadow','',attrs({line:u.clip})))+
 '<section class="work-block"><div class="kicker">再听一句 · 逐字听写</div><div class="actions">'+soundBtn(c.en,'听例句')+soundBtn(c.en,'放慢',.77)+'</div>'+writeCheck('dict-'+u.id,'用英语写下整句',c.en,false,c.cn)+'<p class="quiet">按原句核对，忽略大小写和大部分标点。听对意思就可以继续，拼写差异留在积累本里。</p></section>'
}
function passage(u){
 const en=u.en.split('^'),zh=u.cn.split('^');
 return '<section class="passage"><div class="passage-tools">'+soundBtn(u.en,'听全文')+btn('对照中文','translations')+pin(u.en.replaceAll('^',' '),u.cn.replaceAll('^',' '),4)+'</div>'+
 en.map((x,i)=>'<div class="line"><p lang="en">'+esc(x)+'</p>'+(en.length>1?soundBtn(x,'',1,'inline-audio').replace('class="inline-audio"','class="inline-audio" aria-label="朗读本句"'):'')+'</div>'+(zh.length===en.length?'<p class="translation" hidden>'+esc(zh[i])+'</p>':'')).join('')+
 (en.length!==zh.length?'<p class="translation" hidden>'+esc(u.cn)+'</p>':'')+'</section>'
}
act.translations=b=>{const tr=$$('.translation',b.closest('.passage'));const hide=!tr[0].hidden;tr.forEach(z=>z.hidden=hide);b.textContent=hide?'对照中文':'收起中文'};
function phrase(en,cn,type=2){return '<div class="wordline">'+soundBtn(en,en,1,'term')+'<span>'+esc(cn)+'</span>'+pin(en,cn,type)+'</div>'}
function words(u){return '<div class="wordlist">'+u.vocab.map(([en,zh])=>phrase(en,zh)).join('')+'</div>'}
function writingPractice(id,cn,en,title='汉译英'){
 return '<section class="work-block"><div class="kicker">'+esc(title)+'</div><h3>'+esc(cn)+'</h3>'+noteArea('trans-'+id,'先试着自己译一句。',3)+fold('对照一种译法','<p class="quote-line" lang="en">'+esc(en)+'</p><div class="actions">'+soundBtn(en,'朗读')+pin(en,cn,2)+'</div><p class="quiet">换一种表达也可以。核对主语、动作、时间和语气有没有变化。</p>')+'</section>'
}
function speakingExercise(u){
 return '<div class="work-block"><h2>'+esc(u.say)+'</h2><div class="actions">'+btn(icon('mic')+'录下我的回答','open-speech','primary',attrs({id:u.id}))+btn('先给个开头','show-cue','',attrs({hint:u.reply.split(' ').slice(0,Math.min(3,Math.max(1,u.reply.split(' ').length-2))).join(' ')+'…'}))+'</div>'+fold('听听另一种说法','<div class="actions">'+readLink(u.reply)+'</div><div class="actions">'+btn(icon('mic',19)+'跟读','shadow','',attrs({line:u.reply}))+pin(u.reply,u.say,3)+'</div>')+noteArea('talk-'+u.id,'记下自己原本想说、开口时没想起来的话。',3)+'</div>'
}
act['show-cue']=b=>{b.textContent=b.dataset.hint;b.disabled=true};
act['open-speech']=b=>{shadowPanel('',unitData(b.dataset.id).say)};
function topicArt(u){const scene=u.scene,title=sceneTitle(scene);return '<figure class="lesson-scene '+esc(scene)+'"><a href="#'+worldLink(u)+'" aria-label="进入'+esc(title)+'">'+sceneArtOnly(scene,title)+'</a><figcaption>'+link('去'+esc(title)+'试着说 '+arrow(),worldLink(u))+'</figcaption></figure>'}
function vocabExercises(u){
 return '<p class="leadline">先凭声音写，写完再看。一个短语里哪怕只漏了一个词，也可以单独再练。</p>'+u.vocab.map(([en,zh],i)=>'<div class="spell-row"><div class="rowline"><div><span class="folio">0'+(i+1)+'</span>　'+esc(zh)+'</div>'+soundBtn(en,'听发音')+'</div>'+writeCheck('spell-'+u.id+i,'写成英语',en,false,zh)+'</div>').join('')+fold('摊开本课词句表',words(u))
}
function fillGap(u,c){
 const options=Array.from(c.en.matchAll(/[a-zA-Z]+(?:[’'][a-zA-Z]+)*/g),m=>m[0]);
 if(!options.length)return '';
 const focus=options.find(w=>u.vocab.some(v=>normLight(v[0])===normLight(w)&&w.length>=3))||options.sort((a,b)=>b.length-a.length)[0];
 return '<div class="work-block"><h2>还记得这个词吗？</h2><p>'+esc(c.cn)+'</p><p class="quote-line" lang="en">'+esc(c.en.replace(focus,'______'))+'</p>'+writeCheck('gap-'+c.id,'补全空缺的词',focus,false,c.cn)+'</div>'
}
function finalPractice(c,u){
 return '<p class="leadline">'+esc(c.transfer)+'</p>'+fillGap(u,c)+'<div class="work-block"><h2>换个场景开口</h2><p>'+esc(c.tasks[4])+'</p><div class="actions">'+link('去'+sceneTitle(u.scene)+' '+arrow(),worldLink(u),'primary inline')+btn('再录一次','record-free')+'</div></div>'+
 '<h2>这课走到哪一步了？</h2><p class="quiet">按自己的实际情况勾选。会读、听得懂和能写出来，分开记。</p><div class="checks">'+['能读懂','脱离画面也能听懂','听后能拼','能开口回应','能写进自己的句子'].map((v,i)=>'<label class="checkline"><input type="checkbox" data-input="skillcheck" '+attrs({unit:u.id,n:i})+' '+(activeUnit(c.id).pass.includes(i)?'checked':'')+'>'+v+'</label>').join('')+'</div>'+noteArea('exit-'+u.id,'下次回来最值得再试的一件事。',3)+
 fold('本课的五项延伸练习',c.tasks.map((t,i)=>'<p><strong>'+['听','说','读','写','互动与转述'][i]+'</strong>　'+esc(t)+'</p>').join(''))
}
inputs.skillcheck=el=>{const a=activeUnit(el.dataset.unit),i=Number(el.dataset.n);a.pass=el.checked?[...new Set([...a.pass,i])]:a.pass.filter(v=>v!==i);save()};
function closeReading(id){
 const d=CLOSE_READ[id];
 return quiz('close-'+id,d.q,d.answers,d.why);
}
function anotherLine(id){
 const {en,cn,tip}=CLOSE_READ[id];
 return '<section class="work-block"><div class="kicker">多攒一句　·　换个用法</div><h3>'+esc(cn)+'</h3>'+noteArea('more-'+id,'不看例句，试着译一遍。',3)+fold('看看这句怎么写','<div class="quote-line" lang="en">'+esc(en)+'</div><div class="actions">'+soundBtn(en,'听例句')+btn(icon('mic',18)+'跟读','shadow','',attrs({line:en}))+pin(en,cn,2)+'</div><p>'+esc(tip)+'</p>')+'</section>'
}
function letterHelp(html){
 return html.replace('现在重放录音。听到第一句问话就暂停，报上自己的名字。继续播放，听到第二句问话再暂停，这回把名字拼给对方听。','先点第一问，听完报出你自己的名字。再点第二问，这回把名字拼给对方听。').replace('<p>换你拿笔','<div class="actions">'+soundBtn('What’s your name?','第一问')+soundBtn('Can you spell that?','第二问')+link('把自己的名字拆开听 '+arrow(),'alphabet/spell')+'</div><p>换你拿笔');
}
function firstAudio(html){
 let result=html.replace('点开单词，按词典里的小喇叭。先听一遍，再跟着念。','点喇叭听整个词，点右边的字母听拼读。单词链接可以打开在线词典。');
 for(const word of ['name','date','place']){
  const seq=word.toUpperCase().split(''),v=seq.join(' — ');
  result=result.replace('>'+word+'</a>','>'+word+'</a> '+soundBtn(word,'',1,'inline-audio').replace('data-act=', 'aria-label="听 '+word+'" data-act=')).replace('<td>'+v+'</td>','<td>'+btn(icon('sound',17)+v,'letters-play','audio-link',attrs({code:seq.join('')}))+'</td>');
 }
 return result
}
function firstSections(stage,c,u){
 const p=BOOK.first;
 if(stage==='text')return '<div class="prose">'+p.back.split('<h2>')[0]+'</div>'+quiz('card','靠着这张照片，哪一项能填得准确？',['都不能','NAME','DATE','PLACE'],'背面的“我”没有留下姓名。“大一那年”也没说具体日期，背景看起来像校园，却看不出是哪里。')+'<article class="prose"><h2>'+firstAudio(p.back.split('<h2>')[1])+'</article>'+words(u)+fold('快速查 26 个字母',p.abc)+fold('用几句英语再看一次照片',passage(u)+closeReading('P01'));
 if(stage==='listen')return dictation(u,c)+fold('再试一段真人录音 · 需联网',p.ear.split('<h3')[0])+fold('和第一课的示例核对',p.key);
 if(stage==='spell')return vocabExercises(u)+fold('单词怎么收尾',p.back.slice(p.back.lastIndexOf('<h3')))+practiceStrip(c);
 if(stage==='talk')return '<article class="prose">'+p.who+'</article>'+quiz('look','Who’s looking at the camera?',['The cat.','The student.','Both of them.'],'The student is looking at the cat, and the cat is looking at the camera.')+'<article class="prose">'+letterHelp(p.ear.slice(p.ear.indexOf('<h3')))+'</article>'+speakingExercise(u)+link('去摄影社取照片 '+arrow(),'place/camera/0/live');
 if(stage==='write')return '<article class="prose">'+p.note+'</article>'+writingPractice('P01',u.src,u.ref)+anotherLine('P01')+fold('积累 · 词汇与搭配',p.words)+fold('四六级汉译英 · 方便某人做某事',p.trans+noteArea('P01-cet','先写再修改，保留自己的译法。'))+fold('作文 · 一个例子怎么写',p.essay+noteArea('P01-essay','写一小段关于老照片的英语。',7))+fold('留给下次用',p.review)+fold('原课参考答案',p.key);
 return finalPractice(c,u)+fold('明天，翻书之前',p.next+fold('次日练习参考',p.tomorrow))+fold('第一课完整核对',p.key)
}
function lessonContent(c,u,stage){
 if(c.id==='P01')return firstSections(stage,c,u);
 if(c.id==='P02')return parcelLesson(c,u,stage);
 if(Object.hasOwn(readerChapters,c.id))return chapterPage(c,u,stage);
 switch(stage){
  case 'text':return '<p class="leadline">'+esc(c.goal)+'</p>'+topicArt(u)+passage(u)+closeReading(c.id)+'<section class="work-block"><div class="kicker">把这句读通</div><div class="actions">'+readLink(c.en)+pin(c.en,c.cn,2)+'</div><p class="muted">'+esc(c.cn)+'</p><p>'+esc(u.how)+'</p></section><h2>放进积累本</h2>'+words(u)+'<h3>再读一遍</h3><p>'+esc(c.tasks[2])+'</p>';
  case 'listen':return dictation(u,c)+fold('给自己加一点难度','<p>'+esc(c.tasks[0])+'</p>'+soundBtn(u.en,'再听课文'));
  case 'spell':return vocabExercises(u)+(c.level==='Pre-A1'?practiceStrip(c):'')+fold('回看例句里的用法','<p>'+esc(u.how)+'</p>'+readLink(c.en));
  case 'talk':return '<div class="kicker">先模仿，再自己说</div><div class="actions">'+readLink(c.en)+btn('跟读','shadow','',attrs({line:c.en}))+pin(c.en,c.cn,3)+'</div><p>'+esc(c.tasks[1])+'</p>'+speakingExercise(u)+link('到'+sceneTitle(u.scene)+'试试 '+arrow(),worldLink(u));
  case 'write':return writingPractice(c.id,u.src,u.ref)+anotherLine(c.id)+'<section class="work-block"><h2>换成你自己的话</h2><p>'+esc(c.tasks[3])+'</p>'+noteArea('write-'+c.id,'在这里写一稿，回读时圈出不确定的地方。',7)+fold('修改时可以对照','<p>'+esc(u.how)+'</p>'+words(u))+'</section>';
  case 'apply':return finalPractice(c,u)
 }
}
function lessonPage(id='P01',stage){
 const c=unitById(id),u=unitData(id);if(!c||!u)return bookPage();
 const page=stage==='back'?'text':stages.some(x=>x[0]===stage)?stage:'text';
 const entry=activeUnit(id);entry.date=stamp();entry.last='read/'+id+(stage?'/'+(stage==='back'?'back':page):'');S.last=entry.last;S.settings.level=c.level;save(false);
 if(id==='P01'&&!stage)return lessonCover()+'<div class="page cover-foot">'+subnav(stages.map(([k,v])=>['read/P01/'+k,v]),'')+toolbar()+'</div>';
 const idx=stages.findIndex(x=>x[0]===page);if(!entry.seen.includes(page))entry.seen.push(page);
 const neighbor=BOOK.courses[c.n+1],end=(c.n+1)%12===0;
 const nav=stages.map(([k,v])=>['read/'+id+'/'+k,(k==='text'&&id==='P01')?'照片背面':v,k]);
 return '<div class="page unitpage"><div class="rowline">'+backTitle(c.level+' · 课程目录','book/'+c.level)+toolSettings()+'</div>'+
 '<header class="unit-title"><div><div class="kicker">'+esc(id)+'　/　'+c.level+'</div><h1>'+esc(c.title)+'</h1></div>'+(c.id==='P01'?link('看照片正面 '+arrow(),'read/P01'):link('跳到听力 '+arrow(),'read/'+c.id+'/listen'))+'</header>'+
 subnav(nav,page)+'<div class="unit-body">'+lessonContent(c,u,page)+'</div>'+
 '<footer class="endpage">'+(idx?link(icon('prev',21)+stages[idx-1][1],nav[idx-1][0]):id==='P01'?link('看正面','read/P01'):c.n?link('上一课','read/'+BOOK.courses[c.n-1].id):'')+
 (idx<5?link('接着练 · '+stages[idx+1][1]+arrow(),nav[idx+1][0],'primary inline'):btn((entry.completed?'已读 · ':'读完 · ')+(end?'阶段作品':neighbor?.title||'学习记录')+arrow(),'finish-unit','primary',attrs({id})))+'</footer></div>'
}
act['finish-unit']=b=>{const c=unitById(b.dataset.id),u=activeUnit(c.id);u.completed=true;if(!daylog().finished.includes(c.id))daylog().finished.push(c.id);save();go((c.n+1)%12===0?'project/'+c.level:'read/'+BOOK.courses[c.n+1].id)};
act['cover-trans']=b=>{const t=$('#cover-trans');t.hidden=!t.hidden;b.textContent=t.hidden?'译文':'收起'};
act['save-cover']=b=>{const c=unitById('P01');toggleEntry(c.en,c.cn,3,b)};
pages.read=lessonPage;pages.home=()=>lessonCover()+'<div class="page cover-foot">'+subnav(stages.map(([k,v])=>['read/P01/'+k,v]),'')+toolbar()+'</div>';
