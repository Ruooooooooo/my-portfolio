# A10　Unreal Engine渲染架构索引

![藏在横板后的一盏灯](../../05-资源/Shader/图/114-2-0.png)

拍完这一格，关卡美术想拿走一张没有金边的原图。程序同事还有个请求，能不能顺手留下那张黑白的深度图？两个要求听着差不多。可我们要把这盏灯交给几道不同的工序，**有的图随时可以拿走，有的图刚用完，原来那块地方就已经另作他用。**

先开[留一张底片](../../05-资源/暗房/留一张底片.html)。让屏幕显示成片。顺着「场景深度」这一行，看到右边的 2，再去找第二个 2。两张图的色条刚好错开。现在保留场景深度，再找第二个 2。

## 一张图究竟要活多久

美术想要的原图得一直留到 E，用来把灯画回木板前后的世界。提前交出去再拿回来，麻烦。我们先把每个工序用什么、留下什么写清。表里每一行是一次操作，叫一个 Pass。

|工序|读什么|写什么|
|---|---|---|
|A　画场景|相机下全部可见面|原色、场景深度|
|B　画标记|参加选中层的物件|选中层，深度和编号合在一起|
|C　判金边|场景深度、选中层|细金边|
|D　往左右晕开|细金边|横向光晕|
|E　再往上下晕开|原色、细金边、横向光晕|成片|
|F　检查遮挡|选中层、细金边|检查图|

