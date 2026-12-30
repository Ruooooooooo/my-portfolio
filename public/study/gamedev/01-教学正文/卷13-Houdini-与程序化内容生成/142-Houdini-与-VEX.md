# 142　Houdini 与 VEX

卷 13　Houdini 与程序化内容生成　/　教学正文

**本章问题**　表中明明已经删掉一盏灯，为什么点灯动画还能跨过断处？

**交付**　搭一张可见中间结果的 SOP 网络，保留挂线、按组移除灯具，用反馈传播亮度。。

**先修**　141 程序化思维

**检索词**　SOP、属性、分组、Wrangle、VEX、几何操作、循环与反馈

## 1　第一次进 Houdini，先学会停下来

上章的夜景有了新要求。开船前，灯从左到右依次亮起。某处如果真的断了，亮度就应该停在那里。先开[属性表演练](../../05-资源/生成/属性表.html)。哪怕你一眼都没看过 Houdini，今天也可以先把这个现象做出来。

选上方“标记”，在表里点 East/L04。现在它是第 4 号点。点“删点”，它变成第 3 号点，slot 仍为 4。再点“反馈”，把遍数拉到 3，分别选择“按原挂钩找上游”和“取当前表的上一行”。一次是暗的，另一次值为 0.343。两种做法都找了一个叫“前一个”的东西。到底是谁在问错问题，先放一会儿。

在 Houdini 里操作几何的节点常称 SOP。一个节点可以生成几何，也能接收上一步的几何并加工。显示标记决定你在视口看哪一步。Geometry Spreadsheet 把某一步的几何数据摊成表。刚才那五个按钮就是帮助你预演，切换所见步骤，再对照数据。

本章可以分三次练。第一晚只排出挂点，看懂每一列。第二晚把一根线和十一盏灯分开做。第三晚才处理时间与反馈。[六段 VEX、参考表和建网脚本](../../05-资源/生成/142-SOP.zip)放在一起，.vfl 文件按首行标明的级别粘入 Attribute Wrangle。它是允许你用 VEX 表达几何处理规则的节点。

## 2　同一个位置，为什么会有四张表

拿两块相邻的纸板举例。它们共用一个角点。要把两块一起抬起来，改那个空间点的位置就行。若要给两面分别贴不同的海报，同一角在左图接近右边，在右图接近左边。这两个 UV 要能不同。于是把“点在哪里”和“这一面怎样使用这点”分成了两张表。

| 归属 | 这张表的一行表示什么 | 灯串里的例子 |
|---|---|---|
| Point，点 | 一个可被使用的空间位置 | P、slot、颜色和大小 |
| Vertex，顶点 | 某个图元对一个点的引用 | 沿线使用这个点时的展开坐标 |
| Primitive，图元 | 一个面、一条折线等几何单元 | 整条绳的材质类别 |
| Detail，整体 | 这份几何共同的一组值 | 原始挂钩数 nslots |

要在界面里找到某个属性，先问它属于谁。看到散点时没有线或面，顶点表和图元表可以暂时没行。一个没有连到任何面的散点，同样可以当一盏灯的放置位置。

再问这个值是什么类型。slot 是整数，写作 i@slot。heat 是小数，写 f@heat。Cd 是三个分量的颜色，用 v@Cd。addr 是字符串，用 s@addr。P 表示位置，已有类型定义，在点上常写 @P。还有组，表示哪些元素被选中。把第四点标记进 mast 点组，后续节点就能只处理这个集合。组不负责解释为什么要选它，理由要在节点名或说明中留下来。

## 3　从一个空输入开始，分清“只做一遍”和“逐点做”

在几何对象内部建一个空 Add SOP，不造任何点。接 Attribute Wrangle，命名 W01_slots，把 Run Over 设为 Detail (only once)。先想一下如果选 Points 会怎样。在一张完全空的点表上执行“每一行造十二个点”，根本找不到可以开工的那一行。

~~~vfl
// Attribute Wrangle · Detail (only once), input 0 empty.
int count = 12;
for (int i=0; i<count; i++) {
    vector p = set(i*1.2,4.2,0.0);
    int outpt = addpoint(0,p);
    if (outpt>=0) setpointattrib(0,"slot",outpt,i,"set");
}
setdetailattrib(0,"nslots",count,"set");
~~~

