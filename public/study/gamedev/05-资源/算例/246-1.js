// 可运行。只适用于分数互异的顺时针规则。
function choices(ring, shadow) {
  return ring.flatMap((v,i)=>{
    if (v === shadow) return [];
    const rest = ring.filter(x=>x !== v);
    // 取走第 i 个，它后面的数补到第 i 位。取走末尾就绕回开头。
    const next = rest.length > 1 ? rest[i % rest.length] : null;
    const reply = rest.length ? Math.max(...choices(rest,next).map(t=>t.net)) : 0;
    return [{take:v, shade:next, net:v-reply}];
  });
}
const first = choices([8,1,7,6,4,5],null);
console.log(first.map(x=>x.take+" / "+x.net).join("，"));
console.assert(first[0].net===-3 && first[2].net===3);
console.assert(Math.max(...choices([1,4,5],4).map(t=>t.net))===2);
