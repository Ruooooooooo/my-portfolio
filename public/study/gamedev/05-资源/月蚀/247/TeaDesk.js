const G=Ginger,O=Porcelain,$=s=>document.getElementById(s),L=G.letter
const make=(tag,text)=>{let b=document.createElement(tag);if(text!==undefined)b.textContent=text;return b}
const net=a=>a>0?'+'+a:''+a
let g=G.start(),moves=[],choice=-1
const write=t=>{$('msg').textContent=t}
function trial(v,m=[]){
  let h=G.start(v)
  h.follow(m)
  g=h;moves=m.slice();choice=-1
  $('all').hidden=true;$('solve').hidden=true
  g.q.ring.forEach((t,i)=>$('v'+i).value=t)
  write('');sync()
}
function place(j){
 let r=g.follow(moves)
 if(!g.options(r.z).includes(j))return
 if(choice===j)return act()
 choice=j;sync()
}
function act(){
 if(choice<0){if(g.follow(moves).end)trial(g.q);return}
 let v=g.follow([...moves,choice])
 moves.push(choice);choice=-1;write('');sync()
}
function hint(s){
 let host=$('signs');host.replaceChildren()
 let now=s.children.length?s:g.root
 for(let k of now.children){
   let a=make('button',L(k.i)+' '+net(k.value))
   a.setAttribute('aria-pressed',''+(k.i===choice));host.append(a)
   a.onclick=()=>{if(s.best<0)moves=[];choice=k.i;sync()}
 }
 let next=now.children.find(k=>k.i===choice),m=next?[choice,...g.bestLine(next)]:g.bestLine(now)
 $('result').textContent=(s.best<0?'回看开局。':'')+'上表是双方尽力时李子的最终净分。可试 '+m.map(L).join(' → ')+'。'+(now.z.p?'此刻栗子希望分差尽量小。':'')
}
function compare(){
 let table=make('table'),title=make('tr')
 for(let i of ['起手','A','B','C','D','E','F'])title.append(make('th',i))
 table.append(title)
 for(let [k,t] of G.varieties.entries()){
    let h=G.start({...g.q,recipe:k}),tr=make('tr')
    tr.append(make('th',t))
    for(let r of h.root.children)tr.append(make('td',net(r.value)))
    table.append(tr)
 }
 $('all').replaceChildren(make('p','初盘不变，逐一强制第一手，往后双方尽力。表中都是李子的最终净分。最后一行点 A 是递 A 和 B。'),table)
}
function sync(){
 let {z,s,log,end}=g.follow(moves),k=g.q.recipe,buttons=g.options(z)
 let t=s.children.find(e=>e.i===choice)
 O.tray($('dish'),g,z,choice)
 $('rule').textContent=G.cards[k]
 $('a').textContent=z.pts[0];$('b').textContent=z.pts[1]
 $('undo').disabled=!moves.length&&choice<0
 $('commit').disabled=!end&&!t
 $('commit').textContent=end?'再分一次':t?(k===3&&!z.offer.length?'递出去':'取 '+L(choice)):'确认'
 $('idea').textContent=end?z.pts[0]===z.pts[1]?'正好平分。':G.names[+(z.pts[0]<z.pts[1])]+'多吃了 '+Math.abs(z.pts[0]-z.pts[1])+' 分。':t?t.text:G.names[z.p]+(z.offer.length?'从 '+z.offer.map(L).join(' 和 ')+' 中挑一块。':k===3?'配一对，请对面先挑。':'，点一块看会发生什么。')
 $('hint').textContent=$('solve').hidden?'看推演':'收起来'
 $('hint').setAttribute('aria-expanded',String(!$('solve').hidden))
 for(let [i,n] of [...$('recipe').children].entries())n.setAttribute('aria-pressed',String(i===k))
 for(let [i,b] of [...$('buttons').children].entries()){
   b.disabled=!buttons.includes(i)
   b.setAttribute('aria-pressed',String(i===choice))
   b.setAttribute('aria-label',L(i)+' '+z.ring[i]+(i===z.lid?' 盖住':''))
 }
 $('list').replaceChildren()
 log.forEach((o,j)=>{
    let item=make('li')
    item.append(make('span',(j+1)+'　'+o.text),make('i',o.z.pts.join(' / ')))
    $('list').append(item)
 })
 if(!$('solve').hidden)hint(s)
}
for(let k=0;k<4;k++){
 let r=make('button',G.varieties[k]);$('recipe').append(r)
 r.title='试这一种分法，从头开始'
 r.onclick=()=>{if(g.q.recipe!==k)trial({...g.q,recipe:k})}
}
for(let i=0;i<6;i++){
 let r=make('button'),[x,y]=O.point(i)
 r.style.left=x/6.4+'%';r.style.top=y/6.4+'%'
 r.onclick=()=>place(i);$('buttons').append(r)
 let l=make('label',L(i)),f=make('input');f.id='v'+i;f.type='number';f.min=1;f.max=9;f.required=true
 l.append(f);$('numbers').append(l)
}
$('numbers').append(make('button','照此重摆'))
$('numbers').onsubmit=e=>{
 e.preventDefault()
 try{trial({...g.q,ring:g.q.ring.map((x,j)=>+$('v'+j).value)})}catch(err){write(err.message)}
}
$('mix').onclick=()=>{let v=g.q.ring.slice();[v[1],v[3]]=[v[3],v[1]];trial({...g.q,ring:v})}
$('hard').onclick=()=>trial({...g.q,ring:[8,1,4,7,5,6]})
$('old').onclick=()=>trial({...g.q,ring:G.preset.ring})
$('hint').onclick=()=>{$('solve').hidden=!$('solve').hidden;sync()}
$('commit').onclick=act
$('undo').onclick=()=>{if(choice<0)moves.pop();choice=-1;sync()}
$('reset').onclick=()=>trial(g.q)
$('compare').onclick=()=>{
 let v=$('all');v.hidden=!v.hidden
 if(!v.hidden){compare();v.scrollIntoView({block:'nearest'})}
}
document.addEventListener('keydown',e=>{
 if(e.target.tagName==='INPUT'||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
 if(/^[a-f]$/i.test(e.key)){e.preventDefault();let j=e.key.toUpperCase().charCodeAt(0)-65;$('buttons').children[j].focus({preventScroll:true});place(j)}
 if(e.key==='Enter'&&choice>=0&&e.target.closest('#buttons')){e.preventDefault();act()}
 if(e.key==='Escape'){choice=-1;sync()}
})
$('keep').onclick=()=>{
 let u=URL.createObjectURL(new Blob([JSON.stringify({format:'tea-plate/1',order:g.q,moves},null,1)],{type:'application/json'}))
 let a=make('a');a.href=u;a.download=G.varieties[g.q.recipe]+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
}
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 let file=e.target.files[0];e.target.value=''
 if(!file)return
 try{
   if(file.size>8000)throw Error('文件太大')
   let h=G.load(plainTable(await file.text(),8000))
   trial(h.g.q,h.moves)
 }catch(err){write('原局未动。'+err.message)}
}
trial(G.preset)
