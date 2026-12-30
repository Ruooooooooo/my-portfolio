# P15　GPU Driven大场景渲染

## 项目委托

夜航关卡要从河面抬升到城市总览。场景师要求，镜头在岸边时窗框清晰，升高以后楼群仍有灯火的层次，旋转相机时河岸不能整排闪没。渲染组还要看一个关闭剔除的参考版本，一份能指出具体漏掉哪栋楼的检查，以及说明哪些画面不适合用这个方案。

本项目给两条能分别验收的实现。第一条在 Unity 中处理三维盒与视锥，按距离分两个材质细节档，再间接绘制。第二条是第 128 章的门洞实验，使用当前帧深度做二维矩形遮挡。交作业时请分开展示两条证据。门洞实验验证的 Hi-Z 没有自动出现在第一条场景中。

- [Unity 练习包](../../05-资源/性能/P15-Unity.zip) 包含 [组件](../../05-资源/Unity/P15/IndirectHarbor.cs)、[选择核](../../05-资源/Shader/P15-Choose.compute) 和 [URP 绘制着色器](../../05-资源/Shader/P15-Shore.shader)。
- [选择核独立复核包](../../05-资源/性能/P15-Replay.zip) 可在 Windows 64 位用 Python 3.10+、Pillow 和 python run.py 执行，无须安装 Unity。它比对 ID 和间接命令，不绘制城市。
- [门洞绘制重放](../../05-资源/性能/128-Replay.zip) 负责真实非索引间接绘制，配套 [逐像素比较台](../../05-资源/性能/门洞对照.html)。

## 工位一　从一个方块到一座城

用独立的 Unity 2022.3、URP 14、DX11 单相机练习场景。导入 Assets，空物体上挂 IndirectHarbor。Eye 指向主相机，Choose 和 Shore 分别指定核与着色器。主相机放在 (0,20,0)，旋转 (24,0,0)，垂直视野 60°，近远面取 0.3 和 200，背景先用暗蓝纯色。运行看 Game。组件只给指定相机提交，Scene 窗口看不到这批实例时先核对相机参数。

先读 MakeCube。八个角为什么存成 24 个顶点？六个面需要各自的法线，四个角乘六面。局部坐标落在 −1～1。每个顶点乘记录的半尺寸，再加楼房中心，就得到世界位置。因此中心高度 h/2、半高 h/2 会把楼底放在地面。立面将局部高度换成楼层，把横向分成三列，近档把窗框画出来，远档以常量近似整片亮度。两档都是 36 个索引，不要宣称减少了楼体面数。

横纵各 256 栋，相邻中心隔 3 米。沿 z 方向两半各退 10 米让出河道。最远横向中心距原点 382.5，算上楼宽不到 384。最远纵向中心 392.5，再加半深 1.09。批次总盒以 (0,5,0) 为中心、全尺寸 (800,20,820)，包含全部记录。自己调大间距时先更新这个盒。若总盒被引擎整体拒绝，计算核选对任何一栋都帮不上忙。

## 工位二　做出一张可以追责的名单

每条记录由两个 float4 组成，步长 32 字节。65536 条正好 2 MiB。两条编号队列各按全部楼房预留 256 KiB，另外两条索引间接命令各 20 字节。先给出这几项明确的字节数。网格、材质、运行时分配以及驱动对齐另记，别把这三项当成工程总占用。

主机取内向的视锥平面，传给 Choose。每个线程用平面法线绝对值和半尺寸算投影半径。整盒在任何一张面外才拒绝。其余按中心到相机的距离平方与半径平方比较，写入近档或远档的 AppendStructuredBuffer。每帧写入前要把两个计数器都归零。否则相机不动，命令里的实例数也会不断增加。

索引命令五字段依次为每实例索引数、实例数、起始索引、基顶点、首实例。预置 [36,0,0,0,0]，调用 CopyCount 时目的偏移为 4 字节，正好覆盖第二项。每档单独的 MaterialPropertyBlock 提供自己的 ID 缓冲。顶点程序先按实例号查原 ID，再取楼房数据，建筑的颜色种子不会因队列顺序改变。

## 工位三　先用已知盒测，再换透视相机

