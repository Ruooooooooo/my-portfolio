// 可运行。检查边界以及为什么不能四舍五入。
const test = [0, 0.2499, 0.25, 0.5, 0.9999];
const keys = test.map(u => Math.floor(4*u));
console.log(keys.join(" "));
console.assert(keys.join(",") === "0,0,1,2,3");
console.assert(Math.round(4*0.9999) === 4);
