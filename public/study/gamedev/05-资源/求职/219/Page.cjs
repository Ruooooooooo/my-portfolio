const PressPage=(()=>{
 const css="*{box-sizing:border-box}html{--paper:#f4f0e5;--ink:#142d31;--rust:#993813;--hair:#c2c1ae;--night:#143439}html,body{margin:0;padding:0;color:var(--ink);background:var(--paper);font:16px/1.68 system-ui,\"Microsoft YaHei\",sans-serif;overflow-wrap:anywhere}a{color:inherit;text-decoration-thickness:1px;text-underline-offset:.3em}a:hover{color:var(--rust)}:focus-visible{outline:3px solid #ec6e25;outline-offset:4px}header,footer,main{margin:0 auto;width:min(93%,1250px)}header{display:flex;align-items:center;gap:20px;justify-content:space-between;padding:22px 0;border-bottom:1px solid var(--ink)}.monogram{width:40px;height:40px;color:var(--rust);flex-shrink:0}.brand{display:flex;gap:14px;align-items:center}.name{font:600 19px/1.35 serif;letter-spacing:.1em}.edition{font-size:12px;letter-spacing:.13em;margin-top:4px}.thin,figcaption,small{font:13px/1.6 system-ui,sans-serif;color:#496165}header a{white-space:nowrap}.headline{display:grid;grid-template-columns:1.7fr 1fr;gap:clamp(18px,4vw,74px);align-items:center;padding:clamp(22px,3.1vw,46px) 0}.overline{color:var(--rust);font:bold 13px/1.4 system-ui;letter-spacing:.16em}h1,h2,h3,p{margin:0}h1,h2{font-family:Georgia,\"Songti SC\",\"STSong\",\"SimSun\",serif;font-weight:600;line-height:1.25;letter-spacing:.035em}h1{font-size:clamp(29px,4.8vw,66px);margin-top:12px}h2{font-size:clamp(25px,3.5vw,51px)}h3{font-size:14px;letter-spacing:.06em;color:var(--rust);margin-bottom:7px}nav{display:flex;flex-wrap:wrap;gap:12px 27px;padding:15px 0;border-top:1px solid var(--hair);border-bottom:1px solid var(--hair);font-size:15px}nav a{text-decoration:none}nav i{margin-right:8px;color:var(--rust);font:italic 17px Georgia}.headcopy{max-width:27em;font-size:clamp(15px,1.38vw,20px)}article{padding:28px 0 64px;border-top:1px solid var(--ink)}article:first-of-type{border-top:none}.folio{display:flex;align-items:center;gap:20px;margin-bottom:19px}.no{font:italic 36px Georgia;letter-spacing:-.07em}.label{font-size:15px;letter-spacing:.07em}.sep{background:var(--hair);height:1px;flex:1}figure{margin:0}figure img,video{display:block;width:100%;height:auto;object-fit:cover}.switch{position:relative;background:var(--night)}.under{position:absolute;inset:0;height:100%;pointer-events:none;clip-path:inset(0 calc(100% - var(--wipe,0%)) 0 0)}.under img{width:100%;height:100%;object-fit:fill}.knife{position:absolute;top:0;left:var(--wipe,0%);height:100%;width:2px;background:#fff5df;border-right:1px solid #34393b;pointer-events:none}.swipe{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:20px;padding:12px 0 2px;font-size:14px}.swipe input{width:100%;accent-color:var(--rust);margin:0;min-height:30px;cursor:ew-resize}figcaption{margin:7px 0 0}.details{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 50px;margin-top:28px}.desc{display:grid;gap:6px}.desc p{max-width:38em}.credit{padding:14px 0;border-top:1px dashed var(--hair);margin-top:27px;font-size:14px;color:#38575e}.screening{display:grid;grid-template-columns:1fr 2fr;background:var(--night);color:#ece4ce;align-items:center;gap:28px;padding:25px;margin:25px 0}.screening h3{color:#ffd086}.screening p{font-size:15px}.sample{display:inline-block;color:var(--rust);border:1px solid currentColor;font-size:12px;letter-spacing:.07em;padding:2px 7px}.mark{font-size:14px;letter-spacing:.12em}.index{display:flex;gap:18px;align-items:center;flex-wrap:wrap}.index a{font-size:14px}footer{padding:26px 0 62px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--ink);gap:15px}footer a,.folio a{white-space:nowrap}.hidden{display:none!important}\n@media(max-width:680px){header{gap:8px}.monogram{width:33px}.brand{gap:10px}.headline,.details,.screening{grid-template-columns:1fr}.details{gap:20px}.headline{gap:14px}.headcopy{max-width:100%}article{padding:20px 0 38px}.folio{gap:10px;flex-wrap:wrap}.no{font-size:29px}.label{font-size:13px}.sep{display:none}.index{gap:10px}.edition{letter-spacing:0}.sample{font-size:11px}.swipe{gap:9px}.screening{padding:14px;gap:12px}nav{gap:11px 19px;font-size:14px}.mark{font-size:13px}.credit{font-size:13px}}@media print{.swipe,.screening,.knife,.under,nav{display:none}article{break-before:page;break-inside:avoid;padding:14px 0}article:first-of-type{break-before:auto}h1{font-size:27px}.headline{padding:10px 0}html,body{font-size:12px}.details{gap:13px}.credit{margin-top:14px}.folio{margin-bottom:10px}figure img{max-height:52vh;object-fit:contain}}"
 const E=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
 const two=i=>String(i+1).padStart(2,'0')
 const global={name:'署名',edition:'岗位与方向',headline:'主标题',intro:'两句话简介',contact:'公开联络方式或说明'}
 const fields={tag:'方向',title:'作品名',line:'画面说明',problem:'要解决的问题',make:'个人做法',data:'证据与条件',edge:'取舍或局限',credit:'署名、工具、授权与合作',left:'左侧说明',right:'右侧说明',cut:'视频说明'}
 const media={image:'结果图',before:'改动前，同机位同尺寸',video:'演示视频（选填）'}
 const tpl={version:1,name:'汐灯渡　/　案例选',edition:'技术美术　·　渲染与交互',headline:'把渡口刻进暮色里',intro:'一座渡口，三次试验。先让铜版刻线在镜头里站稳，再沿着窗光找到绞盘，最后借一缕火点亮它。',contact:'《游戏研发知识全书》教学示例　·　非个人应聘材料'}
 function mediaOK(key,x){
   return typeof x==='string'&&(!x||(key==='video'?/^data:video\/mp4;base64,[a-zA-Z0-9+/=]+$/:/^data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/).test(x))
 }
 function clean(d){
  if(!d||d.version!==1||!Array.isArray(d.items)||d.items.length>12||!d.items.length)throw Error('需要 1 至 12 个案例及版本 1 文件')
  const part=(o,list)=>Object.fromEntries(Object.keys(list).map(k=>{
   let s=o[k]??''
   if(typeof s!=='string'||s.length>2000)throw Error('字段格式或长度有误，检查 '+k)
   return [k,s]
  }))
  return {version:1,...part(d,global),items:d.items.map(a=>{
    let q={...part(a,fields),on:a.on!==false,no:typeof a.no==='string'?a.no:''}
    for(let k of Object.keys(media)){q[k]=a[k]||'';if(!mediaOK(k,q[k]))throw Error('只接收内嵌图片和 MP4')}
    return q
  })}
 }
 function audit(d){
  let items=d.items.filter(a=>a.on),errors=[],warn=[]
  if(!items.length)errors.push('还没有入选案例')
  for(let [k,v] of Object.entries(global))if(!d[k]?.trim())errors.push('缺 '+v)
  for(let [i,a] of items.entries()){
   let t=two(i)+' '
   for(let k of ['tag','title','line','problem','make','data','edge','credit'])if(!a[k]?.trim())errors.push(t+'缺 '+fields[k])
   if(!a.image)errors.push(t+'缺结果图')
   if(a.before&&(!a.left.trim()||!a.right.trim()))errors.push(t+'缺前后对照标题')
   if(a.video&&!a.cut.trim())errors.push(t+'缺影片时长与说明')
   if(a.no)warn.push(t+'课本案例 '+a.no+'，保留示例标记')
   if(a.data&&!/\d/.test(a.data))warn.push(t+'复核是否给了可见的证据')
  }
  return {errors,warn}
 }
 function render(d){
  let items=d.items.filter(a=>a.on),sample=items.some(a=>a.no)
  let out='<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+E(d.name+' · '+d.edition)+'</title><style>'+css+'</style><body id="top">'
  let mark='<svg class="monogram" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M24 2 46 24 24 46 2 24Z M12 24h8l4-13 4 13h8M15 28h18M19 32h10M24 35v4"/><circle cx="24" cy="20" r="1.5"/></svg>'
  out+='<header><div class="brand">'+mark+'<div><div class="name">'+E(d.name)+'</div><div class="edition">'+E(d.edition)+'</div></div></div><div class="index">'+(sample?'<span class="sample">教材示例</span>':'')+'<a href="#contact">联络</a></div></header><main>'
  out+='<section class="headline"><div><div class="overline">精选作品　/　'+two(items.length-1)+'</div><h1>'+E(d.headline)+'</h1></div><p class="headcopy">'+E(d.intro)+'</p></section>'
  out+='<nav>'+items.map((a,i)=>'<a href="#s'+i+'"><i>'+two(i)+'</i>'+E(a.title)+'</a>').join('')+'</nav>'
  for(let [i,a] of items.entries()){
    out+='<article id="s'+i+'"><div class="folio"><span class="no">'+two(i)+'</span><h2>'+E(a.title)+'</h2><div class="sep"></div><span class="label">'+E(a.tag)+'</span>'+(a.no?'<span class="sample">教学案例 '+E(a.no)+'</span>':'')+'</div>'
    if(a.image){
     out+='<figure><div class="switch"><img alt="'+E(a.line)+'" src="'+a.image+'">'
     if(a.before)out+='<div class="under"><img alt="'+E(a.left)+'" src="'+a.before+'"></div><div class="knife"></div>'
     out+='</div>'
     if(a.before)out+='<label class="swipe"><span>'+E(a.left)+'</span><input type="range" min="0" max="100" value="0" aria-label="显示左侧图的比例" oninput="this.closest(\'figure\').querySelector(\'.switch\').style.setProperty(\'--wipe\',this.value+\'%\')"><span>'+E(a.right)+'</span></label>'
     out+='<figcaption>'+E(a.line)+(a.before?'　·　向右拖动显示原图':'')+'</figcaption></figure>'
    }
    out+='<div class="details">'+['problem','make','data','edge'].map(k=>'<section class="desc"><h3>'+fields[k]+'</h3><p>'+E(a[k])+'</p></section>').join('')+'</div>'
    if(a.video)out+='<div class="screening"><div><h3>动作复看</h3><p>'+E(a.cut)+'</p></div><video controls playsinline preload="metadata" aria-label="'+E(a.title)+'演示片" src="'+a.video+'"></video></div>'
    out+='<div class="credit">'+E(a.credit)+'</div></article>'
  }
  return out+'</main><footer id="contact"><span class="mark">'+E(d.contact)+'</span><a href="#top">回到开头 ↑</a></footer></body></html>'
 }
 return {tpl,render,global,fields,media,audit,clean}
})()
if(typeof module!=='undefined')module.exports=PressPage