这里的 0 经常让初学者困惑。addpoint 的第一个位置传几何写入目标，0 表示当前可写几何。返回的是本次新增点的编号，用它立刻给新增点写 slot。最后把总槽数写到整体属性。把输出显示标记放在这个节点，切到 Points 表按点号正序排。应有 12 行，首末 X 分别是 0 和 13.2，Y 都是 4.2。切到 Detail 看 nslots。

接第二个 Wrangle，命名 W02_curve，Run Over 改成 Points。现在每一行自己算高度，和第 141 章的公式对照着读。

~~~vfl
// Attribute Wrangle · Points, input 0 from 01.
int count = detail(0,"nslots",0);
float t = float(i@slot)/max(1,count-1);
@P.y = 4.2 - 0.9*4.0*t*(1.0-t);
s@addr = sprintf("East/L%02d",i@slot);
i@group_mast = (i@slot==3);
f@heat = (i@slot==0) ? 1.0 : 0.0;
~~~

detail(0,"nslots",0) 从第 0 路输入读取这个整体属性。最后一个 0 在这个函数签名中是占位参数。float(i@slot) 先转浮点，防止两个整数相除把前面许多 t 值截成零。i@group_mast 根据条件赋组。最后只让 L00 初始亮度为 1。

检查顺序非常重要。先看 L04 地址，再看 t 对应的高度约 3.367，最后看 mast 里是否只有一项。若所有点都在一条水平线上，先查点表有没有每个点各自的 slot，之后查除法类型。先别去找灯笼的材质。

## 4　一张表分两路，分别交给绳和灯

如果为了跳过一盏灯就直接删除挂线的控制点，绳子的弯曲也会改变。这里要求保留原绳，只在第四个挂钩不装灯。就在 W02 的输出处分两条线。

**第一路做绳。** 接一个 Detail Wrangle。创建一个 polyline 图元。按原槽位查回当前点号，每找到一个就给这条线增加一次点引用。显示结果，应该有一条折线、十二个点和十二个顶点。折线本身没有实体半径，想渲染成绳，再用适当的小截面沿线扫出几何。

~~~vfl
// Attribute Wrangle · Detail (only once), separate branch from 02 BEFORE the Blast.
int lineid = addprim(0,"polyline");
for (int slot=0; slot<detail(0,"nslots",0); slot++) {
    int pt = findattribval(0,"point","slot",slot);
    if (pt>=0) addvertex(0,lineid,pt);
}
~~~

**第二路装灯。** 在 W02 后接 Points Wrangle，填入 03_style。这里故意把上一章种子 17 的十二个颜色编号固定在数组里。先保住美术批准的一版颜色，暂时不要求两个软件的随机函数输出一样。

~~~vfl
// Attribute Wrangle · Points. This table is the reference colour sequence at seed 17.
int palette[] = array(1,0,0,0,2,1,3,0,2,0,2,1);
vector dyes[] = array({0.92,0.14,0.05},{1.0,0.52,0.09},{0.11,0.72,0.52},{1.0,0.87,0.55});
i@code = palette[i@slot % len(palette)];
v@Cd = dyes[i@code];
f@pscale = 0.24 + 0.12*rand(set(float(i@slot),17.0,1.0));
~~~

再接 Blast，组填 mast，明确选择点组，删除组内元素，关闭 Delete Non Selected。先看点表确实只有 11 行。创建一个 Box 作为第一版假灯，边长可设成 (1,1.4,1)。给 Copy to Points 的第一输入接 Box，第二输入接删选后的点。默认允许使用模板点变换属性，观察 pscale 改变模型尺寸。要传递颜色，检查目标点属性复制设置；要在渲染中显示颜色，材质也要实际读到 Cd。先确保点表正确，再谈材质节点。

为什么先用一个盒子？如果位置和大小已经错了，把精细灯笼接上只会让问题藏起来。在点表把 pscale 临时设成 1，量一次输出，再设为 0.3。若模型本身高 1.4 米，仅受这一标量缩放后应高 0.42 米。朝向以后可用 orient 四元数或 N 与 up 约定，先在原点放一个有箭头的非对称模型验证本地前轴。存在多个变换属性时要查优先级。

## 5　读的是上一次结果，还是刚写下的这一行

回到开头的点灯需求。暂时让 L00 的热度一直保持 1。规定每一遍，每盏灯都可以保留自己原来的亮度，或接到上游上一遍亮度的七成，两者取大。第一遍结束时 L01 能得到 0.7。此时 L02 该不该也到 0.49？

