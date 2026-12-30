// 可运行。一次只跑一场演出。预览移动播放头，只有正式推进会新增提示。
const sent = new Set()
let before = -1
function go(frame, playback){
  const add = []
  for(const k of [511,744,866,1152,1274,1404]){
    if(playback && before<k && k<=frame && !sent.has(k)){
      sent.add(k)
      add.push(k)
    }
  }
  before=frame
  return add
}
console.log(go(1149,false),go(1154,true),go(1154,true))
go(1149,false)
console.assert(go(1154,true).length===0)
console.log(go(1439,true))
