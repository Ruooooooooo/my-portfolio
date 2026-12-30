# 114　Unreal 渲染架构

卷 10　高级渲染管线与图形学研究　/　教学正文

**本章问题**　在 Unreal 里选中了灯，为什么手都伸不过去的横板上也出现了灯的金边？

**交付**　一套 UE 后处理材质接线方案、可切换遮挡政策的描边实验、一次从蓝图到渲染线程的排查记录。

**先修**　031 Unreal Engine 开发　·　039 几何处理与光栅化　·　044 深度与模板　·　099 图像空间线条　·　110 时域渲染　·　112 Unity 渲染管线　·　113 Render Graph

**检索词**　UE 材质编译、Shading Model、后处理、Custom Depth、渲染线程、引擎扩展

## 1　先和策划决定灯到底藏没藏好

![只根据灯的编号描边，木板中间也出现两条竖线](../../05-资源/Shader/图/114-0-0.png)

![灯在木板后面的部分不再提示](../../05-资源/Shader/图/114-2-0.png)

玩家在舱里找一盏灯。按住调查键，准星附近能拿到的物件描一圈金边。此时有块横板挡在眼前。现在看第一张图，你知道横板背后还有多大一段灯罩。这样的提示对“透视搜寻”技能可能正合适。若剧情要玩家挪开横板才发现灯，它已经泄露了答案。

本关采用第二张。可见的部分允许描边，线条不能贴到挡在前面的横板上。是否能按键拾取仍由交互逻辑判断距离、视线和任务状态。仅凭屏幕上有一圈线不能决定玩家够不够得着。

打开[遮灯实验](../../05-资源/管线/遮灯.html)，点查两处。当前读数 (128,138) 处场景深度 215.0 cm，自定义深度约 382.1 cm，编号 5。为什么同一个位置会有两个深度？先把这个问题弄懂，下面那串材质节点才有意义。

## 2　一台相机可以为两个问题各画一遍

第一遍画正常的不透明物体，最近的表面是眼前的横板。在这组例图里，Scene Depth 给这一点 215。第二份记录只交给参加特定标记的物体。灯参加，横板暂时不参加。于是 Custom Depth 能记到后面的灯罩，与之相伴的 Custom Stencil 保留灯的编号 5。右下角的小铜扣也参加，它是 9。

把右图依次切到场景深度、自定义深度、模板编号。亮度越高表示这里的线性距离越远，超过显示范围会一起变白。模板图用黄色和青色区别不同号码。ID 是标签，9 没有比 5 更近或更亮的含义。把横板也写入 9，再去点刚才的点。此时同一个位置在这层自定义记录里也被横板抢走了。想透视看到所有被选物体，一张每像素只留最近参与者的缓冲并不够。

引擎里还会遇到硬件深度。第 044 章讲过反向 Z 与投影。这里比较的是同一视图、同一单位、越远数值越大的线性深度。用 UE 的 SceneTexture 表达式选择 SceneDepth 和 CustomDepth 时，先在自己的版本中显示可识别的距离梯度。不要把一份非线性设备深度和一份已经还原过的距离直接比较。

## 3　为什么查过灯可见，木板上反而多画了一圈

本节描的是外圈。在当前要画线的位置 P，先查它本身是不是目标。若已经在目标里面，就不描。若不在，再问左、右、上、下四个相邻点 Q，有没有一个属于灯。有，就给 P 上色。这相当于让目标向外长一个格，再扣掉原来的区域。

只看编号时，木板后的灯还被编号为 5。程序就把它的整个轮廓画了出来。按“只看编号”，会有 109 个描线像素落在板上。最自然的改法是给目标再加一个条件。只有灯的自定义深度不大于正常可见表面的深度加一点容差时，才承认这个灯点可见。

按“查来源”。现在板上有 165 个描线像素，比刚刚还多。看看[这一版的图片](../../05-资源/Shader/图/114-1-0.png)。穿过木板中间的竖线消失了，木板上下沿却各长出一条金线。我们刚才把可见灯罩切成上下两块，再让两块分别向外长一格。新长出来的那一格恰好落在木板上。

所以要分开问两件事。邻居 Q 是否是可见的灯点？若从它向 P 延伸一格，这条线会不会盖住比灯更近的表面？

~~~text
Q 是候选    编号(Q) = 5
Q 的灯可见  自定义深度(Q) ≤ 场景深度(Q) + 容差
P 可落笔    自定义深度(Q) ≤ 场景深度(P) + 容差
~~~