如果程序读的是同一轮开始前的表，L01 原本为 0，因此第一轮 L02 仍是 0。到第二轮才轮到它。这正合“依次亮起”的要求。反过来，若从左往右原地更新，L02 马上读到刚写下的 0.7，整条绳会在一遍里亮完。若从另一端开始，又是另一个结果。让每个点只依赖一份完备的旧状态，再把所有新状态一齐交出来，就没有这个方向上的争抢。

![第 142 章实验初始状态](../../04-实验/帧/142.png)

[打开可调实验](../../04-实验/142.html)　先把传播遍数从 0 拖到 3。上排按原挂钩相邻传递，下排按当前行相邻传递。哪盏灯最先违反了“断处停止”的要求？

在 Blast 输出处分出诊断支线，接 05_step，运行在 Points 上。先只接一份，再串接第二份和第三份。每次让后一份读取前一份的输出，逐次看 heat 属性，先把三次演示跑明白。

~~~vfl
// Attribute Wrangle · Points. Put in a feedback loop, or chain copies after Blast.
int prev = findattribval(0,"point","slot",i@slot-1);
float incoming = 0.0;
if (prev>=0) incoming = 0.7*point(0,"heat",prev);
f@heat = max(f@heat,incoming);
v@Cd = lerp({0.035,0.05,0.10},{1.0,0.42,0.18},clamp(f@heat,0.0,1.0));
~~~

findattribval 的四项输入依次指定第几路输入、元素归属、属性名、要寻找的值。L04 调用时要找 slot 等于 3 的点。找不到就让 incoming 保持 0。不要用 @ptnum−1 代替，那会找到第 2 行的 L02。第三轮 L02 已经在上一遍拿到 0.49，于是 L04 就会错误地收到 0.343。

注意我们把逻辑断开和造型连通刻意分开教学。绳依旧连续。这里假定灯的信号只能经相邻的已装灯具传递。若实际设定是电缆完整、少一盏仍能点亮其他灯，当前判据就不符合目的了。你可以先在全体挂点上传播，再从显示分支移除灯，得到另一套结果。

## 6　四个相同节点变成一个反馈环

先接 06_count，放在最后一个传递节点后面，运行在 Detail。npoints(0) 看当前实际点数，不读总槽数。累加正亮度的点，再记录最大值。缺口为 3 时，第四遍应该看到 active_count 为 3，peak_heat 为 1。

~~~vfl
// Attribute Wrangle · Detail (only once). Read after the Blast.
int active = 0;
float peak = -1.0;
for (int p=0; p<npoints(0); p++) {
    float h = point(0,"heat",p);
    if (h>0.0) active++;
    peak = max(peak,h);
}
i@active_count = active;
f@peak_heat = peak;
~~~

四次能串四个节点。若要调到一百遍，换成 Block Begin 和 Block End 构成的反馈循环。先用工具创建一对关联的块节点，在起点使用 Fetch Feedback 模式，终点使用反馈到每次迭代的汇集方式，选择按次数运行，迭代数先给 4。将 Blast 输出放在起点，05_step 放在圈内，06_count 放在圈外。核对起止路径互相对应。若看到输出一轮多出十一个点，检查是否把几轮的几何合并了。

三种“反复”要各自能举例。Detail 里的 for 循环用来顺序添加挂点。点级 Wrangle 把同一条规则应用到每个现有点。带反馈的网络把一整轮处理结果当下一轮输入。想按时间线持续更新，可看 Solver SOP 的上一帧几何，把初始状态接到第一帧，逐帧计算并检查重置缓存后的稳定性。一次性迭代四遍和过四帧是两种时间约定。

