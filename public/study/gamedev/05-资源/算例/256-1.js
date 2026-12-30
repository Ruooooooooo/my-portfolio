// 可运行。只判小满有依据说到哪一步，不能用它替母亲作决定。
function ask(old, poster, heard) {
  if (heard) return "你第一次看见那块牌，身边有人吗？";
  if (old && poster) return "东门那张，是从你们俩的合照上裁的吧？";
  if (poster) return "妈，这个像不像你？";
  if (old) return "那天谁替你和戴师傅照的？";
  return "相机还剩几格？";
}
for (let n=0;n<8;n++) console.log(n,ask(n&1,n&2,n&4));
console.assert(ask(1,1,0)!==ask(1,1,1),"看见裁图不等于听过她的经历");