复核包在 D3D11 软件设备上实际执行同一个选择核。用六张平面组成正交盒，x 在偏移中心左右各 70，y 在 0～20，z 在 2～107。CPU 裁判直接比较各轴区间。下面按 ID 集合比较，忽略无业务意义的追加顺序。

|剔除|中心 x|分档半径|近档|远档|
|---|---|---|---|---|
|关|0|52|683|64853|
|开|0|52|341|1243|
|开|0|0|0|1584|
|开|137|500|1551|0|
|开|−386|35|57|702|
|开|580|35|0|0|

为什么留最后一行？刚经历拥挤镜头又转到空海，最容易看出上一帧的尾数还在不在。再检查第二行。两个队列共 1,584 项，不能用屏幕截图猜出 ID 是否重叠。复核脚本同时断言计数与集合，某栋被重复写入的错误也能暴露。

Unity 场景使用透视相机，计数自然不同。勾选 Verify Next Frame 触发一轮同步回读，再自动复位。它检查重复、非法编号、分档和 CPU 平面盒测试漏项。记下 Missed 与 Extra。核对面边界额外留了 0.001 的保守余量。真正漏项要定位到帧、相机矩阵、楼栋 ID 和首先拒绝它的平面。计时前务必关闭核对。

## 工位四　给美术一个能比较的镜头

录三段同路径素材。A 开启 Draw Everything，B 关闭，C 改细节半径。A 对 B 检查几何遗漏，B 对 C 检查窗格和远景明度。关闭时间变化因素，像素差异先定位到边界、深度相等还是材质闪烁。镜头在 52 米附近小幅前后摆时，简单的阈值会来回切档。请在副本中记录每栋上一次档位，用进入近档 48 米、退出近档 56 米试一次。初次出现、瞬移、相机切换要有初始化办法，历史不能与别的相机共用。

接着把视距拉到 800 米比较。楼体数增加后检查 CPU 提交、选择核、追加竞争、顶点处理、窗格像素、过度绘制和帧时尾部。远档改用更省的着色器分支不保证编译器去掉所有近档计算，检查实际执行。所有目标设备测量留给自己的机器。当前资料只确认独立 C# 和 HLSL 编译、选择核的软件设备回读与门洞实验，不含 Unity 编辑器运行或目标机收益。

## 提交与评审

- [ ] 交一张数据路径图，标清楼体记录、两条 ID 队列、计数器重置、字节偏移、间接命令与总盒。
- [ ] 交六组独立核对结果及一组自己加的边界盒。只交楼栋数量无法证明集合正确。
- [ ] 交两个同机位截图、一次进入空海的过渡和关闭验证后的帧时记录。没有设备时该项保留未测。
- [ ] 演示一处错误，把总盒缩小后移出相机，说明为什么自身可见列表仍正确却没有画面，随后恢复。
- [ ] 解释本例关闭阴影、不支持多相机共享可见集、没有实施三维 Hi-Z 和几何简化。准备扩展时先给各自的正确性基准。

面试追问可以从“远处楼少画了什么”开始。若能从同一个 36 索引方块一路讲到远景亮度、相机剔除、实例寻址和漏项排查，作品就有了可检查的技术内容。

## 继续核对

- [Unity · DrawMeshInstancedIndirect](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/Graphics.DrawMeshInstancedIndirect.html)
- [Unity · ComputeBuffer.CopyCount](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/ComputeBuffer.CopyCount.html)
- [Unity · 追加缓冲](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/ComputeBufferType.Append.html)
- [Unity · 间接参数 ComputeBuffer](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/ComputeBufferType.IndirectArguments.html)
- [Unity · 绑定 MaterialPropertyBlock 缓冲](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/MaterialPropertyBlock.SetBuffer.html)
- [Unity · 计算视锥面](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/GeometryUtility.CalculateFrustumPlanes.html)
- [Unity · AABB 与视锥六平面检测](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/GeometryUtility.TestPlanesAABB.html)
- [Microsoft · AppendStructuredBuffer](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/sm5-object-appendstructuredbuffer)
- [Microsoft · 绘制间接实例](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-drawinstancedindirect)
