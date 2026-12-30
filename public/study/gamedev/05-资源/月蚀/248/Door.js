const G=Glasshouse,V=GlassInk,$=k=>document.getElementById(k),canvas=$('plate')
const make=(tag,t)=>{let e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e}
const hints=[
 '花开了和岑姨肯签名是两件事。对调职业，看看同样的请求会被谁拒绝。',
 '亮斑在信号中心左右各 35。准星每移 50 用 1 格，不足也用 1 格。帘后也能移动。可点图选横坐标，再按移到。计的是模拟时间。',
 'A 到 D 排一行。电站发电取决于位置，紧邻苗圃再加 2，苗圃盖在热泉上加 3。两处不能重叠。',
 '常规兵线有一只萤虫。队友能再送一只或替你带露水。进塔动作已含你的转线时间。',
 '次轮补一张耗 2 加 3 的窗光。聚光只强化下一次取得的日照，能保留过夜。若有霜，第一轮结束至少要有 4 格日照。',
 '每站只能取这一拍开始时的原料，刚传来的下拍才能用。首站原料不限，两个中间仓开局都是空的。',
 '生命上限 5。井号决定三层的损伤，不看下一层。防菌罩只能在入口选。重开时生命、花粉和装备都还原。',
 '牌袋最初有 1、2、4、5。取样号从 0 开始依次列出两张牌的位置组合，列完回到开头。观察全部组合的比例。'
]
let h=G.fresh(0),buttons=[]
for(let [j,mode] of G.modes.entries()){
 let b=make('button');b.className='entry';b.append(make('span','0'+(j+1)),document.createTextNode(mode[0]))
 b.onclick=()=>start(j,0)
 $('chapters').append(b)
}
function start(m,c,lot=0){
 h=G.fresh(m,c,lot);paint()
}
function act(k){
 try{G.act(h,k);paint()}catch(e){$('message').textContent=e.message}
}
function proposal(){
 let x=+$('aim').value
 $('swing').disabled=x===h.x||h.done
 $('swing').textContent='移到 '+x+' · '+G.distance(h.x,x)+' 格'
}
function paint(){
 let m=h.m,mode=G.modes[m]
 $('message').textContent=''
 $('name').textContent=mode[1];$('goal').textContent=mode[2]
 $('side').replaceChildren(...mode.slice(3).map((s,j)=>new Option(s,j)))
 $('side').value=h.c
 $('hint').textContent=hints[m]
 for(let [j,b] of [...$('chapters').children].entries())b.setAttribute('aria-current',String(j===m))
 $('scope').hidden=m!==1;canvas.classList.toggle('can',!h.done&&[1,2,4].includes(m))
 if(m===1){$('aim').value=h.x;$('aim').disabled=h.done;proposal()}
 $('sample').hidden=m!==7;$('lot').value=h.lot;$('lot').disabled=h.done
 $('finish').hidden=!h.done
 $('finish').textContent=h.done?(h.success?'完成。':'未完成。')+h.reason:''
 $('picker').replaceChildren();buttons=[]
 for(let [j,a] of G.open(h).entries()){
    let b=make('button',a.label);b.dataset.number='0'+(j+1)
    if(a.sub)b.append(make('small',a.sub))
    b.onclick=()=>act(a.k);$('picker').append(b);buttons.push(b)
 }
 $('undo').disabled=!h.moves.length
 $('record').replaceChildren()
 for(let [i,t] of h.log.entries())$('record').append(make('p',(i+1)+'　'+t))
 if(!h.log.length)$('record').textContent='选第一步。切换上面的条件可以重开一局。'

 let status=[
 ()=>[h.opened?'门开':'门锁',h.seal?'封条完好':'封条破损',h.key?'持钥匙':h.paid?'已签名':'无钥匙'].join('　'),
 ()=>'准星 '+h.x+'　总 '+h.t+'/9 格　曝光 '+h.seen+'/6 格　'+(h.peek||h.scanned?'信号 '+G.target(h):'未读信号'),
 ()=>'A 到 D 发电依次为 4、3、1、4。热泉在 '+G.letter(h.spring)+'。',
 ()=>'第 '+h.t+' 秒　萤虫 '+h.lantern+' 只　'+(!h.c||h.dew?'有露水':'缺露水'),
 ()=>'第 '+h.turn+' 轮　余电 '+h.energy+'　日照 '+h.sun+'/10　'+(h.boost?'有聚光':'无聚光'),
 ()=>'第 '+h.tick+' 拍　产能 '+h.cap.join('、')+'　库存 '+h.stock.join('、')+'　交 '+h.sent+'/6',
 ()=>'走过 '+h.depth+'/3 层　生命 '+Math.max(0,h.hp)+'　花粉 '+h.pollen+'　'+(h.shield?'有防菌罩':'无防菌罩'),
 ()=>'牌袋 '+h.bag.join('、')+'　合格 '+G.odds(h.bag).passed+'/'+G.odds(h.bag).all+' 对'
 ]
 $('state').textContent=status[m]()
 V.draw(canvas,h)
}
$('side').onchange=()=>start(h.m,+$('side').value,h.lot)
$('restart').onclick=()=>start(h.m,h.c,h.lot)
$('advance').onclick=()=>{start((h.m+1)%8,0);window.scrollTo(0,0)}
$('undo').onclick=()=>{h=G.replay(h.m,h.c,h.moves.slice(0,-1),h.lot);paint()}
$('aim').oninput=proposal;$('swing').onclick=()=>act(1000+Number($('aim').value))
$('lot').onchange=()=>{
 let v=Number($('lot').value)
 if(!Number.isInteger(v)||v<0||v>999){$('lot').value=h.lot;return}
 h.lot=v;paint()
}
$('another').onclick=()=>{h=G.replay(h.m,h.c,h.moves.filter(k=>k!==5),(h.lot+1)%1000);paint()}
canvas.onclick=e=>{
 if(h.done)return
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*1200/r.width,y=(e.clientY-r.top)*480/r.height
 if(h.m===1){$('aim').value=Math.max(0,Math.min(1000,Math.round(x-100)));proposal()}
 if(h.m===2||h.m===4){
    let a=h.m===2?219:238,d=h.m===2?254:242
    let i=Math.round((x-a)/d)
    if(y>=78&&y<=390&&Math.abs(x-a-d*i)<110&&G.open(h).some(v=>v.k===i))act(i)
 }
}
document.addEventListener('keydown',e=>{
 if(/^[1-6]$/.test(e.key)&&!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!['SELECT','INPUT'].includes(e.target.tagName))buttons[Number(e.key)-1]?.click()
})
$('save').onclick=()=>{
 let u=URL.createObjectURL(new Blob([JSON.stringify(G.save(h),null,1)],{type:'application/json'})),a=make('a')
 a.href=u;a.download='温室-'+G.modes[h.m][1]+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2500)
}
$('read').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 if(!f)return
 try{
   if(f.size>12000)throw Error('超过 12 KB')
   let v=G.load(plainTable(await f.text(),12000))
   h=v;paint()
 }catch(err){$('message').textContent='保留原局。'+err.message}
}
let tab=Number(location.hash.slice(1))
start(tab>=1&&tab<=8&&Number.isInteger(tab)?tab-1:0,0)
