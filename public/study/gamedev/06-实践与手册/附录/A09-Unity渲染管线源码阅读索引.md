# A09　Unity渲染管线源码阅读索引

在一段灯光程序上加一句调试输出。问它这里有多少盏额外灯。它答 0。接着在循环里面留一支计数笔，每进去一次就加一笔。笔上出现了两个记号。

这就是今天要读源码的理由。程序明确给出两个不同的数，只要找到它们分别在回答什么问题，就能少抄错一段控灯逻辑。

[先点亮两盏灯](../../05-资源/管线索引/零盏灯.html)　·　[按问题找源码](../../05-资源/管线索引/读源码.html)　·　[打包带走](../../05-资源/管线索引/A09-Source.zip)　·　[只取表格](../../05-资源/管线索引/读码路线.tsv)

## 沿着一盏补光灯读进去

在[第 111 章](../../开始阅读.html#111)我们想过 84 盏灯照进一间船舱的情况。给一面铜牌着色时，可以在绘制前为它挑好几盏灯，片元只查这个物件名单。也可以根据当前像素落在哪个屏幕块、它在多深的位置，边查边找候选。二者都能减少工作，**能不能预先拿到这个像素要访问的灯数**却不一样。

先读[第 02 题第 06 处](../../05-资源/管线索引/读源码.html#02-06)。在本次基线 Universal 的 ShaderLibrary/RealtimeLights.hlsl 第 296 行定位 GetAdditionalLightsCount。在这里先分两栏记结果。

|测试路径|函数读什么|循环怎么走|
|---|---|---|
|普通桌面 Forward|管线给的上限与逐物体计数取小。给 4 与 6，得到 4。|展开后的普通循环比较索引与上限，进入 4 次。这里用人工填写的计数演示取小。|
|本次 Forward+|在对应编译分支直接返回 0。|从屏幕位置和世界位置初始化迭代器，逐次询问还有没有候选。|

如果自己写成从 0 到 count 的普通循环，第二栏里能迭代的对象就被丢光了。另一个常见的补法是只搬局部灯的循环宏。先看[第 02 题第 08 处](../../05-资源/管线索引/读源码.html#02-08)，会发现额外方向光的处理在它之前。主方向光、额外方向光、局部灯要分开点数。

## 用八盏小灯查一次

先画一张八列的纸。最左列是第 0 位，往右写第 1、2、3 位，直到 7。前四盏对应的权重是 1、2、4、8。上排代表同一屏幕小块可能涉及的灯，下排代表同一深度范围可能涉及的灯。

上排 13=1+4+8，所以保留 0、2、3。下排 7=1+2+4，所以保留 0、1、2。两排都有记号的是 0、2。这就是两张位表做按位与。计算得 13 & 7 = 5，5 的二进制里有两位为 1。**5 编码了两盏灯的位置。** 如果程序循环五次，也错了。

打开[零盏灯](../../05-资源/管线索引/零盏灯.html)。不要改两排开关，只切换「索引安排」。先在纸上把下面第三行覆住，算出结果再看。

|局部编号安排|取出的索引|回读的四个量|
|---|---|---|
|0～7，没有额外方向光|0、2|0，2，5，2|
|0～7，先留两席|2、4|0，2，20，6|
|28～35，先留两席|30、32|0，2，16385，62|
|仍从 28 排起，只允许局部 30～33，先留两席|32|0，1，1，32|

第一项是库函数的返回值，第二项是循环体实际进入次数。为了把结果写到四通道浮点目标，第三项按访问索引的低四位在一个 16 位集合里做标记，第四项累加索引。第三行里 30 的低四位是 14，32 的低四位是 0，因此标记值为 2¹⁴+2⁰=16385，索引和为 62。这个小集合只在当前的连续八个位置内不会冲突，不能单独识别任意大灯表。

还要做一次更苛刻的检查。第三项安排，把两排的八个位置全选。这次真正访问的局部编号有 28～35，跨过 31 到 32 的分界，需要读两个字。再切到第四项，只有 30～33 通过范围条件，加偏移后是 32～35。如果实现里把终点写成开区间，你会看到少一盏。把上排清空，确认没有一个多余的编号偷偷留在下一次读数里。

## 这些读数是怎么做出来的

[Loop.hlsl](../../05-资源/管线索引/A09/Test/Loop.hlsl) 是一个自写的很小的测试。让像素程序读本机 URP 14.0.12 头文件，调用它的计数函数和灯光循环。编译成普通前向和 Forward+ 两个分支，在 Direct3D 11 软件设备 WARP 上实际执行。[Loop.py](../../05-资源/管线索引/A09/Test/Loop.py) 负责从常量布局找槽位，给它确定的输入，最后读回目标。

把屏幕横向切成 256 个块，第 x 块的候选位表就填 x。正交相机沿负 Z 看，每行的测试点沿视线放到第 y 个深度格，第 y 格的候选位表填 y。这样在一张 256×256 的结果图里，所有八位组合都遇见了。四个版本共 262,144 个片元，另有 21 个常规前向计数例。手工制作的灯表特意包括空交集、跨字和收窄范围，目的是单独检查消费者。实际项目的建表、光照计算与硬件帧耗需要另外测。

[记录](../../05-资源/管线索引/A09/Test/Readback.json)里有一个可以不看程序就复核的数。两张八位表完全没有交集的输入有多少种？对每一盏灯只允许上排独有、下排独有、两边都没有，合计三种。八盏独立选择就是 3⁸=6561。前三种安排下的零访问行恰好都是 6561。第四种只限制中间四位不能两边同时出现，其余四位随意，得到 3⁴×4⁴=20736。把程序和手算对起来，可以发现掩码末位、空表与区间错误。

## 源码表的用法

表中行号从 1 起，底本为 Unity 2022.3.62f3c1 工程所用 Universal 与 Core 14.0.12。点第一栏可直接到相应步骤。表里的次序按查问题组织，可能先读消费者再回头追生产者，不等同于调用栈。相邻两行也可能是互斥分支。

[读源码](../../05-资源/管线索引/读源码.html)可以独立看路线和实验，没有源码也能读。要对照自己的安装，用「选择当前文件」或「读本机文件」。后者每次选 Library/PackageCache 下的一个包目录，先后可选 Universal、Core。浏览器可能把选择文件夹的操作称为上传，这个离线页面禁用了网络连接，文件仅供本页临时查看。也可以始终不选，复制路径去编辑器里查。

[Locate.py](../../05-资源/管线索引/A09/Locate.py) 是同一索引的命令行版本。解压后使用 Python 3.10 或以上，在解压根目录执行。把引号内的路径换成自己的实际目录。

~~~
python A09/Locate.py "工程/Library/PackageCache" --pick 02-06 --context 6
~~~

省掉 --pick 和编号可检查全表。制书时核了两个包里 72 个文件的内容摘要，以及 180 个位置上的实际检索词。版本不同、文件改过或换行格式变化都可能使摘要不符。此时只给候选位置。同名调用、重载、注释都会进入候选。找到相同签名后还得核对上下文与编译条件。

## 01　补光照在墙上，没照到巡灯员

在 Forward 路径中放两盏方向光和一个点光。锁曝光，让灯与人先使用相同渲染层。 [第 111 章](../../开始阅读.html#111)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[灯有没有进入候选](../../05-资源/管线索引/读源码.html#01-01)|UniversalRenderPipeline.cs　L670　Cull|相机整理可见物体和灯。先找本次相机剔除的结果，后面多次沿用它。镜头、遮挡和灯范围要和抓帧时一致。|
|[主灯到底指谁](../../05-资源/管线索引/读源码.html#01-02)|UniversalRenderPipeline.cs　L1620　GetMainLightIndex|先读开头的早退。允许逐像素主灯时，看可见方向光中有没有指定太阳，余下路径比较强度。这里不会让点光靠亮度抢到主灯名额。|
|[剩余灯能分几路](../../05-资源/管线索引/读源码.html#01-03)|UniversalRenderPipeline.cs　L1490　InitializeLightData|记录可见数、主灯索引、附加灯模式和每物体上限。禁用附加灯与灯根本不可见会呈现相近结果。|
|[灯索引是全局的还是局部的](../../05-资源/管线索引/读源码.html#01-04)|ForwardLights.cs　L595　SetupPerObjectLightIndices|留心函数一开始的 Forward+ 分支。常规前向才继续重排逐物体灯的索引，把主灯从额外列表排除。|
|[有没有编译正在走的那条路](../../05-资源/管线索引/读源码.html#01-05)|ForwardLights.cs　L400　AdditionalLightsPixel|对照逐顶点、逐像素和 Forward+ 的开关条件。这里只设置关键字，自写材质还需要保留相应变体。|
|[物体真正能问多少次](../../05-资源/管线索引/读源码.html#01-06)|RealtimeLights.hlsl　L296　GetAdditionalLightsCount|看标准前向分支中两个上限取小。用 4 和 6 试，循环只有四席。先别把这一行移植到 Forward+。|
|[取第几盏灯](../../05-资源/管线索引/读源码.html#01-07)|RealtimeLights.hlsl　L200　GetPerObjectLightIndex|把物体自己的序号映射到附加灯数据。0 代表当前物体表里的第一项。另一个物体的第一项可能不同。|
|[已经取到，为什么贡献接近零](../../05-资源/管线索引/读源码.html#01-08)|RealtimeLights.hlsl　L177　DistanceAttenuation|分别查看距离衰减和聚光锥衰减，保持位置不动只转灯，再试只平移。到这里还没涵盖后续阴影。|
|[在材质累加前再查一道筛选](../../05-资源/管线索引/读源码.html#01-09)|Lighting.hlsl　L328　IsMatchingLightLayer|启用灯光层时，实际灯掩码要和网格掩码有交集。通过后检查 N·L、阴影与高光开关。逐顶点路径在文件前段另有一处。|

记录玩家相机中的灯光列表、筛选后的本物体灯数和至少一个通过层测试的样本。然后改一个物体的渲染层，不动灯。

## 02　换成 Forward+，为什么灯数为零却还有光

只看逐像素附加灯。先手算屏幕候选 13 与深度候选 7 共同保留哪些位。 [第 111 章](../../开始阅读.html#111)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[材质有没有入口](../../05-资源/管线索引/读源码.html#02-01)|Lit.shader　L147　_FORWARD_PLUS|先找前向 Pass 中这条变体声明，再到运行时查看实际选择。只看灯光函数的定义还看不见编译开关。|
|[为什么逐像素段还会被编译](../../05-资源/管线索引/读源码.html#02-02)|Core.hlsl　L8　_FORWARD_PLUS|顺着这个条件看它打开附加灯逻辑、取消逐顶点分支，并导出内部判断。区分源材质关键字和包含文件内部的宏。|
|[方向光先拿走哪几项](../../05-资源/管线索引/读源码.html#02-03)|ForwardLights.cs　L212　m_LightCount|前段方向灯从局部灯分簇里分开，主光再从方向光数量里扣掉。追踪剩下的额外方向灯数量。|
|[谁把候选表送到像素程序](../../05-资源/管线索引/读源码.html#02-04)|ForwardLights.cs　L386　SetGlobalConstantBuffer|连续看两份掩码缓冲和三组参数。记下每块有几个 32 位字，以及深度索引怎样缩放。|
|[数字落在哪个通道](../../05-资源/管线索引/读源码.html#02-05)|Input.hlsl　L126　URP_FP_ZBIN_SCALE|把上一步的三个向量解开。区分深度格比例、方向灯计数、横向块数和每块字数。它们并不都表示灯数。|
|[为什么读到零](../../05-资源/管线索引/读源码.html#02-06)|RealtimeLights.hlsl　L296　GetAdditionalLightsCount|找到第 300 行。在这个编译分支，函数直接给零。下一步读调用它的上下文，观察这个返回值是否真的控制了后面的迭代。|
|[先看熟悉的前向循环](../../05-资源/管线索引/读源码.html#02-07)|RealtimeLights.hlsl　L44　LIGHT_LOOP_BEGIN|同一个宏在普通桌面前向路径展开为有计数上限的 for 循环。在文件里向上找，Forward+ 那一份用的是另一种写法。|
|[谁照顾其余方向光](../../05-资源/管线索引/读源码.html#02-08)|Lighting.hlsl　L307　URP_FP_DIRECTIONAL_LIGHTS_COUNT|内置 PBR 路径先单独遍历额外方向光，再进入局部灯循环。只搬下面的宏会少掉前面这一段。|
|[看调用展开之后](../../05-资源/管线索引/读源码.html#02-09)|RealtimeLights.hlsl　L36　LIGHT_LOOP_BEGIN|本分支取的是名为 inputData 的结构，依赖归一化屏幕坐标与世界位置。使用迭代器，输出序号还要跳过方向光。|
|[一列一行怎样定位](../../05-资源/管线索引/读源码.html#02-10)|Clustering.hlsl　L25　ClusterInit|找屏幕块的二维编号、视向深度的变换、深度格头。透视与正交的深度坐标选择不同，不能直接把相机深度贴进来。|
|[两张候选表相交](../../05-资源/管线索引/读源码.html#02-11)|Clustering.hlsl　L95　ClusterNext|先限制起止位，再找集合中一位并清走。读完一个字继续找下一个。拿第 30 与 32 号做一次跨字测试。|

给一个手写 for 循环和包内循环同样的输入。记返回值、实际进入次数和索引。加两盏额外方向灯，重新比较。

## 03　堆叠了两台相机，谁真正画了这一遍

给 Base 和 Overlay 各放一件不同的参照物。禁用编辑器预览干扰，记录两台相机各自的渲染器。 [第 112 章](../../开始阅读.html#112)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[入口有几类相机](../../05-资源/管线索引/读源码.html#03-01)|UniversalRenderPipeline.cs　L370　RenderCameraStack|先找普通游戏相机的分支，再看 Scene View 等其他相机走向。编辑器出现的次数不宜直接带进游戏统计。|
|[找到真正的相机堆叠](../../05-资源/管线索引/读源码.html#03-02)|UniversalRenderPipeline.cs　L717　RenderCameraStack|沿着对 Base 的检查，查看渲染器是否支持堆叠、列表里是否有失效或不兼容的相机。|
|[相机指向哪个 Renderer](../../05-资源/管线索引/读源码.html#03-03)|UniversalAdditionalCameraData.cs　L517　scriptableRenderer|对照相机自身索引、默认索引和无效选择的回退。先确认你改的那份数据就是这台相机的。|
|[资源与实例是两件事](../../05-资源/管线索引/读源码.html#03-04)|UniversalRenderPipelineAsset.cs　L878　GetRenderer|从已配置的 Renderer Data 选择运行时实例，观察无效索引和重建路径。脚本持有的旧引用可能已经不对应本帧。|
|[先记录基础相机](../../05-资源/管线索引/读源码.html#03-05)|UniversalRenderPipeline.cs　L826　InitializeCameraData|看初始化时交进来的最终解析标记，注意它取决于本帧是否真的堆叠。后面还有相机专属设置。|
|[叠加相机改写哪些量](../../05-资源/管线索引/读源码.html#03-06)|UniversalRenderPipeline.cs　L914　InitializeAdditionalCameraData|从基础数据复制出来，再覆盖当前相机需要改变的部分。比较相机、矩阵、资源需求和最后一台标记。|
|[谁把图交给最终目标](../../05-资源/管线索引/读源码.html#03-07)|UniversalRenderPipelineCore.cs　L744　resolveFinalTarget|别拿相机类型直接代替该字段。单相机、堆叠最后一台和中间台的职责不同。|
|[每台各走一次](../../05-资源/管线索引/读源码.html#03-08)|UniversalRenderPipeline.cs　L601　RenderSingleCamera|找相机数据里的渲染器、剔除参数与后面的实际绘制。调试时按相机名和事件名一起过滤。|

按当前帧顺序写出哪台相机继承了数据，哪台最终解析输出。只改叠加相机，检查自己的效果会不会画两次。

## 04　我的 Renderer Feature 为什么没有跑

先用一个把画面染成纯色的最小 Pass，随后才接回灯光与采样。 [第 112 章](../../开始阅读.html#112)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[分清资源准备与逐相机执行](../../05-资源/管线索引/读源码.html#04-01)|ScriptableRendererFeature.cs　L23　Create|可能多次创建。寻找初始化时创建的材质与 Pass，再核对重复初始化和清理策略。|
|[何时给功能入队的机会](../../05-资源/管线索引/读源码.html#04-02)|UniversalRenderPipeline.cs　L677　AddRenderPasses|这行在相机剔除和整理渲染数据之后，经典路径的渲染器 Setup 之前。此时不能想当然地抓已分配好的目标。|
|[功能有没有被跳过](../../05-资源/管线索引/读源码.html#04-03)|ScriptableRenderer.cs　L1381　AddRenderPasses|看上方条件以及空项处理。确认 Renderer 选中了该功能、功能处于激活状态，自己的相机过滤也允许它。|
|[功能究竟添了哪一遍](../../05-资源/管线索引/读源码.html#04-04)|ScriptableRenderer.cs　L1278　EnqueuePass|在自定义功能中查是否真的入队，记录实例身份和事件。只 new 出 Pass 并不会自动绘制。|
|[声明需要的输入](../../05-资源/管线索引/读源码.html#04-05)|UniversalRenderer.cs　L597　GetRenderPassInputs|按队列反查颜色、深度、法线等输入。把需求放得太晚会让资源决策错过它。|
|[哪一步可以接管已分配的目标](../../05-资源/管线索引/读源码.html#04-06)|ScriptableRenderer.cs　L1110　SetupRenderPasses|沿当前执行路径查看给 Feature 的第二次回调。在这里获取当台相机有效的附件引用，区分借用与拥有。|
|[每台相机要准备什么](../../05-资源/管线索引/读源码.html#04-07)|ScriptableRenderer.cs　L2094　OnCameraSetup|在活动队列中逐项准备。临时附件要跟随当前描述符，别把上一台相机的尺寸复制过来。|
|[入队顺序就是执行顺序吗](../../05-资源/管线索引/读源码.html#04-08)|ScriptableRenderer.cs　L1142　SortStable|先按事件稳定排序。相同事件还要看先后入队，接着分成几个执行区间。|
|[锁定命令真正写出的地方](../../05-资源/管线索引/读源码.html#04-09)|ScriptableRenderer.cs　L1507　Execute|到单遍检查执行与附件，跟踪它提交的命令。还要记录输入是否被覆盖、输出是否被后续最终合成采用。|

区分未创建、未入队、执行但未写到屏幕、被后面覆盖四种结果。记录每种结果第一条能说明问题的证据。

## 05　同一份网格，无光照能画，Lit 却消失

先确认目标的可见层、材质队列与绘制标签。再对比配置的渲染路径和当前实际路径。 [第 040 章](../../开始阅读.html#040)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[拿到配置值](../../05-资源/管线索引/读源码.html#05-01)|UniversalRendererData.cs　L256　renderingMode|Renderer Data 的目标路径先作为请求保留。先写明 Forward、Forward+ 或 Deferred，再看本帧的决策。|
|[正在执行哪条路径](../../05-资源/管线索引/读源码.html#05-02)|UniversalRenderer.cs　L81　renderingModeActual|调试显示、线框、平台支持和叠加情况可能让延迟请求回退。用帧事件检查有无 G-buffer。|
|[排除几何筛选](../../05-资源/管线索引/读源码.html#05-03)|UniversalRendererData.cs　L204　opaqueLayerMask|物件层与照明用的渲染层用途不同。这里先看不透明过滤，再去看邻近的透明过滤。|
|[队列和层如何进绘制](../../05-资源/管线索引/读源码.html#05-04)|DrawObjectsPass.cs　L103　FilteringSettings|层与 RenderQueue 共同筛对象。把目标改成透明队列可能只是把它送去了更晚的绘制。|
|[查可接受的标签](../../05-资源/管线索引/读源码.html#05-05)|DrawObjectsPass.cs　L133　ShaderTagId|看默认构造给出的候选，同时确认当前调用是否用了另一个显式列表。自定义 LightMode 未必落在其中。|
|[从材质另一头对上标签](../../05-资源/管线索引/读源码.html#05-06)|Lit.shader　L99　UniversalForward|在 SubShader 下找匹配 Pass。Pass 名、LightMode 标签和编译入口是三个位置，名字好记也不能代替标签匹配。|
|[名单怎样交给绘制器](../../05-资源/管线索引/读源码.html#05-07)|DrawObjectsPass.cs　L227　CreateDrawingSettings|检查排序、标签和覆盖材质。即使物件入选，另一个材质也可能接管输出。|
|[这次提交里有它吗](../../05-资源/管线索引/读源码.html#05-08)|DrawObjectsPass.cs　L240　DrawRenderers|看调试分支与常规提交。若有事件却没有可见样本，转入深度、剔除、裁剪和颜色写掩码检查。|

复制一份最小材质，只改一个标签或一个队列。对两份记录所属绘制、深度测试和写出颜色。

## 06　换上一块镜像铜板，凸凹怎么反了

用一张指向副切线的法线贴图，放两块几何相同、UV 方向相反的板。先关额外法线细节。 [第 052 章](../../开始阅读.html#052)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[两根输入从哪里来](../../05-资源/管线索引/读源码.html#06-01)|LitForwardPass.hlsl　L146　GetVertexNormalInputs|从对象空间的法线和带符号的切线进入顶点处理。看材质编译时切线是否真的跨阶段传递。|
|[基向量谁决定正反](../../05-资源/管线索引/读源码.html#06-02)|ShaderVariablesFunctions.hlsl　L30　GetVertexNormalInputs|在带切线的重载里找法线、切线和叉乘结果。拆开看切线第四分量与负尺度的符号，别把它们互相替代。|
|[非均匀缩放的另一路](../../05-资源/管线索引/读源码.html#06-03)|SpaceTransforms.hlsl　L199　TransformObjectToWorldNormal|比较假定均匀缩放与一般情形对逆矩阵的使用。在纸上验证变换后法线仍垂直于切平面。|
|[凹凸图何时还原](../../05-资源/管线索引/读源码.html#06-04)|SurfaceInput.hlsl　L39　SampleNormal|检查是否编译了法线贴图，贴图如何解包，是否需要强度。测试用真正的中性法线，不要拿纯白填补。|
|[这条法线还在切线空间](../../05-资源/管线索引/读源码.html#06-05)|LitInput.hlsl　L267　SampleNormal|先在表面数据里认出贴图给的方向，继续查是否叠加细节法线。这个值不能直接拿去与世界光向点乘。|
|[进片元以后如何重建](../../05-资源/管线索引/读源码.html#06-06)|LitForwardPass.hlsl　L68　InitializeInputData|看实际关键字下如何组成切线基，并把法线从切线空间转到世界空间。定位归一化发生在插值前还是后。|
|[第二条绘制也读到同样法线吗](../../05-资源/管线索引/读源码.html#06-07)|LitDepthNormalsPass.hlsl　L130　SampleNormal|查看深度法线 Pass 所处的分支。若正面受光正确，描边却错，检查这个 Pass 有没有使用相同法线，是否经过另一种打包。|

保留对象变换符号、切线 w、三根基向量和最终世界法线。比较非均匀缩放、镜像 UV、负缩放三次各改一处。

## 07　同一个粗糙度，为什么和手算高光对不上

带上 A06 的固定像素，约定 BaseColor 的色域、金属度、朝向与光强。核对标准 Lit 的非清漆分支。 [第 056 章](../../开始阅读.html#056)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[光滑度到底从哪里来](../../05-资源/管线索引/读源码.html#07-01)|LitInput.hlsl　L134　SampleMetallicSpecGloss|金属工作流、镜面工作流和以基础色 Alpha 存光滑度会选不同输入。先核对材质变体，再决定读 Alpha 的对象。|
|[材质把哪些量送进片元](../../05-资源/管线索引/读源码.html#07-02)|LitInput.hlsl　L249　InitializeStandardLitSurfaceData|沿输出的基础色、金属度、镜面色、光滑度、法线、遮蔽与自发光走一遍。检查常量与贴图的乘积。|
|[到达完整光照入口](../../05-资源/管线索引/读源码.html#07-03)|LitForwardPass.hlsl　L234　UniversalFragmentPBR|上面先构建 SurfaceData 与 InputData。保留这两份输入作分界，之后的问题不一定出在采样。|
|[把材质参数改写成计算量](../../05-资源/管线索引/读源码.html#07-04)|Lighting.hlsl　L267　InitializeBRDFData|确认进入哪个重载，预乘 Alpha、清漆和高光开关会影响后续。用金属度 0 与 1 校正两端。|
|[工作流分岔口](../../05-资源/管线索引/读源码.html#07-05)|BRDF.hlsl　L86　InitializeBRDFData|对照镜面工作流直接提供反射色与金属工作流从基色插值。不要在已经乘过扩散系数的地方再扣一次金属度。|
|[先翻转还是先平方](../../05-资源/管线索引/读源码.html#07-06)|CommonMaterial.hlsl　L50　PerceptualSmoothnessToPerceptualRoughness|这里看光滑度与感知粗糙度的关系。同文件再搜 PerceptualRoughnessToRoughness，记两者经过了几次变换。|
|[为什么极小值忽然不变](../../05-资源/管线索引/读源码.html#07-07)|BRDF.hlsl　L63　roughness|看真实粗糙度与它的平方如何各自设下限。拿两次略低于下限的输入验证是否落在同一结果。|
|[高光公式给的是哪一部分](../../05-资源/管线索引/读源码.html#07-08)|BRDF.hlsl　L183　DirectBRDFSpecular|固定 NoH 与 LoH，把分母、归一化和精度保护分开读。该函数的标量还不包含整盏灯的颜色。|
|[镜面色在调用处接回](../../05-资源/管线索引/读源码.html#07-09)|Lighting.hlsl　L52　DirectBRDFSpecular|回到调用者，找镜面颜色和漫反射相加的位置，再找光强、衰减与余弦如何进入辐亮度。对照 A06 的两列。|

交一条从纹理通道到完整直射的数值链。注明哪项只剩一个标量，哪一步已乘反射色，哪一步才乘光强与入射余弦。

## 08　白球经过红墙，为什么只有一部分染红

场景里有静墙、会动的球和一个窗形高光。分别禁用实时灯、环境反射，保留对应对照。 [第 067 章](../../开始阅读.html#067)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[顶点阶段留下了什么](../../05-资源/管线索引/读源码.html#08-01)|LitForwardPass.hlsl　L177　OUTPUT_SH|先确认当前变体会不会写 SH，再看输出插值器。带光照贴图的物体可能沿另一条路走。|
|[片元从哪条路填 bakedGI](../../05-资源/管线索引/读源码.html#08-02)|LitForwardPass.hlsl　L110　SAMPLE_GI|看上一处动态光照贴图分支和这里普通调用的实参差异。不要看到字段名就认定来自某一张贴图。|
|[宏选择哪份输入](../../05-资源/管线索引/读源码.html#08-03)|GlobalIllumination.hlsl　L132　SAMPLE_GI|沿是否定义静态、动态光照贴图两组开关，找当前组合。没有光照贴图时还要看 SH 计算分工。|
|[朝向如何改变探针结果](../../05-资源/管线索引/读源码.html#08-04)|GlobalIllumination.hlsl　L54　SampleSHPixel|比较全顶点、混合和更多片元计算。法线扰动和探针位置插值描述的是两种变化。|
|[方向贴图要和哪条法线相遇](../../05-资源/管线索引/读源码.html#08-05)|EntityLighting.hlsl　L272　SampleDirectionalLightmap|在有方向数据的路径检查贴图解码和方向响应。另搜 SampleSingleLightmap，把无方向输入放在旁边。|
|[实时主灯和烘焙如何合并](../../05-资源/管线索引/读源码.html#08-06)|Lighting.hlsl　L286　MixRealtimeAndBakedGI|从这里跳到实现，核对此变体有无减去主灯的操作。不要默认所有混合模式都逐项直接相加。|
|[漫反射与镜面分家](../../05-资源/管线索引/读源码.html#08-07)|GlobalIllumination.hlsl　L353　GlobalIllumination|给漫反射输入一个常量，角度仍会变化的部分检查镜面反射与菲涅耳。找环境遮蔽在何处乘回。|
|[反射方向取哪份环境](../../05-资源/管线索引/读源码.html#08-08)|GlobalIllumination.hlsl　L280　GlossyEnvironmentReflection|看按位置混合、盒投影和环境反射关闭分支。用同一窗口移动探针中心，另测粗糙度层级。|
|[两路如何重新合成](../../05-资源/管线索引/读源码.html#08-09)|BRDF.hlsl　L167　EnvironmentBRDF|环境反射与直射的镜面响应在不同函数里。把两份单独输出，避免用一份直射高光公式解释整片环境。|

记录静墙的光照贴图坐标、球上的 SH 路径和镜面查询的方向。主动旋转法线和移动物体，分开验证。

## 09　阳光下栏杆有阴影，叶片却成了方块

先把主灯改为一盏方向光。摆一块实板、一张裁剪草片和一个可以移动的接收面。 [第 063 章](../../开始阅读.html#063)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[这一帧真的安排了主灯投影吗](../../05-资源/管线索引/读源码.html#09-01)|UniversalRenderer.cs　L855　m_MainLightShadowCasterPass|看入队条件与之前的 Setup 结果。存在空图的兼容路径时，即使有资源也未必画了几何。|
|[候选里有没有投影物](../../05-资源/管线索引/读源码.html#09-02)|MainLightShadowCasterPass.cs　L128　GetShadowCasterBounds|检查剔除、灯索引、投影开关与范围。第一关没有投影物时，材质内部颜色不会替它生成深度。|
|[每一级有哪些视图范围](../../05-资源/管线索引/读源码.html#09-03)|MainLightShadowCasterPass.cs　L142　ExtractDirectionalLightMatrix|沿级联循环看视图、投影、分割球和图集切片。级联编号与图集上的像素位置需要映射。|
|[偏移在哪里换算](../../05-资源/管线索引/读源码.html#09-04)|ShadowUtils.cs　L278　GetShadowBias|从灯型、投影和切片分辨率估计纹素尺度。查软影与光源类型分支，不把面板数值直接当作世界距离。|
|[偏移作用在什么位置](../../05-资源/管线索引/读源码.html#09-05)|ShadowCasterPass.hlsl　L44　ApplyShadowBias|检查顶点的世界位置和世界法线，跟着偏移后的坐标进光源投影。风动叶片要送进变形后的位置。|
|[方块影的首要检查](../../05-资源/管线索引/读源码.html#09-06)|ShadowCasterPass.hlsl　L74　Alpha|在阴影片元看裁剪关键字、基础图 Alpha、阈值和 UV。主绘制裁掉叶外部分，投影也要做相应判断。|
|[接收者怎样找到投影](../../05-资源/管线索引/读源码.html#09-07)|MainLightShadowCasterPass.cs　L272　SetupMainLightShadowReceiverConstants|找世界到阴影矩阵、级联信息与图尺寸如何绑定。矩阵有值还要确认它属于这台相机和这盏灯。|
|[这里用哪一级](../../05-资源/管线索引/读源码.html#09-08)|Shadows.hlsl　L305　ComputeCascadeIndex|从世界点到分割球判断，再读 TransformWorldToShadowCoord。注意屏幕空间阴影分支的坐标含义不同。|
|[屏幕阴影还是光图](../../05-资源/管线索引/读源码.html#09-09)|Shadows.hlsl　L335　MainLightRealtimeShadow|先沿宏看是否采实时阴影，再查屏幕纹理与比较采样的条件。确认透明表面的分支。|
|[滤波与强度何时进入](../../05-资源/管线索引/读源码.html#09-10)|Shadows.hlsl　L269　SampleShadowmap|顺着硬比较、软影质量、强度和出界处理。可见度不准和轮廓几何缺失要在不同位置改。|
|[实时与烘焙怎么接](../../05-资源/管线索引/读源码.html#09-11)|Shadows.hlsl　L424　MainLightShadow|检查距离淡出、阴影遮罩与混合。试在远处换级别和越过阴影距离，分别记录两类变化。|

交一帧投影深度图、一帧接收者所在级联和一帧最终衰减。说明叶片形状在哪一步已经丢失，哪些偏移只改变位置。

## 10　点光一多，为什么有几盏不再投影

先用一个聚光灯和一个同分辨率的点光。让它们都照到地面，再逐个添灯。 [第 064 章](../../开始阅读.html#064)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[附加灯投影与主灯分开](../../05-资源/管线索引/读源码.html#10-01)|UniversalRenderer.cs　L858　m_AdditionalLightsShadowCasterPass|确认对应功能和质量档开关，别拿主光的级联图当成所有光源共享的一张。|
|[每盏灯占几个面](../../05-资源/管线索引/读源码.html#10-02)|AdditionalLightsShadowCasterPass.cs　L156　GetPunctualLightShadowSlicesCount|比较点光和聚光。点光需要多个方向的切片，不能把灯数直接当作图块数。|
|[分配预算够不够](../../05-资源/管线索引/读源码.html#10-03)|AdditionalLightsShadowCasterPass.cs　L314　EstimateScaleFactorNeededToFitAllShadows|查可用面积、请求分辨率和缩小因子。面积恰好足够也要看切片布局与最小尺寸约束。|
|[排布如何影响有效分辨率](../../05-资源/管线索引/读源码.html#10-04)|AdditionalLightsShadowCasterPass.cs　L331　AtlasLayout|选一盏实灯，沿它的请求跟到图集坐标。记录被缩小还是没拿到位置。|
|[有名额还有投影物吗](../../05-资源/管线索引/读源码.html#10-05)|AdditionalLightsShadowCasterPass.cs　L704　GetShadowCasterBounds|同一盏灯下先确认剔除结果，把空灯与布局挤掉的灯分开。再看附近的聚光和点光矩阵提取。|
|[真正提交哪一面](../../05-资源/管线索引/读源码.html#10-06)|AdditionalLightsShadowCasterPass.cs　L976　RenderShadowSlice|逐项看切片索引、视图与深度目标。只有一个方向错时，单查对应面的方向与边界。|
|[接收端需要重排信息](../../05-资源/管线索引/读源码.html#10-07)|AdditionalLightsShadowCasterPass.cs　L1004　SetupAdditionalLightsShadowReceiverConstants|追踪灯到阴影数据的索引、偏移和参数布局。不要把 CPU 可见列表序号直接当作图集块号。|
|[这次读灯有没有请求阴影](../../05-资源/管线索引/读源码.html#10-08)|RealtimeLights.hlsl　L273　AdditionalLightShadow|比较几个 GetAdditionalLight 重载。有的先返回默认衰减，带阴影参数的路径才会继续查询。|
|[最后核对面与比较参数](../../05-资源/管线索引/读源码.html#10-09)|Shadows.hlsl　L350　AdditionalLightRealtimeShadow|找到点光面选择、无有效切片时的处理及深度比较。再回调用处区分阴影衰减和距离衰减。|

统计切片需求、图集尺寸、每个实际分配到的分辨率和未分到的灯。最后才检查像素处的阴影混合。

## 11　特效要相机深度，为什么多画了一次物体

场景先只画不透明方块与一束透明火苗。为火苗加深度淡出，把读取事件逐步提前。 [第 044 章](../../开始阅读.html#044)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[相机要求了什么](../../05-资源/管线索引/读源码.html#11-01)|UniversalAdditionalCameraData.cs　L478　requiresDepthTexture|先核对使用管线默认还是本相机覆盖。即便相机没主动要，其他功能也能提出要求。|
|[功能何时报需求](../../05-资源/管线索引/读源码.html#11-02)|ScriptableRenderPass.cs　L376　ConfigureInput|找到自定义 Pass 声明的输入标记，以及它发生在入队之前还是之后。检查标记合并，别把前一次需求覆盖。|
|[汇总不止看深度这一项](../../05-资源/管线索引/读源码.html#11-03)|UniversalRenderer.cs　L1459　needsDepth|读队列中的 Depth、Normal、Color 和 Motion。追踪最早的消费者，尤其留意它是在主要绘制之前还是之后。|
|[预绘还是复制](../../05-资源/管线索引/读源码.html#11-04)|UniversalRenderer.cs　L687　requiresDepthPrepass|从需要深度和当前能否复制两件事读起，继续往下找法线、编辑器、延迟和深度预填对结果的修订。|
|[平台允许复制吗](../../05-资源/管线索引/读源码.html#11-05)|UniversalRenderer.cs　L1622　CanCopyDepth|在本机目标上核对 MSAA、深度格式、拷贝和解析能力。没有走你期望的分支时，保留这个布尔判断的依据。|
|[预绘会选哪份材质代码](../../05-资源/管线索引/读源码.html#11-06)|DepthOnlyPass.cs　L15　k_ShaderTagId|顺着深度专用 Pass 标签，查自写材质是否有匹配绘制。看看过滤范围有没有包含目标透明物件。|
|[深度和主绘制的轮廓是否一致](../../05-资源/管线索引/读源码.html#11-07)|Lit.shader　L309　DepthOnly|沿材质里的深度专用入口查 Alpha、顶点风动和剔除方式。只在主绘制加位移会导致两次几何不一致。|
|[复制路径实际搬了什么](../../05-资源/管线索引/读源码.html#11-08)|CopyDepthPass.cs　L184　BlitTexture|先看源、目标和采样数相关关键字，再看专用拷贝材质。复制已经存在的深度不会补画遗漏的透明表面。|
|[着色器拿到的深度域](../../05-资源/管线索引/读源码.html#11-09)|DeclareDepthTexture.hlsl　L8　SampleSceneDepth|按当前视图归一化 UV 采样，留意立体渲染变换。这里的返回值还不能直接当成米。|
|[如何反推世界点](../../05-资源/管线索引/读源码.html#11-10)|Common.hlsl　L1327　ComputeWorldSpacePosition|对好平台的设备深度约定和逆视投影。挑一个已知平面，用顶点世界点实测重建误差，别仅靠看起来像法线的彩色图。|

截一份预先画深度的事件与一份后复制的事件。标哪一次是实际写入，哪张只是只读副本。平台无法触发一条路径时写下门槛。

## 12　开 SSAO 才出现一圈黑边

把同一张薄片从背景移到栏杆前。分别用场景法线纹理和深度重建法线，保持半径一致。 [第 065 章](../../开始阅读.html#065)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[功能是否为本相机入队](../../05-资源/管线索引/读源码.html#12-01)|ScreenSpaceAmbientOcclusion.cs　L124　AddRenderPasses|检查材质、设置与 Setup 返回值，再看它何时 Enqueue。以真实帧事件里的名称核对。|
|[是在表面受光时参与，还是画完再叠](../../05-资源/管线索引/读源码.html#12-02)|ScreenSpaceAmbientOcclusion.cs　L253　AfterOpaque|先分延迟与前向，再看 AfterOpaque 对执行事件的选择。两条路径对颜色和遮蔽的解释不同。|
|[从哪里取法线](../../05-资源/管线索引/读源码.html#12-03)|ScreenSpaceAmbientOcclusion.cs　L268　ConfigureInput|检查选的是 Depth 还是 Normal。后者会改变渲染器对预绘的判断。看下面的实际分支，不按面板文案推断。|
|[谁参与法线预绘](../../05-资源/管线索引/读源码.html#12-04)|DepthNormalOnlyPass.cs　L22　k_DepthNormals|核对支持的标签列表和过滤条件。有的网格在主绘制可见，深度法线里却缺了一块。|
|[贴图中的方向怎样还原](../../05-资源/管线索引/读源码.html#12-05)|DeclareNormalsTexture.hlsl　L8　SampleSceneNormals|查是否需要解包八面体法线。确认输出空间，避免把显示用的 0～1 颜色直接代入点积。|
|[深度法线和重建分开读](../../05-资源/管线索引/读源码.html#12-06)|SSAO.hlsl　L342　SampleNormal|对照从贴图取与从深度邻域重建。到 ReconstructNormal 找邻居选择，跨深度断层尤其容易出现假斜面。|
|[原始遮蔽在这里生成](../../05-资源/管线索引/读源码.html#12-07)|SSAO.hlsl　L355　SSAO|跟一个中心点进入采样循环，核对半径、投影、权重和过远处的提前退出。先关模糊再判断偏差。|
|[选择的是哪一种模糊](../../05-资源/管线索引/读源码.html#12-08)|SSAO.hlsl　L463　Blur|此处查法线保护，文件下部另有高斯和 Kawase。到 C# 的 GetPassOrder 核对当前质量档真正执行了哪一种。|
|[直接与间接如何分配](../../05-资源/管线索引/读源码.html#12-09)|AmbientOcclusion.hlsl　L23　GetScreenSpaceAmbientOcclusion|看纹理读取被哪些编译条件包围，并分别检查两项系数。若开启后叠加，改走实际合成处，不生搬这条调用链。|

至少比较一次遮蔽原值和最终合成。画出深度跳变、法线来源与模糊范围，分清错误在哪一步首次出现。

## 13　折射看不到前一层玻璃，屏幕角落又被拉伸

在方格墙前放两张透明片。把颜色来源和 UV 问题拆开，每次只换一项。 [第 112 章](../../开始阅读.html#112)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[不透明色副本何时需要](../../05-资源/管线索引/读源码.html#13-01)|UniversalRenderer.cs　L844　copyColorPass|查相机的 Opaque Texture 与功能的颜色输入要求，并继续看平台和相机条件。相机颜色附件与它的副本是两份资源。|
|[画面是什么时刻的快照](../../05-资源/管线索引/读源码.html#13-02)|UniversalRenderer.cs　L1171　m_CopyColorPass|从 Setup 的源和目标找到复制，核查排序后的事件和后面的透明绘制。不能指望副本反映其生成后才写入的玻璃。|
|[复制是否降采样了](../../05-资源/管线索引/读源码.html#13-03)|CopyColorPass.cs　L185　BlitCameraTexture|下看几种降采样路径和滤波方式。边界本来就少了一半样本时，调法线强度救不了轮廓。|
|[最终采的是哪张图](../../05-资源/管线索引/读源码.html#13-04)|DeclareOpaqueTexture.hlsl　L8　SampleSceneColor|核对不透明纹理与 UV 变换。想要前一层玻璃，需设计新的分层绘制或中间副本，并计入带宽。|
|[视口变小，分配是否也变小](../../05-资源/管线索引/读源码.html#13-05)|RTHandleSystem.cs　L176　SetReferenceSize|看尺寸记录、最大分配和本帧有效区域。RTHandle 的物理大小可能大于实际使用的视口。|
|[什么变化需要重分配](../../05-资源/管线索引/读源码.html#13-06)|RenderingUtils.cs　L596　ReAllocateIfNeeded|核查所用重载的描述符、采样、尺寸和过滤。为普通临时颜色贴图去掉不必要的深度与多采样附件。|
|[从包内示例回到自己代码](../../05-资源/管线索引/读源码.html#13-07)|BlitToRTHandlePass.cs　L46　BlitCameraTexture|看输入什么时候设置、输出怎样申请和绑定、材质用第几遍。借来的相机目标由所属方管理，示例的生命周期需逐项核实。|
|[尺度在哪里传给着色器](../../05-资源/管线索引/读源码.html#13-08)|Blitter.cs　L377　BlitCameraTexture|读这一系列重载，追到实际接受材质和遍号的一条。区分自动求比例与自己传缩放偏移。|
|[最后检查角落坐标](../../05-资源/管线索引/读源码.html#13-09)|Blit.hlsl　L58　_BlitScaleBias|从全屏三角的原始坐标跟到缩放偏移。如果前一步已经换算，自己再乘一遍就会只采到一角。|

第一次指出取图事件时哪层还没画。第二次做一张四角标记图，比较两种渲染比例与两个相机视口。

## 14　切到延迟后，定制高光丢了

摆两只铜球，一只走 Lit，一只只在前向片元里改高光。先确认本帧实际在用 Deferred。 [第 111 章](../../开始阅读.html#111)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[本帧真能跑延迟吗](../../05-资源/管线索引/读源码.html#14-01)|DeferredLights.cs　L428　IsRuntimeSupportedThisFrame|先与 renderer 的实际模式决策合看，排除不支持、调试与回退。数一数当前所需的颜色附件。|
|[把阶段排回时间线](../../05-资源/管线索引/读源码.html#14-02)|UniversalRenderer.cs　L1404　EnqueueDeferred|找到 G-buffer、可能的深度复制、延迟光照和仅前向绘制。透明物体另外追踪。检验排序后的顺序。|
|[哪一遍负责填表](../../05-资源/管线索引/读源码.html#14-03)|GBufferPass.cs　L132　s_ShaderTagUniversalGBuffer|查 G-buffer 绘制使用的标签、材质类型与模板状态。这里不会自动执行你写在另一个前向 Pass 的代码。|
|[对应材质入口](../../05-资源/管线索引/读源码.html#14-04)|Lit.shader　L231　UniversalGBuffer|看与前向 Pass 不同的片元入口、编译条件和关键字。不要把两段共享的贴图读取当成完整的共享着色。|
|[哪些结果已经在材质阶段算完](../../05-资源/管线索引/读源码.html#14-05)|LitGBufferPass.hlsl　L222　BRDFDataToGbuffer|沿调用前的表面数据、烘焙项与自发光往下看。某些光照先落在附件里，逐灯阶段还会继续添加。|
|[通道还够用吗](../../05-资源/管线索引/读源码.html#14-06)|UnityGBuffer.hlsl　L174　BRDFDataToGbuffer|按编译条件画一份打包表。跟踪法线编码、光滑度和标记位。自定义字段不能随手覆盖其他功能占用的分量。|
|[把通道换成存储成本](../../05-资源/管线索引/读源码.html#14-07)|DeferredLights.cs　L143　GetGBufferFormat|按索引检查真实格式，结合可选的阴影、渲染层和深度附件。用有效分辨率估下限，再去抓帧核实际分配。|
|[材质之后谁负责逐灯](../../05-资源/管线索引/读源码.html#14-08)|DeferredPass.cs　L42　ExecuteDeferredPass|看调用转到 DeferredLights，再按灯型找模板阶段。把点光与方向光分别截一次。|
|[读取方能不能还原](../../05-资源/管线索引/读源码.html#14-09)|StencilDeferred.hlsl　L307　BRDFDataFromGbuffer|先定位材质分支，再看从几张图恢复 BRDF 与调用光照。封装里没有的信息，读取时不会自己出现。|
|[只让特殊材质走前向](../../05-资源/管线索引/读源码.html#14-10)|UniversalRenderer.cs　L1434　m_RenderOpaqueForwardOnlyPass|查这一路的可接受标签和深度法线要求。少数特殊材质可以单独处理，要检查额外绘制和 SSAO 是否完整。|

指出自定义信息写到哪张附件、多少位、如何取出和参与逐灯计算。如果无法表达，给出一条只走前向的验证方案。

## 15　镜头停下后，衣角为什么还有重影

先让镜头静止，仅使披风顶点运动。再冻结披风，只让镜头平移。保留当前与上一帧。 [第 110 章](../../开始阅读.html#110)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[先核验 TAA 条件](../../05-资源/管线索引/读源码.html#15-01)|TemporalAA.cs　L382　ValidateAndWarn|按本版检查函数看无效条件，去帧事件确认实际执行。面板里选了一项并不保证它生效。|
|[抖动加在什么位置](../../05-资源/管线索引/读源码.html#15-02)|TemporalAA.cs　L301　CalculateJitterMatrix|追踪帧序号、分辨率和投影矩阵。区分采样抖动与物体本身移动，静止几何不能每帧平白增加相同抖动速度。|
|[谁要求生成运动向量](../../05-资源/管线索引/读源码.html#15-03)|UniversalRenderer.cs　L1486　requiresMotionVectors|看 TAA 是否主动提出了速度需求，以及这份需求如何连带深度。与手写功能的 Motion 输入作区分。|
|[先画镜头，再画物体](../../05-资源/管线索引/读源码.html#15-04)|MotionVectorRenderPass.cs　L118　DrawCameraMotionVectors|先给出相机贡献，再检查下一步的物件覆盖与过滤。镜头正确、披风错误时集中检查后者。|
|[上一帧是哪套顶点](../../05-资源/管线索引/读源码.html#15-05)|ObjectMotionVectors.shader　L80　positionCSNoJitter|查去抖动矩阵、上一帧对象矩阵和上一位置输入。自写风动要确认上一相位有没有被真正使用。|
|[速度从哪儿指向哪儿](../../05-资源/管线索引/读源码.html#15-06)|ObjectMotionVectors.shader　L135　velocity|查裁剪除法、当前减上一帧、Y 方向与 NDC 到 UV 的比例。非均匀光栅分支另看。|
|[还原历史坐标之前变过号吗](../../05-资源/管线索引/读源码.html#15-07)|TemporalAA.hlsl　L40　GetVelocityWithOffset|这里会对存下的速度取负。若屏幕 x 从 0.3 到 0.4，当前 0.4 往回应查 0.3。|
|[查到坐标以后仍要判断可信度](../../05-资源/管线索引/读源码.html#15-08)|TemporalAA.hlsl　L354　historyUv|继续检查历史采样、邻域限制与当前帧混合。颜色钳制能掩盖错误，不能证明运动向量正确。|
|[相机切换为什么只错一帧](../../05-资源/管线索引/读源码.html#15-09)|TemporalAA.cs　L449　resetHistoryFrames|对照历史重置计数和当前帧权重，再检查同帧重复绘制、读回历史和下一次更新。额外相机会改变判断。|

记录一个布角从上一帧的 UV 到本帧的差，以及按速度反查时的符号。最后只改一次历史重置或拒绝策略。

## 16　走进屋里光晕没变，换相机却突然变了

摆一盏能超过阈值的灯，准备同一路径进出局部 Volume。锁住灯的辐亮度，分别换相机与体积触发点。 [第 108 章](../../开始阅读.html#108)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[此刻是谁在更新体积栈](../../05-资源/管线索引/读源码.html#16-01)|UniversalRenderPipeline.cs　L985　UpdateVolumeFramework|检查当前相机的数据、更新策略和触发变换。两台相机的位置相同不代表使用了同一组体积。|
|[区域、距离和权重从哪儿来](../../05-资源/管线索引/读源码.html#16-02)|VolumeManager.cs　L431　Update|读层过滤、全局与局部分支，再看效果体积与相机触发点的距离。记下实际更新的栈。|
|[哪几个属性会被改写](../../05-资源/管线索引/读源码.html#16-03)|VolumeManager.cs　L320　OverrideData|进入有效组件，比较覆盖标记和混合所用的权重。值写进 Profile 不保证每个参数都参与本次混合。|
|[后处理有没有进入计划](../../05-资源/管线索引/读源码.html#16-04)|UniversalRenderer.cs　L657　applyPostProcessing|分别查当前相机与整组相机的开关。预览、堆叠和最终输出状态也会影响后续安排。|
|[拿到哪份 Bloom](../../05-资源/管线索引/读源码.html#16-05)|PostProcessPass.cs　L281　GetComponent|在执行处查从哪个栈取组件，再确认是否激活。用本帧值，避免只看资源文件中的默认参数。|
|[亮部金字塔从哪一级开始](../../05-资源/管线索引/读源码.html#16-06)|PostProcessPass.cs　L1064　SetupBloom|追踪预过滤、降采样与回升过程。记源大小、阈值换算、软过渡、迭代次数和实际格式。|
|[同一个亮点能否留进来](../../05-资源/管线索引/读源码.html#16-07)|Bloom.shader　L55　FragPrefilter|检查夹取和阈值处理。用一条宽色块与一个单像素点对比，区分亮度限制和空间稀释。|
|[光晕以何种顺序合成](../../05-资源/管线索引/读源码.html#16-08)|UberPost.shader　L206　BloomTint|看上面如何取纹理、处理强度，并继续看后面的颜色分级。亮部提取时与最后显示时可能已不是同一色域。|

把实际权重、混合得到的 Bloom 参数、预过滤输入和叠加后结果列成一条链。确认是体积没命中还是滤波没产生亮部。

## 17　截帧里颜色正确，最后的显示却发灰

先输出灰阶和彩色光斑。写下项目色彩空间、目标是否 sRGB、HDR 输出和后处理顺序。 [第 070 章](../../开始阅读.html#070)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[会不会先生成查找表](../../05-资源/管线索引/读源码.html#17-01)|UniversalRenderer.cs　L666　generateColorGradingLUT|从当前相机到全栈后处理状态，查看本次是否需要颜色分级的中间资源。|
|[色调映射如何参与分级](../../05-资源/管线索引/读源码.html#17-02)|ColorGradingLutPass.cs　L143　GetComponent|与上下文里白平衡、色彩滤镜和曲线一起看。查 HDR 或 LDR LUT 的选择，别给两条路径同时再加一个手写曲线。|
|[输入查表前经过了什么](../../05-资源/管线索引/读源码.html#17-03)|UberPost.shader　L240　ApplyColorGrading|定位曝光补偿、内部查找表和外部表的参数，向上找光晕、向下找输出转换。外部表也要核对编码。|
|[后面还有没有一次处理](../../05-资源/管线索引/读源码.html#17-04)|UniversalRenderer.cs　L1238　applyFinalPostProcessing|查看 FXAA、上采样、TAA 锐化与最后一台相机的关系。这里的“最后”还不必然等于 FinalBlit。|
|[能不能直接交给屏幕](../../05-资源/管线索引/读源码.html#17-05)|UniversalRenderer.cs　L1245　resolvePostProcessingToCameraTarget|捕获、后续自定义遍和另一段最终处理可能让结果继续留在中间图。|
|[后续材质拿到了哪些关键字](../../05-资源/管线索引/读源码.html#17-06)|PostProcessPass.cs　L1348　RenderFinalPass|记录缩放路径、色彩转换和最终目标类型，确认下一份 Shader 真被执行。|
|[查显式编码](../../05-资源/管线索引/读源码.html#17-07)|FinalPost.shader　L94　_LINEAR_TO_SRGB_CONVERSION|在此变体里需要线性转 sRGB 时，查转换发生在屏幕处理的哪一边。并排看目标自身的格式转换。|
|[还有一次拷贝时才看这里](../../05-资源/管线索引/读源码.html#17-08)|FinalBlitPass.cs　L206　FinalBlit|核对最终视口、源句柄、材质、HDR 与 Y 翻转选择。若帧里没有这一步，回到上游找直接输出。|

给灰片取三次读数，分别来自分级前、最后屏幕拷贝之前、显示编码之后。明确哪些值可以直接相减。

## 18　编辑器里有灯，构建后只有某个质量档不亮

选一份自定义 Lit，列出指定质量档实际会用的管线资源和 Renderer。先查同一台机器的构建日志。 [第 048 章](../../开始阅读.html#048)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[材质声明了哪些候选](../../05-资源/管线索引/读源码.html#18-01)|Lit.shader　L137　_ADDITIONAL_LIGHTS_VERTEX|看多选还是互斥，列出实际需要的逐顶点与逐像素情况。后面的 Forward+ 是另一组声明。|
|[构建前谁收集需求](../../05-资源/管线索引/读源码.html#18-02)|ShaderBuildPreprocessor.cs　L215　OnPreprocessBuild|沿实际目标和 Development Build 标记向下读。编辑器即时运行与玩家构建的输入并不相同。|
|[是否启用裁剪](../../05-资源/管线索引/读源码.html#18-03)|ShaderBuildPreprocessor.cs　L238　GatherShaderFeatures|看全局设置、后处理和未使用功能的收集。不要误以为找到一项全局开关就能解释所有变体。|
|[哪些管线资源参与](../../05-资源/管线索引/读源码.html#18-04)|ShaderBuildPreprocessor.cs　L397　GetSupportedShaderFeaturesFromAssets|查本次构建可见的资源集合，尤其是不同质量档和渲染器组合。确认自写功能怎样表露需求。|
|[只用 Forward+ 和混用的区别](../../05-资源/管线索引/读源码.html#18-05)|ShaderBuildPreprocessor.cs　L885　forwardPlusPrefilteringMode|沿 Remove、SelectOnly、Select 三个分支各造一个配置，预言哪些关键字组合该进入下一步。|
|[过滤规则挂在哪里](../../05-资源/管线索引/读源码.html#18-06)|UniversalRenderPipelineAssetPrefiltering.cs　L99　SelectIf|这个字段附近几项特性描述如何筛选关键字。它是预过滤的一步，不能拿它当成最后编译清单。|
|[最后看运行时](../../05-资源/管线索引/读源码.html#18-07)|ForwardLights.cs　L402　ForwardPlus|记录真正设置的关键字、相机与 Pass，和帧调试里的实际变体比较。变体存在而开关错了，重新打包没有针对性。|

区分根本没声明变体、构建未保留、运行时没启用、启用了但光源数据没取到四种情况。给每种情况一个观察点。

## 19　找到了 RenderGraph 文件，为什么断点从未停下

基线固定在 URP 14.0.12。先查当前程序集是否编入该分支，未启用时只做源码阅读和纸上图，不要直接改包。 [第 113 章](../../开始阅读.html#113)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[先看编译门槛](../../05-资源/管线索引/读源码.html#19-01)|UniversalRenderPipeline.cs　L304　RENDER_GRAPH_ENABLED|宏存在时还会读取资源设置。另一支直接关闭。仅看到包内有相关文件，不足以证明你的构建正在走图路径。|
|[实际决策点](../../05-资源/管线索引/读源码.html#19-02)|UniversalRenderPipeline.cs　L679　useRenderGraph|分开跟到记录与执行图，或经典的 renderer.Setup 和 Execute。不要把两个分支串成一帧。|
|[建立一次执行的上下文](../../05-资源/管线索引/读源码.html#19-03)|UniversalRenderPipelineRenderGraph.cs　L14　RecordAndExecuteRenderGraph|找本帧的命令缓冲、相机、上下文与作用域。与 Core 层同名接口对照，认清谁在组织任务。|
|[把相机画面拆成几个阶段](../../05-资源/管线索引/读源码.html#19-04)|UniversalRendererRenderGraph.cs　L228　OnRecordRenderGraph|追进前置、主要和后置三个区域。找到你在经典路径中熟悉的深度、天空、颜色与透明绘制。|
|[外部资源从哪里来](../../05-资源/管线索引/读源码.html#19-05)|RenderGraph.cs　L460　ImportTexture|对照下面的 CreateTexture。导入的目标往往还要被图外使用，生命周期不能按普通临时句柄理解。|
|[在记录阶段留下哪些信息](../../05-资源/管线索引/读源码.html#19-06)|RenderGraph.cs　L613　AddRenderPass|找声明输入与输出的 Builder、PassData 和执行函数。仅创建句柄不足以表达这次谁读谁写。|
|[编译图的顺序](../../05-资源/管线索引/读源码.html#19-07)|RenderGraph.cs　L1373　CompileRenderGraph|追踪资源使用计数、未使用遍裁减和同步分析。不要把它和编译 HLSL 理解成同一个动作。|
|[什么工作可能消失](../../05-资源/管线索引/读源码.html#19-08)|RenderGraph.cs　L895　CullUnusedPasses|从最终被读取或外部可见的结果倒追。没有有效消费者的临时写入可能被裁掉，同时要检查副作用与显式裁剪设置。|
|[什么时候命令才真的录入](../../05-资源/管线索引/读源码.html#19-09)|RenderGraph.cs　L1465　ExecuteCompiledPass|这里核查资源准备和真正的渲染函数调用。对照第 113 章的小图，再画一张删去诊断读取后的版本。|

分别画出经典路径与图路径，标明两者分开的位置。说明声明读取、实际执行和某一遍被裁剪各发生在哪一段。

## 20　灯只照人不照墙，能不能让墙上的物件还投影

准备角色、地面和一个投影小物件。对象保持相机可见，单独更改渲染层和阴影层。实例化情况另测。 [第 072 章](../../开始阅读.html#072)

|从这里读|文件与检索词|这一处在决定什么|
|---|---|---|
|[当前后端支持吗](../../05-资源/管线索引/读源码.html#20-01)|UniversalRenderPipeline.cs　L1518　supportsLightLayers|实际支持取决于设备与资源设置。先核对这条门槛，再诊断层掩码。下面聚焦内置 Lit 的前向路径。|
|[光能照到哪些层](../../05-资源/管线索引/读源码.html#20-02)|UniversalAdditionalLightData.cs　L165　renderingLayers|取灯光附加数据中的渲染层。从面板改一位，追踪存下的数值与同步调用。|
|[为什么阴影层能单设](../../05-资源/管线索引/读源码.html#20-03)|UniversalAdditionalLightData.cs　L297　renderingLayerMask|启用自定义阴影层时，底层 Light 的掩码从另一组字段同步。照明的附加数据仍有自己的来源。|
|[太阳的投影筛选](../../05-资源/管线索引/读源码.html#20-04)|MainLightShadowCasterPass.cs　L250　useRenderingLayerMaskTest|查看主光的 ShadowDrawingSettings。核对光投影剔除和片元接收光照的判断不在同一阶段。|
|[点光的投影筛选](../../05-资源/管线索引/读源码.html#20-05)|AdditionalLightsShadowCasterPass.cs　L970　useRenderingLayerMaskTest|再核对额外光。即使掩码允许投影，仍要满足投影物范围、阴影开关和图集分配。|
|[光照着色用哪个掩码](../../05-资源/管线索引/读源码.html#20-06)|ForwardLights.cs　L490　renderingLayers|从附加灯数据取渲染层，经过有效位过滤。对照上面同步给底层投影的字段。|
|[实例化还传了吗](../../05-资源/管线索引/读源码.html#20-07)|Lit.shader　L166　renderinglayer|查声明是否允许传递实例渲染层。再核对本批是否用了这种实例化，分开处理不同批处理路径。|
|[实例序号沿途有没有丢](../../05-资源/管线索引/读源码.html#20-08)|LitForwardPass.hlsl　L138　UNITY_TRANSFER_INSTANCE_ID|比较顶点阶段设置与传递、片元阶段恢复。自写材质缺任一步都可能读到别的物体数据。|
|[实例值怎样取出](../../05-资源/管线索引/读源码.html#20-09)|UnityInstancing.hlsl　L342　unity_RenderingLayer|检查当前编译分支里的缓冲布局和宏展开。其他布局可能在附近的分支定义同名字段。|
|[网格最终报告什么](../../05-资源/管线索引/读源码.html#20-10)|ShaderVariablesFunctions.hlsl　L522　GetMeshRenderingLayer|给两份实例不同的位，单独把取到的掩码画成调试色。确认顶点与片元读到的身份匹配。|
|[是否参与主灯直射](../../05-资源/管线索引/读源码.html#20-11)|Lighting.hlsl　L294　IsMatchingLightLayer|用 0011 和 0100 比一次，再把第二项换成 0010。光照不相交时，环境光、自发光和别的灯仍可能使它可见。|

为主光与点光各交一张三行记录。写清物件是否进入相机、是否接收这盏直射、是否参与这盏灯的投影。

## 把一次排查写到能交接

同事问“场景里是两盏灯，为什么脸上只亮了一边”。你不能仅靠计算机里的另一份样例回答。先确认这两盏灯中有没有主光、额外方向光、局部灯。用帧调试器记下相机、当前 Renderer、实际绘制的材质 Pass 与目标平台关键字，截一张画面里能重复定位的脸部区域。再让其中一盏改成饱和绿色，分别查这盏灯有没有进入循环、有没有通过层过滤、在该处的衰减与法线余弦是否接近零。

~~~
基线     编辑器 / 包版本 / 后端 / 构建类型
取样     相机、房间、人物姿态、目标像素和参照点
入口     当前渲染路径，实际执行的事件，材质 Pass 与关键字
过程     CPU 选中哪些灯，片元循环进入几次，读到谁，哪一步去掉绿色
单改     只改一个条件，预计哪份中间值会变，哪些值应该不动
复核     原条件、修改后、撤回修改后各一份记录
余项     仍未验证的相机、材质、平台或动态情况
~~~

若此刻只有书和浏览器，就在第 02 题把第三种与第四种安排做完，交出位表、索引与两次访问数。具备可运行工程后，再按第 01 与 20 题检查实际层过滤。把“源码上能解释”“独立程序已重现”“目标构建已重现”分开写，下一位同事就知道剩下哪一步。

## 继续核对

- [Unity URP 14 · Forward+ 渲染路径](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/rendering/forward-plus-rendering-path.html)
- [Unity URP 14 · 延迟渲染与 G-buffer 分配](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/rendering/deferred-rendering-path.html)
- [Unity URP 14 · 渲染层与灯光](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/features/rendering-layers.html)
- [Unity Graphics · URP 14 对应的光照入口](https://github.com/Unity-Technologies/Graphics/blob/2022.3/staging/Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl)
- [Unity Graphics · URP Lit 贴图通道和读取实现](https://github.com/Unity-Technologies/Graphics/blob/2022.3/staging/Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl)
- [Unity Graphics · URP 阴影与级联采样实现](https://github.com/Unity-Technologies/Graphics/blob/2022.3/staging/Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl)
- [Unity 2022.3 · 自定义渲染管线](https://docs.unity3d.com/2022.3/Documentation/Manual/srp-creating-simple-render-loop.html)
- [URP 14 · ShaderLab Pass 标签](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/urp-shaders/urp-shaderlab-pass-tags.html)
- [Unity URP 14 · ScriptableRendererFeature 接口](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/api/UnityEngine.Rendering.Universal.ScriptableRendererFeature.html)
- [Unity URP 14 · ScriptableRenderPass 接口](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/api/UnityEngine.Rendering.Universal.ScriptableRenderPass.html)
- [Unity URP 14 · 全屏图像处理示例](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/renderer-features/how-to-fullscreen-blit.html)
- [Unity URP 14 · 全屏拷贝实践](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/customize/blit-overview.html)
- [Unity URP 14 · 抗锯齿](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/anti-aliasing.html)
- [Unity 2022.3 · Frame Debugger](https://docs.unity3d.com/2022.3/Documentation/Manual/FrameDebugger.html)
- [Unity Core 14 · RenderGraph](https://docs.unity3d.com/Packages/com.unity.render-pipelines.core@14.0/manual/render-graph-system.html)
- [Unity 6 · 渲染图和 Render Pass](https://docs.unity3d.com/6000.0/Documentation/Manual/urp/render-graph.html)
- [Microsoft · WARP 软件栅格器](https://learn.microsoft.com/en-us/windows/win32/direct3darticles/directx-warp)