把灯换成水面试一次。打开[印塘](../../05-资源/印塘/印塘.html)，添一格水，再把当前地图导成 VEX。为什么只改一个格子，旁边几块砖也得更新？到[附录 A12](../../开始阅读.html#A12)查 cell、edgecode 和原型方向，再把其中一块底砖做成实例。

## 7　交付一次能被同事接手的节点网络

把三个分支的末端分别加 Null，命名 OUT_WIRE、OUT_LAMPS、CHECK_HEAT。交一张连线图和三行检查条件。第一个输出一条连贯折线。第二个有十一个目标位置。第三个在四遍之后只有 0、1、2 三个槽为正。不要在复制后的模型上用点数是否为十一检查灯具数量，普通非打包复制会产生大量网格点。

把缺口改到 L06，反馈遍数设为 8。第一遍新增一个亮点，最多走到 L05，所以有六盏亮。再让同事把灯模型换成一面旗。绳与亮度结果都不应因此改变。若一个分支改动就打乱另两个，回到第二步，找出分支起点与真正依赖。

随包提供按英文菜单和常见节点参数编写的 MakeLights.py，供有 Houdini 的读者在新 hython 进程尝试生成基础节点。它用四次串接作为可读基线。当前已运行浏览器表格和独立 JS 的 260 个传播例，Python 做过语法检查。没有直接运行本机 Houdini、VEX 或节点网络。实际软件验收应以各检查点的结果为准，菜单或内部参数名不同就按上述手工连线排查。

## 练到能交付

### 1　用表读节点

选 L04，从排点一路切到删点，写下四个中间结果

**检查**　编号从 4 到 3，slot 不变。地址在第二步出现，颜色编号 2 在第三步写入。

### 2　做两路输出

从 W02 分出一条绳和复制灯两路，先用简单 Box，绕一圈看高度与比例

**检查**　绳仍走过十二个挂钩。复制目标十一行，pscale 改变只应影响模型尺度。

### 3　重算两次

把缺口改成 6，分别传播 4 遍和 8 遍，画一张热度表

**检查**　4 遍共 5 点，8 遍共 6 点。L05 为 0.7⁵ 约 0.16807，L07 为零。

### 4　换问题

改成无灯但电缆畅通，信号每遍跨一个原始槽位，隐藏 L03

**检查**　先在完整槽位上传递，L04 应第 4 遍得 0.2401。显示仍跳过 L03。提交新接线与原图差异。

## 合上书，再做一次

1. 若能量从 L00 出发，每遍保留 0.8，缺口是 L02，按压缩行传播，第几遍错误点亮 L03？
2. 绳需要经过每个挂钩，灯只在奇数位，电信号按完整槽传播，输入顺序随时改变。怎么搭？

## 继续核对

- [SideFX · 几何节点与网络](https://www.sidefx.com/docs/houdini/nodes/sop/index.html)
- [SideFX · 几何与属性](https://www.sidefx.com/docs/houdini/model/attributes.html)
- [SideFX · Attribute Wrangle](https://www.sidefx.com/docs/houdini/nodes/sop/attribwrangle.html)
- [SideFX · VEX 语言](https://www.sidefx.com/docs/houdini/vex/lang.html)
- [SideFX · VEX 片段与属性绑定](https://www.sidefx.com/docs/houdini/vex/snippets.html)
- [SideFX · addpoint](https://www.sidefx.com/docs/houdini/vex/functions/addpoint.html)
- [SideFX · 设置点属性](https://www.sidefx.com/docs/houdini/vex/functions/setpointattrib.html)
- [SideFX · 按属性查元素编号](https://www.sidefx.com/docs/houdini/vex/functions/findattribval.html)
- [SideFX · 读取点属性](https://www.sidefx.com/docs/houdini/vex/functions/point.html)
- [SideFX · 按组删选](https://www.sidefx.com/docs/houdini/nodes/sop/blast.html)
- [SideFX · Copy to Points](https://www.sidefx.com/docs/houdini/nodes/sop/copytopoints.html)
- [SideFX · 复制与实例相关属性](https://www.sidefx.com/docs/houdini/copy/instanceattrs.html)
- [SideFX · SOP 循环](https://www.sidefx.com/docs/houdini/model/looping.html)
- [SideFX · Block Begin](https://www.sidefx.com/docs/houdini/nodes/sop/block_begin.html)
- [SideFX · Block End](https://www.sidefx.com/docs/houdini/nodes/sop/block_end.html)
- [SideFX · Solver SOP](https://www.sidefx.com/docs/houdini/nodes/sop/solver.html)
- [SideFX · VEX 与并行几何修改](https://www.sidefx.com/docs/houdini/vex/attrib_suite.html)

---

[个人速查](../../02-个人速查/卷13-Houdini-与程序化内容生成/142-Houdini-与-VEX.md)　·　[AI教师](../../03-AI教师/卷13-Houdini-与程序化内容生成/142-Houdini-与-VEX.md)　·　[全书目录](../../全书目录.md)
