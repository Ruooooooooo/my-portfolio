// 可运行。上拉 6 步，随后松手滑行，比较未触边时的总位移。
for (const r of [0.04, 0.15, 0.30]) {
  let y=240, v=0, released
  for (let f=0; f<606; f++) {
    const want=f<6 ? -4 : 0
    v+=r*(want-v)
    y+=v
    if(f===5) released=y
  }
  console.log(r,released, released-y, y)
  console.assert(Math.abs(y-216)<0.00001)
}
