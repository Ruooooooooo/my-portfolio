<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>照归　·　三湾</title><style>
:root{color-scheme:dark;--wash:#0e2127;--gold:#ffe1a2;--cream:#fff4d3;--red:#f99662;--soft:#abbdb5;--edge:#4b605f;--ser:STSong,SimSun,serif;--ink:KaiTi,STKaiti,SimSun,serif}
*{box-sizing:border-box}body{margin:0 auto;color:var(--cream);background:var(--wash);font:16px/1.7 'Microsoft YaHei',sans-serif}
[hidden]{display:none!important}button,summary,label,input{cursor:pointer}button{background:transparent;color:inherit;min-height:40px;padding:0;border:0;border-radius:0;font:inherit}button:focus-visible,summary:focus-visible,label:focus-within{outline:2px solid var(--gold);outline-offset:3px}
button:disabled{color:#8ba29f;cursor:auto}button:hover:not(:disabled),summary:hover{color:var(--gold);text-decoration:underline;text-underline-offset:6px}
h1,h2,p{margin:0}#app{width:min(95vw,1736px,max(1070px,calc(188vh - 217px)));margin:0 auto;padding-bottom:8px}
header,.name,nav,#control,.controls,.summary,.check,#actions{display:flex;align-items:center;gap:6px clamp(17px,1.83vw,37px)}
header,.summary,#control{justify-content:space-between}header{min-height:66px;color:var(--soft);font-size:15px}
.name{gap:11px;color:var(--gold)}h1{font:600 23px var(--ink);letter-spacing:.08em}.name svg{width:46px}
#where{font:16px var(--ser);color:var(--cream)}#where:not(:empty){border-left:1px solid var(--edge);padding:0 0 0 20px;margin-left:7px}
#picture{position:relative;isolation:isolate}
canvas{display:block;width:100%;height:auto;aspect-ratio:16 / 8.3;background:#12303a}
#targets,#card,#closing{position:absolute;inset:0;pointer-events:none}
#targets button{position:absolute;border:0;transform:translate(-50%,-50%);min-height:0;border-radius:50%;outline:0;pointer-events:auto;touch-action:manipulation}
#targets button:focus-visible,#targets button.spot{background:radial-gradient(closest-side,#fff0,#fff0 70%,#ffe49055)}
#targets button:focus-visible:after,#targets button.spot:after,#targets button.pair:after,#targets button:hover:after{
 content:'';position:absolute;inset:-4%;border-radius:50%;border:2px solid var(--cream);box-shadow:0 0 1px 1px #0f2928,0 0 0 4px #0f292863;outline:1px solid #0c2632;outline-offset:-3px
}
#targets button.pair:after,#targets button:hover:after{border-width:1.5px;border-color:#eca561}
#targets button.spot:after{border-color:#ffdb7b;border-width:3px}
#targets button.spot:before{position:absolute;left:calc(50% - 7px);top:-26px;content:'◆';color:var(--gold);text-shadow:1px 1px 4px #092934}
#card{display:flex;justify-content:flex-end;align-items:center;background:linear-gradient(to left,rgba(6,19,24,.91),rgba(12,21,27,.38) 29%,transparent 50%)}
#card>div{width:34%;pointer-events:auto;padding-bottom:1%}#card h2{color:var(--gold);font:600 clamp(75px,8.7vw,155px)/1.35 var(--ink);display:flex;align-items:center;text-shadow:0 3px 12px #20120e}
#card small{font:500 clamp(17px,1.63vw,28px)/1.07 var(--ink);border:1px solid #ffc483;padding:.16em .11em;outline:3px solid #a33821;writing-mode:vertical-rl;letter-spacing:.1em;transform:rotate(-4deg);color:#ffe1b5;background:#a33821;text-shadow:none;margin-left:.66em}
#subtitle{font:clamp(19px,1.62vw,31px)/1.65 var(--ser);color:#f9eaca;letter-spacing:.075em;max-width:95%;margin-top:clamp(15px,3vw,60px)}
#actions{flex-wrap:wrap;font:600 clamp(21px,1.74vw,32px)/1.56 var(--ink);color:var(--gold);margin-top:2.2vw}
#actions button{border-bottom:1px solid #dec68e}#keep{font:16px 'Microsoft YaHei',sans-serif;color:#e2d4b1}
#card.end{justify-content:flex-start;background:linear-gradient(to right,#081e29e6,transparent 55%)}
#card.end>div{width:46%;padding-left:6%}#card.end h2{font-size:clamp(42px,4.68vw,89px)}#card.end #subtitle{margin-top:16px;font-size:clamp(18px,1.36vw,27px)}
#control{margin-top:13px;gap:20px}#line{font:500 clamp(18px,1.42vw,27px)/1.63 var(--ser);color:var(--gold)}#detail{font-size:14px;color:var(--soft)}
.controls{flex-shrink:0;flex-wrap:wrap;font-size:16px}
#go{font:600 22px var(--ink);color:var(--gold)}
#skip{position:absolute;bottom:3%;right:3%;padding:2px 14px;background:#102529bc;font-size:15px}#closing{background:var(--wash)}
dialog{color:var(--cream);background:#122931;width:min(92vw,585px);padding:22px 34px;border:none}
dialog::backdrop{background:#07171bd6}.summary{border-bottom:1px solid #4b605f;padding-bottom:10px}dialog h2{font:600 28px var(--ink);color:var(--gold)}#journal{margin:17px 0;font:19px/1.92 var(--ser)}#journal p{display:flex;justify-content:space-between;gap:10px}
dialog nav,summary,#home{color:var(--gold)}.check{padding:16px 0;margin:11px 0 0;border-top:1px solid var(--edge);font-size:15px;flex-wrap:wrap}input{accent-color:#ba6033}
details p,#tech{color:var(--soft);font-size:14px;margin:10px 0}#tech{overflow-wrap:anywhere}
#alert:not(:empty){margin-top:10px;font-size:14px;color:var(--gold);overflow-wrap:anywhere}
@media(max-width:900px){#app{width:95vw}header{min-height:56px;font-size:14px}#where{font-size:15px}#where:not(:empty){padding-left:11px;margin:0}.name{gap:5px}h1{font-size:20px}.name svg{width:34px}#card>div{width:37%}#card h2{font-size:76px}canvas{aspect-ratio:16/9.5}#control{gap:10px;flex-wrap:wrap}#subtitle{font-size:19px;letter-spacing:0}#actions{margin-top:15px}.controls{font-size:15px}#go{font-size:19px}}
@media(max-width:690px) and (min-height:500px),(max-width:535px){
 #app{width:100%}header,#control,#alert{padding:0 4vw}header{gap:3px 12px;min-height:53px;font-size:13px}#where{font-size:14px}nav{gap:13px}.name svg{width:28px}.name h1{font-size:19px}canvas{aspect-ratio:1.31}
 #card,#card.end{position:relative;display:block;background:none;text-align:center;padding:5vh 0 2vh}
 #card>div,#card.end>div{width:100%;padding:0}#card h2,#card.end h2{font-size:60px;justify-content:center}#card.end h2{font-size:36px}#subtitle,#card.end #subtitle{font-size:18px;margin:8px auto 24px;max-width:89%}#actions{justify-content:center;font-size:21px}#targets{height:auto;aspect-ratio:1.31;bottom:auto}#control{display:block;margin-top:22px}#detail{display:block;margin-top:6px}#line{font-size:19px}.controls{margin-top:16px;justify-content:space-between;font-size:16px;gap:13px}#go{font-size:19px}#skip{font-size:13px;min-height:34px}dialog{padding:14px 21px}#journal{font-size:17px}#journal p{flex-wrap:wrap;gap:1px}
}
@media(max-width:374px){.name svg{width:22px}nav{gap:10px}#where:not(:empty){font-size:13px;padding-left:6px}.name h1{font-size:17px}.controls{gap:10px;font-size:14px}#go{font-size:17px}}
@media(max-height:525px) and (min-width:536px){#app{width:min(96vw,calc(209vh - 188px))}canvas{aspect-ratio:2.13}header{min-height:34px}#card h2{font-size:52px}#card.end h2{font-size:33px}#control{flex-wrap:nowrap;margin:4px 0}#detail{display:none}#line{font-size:16px}#actions{font-size:18px;margin-top:8px}#subtitle,#card.end #subtitle{font-size:16px}button{min-height:32px}.controls{gap:11px}}

@media(min-width:691px) and (min-height:526px){#app{min-height:96svh;display:flex;flex-direction:column;justify-content:center}canvas{aspect-ratio:auto;height:clamp(min(48vw,600px),calc(100svh - 155px),min(63vw,1035px))}#card>div{padding-top:1%}#card h2{font-size:clamp(68px,8.25vw,148px)}#card.end h2{font-size:clamp(39px,4.09vw,74px)}}
@media(max-width:690px) and (min-height:526px){#app{padding-top:clamp(1px,calc(15svh - 97px),44px)}#control{padding-top:5px}#control .controls{padding-top:13px;border-top:1px solid var(--edge)}}
@media (any-pointer:coarse){#targets button:hover:not(.spot):not(.pair):after{content:none}}

</style></head><body>
<div id="app">
<header>
 <div class="name"><svg viewBox="0 0 58 34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M1 25L17 6L27 19L36 9L46 25ZM17 6L19 25M17 6L6 12L7 18M27 19L36 25M36 9L51 13L42 16M39 19L50 22L46 25M6 29H41M19 32H35"/><circle cx="47" cy="6" r="4" fill="#ec884e" stroke="none"/></svg><h1 id="title">照归</h1><span id="where"></span></div>
 <nav><button id="sound">听水</button><button id="plan">看简图</button><button id="gear">航记</button></nav>
</header>
<main>
<section id="picture" aria-label="三湾灯船">
 <canvas id="lake" width="1280" height="720" aria-hidden="true"></canvas>
 <canvas id="map" width="1280" height="720" aria-hidden="true" hidden></canvas>
 <div id="targets" role="group" aria-label="可拨动的镜子"></div>
 <div id="card"><div>
    <h2><span id="headline">照归</span><small id="chop">三湾</small></h2>
    <p id="subtitle">借一盏灯，护一程船。</p>
    <div id="actions"><button id="start">解缆　→</button><button id="keep" hidden>存下航记</button></div>
 </div></div>
 <div id="closing" hidden></div>
 <button id="skip" hidden>略过　›</button>
</section>
<section id="control" hidden>
  <div id="status"><p id="line" aria-live="polite"></p><small id="detail"></small></div>
  <div class="controls"><button id="undo">退一步</button><button id="again">重摆</button><button id="hint">指路</button><button id="go" hidden>行船　→</button></div>
</section>
</main>
<p id="alert" role="status"></p>
</div>
<dialog id="notebook"><div class="summary"><h2>航记</h2><button id="close">合上　×</button></div>
<div id="journal"></div>
<nav><button id="save">存航记</button><button id="read">读航记</button><button id="shot">留一幅画</button><input id="file" type="file" accept=".json" hidden></nav>
<div class="check"><label><input type="checkbox" id="pause">静帧游玩</label><label><input type="checkbox" id="cheap">降低分辨率</label><label><input type="checkbox" id="short" checked>单键快捷操作</label></div>
<details><summary>怎么玩</summary>
<p>点镜子转四分之一圈，让船灯照进岸边的塔里。铜杆两头同转，镜子两面都能反光。光经过红羽镜再进塔，会多一只纸鹭。点「指路」看眼下最快的一步，已点亮后可以请它找红羽。</p>
<p>Tab 选镜，方向键换镜，空格或回车拨动，Z 退一步，H 指路，M 切换画面。简图里从左往右看。这里只在本页记住步骤，关页前可存下航记。</p></details>
<div id="tech"></div><button id="home">从第一湾再走</button></dialog>
<script>
/*LINK*/
</script></body></html>
