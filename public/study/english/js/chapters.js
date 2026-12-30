"use strict";
// Lessons supply prose and exercises; the reader owns playback, feedback and saved drafts.
const readerChapters=Object.create(null);
function chapterPage(c,u,stage){
 const id=c.id,d=readerChapters[id],key=k=>id+'-'+k;
 const note=(k,label,rows=3)=>noteArea(key(k),label,rows);
 const hear=(line,label='听一遍',rate=1)=>soundBtn(line,label,rate);
 const mic=()=>btn(icon('mic',18)+'录音与回听','record-free');
 const model=(line,zh)=>'<div class="actions">'+readLink(line)+btn('跟读','shadow','',attrs({line}))+pin(line,zh,3)+'</div>';
 const pick=(k,prompt,opts,why)=>quiz(key(k),prompt,opts,why);
 const fill=(k,answer,label,hint,alts='')=>writeCheck(key(k),label,answer,false,hint,alts);
 const extension=(prompt,solution)=>fold('翻译延伸 · 选读','<p>'+prompt+'</p>'+note('long','先写能确定的部分。',4)+fold('对照与改稿',solution));
 const card=(en,zh,usage)=>'<p lang="en" class="quote-line">'+esc(en)+'</p><p>'+esc(zh)+' '+pin(en,zh,2)+'</p><p>'+usage+'</p>';
 const x={c,u,note,hear,mic,model,pick,fill,extension,card};
 switch(stage){
  case 'text':return d.open(x)+topicArt(u)+passage(u)+closeReading(id)+d.read(x)+fold('本课词句',words(u));
  case 'listen':return `<p class="leadline">${d.intro}</p><div class="listen-row">${hear(u.clip,'初听 · 合成音')}</div>${noteArea('heard-'+id,'先记听懂的意思，拿不准的部分留空。',2)}
   ${fold('带着问题再听',hear(u.clip,'原速')+hear(u.clip,'慢速',.76)+quiz('listen-'+id,u.ask,u.answers,u.why,u.clip,u.why)+d.dictate(x))}
   ${fold('听后再看 · 原文与中文',`<p>${d.voice}</p><p lang="en" class="quote-line">${esc(u.clip.replaceAll('^',' / '))}</p><p>${d.zh}</p><p>${d.sound}</p>${model(u.clip,d.zh)}`)}${d.listen(x)}`;
  case 'spell':return d.spell(x)+fold('遮住词表，再听写一次',vocabExercises(u))+(c.level==='Pre-A1'?practiceStrip(c):'');
  case 'talk':return d.talk(x)+speakingExercise(u)+d.follow(x)+`<div class="actions">${link('去'+sceneTitle(u.scene)+'另办一件事 '+arrow(),worldLink(u))}</div>`;
  case 'write':return d.write(x)+noteArea('write-'+id,d.placeholder,5)+fold('写完再读',d.edit(x))+`<h2>汉译英</h2><p>${esc(u.src)}</p>`+noteArea('trans-'+id,'按现在的情境译一句。',3)+fold('对照与辨析',model(u.ref,u.src)+d.translate(x))+anotherLine(id)+d.extra(x);
  case 'apply':return d.apply(x)+fold('明天再试 · 不翻前页',d.tomorrow(x))+finalPractice(c,u);
 }
}
