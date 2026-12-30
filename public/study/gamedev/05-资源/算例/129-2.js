// 可运行。先做高精度相对化，和先转低精度再减。
const camera=1048576, rail=camera+.02
const wrong=Math.fround(rail)-Math.fround(camera)
const local=Math.fround(rail-camera)
console.log("先舍入",wrong,"先减",local)
console.assert(wrong===0&&Math.abs(local-.02)<1e-6)
