// 可运行。1 表示经线在上，0 表示纬线在上。验证相邻格和隔行的交替。
for(let y=0;y<4;y++){
  const row=Array.from({length:8},(_,x)=>1-((x+y)&1));
  console.log(row.join(" "));
  console.assert(row[0]!==row[1] && row[0]===row[2]);
}
