// 172 汐灯渡 | Figma Design 本地开发插件的 code.js，组件源数据与原型一致。
// 全程不访问网络；只在当前页新增本次组件集，不读改已有组件。
const catalog={
  "tokens": {
    "palette": {
      "ink": "#14343e",
      "deep": "#0f2c37",
      "paper": "#fff9ed",
      "muted": "#415c62",
      "jade": "#075750",
      "warm": "#94380e",
      "night": "#132f39",
      "ivory": "#fff0d0",
      "mint": "#9fe3d6",
      "cloud": "#cadcde",
      "apricot": "#ffba85"
    },
    "day": {
      "surface": "paper",
      "text": "ink",
      "help": "muted",
      "action": "jade",
      "onAction": "paper",
      "warning": "warm"
    },
    "night": {
      "surface": "night",
      "text": "ivory",
      "help": "cloud",
      "action": "mint",
      "onAction": "deep",
      "warning": "apricot"
    },
    "spacing": {
      "unit": 4,
      "inline": 12,
      "inset": 20
    },
    "size": {
      "body": 16,
      "action": 48,
      "code": 14
    },
    "radius": {
      "panel": 6,
      "action": 5
    }
  },
  "states": {
    "empty": [
      "无可查看的航次",
      "换个日期或回到行程，暂无这一笔的航次信息。",
      "返回明细"
    ],
    "before": [
      "结果未确认",
      "还不知道有没有留座。查询只核对这一次的记录，不会再扣签。",
      "查询席位，不扣签"
    ],
    "pending": [
      "正在核对",
      "尚不知道是否留座。离开页面不取消已经保留的席位。",
      "等待结果"
    ],
    "held": [
      "已为你留座",
      "本人已留座，等候同伴不影响本次查询。出发前请核对航次。",
      "登船"
    ],
    "absent": [
      "这次没有留座",
      "请求未生效，本次未扣签。可回到行程重新选择。",
      "返回明细"
    ],
    "expired": [
      "本班已结束",
      "未使用，船签已归还。你查看的是当时的记录。",
      "返回明细"
    ],
    "timeout": [
      "仍未取得结果",
      "没有新回信，留座情况仍未知。可稍后再次核对。",
      "重新查询"
    ],
    "used": [
      "已登船",
      "本次席位已使用，没有再次扣签。",
      "返回明细"
    ]
  }
}

async function main(){
 const fonts=await figma.listAvailableFontsAsync()
 const names=['Noto Sans SC','Source Han Sans SC','Microsoft YaHei','PingFang SC','Noto Sans CJK SC','Inter']
 let font
 for(const family of names){
   const item=fonts.find(t=>t.fontName.family===family&&['Regular','Normal','常规'].includes(t.fontName.style))
   if(item){font=item.fontName;break}
 }
 if(!font)throw Error('缺少可用字体，请在代码的 names 数组加入本机字体。')
 await figma.loadFontAsync(font)
 function color(hex){
  let a=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255)
  return [{type:'SOLID',color:{r:a[0],g:a[1],b:a[2]}}]
 }
 function vertical(node,w,inset,gap){
  node.layoutMode='VERTICAL'
  node.resize(w,100)
  node.primaryAxisSizingMode='AUTO'
  node.counterAxisSizingMode='FIXED'
  node.paddingTop=node.paddingRight=node.paddingBottom=node.paddingLeft=inset
  node.itemSpacing=gap
 }
 function line(host,name,content,ink,size,center){
  const t=figma.createText()
  t.fontName=font;t.fontSize=size;t.lineHeight={value:150,unit:'PERCENT'}
  t.characters=content;t.fills=color(ink);t.name=name
  host.appendChild(t)
  t.layoutSizingHorizontal='FILL';t.textAutoResize='HEIGHT'
  if(center)t.textAlignHorizontal='CENTER'
  return t
 }
 const nodes=[],at=figma.viewport.center
 const keys=Object.keys(catalog.states)
 for(let j=0;j<keys.length;j++){
  let id=keys[j],copy=catalog.states[id]
  for(let mode of ['day','night']){
   let a=catalog.tokens,c=k=>a.palette[a[mode][k]]
   let item=figma.createComponent()
   item.name='Status='+id+', Theme='+mode
   vertical(item,360,a.spacing.inset,a.spacing.inline)
   item.cornerRadius=a.radius.panel;item.fills=color(c('surface'))
   item.x=at.x+398*(mode==='day'?0:1);item.y=at.y+j*490
   line(item,'route',id==='empty'?'无关联航次':'T07  /  灯楼埠 往 西泠岸',c('help'),14)
   line(item,'title',copy[0],c(['before','pending','timeout'].includes(id)?'warning':'text'),22)
   line(item,'description',copy[1],c('help'),16)
   let button=figma.createFrame();button.name='primary'
   vertical(button,320,12,0)
   button.cornerRadius=a.radius.action
   item.appendChild(button);button.layoutSizingHorizontal='FILL'
   button.fills=color(c(id==='pending'?'help':'action'))
   line(button,'label',copy[2],c('onAction'),16,true)
   item.description='票面内容片段，非完整页面。路由和次要动作由外层管理。状态 '+id
   nodes.push(item)
  }
 }
 let set=figma.combineAsVariants(nodes,figma.currentPage)
 set.name='汐灯渡 / SeatPanel'
 set.description='本地练习组件。Status × Theme。核对字形、窄屏和禁用表现，再给实例添加原型连接。'
 figma.currentPage.selection=[set]
 figma.viewport.scrollAndZoomIntoView([set])
 figma.closePlugin('已创建 '+nodes.length+' 个变体。字体 '+font.family+'。请复核中文显示与对齐。')
}
main().catch(err=>figma.closePlugin('创建未完成。'+String(err)+' 请检查当前页新增的组件。'))
