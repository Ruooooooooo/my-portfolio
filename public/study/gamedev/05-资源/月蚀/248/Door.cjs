// JSON.parse 先核语法；核对原文中每个对象的键，拒收重复与转义别名。
// 此接口只给本册定长整数配置。遇有小数、指数或超出安全范围的数拒收。
function plainTable(s,cap=35000,depth=24) {
 if(typeof s!=='string'||s.length>cap)throw Error('需 '+cap+' 字符以内的 JSON')
 s=s.replace(/^\uFEFF/,'')
 const tree=JSON.parse(s)
 let stack=[]
 let tokens=/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?|[{}[\]]/g,m
 while((m=tokens.exec(s))){
  let t=m[0],offset=m.index
  if(t==='{'||t==='['){
   stack.push(t==='{'?new Set():null)
   if(stack.length>depth)throw Error('层级超过 '+depth)
  }else if(t==='}'||t===']')stack.pop()
  else if(t.startsWith('"')){
    if(!/^\s*:/.test(s.slice(tokens.lastIndex)))continue
    const key=JSON.parse(t),scope=stack[stack.length-1]
    if(scope.has(key))throw Error('重复字段 '+key.slice(0,42)+'，偏移 '+offset)
    scope.add(key)
  }else if(!/^-?\d+$/.test(t)||!Number.isSafeInteger(Number(t)))throw Error('请用安全的十进制整数，偏移 '+offset)
 }
 return tree
}
function exactFields(v,fields,at){
 if(!v||Array.isArray(v)||typeof v!=='object')throw Error(at+' 需要对象')
 const names=fields.split(' ')
 for(let k of names)if(!Object.prototype.hasOwnProperty.call(v,k))throw Error(at+' 缺少字段 '+k)
 for(let k of Object.keys(v))if(!names.includes(k))throw Error(at+' 未知字段 '+k.slice(0,40))
}

