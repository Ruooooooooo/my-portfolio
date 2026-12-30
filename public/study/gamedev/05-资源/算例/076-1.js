// 可运行。三个四格块，比较缩小前后留下的比例。
const blocks=[[1,0,0,0],[1,1,0,0],[1,1,1,0]];
for(const cut of [.25,.5,.75]){
 const before=blocks.flat().filter(x=>x>=cut).length/12;
 const after=blocks.map(b=>b.reduce((x,y)=>x+y)/4).filter(x=>x>=cut).length/3;
 console.log(cut,before.toFixed(3),after.toFixed(3));
}
