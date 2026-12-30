"use strict";
const $=(s,base=document)=>base.querySelector(s), $$=(s,base=document)=>[...base.querySelectorAll(s)];
const root=$('#main'), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 play:'<path d="M5 3.7v16.6L20 12Z"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="1"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/>',
 next:'<path d="M2 12h20m-6-6 6 6-6 6"/>',
 prev:'<path d="M22 12H2m6-6-6 6 6 6"/>',
 list:'<path d="M7 5h14M7 12h14M7 19h14M2 5h1M2 12h1M2 19h1"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 mark:'<path d="M6 3h12v18l-6-4-6 4Z"/>',
 kept:'<path fill="currentColor" d="M6 3h12v18l-6-4-6 4Z"/>',
 check:'<path d="M4 12.5l5 5L20 6"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l6 6"/>',
 more:'<path d="M5 9l7 7 7-7"/>',
 sound:'<path d="M2 9v6h4l6 5V4L6 9ZM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 replay:'<path d="M4 12a8 8 0 1 0 3-6L4 9m0-6v6h6"/>',
 pen:'<path d="m4 16 13-13 4 4-13 13-5 1Zm10-10 4 4"/>',
 plus:'<path d="M12 4v16M4 12h16"/>'
};
const icon=(key,size=21)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(paths[key]||'')+'</svg>';
const btn=(label,action,cl='',attrs='')=>'<button type="button" class="'+cl+'" data-act="'+esc(action)+'" '+attrs+'>'+label+'</button>';
const link=(label,hash,cl='')=>'<a href="#'+esc(hash)+'" class="'+cl+'">'+label+'</a>';
const readLink=(line,cls='say')=>btn(icon('play',27)+'<span lang="en">'+esc(line)+'</span>','say',cls,'data-say="'+esc(line)+'"');
const navItems=[['book','教材'],['world','虚拟世界'],['library','图书馆'],['notes','积累本']];
function header(selected){
 $('#mast').innerHTML='<a href="#home" class="brand" aria-label="English Reader 返回阅读页" lang="en">English Reader</a><nav aria-label="主导航">'+navItems.map(([k,v])=>'<a href="#'+k+'"'+(k===selected?' aria-current="page"':'')+'>'+v+'</a>').join('')+'</nav>';
}
function lessonCover(){
 return `<section class="lead">
 <div class="opening">
 <div class="intro">
 <a href="#book" class="chapter" aria-label="第一课，打开课程目录">第一课 <i></i><span>目录</span></a>
 <h1>照片背面</h1>
 <p>摄影社要办个老照片展。<br>小熊猫拆开信封，<br>把第一张照片递给你。</p>
 <p class="remark">“咦，车筐里还坐着一位？”</p>
 ${S.last&&!S.last.startsWith('read/P01')?link('接着读 '+esc(S.last.split('/')[1])+' '+icon('next',19),openBook(),'resume-cover'):''}
 </div>
 <div class="picture" role="img" aria-label="梧桐树下，水豚同学看着自行车筐里的三花猫，三花猫正看向镜头。"><img alt="" src="images/reading-sheet.png" fetchpriority="high" draggable="false"></div>
 </div>
 <div class="promptbar">
 ${readLink('Who’s looking at the camera?')}
 <div class="phrase-actions">${btn('译文','cover-trans')}${btn('跟读','shadow','','data-line="Who’s looking at the camera?"')}${btn(icon('mark',20),'save-cover','save-icon','aria-label="收藏这一句" title="收藏这一句"')}</div>
 ${link('翻到背面 '+icon('next',27),'read/P01/back','turn')}
 </div>
 <div class="under-prompt" hidden id="cover-trans">谁在看镜头？</div></section>`;
}
function sceneArtOnly(scene,desc){return `<div class="scene-view" role="img" aria-label="${esc(desc)}"><img alt="" draggable="false" fetchpriority="high" src="images/${scene==='camera'?'counter-sheet':'street-'+(scene==='gallery'?'exhibit':scene)}.png"></div>`}
function sceneArt(scene='camera',desc='摄影社的取件窗口，小熊猫递过相袋。'){
 return `<div class="scenery ${scene}">${sceneArtOnly(scene,desc)}${link(icon('prev',22)+'回到街区','street','backstreet')}</div>`;
}
function talkBar({speaker='小熊猫',line='Can you spell your name?',sub=true,speed=false}={}){
 return `<div class="conversation">
 <div class="speech"><div class="speaker">${esc(speaker)}<i></i></div>
 ${sub?readLink(line,'say world-line'):btn(icon('play',27)+'播放对话','say','say wordless','data-say="'+esc(line)+'"')}
 <div class="listen-opts">${btn('重听','repeat')}${btn(speed?'原速':'慢速','slower')}${btn(sub?'隐藏字幕':'显示字幕','subtitles')}</div></div>
 <div class="reply">${btn(icon('mic',22)+'按住说话','speak','primary speak','aria-label="按住说话，松开发送至确认框"')}${btn('打字回答','type')}${btn('提示','hint')}</div>
 </div>`;
}
