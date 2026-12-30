"use strict";
let playToken=0,playing=null,currentEl=null,playingText='',soundCancel=null;
function stopSound(){
 playToken++;
 if(soundCancel)soundCancel();
 soundCancel=null;
 if(playing){playing.pause();playing.removeAttribute('src');playing.load();playing=null}
 if(window.speechSynthesis)window.speechSynthesis.cancel();
 if(currentEl){currentEl.classList.remove('is-playing');currentEl.setAttribute('aria-pressed','false')}
 playingText='';currentEl=null;
}
function soundKey(text){return text.replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim()}
function oneClip(txt,rate,token){
 const src=SOUNDS[soundKey(txt)];
 return new Promise(resolve=>{
  const end=()=>{if(token===playToken){soundCancel=null;playing=null}resolve()};
  soundCancel=end;
  async function fallback(){
   if(token!==playToken){resolve();return}
   if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){toast('本机没有可用的英语朗读声音。可以先看原文。');end();return}
   const u=new SpeechSynthesisUtterance(txt.replace(/\^/g,' ').replace(/^[A-Z]$/,m=>m+'.'));
   if(!speechSynthesis.getVoices().length)await new Promise(r=>{const done=()=>{clearTimeout(timer);speechSynthesis.removeEventListener('voiceschanged',done);r()};const timer=setTimeout(done,1200);speechSynthesis.addEventListener('voiceschanged',done)});
   if(token!==playToken){resolve();return}
   const voices=speechSynthesis.getVoices().filter(v=>/^en\b/i.test(v.lang));
   const voice=voices.find(v=>v.localService&&/^en-GB/i.test(v.lang))||voices.find(v=>v.localService);
   if(!voice){toast('找不到本机英文朗读声音。课内录音仍可播放，个人材料也可以配上自己的音频。',4800);end();return}
   u.voice=voice;
   u.lang=voice?.lang||'en-GB';u.rate=Math.max(.5,rate*.95);u.onend=end;
   u.onerror=()=>{if(token===playToken)toast('浏览器朗读不可用，可以改用已下载的课内录音。');end()};
   speechSynthesis.speak(u);
  }
  if(!src){fallback();return}
  const a=playing=new Audio('audio/'+src+'.mp3');a.preload='auto';a.playbackRate=rate;a.preservesPitch=true;
  let failed=false;
  const retry=()=>{if(failed||token!==playToken)return;failed=true;fallback()};
  a.onended=end;a.onerror=retry;a.play().catch(retry)
 })
}
const storedPassages=new Map([...UNITS.map(x=>x.en),...READINGS.map(r=>r.text),...PRACTICE.map(t=>t.response)].filter(t=>t?.includes('^')).map(t=>[soundKey(t.replaceAll('^',' ')),t]));
async function playLine(text,element=null,rate=1,again=false){
 const key=Array.isArray(text)?text.join('^'):String(text||'');
 if(!key)return;
 if(!again&&currentEl&&element===currentEl&&playingText===key){stopSound();return}
 if(recording){toast('请先结束当前录音。');return}
 stopSound();const token=playToken;currentEl=element;playingText=key;
 if(element){element.classList.add('is-playing');element.setAttribute('aria-pressed','true')}
 daylog().heard++;save(false);
 const clips=typeof text==='string'&&SOUNDS[soundKey(text)]?[text]:(storedPassages.get(soundKey(key))||key).split('^').filter(Boolean);
 for(const part of clips){if(token!==playToken)return;recentInteraction=Date.now();await oneClip(part,Math.min(1.6,Math.max(.55,S.settings.speed*rate)),token)}
 if(token===playToken)stopSound()
}
act.say=b=>playLine(b.dataset.say,b,Number(b.dataset.rate)||1);
const soundBtn=(text,label='听发音',rate=1,cl='audio-link')=>btn(icon('sound',19)+esc(label),'say',cl,attrs({say:text,rate}));
const holdButton=()=>btn(icon('mic',21)+'按住说话','speak','speak primary','aria-label="按住说话，松开可回放"');
let recording=null,requesting=null,latestTake=null,holdSince=0;
const canRecognize=window.SpeechRecognition||window.webkitSpeechRecognition;
const micReady=()=>!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder);
function shadowPanel(line,prompt='先听一遍，等声音停下再开口。'){
 stopSound();
 popup('跟读与录音','<p class="muted">'+esc(prompt)+'</p>'+(line?'<div class="large-line">'+readLink(line)+'</div>':'')+'<div class="actions">'+holdButton()+(line?soundBtn(line,'慢速',.76):'')+'</div><div id="take-panel"></div><p class="quiet">按住录音，松开回放。也可以轻点开始，再点结束。'+(S.settings.recognize&&canRecognize?'正在尝试浏览器转写。':'默认只在本机录音。')+'</p>','',clearTake);
 modal.dataset.line=line;
}
act.shadow=b=>shadowPanel(b.dataset.line,b.dataset.prompt);
function clearTake(){
 if(recording)finishRecord(true);requesting=null;
 if(latestTake){URL.revokeObjectURL(latestTake.url);latestTake=null}
 modal.removeAttribute('data-line');stopSound();
}
function micFail(world,error){
 const message=error==='NotAllowedError'?'没有拿到麦克风权限。请在地址栏的网站权限中允许麦克风。':'浏览器没有可用的麦克风。请检查输入设备，或用 Edge、Chrome 打开。';
 if(world){openReply(message);return}
 const box=$('#take-panel');if(box)box.innerHTML='<p class="warning">'+message+' 也可以听完后自己跟读。</p>';else toast(message,5000);
}
function resetMic(r){
 if(!r)return;
 clearTimeout(r.timeout);clearInterval(r.tick);
 r.b.innerHTML=r.label;r.b.classList.remove('recording');r.b.setAttribute('aria-pressed','false');
 try{r.asr?.stop()}catch{}
 r.stream?.getTracks().forEach(x=>x.stop())
}
function finishRecord(cancel=false){
 const r=recording;if(!r)return;
 r.cancel=cancel;recording=null;
 if(r.rec.state!=='inactive')r.rec.stop();
 resetMic(r);
}
function updateTranscript(r){
 if(latestTake?.ref!==r)return;
 const t=$('#transcript'),field=$('#reply-input');
 if(t)t.textContent=r.transcript?'听写结果　'+r.transcript:r.asrUnavailable?'当前浏览器无法转写，仍可回放或手动写下关键词。':'';
 if(field&&r.transcript&&!field.value.trim()){field.value=r.transcript;field.dispatchEvent(new Event('input',{bubbles:true}))}
}
async function beginMic(b){
 if(recording){finishRecord();return}
 if(requesting)return;
 stopSound();const world=!!b.closest('.world')&&!b.closest('dialog');if(!micReady()){micFail(world);return}
 const token={};requesting=token;const old=b.innerHTML;
 b.innerHTML=icon('mic',20)+'准备中…';
 let stream;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
  if(token!==requesting||!b.isConnected){stream.getTracks().forEach(t=>t.stop());b.innerHTML=old;return}
  const r={b,world,stream,label:old,start:Date.now(),chunks:[],transcript:'',cancel:false,route:current(),line:world?sceneSpeech().line:(modal.dataset.line||'')};
  const rec=r.rec=new MediaRecorder(stream);
  rec.ondataavailable=e=>{if(e.data.size)r.chunks.push(e.data)};
  rec.onstop=()=>{
   if(r.cancel||r.route!==current())return;
   const blob=new Blob(r.chunks,{type:rec.mimeType||'audio/webm'});if(blob.size<150){toast('没录到声音，请再试一次。');return}
   if(latestTake)URL.revokeObjectURL(latestTake.url);
   latestTake={ref:r,url:URL.createObjectURL(blob),blob};
   daylog().spoken++;save(false);
   if(r.world){openReply('',true)}else{const box=$('#take-panel');if(box)box.innerHTML=takeHTML()}
   updateTranscript(r);
  };
  if(S.settings.recognize&&!canRecognize)r.asrUnavailable=true;
  if(S.settings.recognize&&canRecognize){
   try{const a=r.asr=new canRecognize();a.lang='en-US';a.continuous=true;a.interimResults=false;a.maxAlternatives=1;
   a.onresult=e=>{r.transcript=Array.from(e.results,z=>z[0].transcript).join(' ').trim();updateTranscript(r)};
   a.onerror=()=>{r.asrUnavailable=true;updateTranscript(r)};a.start()}catch{r.asrUnavailable=true}
  }
  rec.onerror=()=>{finishRecord(true);micFail(world)};
  rec.start();recording=r;
  const tick=()=>{b.innerHTML='■　结束 '+Math.floor((Date.now()-r.start)/1000)+'s'};
  tick();b.classList.add('recording');b.setAttribute('aria-pressed','true');
  r.tick=setInterval(tick,500);r.timeout=setTimeout(()=>{if(recording===r)finishRecord()},180000)
 }catch(e){stream?.getTracks().forEach(t=>t.stop());b.innerHTML=old;micFail(world,e.name)}
 finally{if(requesting===token)requesting=null}
}
function takeHTML(){return latestTake?'<div class="take"><audio controls preload="metadata" src="'+latestTake.url+'"></audio><div id="transcript" class="quiet"></div><div class="actions">'+btn('保存录音','keep-record','ink-link')+btn('重新录制','redo-record','muted')+'</div></div>':''}
act['redo-record']=()=>{if(!latestTake)return;const r=latestTake.ref;if(r.world){dismiss();toast('在对话里重新按住说话即可。')}else{clearTake();modal.dataset.line=r.line;$('#take-panel').innerHTML='';$('.speak',modal)?.focus()}};
act['keep-record']=async b=>{if(!latestTake)return;const rec=latestTake;const id=idgen();
 try{await audioStore('put',id,rec.blob);addEntry({category:6,en:rec.ref.transcript||rec.ref.line||'My recording',cn:'跟读原句或提问　'+rec.ref.line,record:id,source:rec.ref.route},false);b.textContent='已存录音';b.disabled=true;toast('可以在积累本的「原稿与录音」回听。')}
 catch{const a=document.createElement('a');a.href=rec.url;a.download='英语跟读-'+day()+(rec.blob.type.includes('mp4')?'.m4a':'.webm');a.click();toast('本地录音库不可用，已改为下载音频。')}
};
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-act="speak"]');if(!b||e.button!==0)return;holdSince=Date.now();b.setPointerCapture?.(e.pointerId);beginMic(b)});
document.addEventListener('pointerup',e=>{if(recording&&Date.now()-holdSince>360&&Date.now()-recording.start>220&&e.target.closest('.speak'))finishRecord()});
document.addEventListener('pointercancel',()=>{if(recording)finishRecord()});
act.speak=(b,e)=>{if(e.detail===0)beginMic(b)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&recording)finishRecord()});

