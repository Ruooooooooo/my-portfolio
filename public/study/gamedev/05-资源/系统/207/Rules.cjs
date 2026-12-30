const QuayFair=(()=>{
 const names=['炉头','炉尾','布庄','甲作','乙作','丙作'],goods=['pins','silk'],labels={pins:'钉',silk:'布'}
 const guild=[0,1,1,0,1,0],base={grant:14,tax:10,repair:3,daily:3,policy:'all',event:'quiet',days:12}
 function rules(q={}){
  let c={...base,...q}
  for(let [k,l,h] of [['grant',0,45],['tax',0,60],['repair',0,20],['daily',0,8],['days',1,40]])if(!Number.isInteger(c[k])||c[k]<l||c[k]>h)throw Error('检查 '+k)
  if(!['quiet','bonus','storm'].includes(c.event)||!['all','rotate','skip'].includes(c.policy))throw Error('检查公会和事件')
  return c
 }
 const sum=(a,k)=>a.reduce((r,u)=>r+u[k],0)
 function pile(g){return {coins:sum(g.people,'coins'),pins:sum(g.people,'pins'),silk:sum(g.people,'silk')}}
 function init(q={}){
  return {c:rules(q),people:names.map((name,i)=>({name,guild:guild[i],coins:i<3?10:18,pins:0,silk:0,builds:0})),record:[],scores:[0,0]}
 }
 function deal(g,good,requests,stock,row){
  let buyers=requests.slice().sort((a,b)=>b.bid-a.bid||a.priority-b.priority)
  let offers=stock.slice().sort((a,b)=>a.ask-b.ask||a.id-b.id)
  let a=0
  for(let b of buyers){
   let s=offers[a];if(!s||b.bid<s.ask)break
   let src=g.people[s.id],dst=g.people[b.id],price=Math.floor((b.bid+s.ask)/2)
   if(dst.coins<price)continue
   if(src[good]<1||b.id===s.id)throw Error('无效订单')
   let fee=Math.floor(price*g.c.tax/100)
   dst.coins-=price;src.coins+=price-fee;src[good]--;dst[good]++
   row.trades.push({good,buyer:b.id,seller:s.id,bid:b.bid,ask:s.ask,price,fee})
   row.tax+=fee;row.volume+=price;a++
  }
 }
 function day(g){
  let c=g.c,d=g.record.length+1
  if(d>c.days)return null
  let active=d>=4&&d<=6,bonus=active&&c.event==='bonus',storm=active&&c.event==='storm'
  let before=pile(g),row={d,before,bonus,storm,created:0,tax:0,fee:0,repair:0,volume:0,builds:0,pins:0,silk:0,trades:[],offers:{},requests:{}}
  let per=storm?1:3
  g.people.forEach((p,i)=>{
   if(i<2){p.pins+=per;row.pins+=per}
   else if(i===2){p.silk+=3;row.silk+=3}
   else{let coins=c.grant*(bonus?2:1);p.coins+=coins;row.created+=coins}
  })
  for(let good of goods){
   let bids=[],asks=[],need=good==='pins'?2:1,min=good==='pins'?2:3
   for(let [i,p] of g.people.entries()){
    if(i<3){
     for(let j=0;j<Math.min(6,p[good]);j++)asks.push({id:i,ask:min+j%3})
    }else{
     let target=p[good]
     if(target>=need)continue
     let reserve=c.repair
     let free=Math.max(0,p.coins-reserve)
     let bid=good==='pins'?Math.floor(free/5):Math.floor(free/3)
     for(let j=0;j<need-target;j++)bids.push({id:i,bid,priority:10*j+(c.policy==='rotate'?(i-3+d-1)%3:i-3)})
    }
   }
   row.offers[good]=asks.length;row.requests[good]=bids.length
   deal(g,good,bids,asks,row)
   let values=row.trades.filter(t=>t.good===good)
   row[good+'Price']=values.length?sum(values,'price')/values.length:null
  }
  g.people.forEach((p,i)=>{
   if(i<3){let sink=Math.min(p.coins,c.daily);p.coins-=sink;row.fee+=sink;return}
   if(c.policy==='skip'&&i===5)return
   if(p.pins>=2&&p.silk>=1&&p.coins>=c.repair){
    p.coins-=c.repair;p.pins-=2;p.silk--
    row.repair+=c.repair;row.builds++;p.builds++;g.scores[p.guild]++
   }
  })
  row.after=pile(g);row.snapshot=g.people.map(x=>({...x}))
  row.out=row.tax+row.repair+row.fee
  row.diff=[row.after.coins-before.coins-row.created+row.out,row.after.pins-before.pins-row.pins+2*row.builds,row.after.silk-before.silk-row.silk+row.builds]
  row.basket=row.pinsPrice==null||row.silkPrice==null?null:row.pinsPrice*2+row.silkPrice
  row.scores=g.scores.slice()
  g.record.push(row);return row
 }
 function sim(raw={}){
  let g=init(raw)
  while(day(g)){}
  return g
 }
 function report(g){
  let a=g.record,t=pile(g),builders=g.people.slice(3),gross=sum(a,'volume')
  return {money:t.coins,mint:sum(a,'created'),sink:sum(a,'out'),tax:sum(a,'tax'),volume:gross,builds:sum(a,'builds'),scores:g.scores,by:builders.map(x=>x.builds),missing:a.filter(x=>x.basket==null).length}
 }
 return {names,labels,goods,base,rules,sum,pile,init,day,sim,report}
})()
if(typeof module!=='undefined')module.exports=QuayFair
