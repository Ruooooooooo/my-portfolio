<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>照归 · 对帧</title><style>
:root{color-scheme:dark;--cold:#a9c5c5;--brass:#f4bf75;--bone:#f6ecce;--edge:#455b5b;--paper:#102126;font:16px/1.6 'Microsoft YaHei',sans-serif;color:var(--bone);background:var(--paper)}
body{margin:0 auto;width:min(94vw,1780px);padding-bottom:4vh}*{box-sizing:border-box}figure,p,h1{margin:0}header,nav,footer,label,#legend,#modes{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;gap:8px 20px}
button,input,select{font:inherit;cursor:pointer;min-width:0;color:inherit;background:var(--paper);border:0;border-radius:0;padding:0;text-align:left;accent-color:var(--brass)}button{min-height:36px;color:var(--cold)}
button:hover,button[aria-pressed=true]{color:var(--brass);text-decoration:underline;text-underline-offset:6px}button:disabled{opacity:.51;cursor:auto}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--brass);outline-offset:3px}
header{min-height:71px;border-bottom:1px solid var(--edge);font-size:15px}h1{color:var(--brass);font:600 23px SimSun,serif}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(276px,23vw,375px);gap:clamp(27px,3vw,56px);margin-top:28px}
main>*{min-width:0}canvas{display:block;width:100%;cursor:crosshair}figure{position:relative}#legend{position:absolute;inset:auto 0 0;padding:22px 14px 6px;font-size:14px;color:#fff0bf;pointer-events:none;background:linear-gradient(transparent,#102026cc)}
label{font-size:15px;color:var(--cold);flex-wrap:nowrap}select{font-size:16px;min-height:42px;flex:1;color:var(--bone)}#wipe{margin-top:9px}#split{flex:1;height:29px}output{font:italic 16px Georgia,serif;color:var(--brass);min-width:42px}
#modes{justify-content:flex-start;gap:2px 20px;margin:13px 0 18px;font-size:16px;border-block:1px solid var(--edge);padding:13px 0}
#guide{font:18px/1.77 SimSun,serif;min-height:114px;margin:15px 0}#info,#reader,#err{color:var(--cold);font-size:14px;white-space:pre-line;margin-top:14px}
#measure{font:600 18px SimSun,serif;color:var(--brass);margin-top:16px}footer{border-top:1px solid var(--edge);padding-top:13px;margin-top:16px;color:var(--cold);font-size:14px}#err{color:#ffc697}
@media(max-width:920px){main{display:block;margin-top:16px}aside{margin-top:12px}#guide{min-height:auto}header{min-height:54px}h1{font-size:18px}#modes{font-size:15px;gap:3px 17px}header nav{gap:12px;font-size:14px}select{font-size:15px}}

#factor{color:var(--cold);font-size:14px;padding:8px 0;border-bottom:1px solid var(--edge)}
#factor summary{cursor:pointer;color:var(--brass);min-height:28px}
#factor[open]{margin-top:6px;border-top:1px solid var(--edge)}

</style></head><body>
<header><h1>照归　／　对帧</h1><nav><button id="freeze">留图</button><button id="params">取参数</button></nav></header>
<main>
<div id="stencil">
 <figure><canvas id="result" width="1280" height="720" aria-label="原画与渲染缓冲左右对照"></canvas><div id="legend"><span>合成</span><span id="layer">倒影</span></div></figure>
 <label id="wipe"><output id="ratio">46%</output><input id="split" type="range" min="0" max="100" value="46" aria-label="左侧合成占比"></label>
</div>
<aside>
 <label>机位<select id="take"><option>苇口 · 解缆</option><option>双汊 · 等灯</option><option>回澜 · 全亮</option><option>回澜 · 靠岸</option><option>回澜 · 纯俯角</option></select></label>
 <div id="modes"><button data-mode="1">固有色</button><button data-mode="2">法线</button><button data-mode="3">日光可见度</button><button data-mode="4">倒影</button><button data-mode="5">合成前</button></div>
 <p id="guide"></p>
 <label>输出<select id="pixels"><option value="960">960 × 540</option><option value="1280" selected>1280 × 720</option><option value="1920">1920 × 1080</option></select></label>
 <label>细节<select id="quality"><option value="0">四次比较 · 半宽倒影</option><option value="1">单次比较 · 四分之一宽</option></select></label>
 <details id="factor"><summary>只改一项</summary>
<label>阴影边长<select id="shadow"><option value="0">随细节预设</option><option>1792</option><option>768</option></select></label>
<label>阴影比较<select id="pcf"><option value="-1">随细节预设</option><option value="0">四次</option><option value="1">一次</option></select></label>
<label>倒影宽高<select id="mirror"><option value="0">随细节预设</option><option value="2">原画各一半</option><option value="4">原画各四分之一</option></select></label>
<button id="clear">取消单项覆盖　↺</button></details>
<div id="info"></div>
 <button id="measure">测合成帧的 GPU 用时　↗</button><div id="reader" role="status"></div>
</aside>
</main><footer><span id="sample">悬停或点画面取样</span><span>图像读数为输出 RGB 字节</span></footer><p id="err" role="alert"></p>
<script>
/*LINK*/
</script></body></html>