![第 114 章实验初始状态](../../04-实验/帧/114.png)

[打开可调实验](../../04-实验/114.html)　保持灯在 382 cm。先把落点从横板移到远墙，再让来源也被遮住。看哪一道检查先关掉。

当 Q 是 382 cm 处的灯，场景在 Q 也是 382，容差 1 cm，来源检验通过。如果 P 在 890 cm 的后墙上，382≤891，可以画。如果 P 是 215 cm 的横板，382≤216 不成立，线就在这里停住。按查两处，板上的错误像素降到 0。调到大容差，让深度差不多的遮挡物也通过，又会有 13 个像素漏出来。

这条规则偏保守。在倾斜得很厉害的表面，隔一个像素的深度本来就可能明显不同。想保留内侧提示，还可以改成只在可见物体内部向内收一圈，代价是压住一点物体细节。先用四邻居把方向确认对，再讨论八邻居、更粗的核与距离场。

## 4　把这个需求拆到 UE 的不同层

先用桌面延迟路径、一台相机、普通不透明 Static Mesh。准备一块标记为 5 的物体、一扇普通挡板和第二件编号为 9 的物体。可以用球体与立方体直接搭。第一轮把屏幕百分比定为 100%，暂时关闭时域抖动与动态分辨率，免得图还没接对就先追运动问题。

1. 在项目的 Rendering 设置中把 Custom Depth-Stencil Pass 设为 Enabled with Stencil。仅开启深度而没有模板，可能能看到自定义深度却分不出两个编号。
2. 选目标的实际网格组件，打开 Render CustomDepth Pass，给 CustomDepth Stencil Value 填 5。另一个填 9。写入掩码先保留允许完整编号的设置。横板不写自定义深度。用缓冲可视化或诊断材质确认两层都存在。
3. 创建一个材质，Material Domain 选 Post Process。在场景加 Post Process Volume，将范围设为全局生效，或把相机放进体积。将后处理材质放到 Post Process Materials 数组，权重设为 1。先取 SceneTexture 的 PostProcessInput0，取 RGB 接 Emissive Color。直通后用一种明显的常量颜色临时替换，确认这道处理确实执行，再接回去。
4. 固定一个能同时读到所需缓冲的插入点。若版本列出 Scene Color Before Bloom，可以先用它做本章桌面实验。旧资料可能按色调映射前后称呼。各项并非逐字等价，检查该点的颜色范围、是否受后续 Bloom 影响和实际视口。不同对象的着色模型与整屏后处理的执行时机是两条独立的选择。


## 5　把两条判断接成可以检查的材质

先只取中心。放三个 SceneTexture 节点，分别选 SceneDepth、CustomDepth、CustomStencil。取各自 Color 的 R 通道，保持点采样。先用编号减 5 取绝对值，小于 0.5 就给白色，预期只显灯。若一片黑，检查读到的是整数 5，还是被自己的打包步骤归一化了。用灰度查看时先除以 255，与判断时用的数值区分开。

接着做左邻居。以 ScreenPosition 的 SceneTextureUV 为基准，减去水平一个纹素。这个量由对应 SceneTexture 的 InvSize 乘 (1,0) 得到。中心与左邻居各取一份编号，拖一条竖直硬边横穿画面，确认两条边只错开一格。再复制成右、上、下。只有四个方向都验证过，再加上两类深度。贴边时应限制在本视口有效纹素中心范围内，以免读到相邻视图。若不同缓冲的有效区域或分辨率不同，先从同一个视口位置分别映射到各自缓冲；在错误的坐标上加对步长，仍会描偏。

下面这个 Custom 节点只做比较，采样保留在图里，方便逐根线预览。输出类型设为 Float 1。输入名按大小写填写。

| 输入 | 怎样接 |
|---|---|
| P | 用两次 AppendVector 组成中心的场景深度、自定义深度、模板编号 |
| S4 | 先合并左和右的场景深度，再合并上和下，最后拼成四维向量 |
| C4、T4 | 按同一顺序分别放四个自定义深度、四个编号 |
| Tag、Bias、ShowHidden | 三个标量参数，初值依次为 5、1、0 |

