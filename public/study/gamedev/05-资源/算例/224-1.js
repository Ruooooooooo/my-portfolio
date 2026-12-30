// 可运行。将整片位置和片段位置分开。这里的偏移只加给声音。
const start = 1104, latch = 1152
for (const off of [-6, 0, 6]) {
  const f = latch + off
  const abs = Math.round(f * 48000 / 24)
  const rel = abs - Math.round(start * 48000 / 24)
  console.log(f, abs, rel, 44 + 4 * rel)
  console.assert(rel === (48 + off) * 2000)
}
