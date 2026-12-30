"use strict";
const pageCleanups=new Set();
const onLeavePage=fn=>pageCleanups.add(fn);
function leavePage(){
 for(const fn of pageCleanups)try{fn()}catch{}
 pageCleanups.clear();
 dismiss();clearTake();
}
act['skip-nav']=()=>root.focus();
function redraw(keep=false){
 const y=window.scrollY;
 leavePage();selectedText='';
 const [here,...parts]=where(),key=Object.hasOwn(pages,here)?here:'home';
 if(key!=='review')review=null;
 setSettings();
 const item=({world:'world',place:'world',street:'world',library:'library',reader:'library',story:'library',notes:'notes',reuse:'notes',review:'notes'})[key]||'book';
 header(item);document.body.dataset.page=key;
 root.innerHTML=pages[key](...parts);
 updatePins();
 document.title=($('h1',root)?.textContent||({world:'虚拟世界',place:'虚拟世界',review:'复习'})[key]||'教材')+' · English Reader';
 if(key==='article'&&parts[1]){
  const el=document.getElementById(parts[1]);if(el&&root.contains(el)){el.scrollIntoView({block:'start'});return}
 }
 if(!keep)root.focus({preventScroll:true});
 window.scrollTo(0,keep?y:0);
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>redraw());
window.addEventListener('pagehide',()=>{stopSound();finishRecord(true)});
redraw();
if(!persistOK)toast('无法保存学习进度，请允许浏览器使用本地存储。',6000);