~~~hlsl
// Custom expression. Output Float 1.
// P = (sceneDepth, customDepth, stencil). Four neighbours packed L,R,U,D.
// S4,C4,T4 = scene depth, custom depth, stencil. Same linear depth units.
// Tag is a non-zero integer. ShowHidden = 0 visible only, 1 selected silhouette through walls.
float e = max(0.0, Bias);
float4 tagged = 1.0 - step(0.5, abs(T4 - Tag));
float centre = 1.0 - step(0.5, abs(P.z - Tag));
float4 atSource = step(C4, S4 + e);
float4 atDest = step(C4, P.x + e);
if (ShowHidden < 0.5)
{
    tagged *= atSource * atDest;
    centre *= step(P.y, P.x + e);
}
float outer = max(max(tagged.x, tagged.y), max(tagged.z, tagged.w));
return (1.0 - centre) * outer;
~~~

把输出直接送到 Emissive Color 看黑白图，正确后才接 Lerp。A 放 PostProcessInput0 的 RGB，B 放暖金色，Alpha 放输出乘提示强度。强度为 0 必须还原输入。若所选阶段在 HDR 空间，先用适中亮度看无辉光版本，再打开后续曝光和辉光，检查日夜场景。

[模板图](../../05-资源/Shader/图/114-2-4.png)与[边线](../../05-资源/Shader/图/114-2-5.png)供核对。图中有大量零，先放大。[错一格](../../05-资源/Shader/图/114-4-6.png)只改变自定义深度与模板的读取位置，就比正确结果多画 914、漏掉 613。遇到单侧缺边，先查坐标。增大容差修不回错拿的编号。

## 6　从按键追到屏幕

在蓝图里做一个只在目标变化时触发的事件。让灯的两个网格组件都参加。保存它们原来的写入开关和模板值，对每个组件调用 Set Custom Depth Stencil Value 设为 5，再用 Set Render Custom Depth 开启写入。切换到另一件物品前先恢复旧目标，离开、取消、销毁都清理引用。若任务指引和战斗锁定共用这一个值，安排一个组件统一裁决，按优先级重算，避免后退出的系统把前一个状态覆盖。

从蓝图修改发生，到这一帧的像素出现，中间还有几步。

- 游戏线程处理玩家选中与组件状态。把状态传给渲染侧需要明确的提交时机。
- 渲染侧通过场景代理等数据表示物体。相关网格批次按各绘制阶段的规则生成或选择绘制命令。普通不透明阶段出现过的网格，未必参加自定义深度阶段。
- 渲染依赖图 RDG 用资源读写串起生产者和消费者。RHI 负责向后端提交图形命令。线程是否并行、命令何时真正执行，取决于平台与配置。不要在渲染回调里随手读取可能已被销毁的游戏对象。
- 后处理材质读取实际写出的纹理。最后屏幕还可能经历时域重建、色调映射及 UI 合成。

所以“蓝图打印了 5”只证明前端走到了这一步。若编号图仍是 0，查组件、材质参与条件和项目开关。若编号图正确而最终金边消失，查体积范围、材质输入和插入点。若只有移动时拖影，先保存抖动、分辨率和历史状态，再对比第 108 章的诊断。