举手在 A、B 两列之间比一比。同一个位置，A 见到 215 厘米处的木板，B 只看到约 382 厘米处的灯。C 需要二者判断这里能不能画边。看[第 114 章](../../开始阅读.html#114)的原始条件，能画边还得检查边的来处。过了 C，后面的扩散只需要画好的线，木板的距离就用完了。这里故意让光晕漫过窄边。假如美术要求晕光也绕开前景，E 可能还得再读深度，表格跟着改。

[图解 · 同一段金边为什么要验两次深度](../../04-实验/114.html)

一张工作图有 256 × 256 个格。模型把每格留成 4 个 32 位浮点数，连黑白图也相同。算出 256 × 256 × 4 × 4 字节，正好 1 MiB。现在横着看每个色条，竖着数同一时刻需要几张图。**能不能复用，要看上一次读取结束了没有。**

- 不留片。C 同时需要原色、场景深度、选中层和新写的金边，共 4 张。原色在这里没人读，可过两步还要用，不能丢。C 结束后深度交出 2 号槽，D 正好用它放横向光晕。E 的原色、金边、横向光晕加成片也是 4 张。
- 留场景深度。它得等 E 合成、屏幕取走成片以后才交给程序。E 这次多守着一张深度图，峰值到 5。点「看留片」能看到横板压在灯上。
- 改留原色。原色本来就在 E 的手里，E 以后更清闲，峰值仍是 4。工作图总量相同，多留一张的代价却不同。

在这里，槽号相同的两张图真的会先后写进同一个数组。把第二张的写入提前到第一张的最后一次读取，两步撞在一起，随书的执行器会拒绝分配。读写同一步需要明确的算法与 API 保证。把按像素原地改色的经验搬到读取四邻居的滤镜中，先写完的邻居可能污染后读的结果。

## 为什么写了 F，还找不到它

现在把屏幕切到「原色」，留片选「无」。只剩 A。即使 F 的程序写得很完整，最后也没人取走它的输出。于是想倒着问，屏幕读谁？它的上游读谁？若没人需要一条支路，也没有必须保留的副作用，就有机会整段省掉。这就是这一次的裁剪。

保持屏幕不变，另外保留检查图。F 读金边和选中层，找回 C 和 B。C 又需要 A 的深度。总共留下 A、B、C、F，D 和 E 仍旧不用画。点「看留片」，检查图里能看到整盏灯的暖色剪影，可金边只贴在可见处。若它也必须带木板本色，记得把原色加到 F 的读表里。只改算法忘记登记读取，图便无法算对寿命。

选回「无」，再勾「强制执行 F」。屏幕和执行序列都与刚才相同，「看留片」却没了。强制做一件事，和让它的结果一直有效，是两种承诺。对应到 Unreal，查 ERDGPassFlags 的 NeverCull 和 FRDGBuilder 的 QueueTextureExtraction。提取针对保留图里的资源，图执行结束时才填出指针。想得到 CPU 可以写进 PNG 的像素，还要安排 GPU 回读并等它完成。

[离线实验与自测包](../../05-资源/暗房/A10-Print.zip)　·　[六道操作的读写表和分配器](../../05-资源/暗房/A10/Graph.js)　·　[实际画图的代码](../../05-资源/暗房/A10/Expose.js)　·　[112 种选择的对照记录](../../05-资源/暗房/A10/Record.json)

解压后运行 node A10/Test.js。它在三个横板位置各走 112 种安排，逐张比对复用与不复用的结果。检查程序另用完整的 13 × 13 核重算光晕，防止两套安排一起算错。默认位置有 773 个金边像素，光晕另算。自己试着让金边过早占用场景深度的槽，查到 overlap 才算抓住这次错误。浏览器绘图借用第 098、114 章的几何观测，未运行 UE。真实硬件能否别名复用，要考虑格式、内存类型、跨队列等待、对齐和屏障等条件。上面的 MiB 只算这个串行例子的工作数组。

## 先决定从哪里进引擎

实战里有人发来一句「按调查键，灯没有描边」。先让他给你同一帧的三张图，场景深度、模板编号和后处理输出。拿到哪一步的证据，才知道下一份文件要翻哪里。

|现场|第一处入口|再加一个能排除别的解释的动作|
|---|---|---|
|按键没反应|[第 031 章](../../开始阅读.html#031)　输入与组件|在输入与目标切换各记一次稳定的物件编号，停用后处理也能测|
|编号图没有灯|UPrimitiveComponent|先让单个不透明球写入 5，暂时不用角色的多材质网格|
|编号正确，黑白边整张黑|ESceneTextureId|只输出中心编号，再单独读四邻居，分别记录尺寸|
|黑白边正确，颜色未合成|EBlendableLocation|强度改 0 检验直通，再换一块明显的常量色，看从哪一步被换回|
|只在一个视口错|FSceneView|交换两个玩家的视图和目标，区分按玩家串线还是按矩形偏移|
|插件记录了注册，画面不变|ISceneViewExtension|分别记录每视图订阅、回调进入和输出目标，核对当前重载|
|建图能断到，执行断不到|FRDGBuilder|顺着输出反查最后一个读者，记录这趟图确实有没有交出去|
|静止对，移动糊|时域历史|拍下抖动、运动向量和历史失效帧，再在固定分辨率下比较|
|编辑器好，打包后没效果|FGlobalShader、材质用途|先查目标平台编译和打包日志，再看同一配置下有没有那一趟绘制|

以下头文件在 Engine/Source/Runtime 下。点类名打开编写时核对的 Epic API。在线页面当时标为 UE 5.9，有些教程保留早期写法，链接也会更新。用安装版本的声明核实重载、宏和平台分支。随包 [Locate.py](../../05-资源/暗房/A10/Locate.py) 会按 [18 项接口索引](../../05-资源/暗房/A10/API.json) 只读查找本机文件。解压后在包目录运行 python -B A10/Locate.py "你的 UE 安装目录"。找出的行里也可能有注释和前置声明。查找器核过 14 份自制试件，本次没有用本机 UE 源树核行号。

## 按键明明只按了一次，为什么有两幅画

游戏线程选中了灯，把参数交给组件。此刻的「这盏灯」可能要进主画面、玩家二的视口和一台监视相机。先区分数据属于物体还是属于这一次观察。

|从这里找|头文件|在纸上记下|
|---|---|---|
|[UPrimitiveComponent](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/UPrimitiveComponent)|Engine/Classes/Components/PrimitiveComponent.h|谁持有写 Custom Depth 的开关和值，取消时恢复什么|
|[FPrimitiveSceneProxy](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/FPrimitiveSceneProxy)|Engine/Public/PrimitiveSceneProxy.h|渲染侧需要的副本有哪些，哪些修改会让代理更新或重建|
|[FSceneViewFamily](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/FSceneViewFamily)|Engine/Public/SceneView.h|哪些视图共用一次渲染上下文与输出安排，枚举实际的 Views|
|[FSceneView](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/FSceneView)|Engine/Public/SceneView.h|每个视图的相机投影、显示矩形及矩阵从哪里来，具体阶段用哪个矩形|
|[IRendererModule](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/RenderCore/IRendererModule)|RenderCore/Public/RendererInterface.h|从 BeginRenderingViewFamily 进入，记下调用方所在的线程与传入的视图族|

把同一盏灯放在两个玩家之间。甲选灯，乙选铜扣。只把「当前选中」存进同一份全局强度，最后一个写入的人就会改掉另一人的结果。改成道具共享稳定标签，视图各自给出希望显示的标签，每次合成按当前视图过滤。若甲乙能同时选同一物体，它的唯一标签仍然够用。若同一像素要显示被前一个带标记物体挡住的第二件道具，最前一层已经丢掉后者。换成每玩家一个强度参数仍找不回这层数据。

调试时只在游戏线程读取可变的游戏对象。为这一帧整理「视图键、目标标签、容差、序号」的小快照，交给有明确所有权的渲染侧状态。记下序号，切场或销毁时撤销订阅并保证排队任务持有的数据仍有效。把指针按值捕获只能复制地址，不能保住它所指的对象。

## 网格进了原图，为什么没进选中层

用同一相机、同一帧、同一个组件，分别检查常规绘制和自定义深度。你要找的是第二条路上最后一次还看得见它的地方。以下按常规网格绘制路线读。Nanite 等路径要再查本分支的专用实现。

|入口|位置或检索词|判断|
|---|---|---|
|代理可见性|GetViewRelevance|先确认当前视图会考虑它，再查具体通道的参与条件|
|可缓存的批次|DrawStaticElements|代理加入时可提交留用的批次，逐帧只盯动态回调可能一直等不到|
|按视图提供的批次|GetDynamicMeshElements|检查可见视图位、材质槽以及收集进哪一个视图|
|FMeshBatch|材质代理、顶点工厂和元素范围|批次描述几何和绑定来源，还没有替所有 Pass 决定绘制状态|
|[FVertexFactory](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/RenderCore/FVertexFactory)|RenderCore/Public/VertexFactory.h|静态网格与蒙皮的顶点数据从哪里取，位置偏移是否同步|
|[FMeshPassProcessor](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Renderer/FMeshPassProcessor)|Renderer/Public/MeshPassProcessor.h|从具体通道的 AddMeshBatch 看过滤、着色器选择、深度模板状态|
|[FMeshDrawCommand](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Renderer/FMeshDrawCommand)|Renderer/Public/MeshPassProcessor.h|查看整理好的管线状态、资源绑定与绘制参数。缓存命令引用的资源须足够长寿|

做一次故障注入。让灯罩和提手各是一个组件，只给提手写编号。编号图上只剩一根弧线。此时把屏幕采样半径从 1 加到 8，弧线会变粗，却长不出灯罩。先验证组件集合，再查半透明写入、自定义顶点变形、裁剪和当前平台。想知道为何变形两边不同，在同一时刻同时输出两个通道的剪影，把误差标在同一像素坐标上。

## 后处理读到的到底是哪张图

|入口|头文件|跟到这里要回答的问题|
|---|---|---|
|[ESceneTextureId](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/ESceneTextureId)|Engine/Public/MaterialSceneTextureId.h|材质选的 SceneDepth、CustomDepth、CustomStencil、PostProcessInput0 在这一域和阶段是否实际提供|
|[EBlendableLocation](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/EBlendableLocation)|Engine/Classes/Engine/BlendableInterface.h|需要让金边进入 Bloom，还是在映射后叠上去，拿到什么颜色范围|
|[FPostProcessMaterialInputs](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Renderer/FPostProcessMaterialInputs)|Renderer/Public/PostProcess/PostProcessMaterialInputs.h|谁传了输入视图、CustomDepthTexture、OverrideOutput，返回图有没有交给下一步|
|[ISceneViewExtension](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/ISceneViewExtension)|Engine/Public/SceneViewExtension.h|扩展对哪种视图生效，在哪个线程读取快照，如何处理编辑器缩略图|
|[SubscribeToPostProcessingPass](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/ISceneViewExtension/SubscribeToPostProcessingPass)|Engine/Public/SceneViewExtension.h|UE 5.9 查含 InView 的重载，再查 Pass、回调数组及启用条件|

一个具体的版本坑。检索时 5.9 API 把三参数的订阅重载列为已废弃且不再调用，在四参数重载里第二项是 const FSceneView& InView。两个声明能同时出现在头文件里。只凭旧函数还能编译，就把检查重点移到材质上，可能整晚都等不到回调。先去自己的分支找调用点。订阅回调若拿到有效的覆盖输出目标，应按约定写入它，尤其在链尾。仅返回自己新建的漂亮纹理，最终目标仍可能缺画面。

另一个坑可以在纸上算。背后的纹理宽 1600，右半视口从像素边界 800 起，宽 800。视口横向四分之一处，纹理位置是 800 + 0.25 × 800 = 1000，归一化横坐标 0.625。如果直接拿 0.25 采全图，落到 400，整整偏了 600 个纹素。离散取样时再按具体像素中心和纹理范围处理。换一张尺寸不同的输入，先拿它自己的矩形换算，不能沿用上张图的 1/1600。

[第 108 章](../../开始阅读.html#108)　·　[第 114 章的遮灯实验](../../05-资源/管线/遮灯.html)

## 材质、全局着色器与一道新的绘制

把「线画在什么地方」与「目标像素如何上色」分开。灯泡受光想改，先看表面材质。屏幕上已经有了编号，先试后处理。现成插入点得不到本帧额外的中间结果，再考虑在渲染扩展中加一道计算。需要此前根本没记录的第二层可见面，得回去设计新的信息来源。

|入口|定位|小试验|
|---|---|---|
|材质实例与参数|Scalar Parameter、静态开关|两盏灯只动一盏。再把同一控制项做成静态选择，比较编译工作和能否运行时改变|
|材质编译|Material Editor、生成的 Shader 代码|只改在 Custom 表达式外还是内做一段常量运算，比较实际指令和目标平台统计|
|Shading Model|Default Lit、Unlit、Subsurface 等|同一材质关掉自发光做一次转灯，别凭一张固定曝光图判断受光模型|
|[FGlobalShader](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/RenderCore/FGlobalShader)|RenderCore/Public/GlobalShader.h|在独立插件的 Shaders 目录安排 .usf 入口，逐项核注册时机、虚拟路径、阶段和平台排列|
|着色器变体|ShouldCompilePermutation、材质用途、顶点工厂|三枚互相独立的静态开关给出八种开关组合，先固定其余维度，再查实际编进目标包的组合|
|运行时绑定|参数结构、SRV、UAV、目标绑定|先直通带四个不同角标的图，避免一块常量颜色掩盖翻转与偏移|

材质表达式里的参数取值、着色器编译出的组合、实际绘制状态的管线对象缓存，是三组不同的记录。第一次看到灯出现停顿，分别留目标包、相同镜头的冷暖两次时间线、加载与编译事件。只拿着材质开关的数量，推不出这次停顿由谁引起。

## 从图到提交，沿一次读写追

|入口|头文件|不要越过的边界|
|---|---|---|
|[FRDGBuilder](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/RenderCore/FRDGBuilder)|RenderCore/Public/RenderGraphBuilder.h|建图声明依赖，AddPass 记录工作。进入执行时才在允许的位置取实际底层资源|
|[ERDGPassFlags](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/RenderCore/ERDGPassFlags)|RenderCore/Public/RenderGraphDefinitions.h|Raster、Compute、AsyncCompute、Copy 各有约束。NeverCull 保护这一步及必要生产者，不补漏报的读取|
|[QueueTextureExtraction](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/RenderCore/FRDGBuilder/QueueTextureExtraction)|RenderCore/Public/RenderGraphBuilder.h|接收结果的地址要活到图执行结束。需要跨图复用时，持有适当的外部引用，在下一张图按接口重新注册|
|[FRHICommandList](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/RHI/FRHICommandList)|RHI/Public/RHICommandList.h|命令记录、向后端提交、GPU 完成有先后。CPU 回调退出不代表 GPU 已写完|

把「横向晕开」接成一个新 Pass，先照下面这段伪代码逐行审阅。它只描述所有权，不能直接拿来编译。真实代码用工程里传来的 GraphBuilder，在引擎拥有的图上加入自己的工作，不要擅自结束整张图。

~~~text
收到本视图的 Mask 与有效矩形
为 HaloH 创建兼容的描述，按用途设置读写能力
用图的分配器创建本次 Pass 参数
参数.Input  = Mask 的只读视图
参数.Output = HaloH 的可写视图
参数.Rect   = 复制的矩形
登记 Lamp.Horizontal，声明计算，传入上述参数
    到执行时，按矩形分组，越过右边或下边的线程提前返回
    取同一行 13 个邻居，读坐标钳在本视图边界，写 HaloH
让下一步把 HaloH 明确登记为输入
~~~

为什么分两次？半径 6 的二维核直接做是每像素 169 个格。这里的权重能写成横向与纵向两个三角核的乘积，每方向权重 1 到 7 再回到 1，总和 49。先分方向归一化，两次各 13 格。省下的采样要和中间图占用、额外写回和调度代价一起量。若边权依赖邻居和中心的深度差，通常不能按这个乘积原样拆开。

现在把 D 改到另一条队列。原先从左往右看，场景深度的末次使用早于横向光晕的写入。并行后仅凭纸上的左右位置不够。必须在真实执行依赖里证明前一处访问已经结束，还要安排资源状态、必要的同步与别名屏障。D 要等 C，E 又马上等 D，连成一串也许根本没有足够的工作能和 D 交叠。用跟踪时间线验证。

## 带到工程里，留一份可以复查的记录

先确认开发构建、目标平台、RHI、引擎分支、渲染路径和插件配置。按本机版本启用 RDG Insights，在可跟踪构建开启 RDG 通道。文档给出的启动参数为 -trace=rdg,defaults。在 Timing Insights 找对应帧。给自己的操作命名 Lamp.Horizontal、Lamp.Composite、Lamp.Proof。能在图上从一个生产者追到一个真实消费者，再打开 GPU 帧捕获检查那个矩形里的数值。

|观察|只改变一项|结论最多走到哪|
|---|---|---|
|看不到检查图|开发环境暂时把 r.RDG.CullPasses 设为 0|若出现，回查谁消费了结果、外部副作用如何声明，恢复原值|
|偶发花图，开调试就好|单独试 r.RDG.Debug.ExtendResourceLifetimes|若症状减轻，先排漏报读写、过早复用、屏障或寿命错误，不能直接判定分配器坏了|
|执行期读到野值|用 r.RDG.ImmediateMode 比较设置期与执行期|若差异消失，查栈引用和延迟回调。它也会关掉多种优化，不能用这组结果报帧耗|
|移动才有残影|固定分辨率与机位路线，仅调整插入点|若差异跟着历史处理改变，保留历史前后帧和运动向量|
|只在右半屏偏|分别输出该视图左右端的 UV 和实际读取像素|由矩形和尺寸解释偏移，再去查采样步长|
|改异步后更慢|同一构建、同一镜头，保持输出逐像素可比|找真正重叠的时间、跨队列等待和瞬时峰值，取消无收益的更改|

查不到控制台项时先对照本分支与构建开关。诊断前记原值，结束恢复。开着调试截的行为证据与恢复后的性能采样分开存。

独立题。玩家保持原色，摄影功能留金边成片，技术美术要一张遮挡检查图。把原来的单一留片改成多张，先手算峰值。沿用串行顺序，原色留到显示，成片与检查图都到末尾。E 同时需要原色、选中层、金边、横向光晕和成片。F 同时需要原色、选中层、金边、成片和检查图。峰值是 5，F 的新图可复用横向光晕的槽。若再保留场景深度，峰值变成 6。提交两份读表、一张纸上的分配图和能复现的断言。最后解释为什么把两个留片请求改成对 F 勾选两次仍然不能完成交付。

[多张留片参考实现与断言](../../05-资源/暗房/A10/Multiple.js)

## 继续核对

- [Epic · 渲染概览](https://dev.epicgames.com/documentation/en-us/unreal-engine/graphics-programming-overview-for-unreal-engine)
- [Epic · 后处理材质和场景纹理](https://dev.epicgames.com/documentation/en-us/unreal-engine/post-process-materials-in-unreal-engine)
- [Epic · 组件写入 Custom Depth](https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/Rendering/SetRenderCustomDepth)
- [Epic · 设置组件的自定义模板值](https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/Rendering/SetCustomDepthStencilValue)
- [Epic · 渲染项目设置](https://dev.epicgames.com/documentation/en-us/unreal-engine/rendering-settings-in-the-unreal-engine-project-settings)
- [Epic · 材质自定义表达式](https://dev.epicgames.com/documentation/en-us/unreal-engine/custom-material-expressions-in-unreal-engine)
- [Epic · 材质着色模型](https://dev.epicgames.com/documentation/en-us/unreal-engine/shading-models-in-unreal-engine)
- [Epic · 材质开发与编译](https://dev.epicgames.com/documentation/en-us/unreal-engine/shader-development-in-unreal-engine)
- [Epic · 多线程渲染](https://dev.epicgames.com/documentation/en-us/unreal-engine/threaded-rendering-in-unreal-engine)
- [Epic · 网格绘制管线](https://dev.epicgames.com/documentation/en-us/unreal-engine/mesh-drawing-pipeline-in-unreal-engine)
- [Epic · Render Dependency Graph](https://dev.epicgames.com/documentation/en-us/unreal-engine/render-dependency-graph-in-unreal-engine)
- [Epic · 在插件中实现全局着色器](https://dev.epicgames.com/documentation/en-us/unreal-engine/adding-global-shaders-to-unreal-engine)
- [Epic · 材质实例](https://dev.epicgames.com/documentation/en-us/unreal-engine/instanced-materials-in-unreal-engine)
- [Epic · 动态材质实例](https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/Rendering/Material/CreateDynamicMaterialInstance)
- [Epic · Nanite 虚拟几何](https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine)
- [Unreal · 时域超分辨率与运动向量排查](https://dev.epicgames.com/documentation/en-us/unreal-engine/temporal-super-resolution-in-unreal-engine)