const Glasshouse=(()=>{
 const modes=[
   ['RPG','借钥匙','让芽开花，并让守门人岑姨在归还记录上签名。','持证园丁','夜班电工'],
   ['FPS','半秒曝光','露头后 6 格以内，照亮发信的接收器。全部动作限 9 格，每格 50 ms。','信号甲','信号乙'],
   ['SLG','选哪两块地','在一条地带建一座电站和一间苗圃。每季要有 8 点产出。','C 有热泉','A 有热泉'],
   ['MOBA','一波兵','与队友在第 12 秒开门。需两只萤虫进塔，且至少一人带露水到场。','队友采露','队友推线'],
   ['卡牌','留一手','两轮内积满 10 格日照。每轮 3 点电，用过的牌离手。','无霜','首轮有霜'],
   ['经营','三条传送带','五拍内交 6 盒种子。开工前只能扩建一站，产能加 1。','封口缺人','分装缺人'],
   ['Roguelike','地下苗床','下行三层再开门。生命不能降到 0，开门要有 5 枚花粉。','井号 17','井号 28'],
   ['融合','捡牌的代价','开门前从牌袋等概率抽两张，不放回。两张合计至少 7。','水渠通','水渠干']
 ]
 const pow=[4,3,1,4],letter=i=>'ABCD'[i]
 const hand=[['萤火',1,2],['聚光',1,0],['远灯',2,4],['窗光',2,3]]
 const choose=(k,label,sub='')=>({k,label,sub})
 const ok=(x,msg)=>{if(!x)throw Error(msg)}
 const fresh=(m,c=0,lot=0)=>{
    ok(Number.isInteger(m)&&m>=0&&m<modes.length&&[0,1].includes(c),'模式或条件不合')
    ok(Number.isInteger(lot)&&lot>=0&&lot<=999,'取样号不合')
    let h={m,c,lot,log:[],moves:[],done:false,success:false,reason:''}
    Object.assign(h,[
      {trust:0,seal:true,key:false,opened:false,heard:false,fixed:false,bloom:false,paid:false},
      {x:500,peek:false,scanned:false,t:0,seen:0,aimed:false},
      {plant:-1,bed:-1,spring:c?0:2},
      {t:0,lantern:c?2:1,dew:false,atGate:false,push:false,early:false},
      {turn:1,energy:3,hand:[0,1,2],boost:false,sun:0},
      {cap:c?[3,1,2]:[3,2,1],stock:[0,0],sent:0,tick:0,upgrade:-1},
      {hp:5,pollen:0,depth:0,shield:false},
      {bag:[1,2,4,5],road:-1,taken:false,draw:[]}
    ][m])
    return h
 }
 const target=h=>h.c?765:235
 const distance=(x,y)=>Math.ceil(Math.abs(x-y)/50)
 const station=(a,b,wet)=>pow[a]+2*Number(Math.abs(a-b)===1)+3*Number(b===wet)
 const tag=i=>['采种','分装','封口'][i]
 function cost(h,j){
   let id=h.c?[1,4,4]:[3,1,2]
   let base=id[h.depth]||0
   return j?Math.max(0,base-(h.shield?2:0)):0
 }
 const prizes=[3,4,2]
 function odds(bag){
    let all=0,passed=0,pairs=[]
    for(let i=0;i<bag.length;i++)for(let j=i+1;j<bag.length;j++){
      let sum=bag[i]+bag[j]
      pairs.push({a:i,b:j,sum});all++;passed+=+(sum>=7)
    }
    return {passed,all,pairs}
 }
 function open(h){
   if(h.done)return []
   let a=[],put=(...args)=>a.push(choose(...args))
   switch(h.m){
   case 0:
     if(h.opened){
       if(!h.bloom)put(4,'进门拉开遮阳帘','开花')
       else if(h.key&&!h.paid)put(5,'把铜钥匙交回去','请岑姨签名')
       put(6,'离开','结束值班')
     }else{
       if(!h.heard)put(0,'问岑姨','听她的条件')
       if(h.c&&!h.fixed)put(1,'修好应急灯','电工专长')
       if(!h.key&&(!h.denied||h.fixed))put(2,'借钥匙',h.c?'说明来意':'出示园丁证')
       if(h.key)put(3,'用钥匙开门','封条可复原')
       put(7,'撕封条开门','直接进去')
     }
     break
   case 1:
     if(!h.peek){
       if(!h.scanned)put(0,'读传感器','2 格，知道左右')
       put(1,'露头','同时看见信号')
     }else put(2,'发出光脉冲','命中还要 2 格')
     for(let x of [270,500,730])if(h.x!==x)put(x+1000,'瞄到 '+x,distance(x,h.x)+' 格')
     break
   case 2:
     for(let i=0;i<4;i++)if(i!==h.plant){
        put(i,(h.plant<0?'电站':'苗圃')+'落在 '+letter(i),h.plant<0?'发电 '+pow[i]:'合计 '+station(h.plant,i,h.spring))
     }
     break
   case 3:
     if(!h.atGate){
       if(!h.push)put(0,'护送一只萤虫','5 秒，己方虫 +1')
       if(!h.dew)put(1,'去侧路采露','6 秒，带露水')
       put(2,'进塔等队友','4 秒，不能返回')
     }else put(3,'共同开门','结算这一波')
     break
   case 4:
     for(let i of h.hand){
       let [name,energy,add]=hand[i]
       if(h.energy>=energy)put(i,name,'耗 '+energy+'，'+(add?'日照 +'+add*(h.boost?2:1):'下一张光牌翻倍'))
     }
     put(9,h.turn===1?'过夜再抽一张':'结算','弃余电，未用的聚光保留')
     break
   case 5:
     if(h.upgrade<0){
        for(let i=0;i<3;i++)put(i,'扩建'+tag(i),h.cap[i]+' → '+(h.cap[i]+1))
     }else{
        put(3,'开动一拍','各站同时工作')
        if(h.tick<4)put(4,'跑到第五拍','查看出货')
     }
     break
   case 6:
     if(h.depth<3){
        put(0,'休息室','回 1 血，得 1 粉')
        put(1,'菌丛','扣 '+cost(h,1)+' 血，得 '+prizes[h.depth]+' 粉')
        if(h.depth===0)put(2,'取防菌罩','本层不取粉，之后每次少扣 2')
     }else put(3,'推开门','带粉结算')
     break
   case 7:
     if(h.road<0){
       if(!h.c)put(0,'穿水渠','洗去最小一张')
       put(1,'下矿井','可捡 2 分牌')
       put(2,'向山坡','可捡 5 分牌')
     }else if(h.road>0&&!h.taken){
       put(3,'捡起来','放进牌袋')
       put(4,'留下','照原样抽')
     }else put(5,'抽两张','本次取样号 '+h.lot)
   }
   return a
 }
 function clock(h){
    let [a,b,c]=h.cap,[x,y]=h.stock,u=Math.min(b,x),v=Math.min(c,y)
    h.stock=[x+a-u,y+u-v];h.sent+=v;h.tick++
    return '第 '+h.tick+' 拍　待分装 '+h.stock[0]+'，待封 '+h.stock[1]+'，交 '+v+'，共 '+h.sent
 }
 function roll(bag,k){
    const a=odds(bag).pairs[k%odds(bag).all]
    return [bag[a.a],bag[a.b]]
 }
 function act(h,k){
    let item=open(h).find(v=>v.k===k)
    if(!item&&h.m===1&&!h.done&&Number.isInteger(k)&&k>=1000&&k<=2000&&k-1000!==h.x)item={label:'瞄到 '+(k-1000)}
    ok(item,'此刻不能执行 '+k)
    let say=t=>h.log.push(t),finish=(win,why)=>{h.done=true;h.success=Boolean(win);h.reason=why}
    h.moves.push(k)
    switch(h.m){
    case 0:
       if(k===0){h.heard=true;say(h.c?'岑姨说，修亮门灯再来取。':'岑姨说，凭园丁证来借，天亮时归还。')}
       if(k===1){h.fixed=true;h.trust=1;say('门灯恢复。岑姨认出了电工牌。')}
       if(k===2){
          if(h.c&&!h.fixed){say('电工证不管用。岑姨指了指门灯。');h.heard=true;h.denied=true}
          else {h.key=true;say('借到铜钥匙。钥匙还登记在你名下。')}
       }
       if(k===3){h.opened=true;say('封条挂在原位。门已开。')}
       if(k===4){h.bloom=true;say('花开了。')}
       if(k===5){h.paid=true;h.key=false;say('已清登记。');finish(h.seal&&h.bloom,'岑姨在值班簿上签了名。')}
       if(k===6)finish(false,h.key?'值班簿上还挂着钥匙。':h.bloom?'花开了，封条却破了。':'值班结束，花还没开。')
       if(k===7){h.opened=true;h.seal=false;h.key=false;say('封条撕破，钥匙登记不能正常结清。')}
       break
    case 1:{
       let payment=k>=1000?distance(h.x,k-1000):k===1?0:2
       h.t+=payment;if(h.peek)h.seen+=payment
       if(k===1)h.peek=true
       if(k===0)h.scanned=true
       if(k>=1000)h.x=k-1000
       say(item.label+'　总计 '+h.t+' 格，露头 '+h.seen+' 格')
       if(h.t>9||h.seen>6)finish(false,h.seen>6?'遮光帘落下，曝光超过六格。':'错过了第九格的信号。')
       else if(k===2){
          let win=Math.abs(h.x-target(h))<=35
          finish(win,win?'脉冲到达发信器。':'偏开了亮斑。')
       }
       break
    }
    case 2:
       if(h.plant<0){h.plant=k;say(letter(k)+' 建电站，发电 '+pow[k])}
       else{
          h.bed=k
          let value=station(h.plant,k,h.spring)
          say('苗圃落在 '+letter(k)+'，邻接 '+(Math.abs(h.plant-k)===1?2:0)+'，热泉 '+(k===h.spring?3:0))
          finish(value>=8,'每季 '+value+' 点。'+(value<8?'达不到冬天的 8 点。':'冬天够用。'))
       }
       break
    case 3:
       h.t+=[5,6,4,0][k]
       if(k===0){h.lantern++;h.push=true}
       if(k===1)h.dew=true
       if(k===2)h.atGate=true
       say('第 '+h.t+' 秒　'+item.label)
       if(h.t>12)finish(false,'错过了开门的兵线。')
       else if(k===3){
         h.t=12
         finish(h.lantern>=2&&(!h.c||h.dew),h.lantern<2?'只有一只萤虫，护盾没破。':h.c&&!h.dew?'队里无人带露。':'虫群进塔，露水破开花门。')
       }
       break
    case 4:
       if(k===9){
          if(h.turn===1&&h.c&&h.sun<4){finish(false,'霜冻时不足 4 格日照。');break}
          if(h.turn===2){finish(h.sun>=10,'收获 '+h.sun+' 格日照。');break}
          h.turn=2;h.energy=3;h.hand.push(3);say('夜过。补窗光，电量回到 3。')
       }else{
          let [name,e,b]=hand[k]
          h.hand=h.hand.filter(i=>i!==k);h.energy-=e
          h.sun+=b*(h.boost?2:1);h.boost=b===0
          say(name+'　余电 '+h.energy+'，日照 '+h.sun)
       }
       break
    case 5:
       if(k<3){h.upgrade=k;h.cap[k]++;say(tag(k)+'扩至 '+h.cap[k])}
       else{
         do{say(clock(h))}while(k===4&&h.tick<5)
         if(h.tick===5)finish(h.sent>=6,'共交 '+h.sent+' 盒。余料 '+h.stock.join(' / ')+'。')
       }
       break
    case 6:
       if(k===3){finish(h.pollen>=5,'带回 '+h.pollen+' 枚花粉。');break}
       if(k===0){h.hp=Math.min(5,h.hp+1);h.pollen++}
       if(k===1){h.hp-=cost(h,1);if(h.hp>0)h.pollen+=prizes[h.depth]}
       if(k===2)h.shield=true
       h.depth++;say('第 '+h.depth+' 层　'+item.label+'，血 '+Math.max(0,h.hp)+'，粉 '+h.pollen)
       if(h.hp<=0)finish(false,'这一趟到此为止。带不走本层花粉。')
       break
    case 7:
       if(k<=2){h.road=k;if(!k)h.bag.shift();say(item.label)}
       else if(k<5){h.taken=true;if(k===3)h.bag.push(h.road===1?2:5);say(item.label)}
       else{
          h.draw=roll(h.bag,h.lot);let t=h.draw[0]+h.draw[1]
          say(h.draw.join(' + ')+' = '+t);finish(t>=7,t>=7?'两张一起点亮花门。':'差 '+(7-t)+' 分才触发。')
       }
       break
    }
    return h
 }
 function replay(m,c,moves,lot=0){
   ok(Array.isArray(moves)&&moves.length<=30,'指令超出 30 条')
   let h=fresh(m,c,lot)
   for(let k of moves)act(h,k)
   return h
 }
 const save=h=>({format:'glass/1',mode:h.m,side:h.c,lot:h.lot,moves:h.moves.slice()})
 function load(q){exactFields(q,'format mode side lot moves','温室记录');ok(q.format==='glass/1','记录版本不合');return replay(q.mode,q.side,q.moves,q.lot)}
 return {modes,hand,pow,tag,letter,fresh,open,target,distance,station,cost,prizes,odds,act,replay,save,load}
})()
if(typeof module!=='undefined')module.exports=Glasshouse