想看一张场景深度图究竟能留多久，可以用同一盏灯试试[留一张底片](../../05-资源/暗房/留一张底片.html)。[附录 A10](../../开始阅读.html#A10) 从图上每一段读写接到组件、网格、渲染扩展和 RDG 的检索入口。

## 7　什么时候值得走到引擎源码

如果需求变成灯罩本身要用特殊的透光方式着色，先看表面材质的 Shading Model 能表达哪些光照响应。后处理能根据已有的颜色、深度与编号改图，不能凭空找回每一层玻璃里的路径。反过来，仅做选中提示，改整个项目的光照模型会增加很多无关维护。

材质图会被翻译为着色计算，结合用途、平台、顶点工厂和静态参数编译出相应程序。把颜色、强度做成实例参数，运行时可以调值。静态开关适合确实需要裁掉的结构；每个独立开关会增加潜在组合，三个二选一最多构成八组，实际以使用和裁剪为准。Custom 表达式也要编译，过大的代码块可能妨碍材质编译器跨节点折叠。先查生成代码与实际采样数再决定是否改写。

当多人分屏不同目标、几层遮挡同时保留、或需要额外中间图时，先画资源表。谁生产分层数据？谁按视图分配？在主视图历史之前还是之后合成？能用插件中的全局着色器和渲染扩展完成，就先做最小独立通道。只有现有接口确实拿不到数据，才估算修改网格通道或着色模型、维护引擎分支与多平台变体的代价。

## 8　交一份能复查的集成记录

拿两件道具和移动挡板录三段短镜头。每段同时保留原色、模板、黑白遮罩和结果。第一段选灯，第二段选扣，第三段开透视并让挡板参加自定义深度。写清哪一次是规则主动隐藏，哪一次是目标信息已丢失。切换一次窗口大小，再开动态分辨率，核对实际像素宽度和边缘抖动。

配套[软件场景](../../05-资源/管线/114-Pier.cjs)、[检查程序](../../05-资源/管线/114-Check.cjs)与[计算对照](../../05-资源/Shader/114-RimTest.compute)把材质中的比较式拆出复验。七组 256×256 输入上，独立 D3D11 软件设备与脚本的二值判断逐点一致。这里没有运行 Unreal 编辑器。该结果能证明比较表达式在给定输入上的行为，材质接线、平台资源、线程时序和实机帧耗仍要用工程确认。

## 练到能交付

### 1　分离两个深度

打开遮灯，检查 (128,138)，切模板图并打开横板写入

**检查**　编号从 5 变为 9，新自定义深度是横板的 215

### 2　分清两道检查

依次只看编号、查来源、查两处，圈出横板上多出的边

**检查**　板上线数分别为 109、165、0，能说出中间为何增加

### 3　组装材质

按表接一件 5 和一件 9，保留不透明、两个分辨率、三张调试图

**检查**　换参数只切换选中物，强度 0 与输入一致，注明版本与未测平台

### 4　重新定规则

从空场景做只画内圈的低血量目标提示，加入一个共用编号的任务组件

**检查**　线只落在可见目标内，清除一项提示不破坏另一项，写出优先级

## 合上书，再做一次

1. Q 的自定义深度 417、场景 416，P 无编号且场景 415，编号正确。容差分别为 1 和 2 时如何判断
2. 相邻点的自定义深度与编号是 (200,9) 和 (450,5)，二者各自可见，落点深度 300，容差 1。能否用最小深度和有无目标两项合成

## 继续核对

- [Epic · 渲染概览](https://dev.epicgames.com/documentation/en-us/unreal-engine/graphics-programming-overview-for-unreal-engine)
- [Epic · 后处理材质和场景纹理](https://dev.epicgames.com/documentation/en-us/unreal-engine/post-process-materials-in-unreal-engine)
- [Epic · 组件写入 Custom Depth](https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/Rendering/SetRenderCustomDepth)
- [Epic · 设置组件的自定义模板值](https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/Rendering/SetCustomDepthStencilValue)
- [Epic · 渲染项目设置](https://dev.epicgames.com/documentation/en-us/unreal-engine/rendering-settings-in-the-unreal-engine-project-settings)
- [Epic · EBlendableLocation 注入位置](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/EBlendableLocation)
- [Epic · 材质自定义表达式](https://dev.epicgames.com/documentation/en-us/unreal-engine/custom-material-expressions-in-unreal-engine)
- [Epic · 场景纹理标识](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/ESceneTextureId)
- [Epic · 材质着色模型](https://dev.epicgames.com/documentation/en-us/unreal-engine/shading-models-in-unreal-engine)
- [Epic · 材质开发与编译](https://dev.epicgames.com/documentation/en-us/unreal-engine/shader-development-in-unreal-engine)
- [Epic · 多线程渲染](https://dev.epicgames.com/documentation/en-us/unreal-engine/threaded-rendering-in-unreal-engine)
- [Epic · 网格绘制管线](https://dev.epicgames.com/documentation/en-us/unreal-engine/mesh-drawing-pipeline-in-unreal-engine)
- [Epic · Render Dependency Graph](https://dev.epicgames.com/documentation/en-us/unreal-engine/render-dependency-graph-in-unreal-engine)
- [Epic · 在插件中实现全局着色器](https://dev.epicgames.com/documentation/en-us/unreal-engine/adding-global-shaders-to-unreal-engine)

---

[个人速查](../../02-个人速查/卷10-高级渲染管线与图形学研究/114-Unreal-渲染架构.md)　·　[AI教师](../../03-AI教师/卷10-高级渲染管线与图形学研究/114-Unreal-渲染架构.md)　·　[全书目录](../../全书目录.md)
