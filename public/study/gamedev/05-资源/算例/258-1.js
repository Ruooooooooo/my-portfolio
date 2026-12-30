// 可运行。只数两轮中不同走法到达的处理方式，不会自动合并来路。
const totals = [0,0,0,0], waiting = new Set();
function walk(bits,left){
  if(!left){
    waiting.add(bits);
    totals[0]++;
    if(bits&4) totals[1]++;
    if(bits&8) totals[2]++;
    totals[3]++;
    return;
  }
  for(const act of [1,2,4,8,16]){
    if(bits&act) continue;
    if(act===16 && !(bits&2)) continue;
    let after = bits|act;
    if(act===4 && (bits&1)) after |= 32;
    walk(after,left-1);
  }
}
walk(0,2);
console.log("两人、三人、手套、收机",totals);
console.log("快门前编号",[...waiting].sort((x,y)=>x-y));
console.assert(totals.join()==="13,6,6,13" && waiting.size===8);
