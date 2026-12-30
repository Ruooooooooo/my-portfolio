# A11　Unity与UE技术对应关系

![蓝鲤与红鲤，使用同一副网格和不同引擎的位移函数](../../05-资源/风鲤/A11/Look.png)

风是从同一条河上吹来的。蓝鲤摆得有模有样，红鲤像一截硬纸筒。美术问，是不是得给红鲤的尾巴多加几圈顶点？

打开[风鲤](../../05-资源/风鲤/风鲤.html)，选「一」，把相位拖到 16。不要先加面。看鱼尾往前走了多远。

- 蓝鲤走了 20 厘米。
- 红鲤走了 0.20 厘米。它动了，方向也对。

如果沿鱼身顶点太稀，波会折成几段直线。可尾端那个顶点还在，该到哪儿仍会到哪儿。现在连这个点都只走了百分之一，先该去量尺。[试一次只减少分段的旗面](../../04-实验/046.html)，看这两种故障有什么不同。

[风鲤模型、两套材质代码和自测包](../../05-资源/风鲤/A11-Carp.zip)　·　[跨引擎核对表](../../05-资源/风鲤/核对.tsv)

## 先交一把尺，再交一条鱼

两边都放一根一米的尺。Unity 练习按 1 个世界单位为 1 米，UE 练习按默认长度厘米。尺的上端在 Unity 比下端高 1，在 UE 高 100。FBX 导入器可能已经替网格做过换算。先检查静止鱼身的横向跨度，沿局部长度轴约 2.4 米或 240 厘米。**静止时长度正确，风一吹才不对，就别动网格导入比例。** 我们漏换的是新增加的位移。

再把鱼嘴拴好。给尾端放三个箭头，一支朝世界右，一支朝上，一支朝前。请同事分别把每支箭头的方向写进坐标栏。双方约好同一世界原点与朝向，暂不考虑导入时模型本身的局部转向。

|想让它怎么动|Unity 世界位移，米|UE 世界位移，厘米|
|---|---|---|
|往右 10 厘米|(0.1, 0, 0)|(0, 10, 0)|
|往上 11 厘米|(0, 0.11, 0)|(0, 0, 11)|
|往前 20 厘米|(0, 0, 0.2)|(20, 0, 0)|
|右 1、上 2、前 3 米|(1, 2, 3)|(300, 100, 200)|

Unity 轴序是右、上、前，UE 是前、右、上。现在看懂了为什么代码最后写 delta.zxy × 100。若两边只是交换这种坐标表示，设 P 把 (x,y,z) 变为 (z,x,y)。位置需要原点，位移不加平移。单位方向只换序，不能把长度变成 100。表示同一个主动旋转的矩阵，在相同的列向量约定下是 P R P⁻¹。因为先把接收端的输入转回原表述，做原来的旋转，再把结果转回来。四元数、欧拉角要连旋转约定一起核对。这个循环置换行列式是 +1，单独交换两个轴则是 −1，后者会牵涉正反面和切线手性。

[图解 · 让一米标杆和三角形一起过关](../../04-实验/137.html)

## 鱼嘴为什么固定，鱼尾为什么晚到

先关灯光，给整条鱼每个顶点都加同样的 20 厘米。鱼连着嘴一起飞走，绳子白拴了。我们需要一个能区分位置的数。拆开 [Blender 模型](../../05-资源/风鲤/A11/Carp.blend)，看第一套 UV。嘴一圈 U=0，沿鱼身递增，到尾 U=1。这个数已经随每个顶点送进材质。它记录的是布料上的位置，尾巴动起来后仍稳定。

先让摆幅乘 U。嘴不走了，但最靠近竹圈的布仍然斜着扯出去。想让圆环附近进得柔和些，改用 w = U²(3 − 2U)。它从 0 起到 1 止，导数 6U(1 − U) 在两端为零。若给摆动方向也加相位变化，整个偏移的导数还含方向变化那一项。在嘴边 w 本身为 0，那一项也消失。在尾端则未必。这就是「权重斜率为零」和「整段曲线水平」的区别。

现在整条鱼像门一样一起扭。把一阵风沿鱼身向尾部传，让同一波峰在更靠后的位置晚一点出现。相位以圈为单位，t 秒走 t/2 圈，位置 U 处减掉 U 圈。波峰满足 t/2 − U 等于某个固定值。t 增加，U 就要增加，确实是从嘴往尾走。

~~~hlsl
float u = saturate(Along);
float w = u * u * (3.0 - 2.0 * u);
float angle = (frac(Turns) - u) * 6.28318530718;
float a = clamp(AmplitudeM, 0.0, 0.30) * w;
float3 delta = float3(0, 0.55 * cos(angle), sin(angle)) * a;
~~~

上向幅度比前向小。尾尖绕一条窄椭圆走，最多向上 11 厘米或向前 20 厘米。两项不会同时达到正峰。把界面切到「对照」，视角归零，停在第 16 格。鱼尾朝前 20 厘米，鱼身中点朝后 10 厘米。原因是中点的相位差了半圈，权重恰为一半。侧面看两个位移都藏在深度里，拖图转到 40°。这也解释了为什么只看一台固定相机不够。

本例把网格拆成 64 段，每个截面 40 段，鱼嘴和尾口敞开，没有封盖。波在横截面上不变，保留圈形，却不保证斜着连接的边长度不变。想让它真的受风、起皱、撞到桅杆，接着看[第 159 章](../../开始阅读.html#159)。先用边长误差判断当前方法是否已影响镜头。

## 把一个动作用两个接口接上

**在 Unity 试。** 解压后只拿 A11/Unity 文件夹、[几何 FBX](../../05-资源/风鲤/A11/Carp.fbx) 和[蓝鲤纹样](../../05-资源/风鲤/A11/Blue.png)。放进独立的 Unity 2022.3、URP 14 演练项目。FBX 里没有绑定贴图。保持纹样为 sRGB 颜色图。拖一个静态网格实例进场，调整导入或根旋转，让嘴在左、尾向世界 +X，背脊朝上。给 MeshRenderer 一份 HarborBook/Carp 材质，纹样放进 Cloth。用正交相机看侧面，再偏转观察。关投影、环境遮蔽和时域效果，先用基本 Forward。演练材质只提供颜色与 DepthOnly。

顶点先由物体空间变换到世界空间。把 [CarpM 的米制结果](../../05-资源/风鲤/A11/Unity/Wind.hlsl) 加到世界位置，再做观察与投影。[Shader](../../05-资源/风鲤/A11/Unity/A11-Carp.shader) 的两条 Pass 共用顶点函数。若深度预绘制仍用原位置，颜色正确也可能被另一份轮廓裁掉。

先不挂脚本。把幅度设 0.2，单独改相位 0、0.25、0.5、0.75，记下鱼尾四个极值。再给非静态批处理的单材质对象挂 [CarpClock](../../05-资源/风鲤/A11/Unity/CarpClock.cs)。运行后先按脚本里的 turns 手动控制，再勾 play，速度 0.5 圈每秒。脚本独占渲染器的参数块和局部包围范围。禁用时恢复进入前的渲染器级参数块，范围恢复引擎默认。不要叠加其他属性块系统、预先自定义的范围、零缩放或静态合批。量产前查 SRP Batcher 兼容性与提交成本。

**在 UE 试。** 用同一 FBX 作普通静态网格，先关闭 Nanite 和投影。量到 240 厘米，再让尾朝世界 +Y，背朝 +Z。注意 Convert Scene、Convert Scene Unit 和 Force Front XAxis 会改变交接条件，具体名称也会因导入栈而异。先看导入结果。做一个 Surface、Opaque、Unlit、Two Sided 的母材质。[红鲤纹样](../../05-资源/风鲤/A11/Red.png) 按颜色图取样，RGB 接 Emissive。固定曝光。只看轮廓时可暂用纯色。

新建 Custom 表达式，输出选 Float 3。三个输入依次命名 Along、Turns、AmplitudeM。Along 接 TexCoord 0 的 R，另两个接 Scalar Parameter，默认 0 和 0.20。把[这段完整函数体](../../05-资源/风鲤/A11/UE/WorldOffset.hlsl) 粘到代码栏，结果直接接 World Position Offset。这里的端口要的是世界**位移**，把顶点原有世界位置也加进去会再偏一次。先在材质实例手调同样四个相位。接通后才换成 Time × 0.5，查暂停策略。若两边计时起点不同，截四张图时用手动输入。

|你在查什么|一次只改一件事|正常时该看到什么|
|---|---|---|
|尺度|第 16 格，尾端|前向 20 厘米。0.2 厘米提示数值少乘了 100|
|轴序|第 0 格，尾端|右向 0、上向 11。若向右 11，检查 Y 与 Z 的含义|
|时间|分别记第一次抬到最高的相位|差 16 格相当于慢四分之一圈，即 0.5 秒。若差距一直长，再查速率|
|固定端|选择鱼嘴后完整走一圈|三个分量都为零。贴图朝向合理也可能把权重接成 1 − U|
|位置与偏移|把整根竹竿平移 4 米，保持相位|同一顶点相对静止姿势的位移不变|
|算法与显示|切为固定纯色、固定相位|位移相同后，剩下的明暗差去查纹样解码、光照、曝光和显示|

## 独立测一次，不靠目测通过

[顶点试验](../../05-资源/风鲤/A11/Probe.py) 把两份原函数分别接进同一个 [点列表测试入口](../../05-资源/风鲤/A11/Points.hlsl)。每个点的编号同时决定 U 和相位。顶点程序把位移当数据传给像素程序，在 67 × 67 网格的指定格落一个点，第四分量留下编号。编号不对时先查读回。两份结果统一到米后，另用高精度三角式计算参照。这样即使两边把同一个角度都算错了，也会有第三个结果提醒你。

在解压目录运行 python -B A11/Probe.py，需 Windows 64 位及 64 位 Python 3.10 以上。8 个幅度、3 个相位起点、每次 4,489 对值，共 107,736 对，包含负相位、权重越界、幅度超过上限。随书[原始误差记录](../../05-资源/风鲤/A11/Results.json)中，两份结果彼此最大的单分量差约 1.97 × 10⁻⁸ 米。相对独立参照，各自的最大分量差低于 3.7 × 10⁻⁷ 米。以 10⁻⁶ 米作本试件的判据。在这组幅度 0.20、起点 −1/64 的 4,489 项中，故意缩到百分之一，有 4,180 项出现超过 1 毫米的分量差。没报错的样本里有固定端和靠近它的点。只抽鱼嘴检验尾巴，方法错了也可能全绿。

网页读取其中 65 × 65 对、幅度 0.20 米的结果，播放时插值，拖停时读整格。浏览器在三维网格上重算明暗和投影，画面不代表两台引擎渲染出的最终颜色。两份代码在独立 WARP 测试器运行过，另外核过 Unity 侧四个 HLSL 入口与 C# 编译。没有在 Unity 或 UE 编辑器中导入并播放。引擎材质输入、编译变体、真实剔除和帧时仍要实机记录。

## 鱼尾怎么一到画面边缘就消失

可以在纸上复现。鱼嘴附近的一小段还在镜头里吗？把镜头移到只有摆出去的鱼尾在画内。如果 CPU 看到的是没吹风时的包围盒，整条鱼可能在顶点程序运行前就被排除了。材质在这里没有机会纠错。

本例 Unity 脚本扩的是局部范围。物体有缩放时，世界前向 0.2 米，在局部未必还是 0.2。若对象沿同一方向缩成四分之一，局部需要 0.8。那旋转后怎么办？先看世界到局部矩阵的某一行 (r,u,f)。平移与位移无关，把这一行点乘位移，得到局部一个分量。

~~~text
局部分量 = a × (0.55u cosθ + f sinθ)
最大绝对值 ≤ A × √((0.55u)² + f²)
~~~

因为 (cosθ,sinθ) 是单位圆上的方向，点积在与 (0.55u,f) 平行时达到长度乘积。这里的 u 是矩阵中与世界上向对应的系数，和鱼身 U 分开。把三行各算一次，分别加到初始半尺寸。脚本另留 0.001 个局部长度单位作浮点余量。每帧从原始范围算，切忌对上帧已经扩大过的范围再加一次。运行 python -B A11/Bounds.py 可以检查七组矩阵行上的极值与所有网格样本的逐轴范围。

UE 分支若有 Max World Position Offset Displacement，核实该版本对正值的扩界和限幅行为。这里把幅度允许到 0.30 米，按纯位移这项给 30 厘米上限，再查视口里越界的像素、边缘消失和实际峰值。0 在所核文档中表示不按该项夹紧，不能当成「帮我精确计算了安全边界」。若另有独立顶点动画，还得重算总包络。

**再交一次。** 让策划把竹竿水平转 90°。如果要求摆动分量仍沿原来的世界上下前后轴，保留现在的基准。如果要求沿鱼自己的前后轴动，把局部摆向变到世界，明确是否受对象缩放影响。分别交正侧两台相机、固定端完整一圈、屏幕边缘一段和一份带轴序的表。多补一张错例，证明能从读数辨认这两种需求。

下面 89 行按工作分组。第二列给的是可以开始查的位置。两边实现范围有差别，最后一列写了能让差别露出来的小试验。

## 物件、配置与状态

[图解 · 看两盏灯是否共用了同一份运行时参数](../../04-实验/031.html)　·　[第 031 章](../../开始阅读.html#031)

|Unity 里从哪找|UE 里从哪找|如何验收|
|---|---|---|
|GameObject、Component|Actor、ActorComponent 或 SceneComponent|查世界中的身份、谁挂变换、销毁时谁还持有对象。普通逻辑组件不一定有局部变换|
|Prefab 与变体|Blueprint Class 及子类、默认组件|给灯加一个新提手。检查已摆好的十盏灯中，哪几盏覆盖了父级修改|
|MonoBehaviour 生命周期|组件注册、BeginPlay、EndPlay 等|在创建、隐藏、禁用、流出、销毁时各记一行。不要逐名字替换回调|
|ScriptableObject 数据资产|Data Asset 或 Data Table|一组材料配方按独立资产还是稳定行键查找。给一行改名，核对存档中的旧引用|
|Inspector 序列化字段|UPROPERTY 暴露与反射说明|分别查可编辑、可保存、蓝图可访问、可复制到网络。能在面板看见不说明四项都具备|
|C# 事件与 UnityEvent|委托、Event Dispatcher|连上、断开再重连。一次交互只能收到一次通知，销毁后不保留无主监听|
|C# 接口与组件查询|C++ 接口、Blueprint Interface|让灯、船、门都响应「查看」。新增门时修改了几处调用方|
|Input Action 与启用的 Action Map|Enhanced Input 的 Action 和 Mapping Context|菜单打开时按一次返回。查优先级、消费和恢复，避免同时触发游戏动作|
|层、标签与 LayerMask|对象类型、追踪通道、响应表和 Gameplay Tags 等|先写要表达的是碰撞、镜头可见性还是玩法分类。三种工作分开配|
|运行时材质参数块或独立材质|Material Instance Dynamic|只亮一盏灯。比较批处理、材质分配及复位。运行实例的存活和覆盖范围不同|

## 导入、坐标与几何

[图解 · 看一根标杆如何暴露双重缩放](../../04-实验/137.html)　·　[第 137 章](../../开始阅读.html#137)

|Unity 里从哪找|UE 里从哪找|如何验收|
|---|---|---|
|局部点经 localToWorldMatrix|组件变换把点送到世界|给父物体平移和旋转。点随父级走，纯位移不应多一份平移|
|TransformDirection 与 TransformVector|对应旋转方向与含缩放向量的变换路线|把 X 放大三倍。比较单位朝向、带长度位移和法线，三者各自验|
|世界坐标 XYZ 按右上前|按前右上|只在约定轴与原点一致时使用循环换序。FBX 导入选项已做的转换不再重复|
|米制项目和模型导入比例|默认厘米、Convert Scene Unit|比较标杆的两端。物体长度、速度、加速度和贴图平铺的换算分别验|
|绝对与相机相对位置|Absolute World Position 与相机相对、Translated World 等路径|将场景移远再移动相机，比较纹理是否随镜头滑动。查是否已扣过一次相机位置|
|MeshFilter 和 MeshRenderer|Static Mesh 与 StaticMeshComponent|分清资产和关卡实例。只改一根柱子的覆盖材质，不得改到整批|
|子网格与材质数组|Section、Material Slot|加一个槽并重导。以稳定槽名和实际面归属检验，不能只看数组长度|
|Mesh.bounds 与 Renderer.localBounds|网格边界扩展、组件范围和 WPO 限幅|在最大变形处退到视锥边。固定 LOD、关投影再分别恢复，查哪一个范围少算|
|UV0、UV1 等通道|TextureCoordinate 索引与 Light Map Coordinate Index|用四个角标检查第一套，再检查第二套的索引和不重叠要求。展开名不能保证通道序|
|Mesh 顶点色与 Color32|Vertex Color 与导入覆盖策略|给四角四个不同值，重导两次。查导入时覆盖、保留或忽略，红色通道也可能存权重|
|法线和切线的导入 / 计算|导入法线、切线或重算|同一份三角化网格和切线基比较。静止看接缝，转光看镜像边界|
|LODGroup 和剔除设置|静态网格 LOD、屏幕尺寸与 Nanite 可用路径|拍一段慢进慢退。按屏幕误差与切换记录核验。Nanite 不是某个 LOD 级别的同名替换|

## 贴图、色彩与通道

[图解 · 让镜像区域的切线方向单独出错](../../04-实验/052.html)　·　[第 052 章](../../开始阅读.html#052)

|Unity 里从哪找|UE 里从哪找|如何验收|
|---|---|---|
|颜色导入标记 sRGB|纹理资产 sRGB、源编码和采样类型|给两边同一张中灰色块，对照线性样本。0.5 的 sRGB 约为 0.214 线性值|
|数据贴图关闭 sRGB|关闭 sRGB，按通道用途选择压缩和采样器|把粗糙度 0.5 与上面的颜色样本并排。数据期望接近 0.5，查平台压缩误差|
|URP Lit 金属流程常由 R 取金属、A 供光滑度|可自行把任意通道接 Metallic 和 Roughness|逐项查开关、乘数、Alpha 来源和反向关系。若仅换美术约定，光滑度 0.8 对应粗糙度 0.2|
|遮蔽图与遮蔽强度|Ambient Occlusion 输入与间接光路径|若自定义图是 ORM，先对照 O、R、M 的含义再分线。直接光变暗也要查有没有重复相乘|
|Normal Map 导入、解包函数|法线压缩、Normal 采样、翻转绿通道选项|用凸点和上下移动的光验证 Y。若导入器已翻，材质里再翻一次会还原错误|
|UV 缩放偏移、Wrap Mode|TextureCoordinate、地址模式和共享采样器|让四角的不同字跨过 0 和 1，分别看平铺、钳制和接缝。画面上下翻转与法线 Y 是两件事|
|Streaming Mipmaps|纹理流送、纹理组、LOD Bias 或虚拟纹理路径|同时记录请求级、实际驻留级和可用预算，镜头突然切近再停稳|
|RenderTexture 的图形格式与读写设置|Render Target 格式、sRGB 行为与材质读取|写入 0.18、0.5、2.0 三个线性值再读回。能存 2.0 与显示出白色是两件事|
|Texture2DArray 与切片号|纹理数组与离散层索引|给第 0、末层和越界输入贴三色标记，先查运行平台支持、切片尺寸与 mip 一致性|

## 写材质与动顶点

[图解 · 减少顶点数，观察弧线如何折成直段](../../04-实验/046.html)　·　[第 046 章](../../开始阅读.html#046)

|Unity 里从哪找|UE 里从哪找|如何验收|
|---|---|---|
|ShaderLab 和 HLSL|母材质节点、材质函数或自定义着色器|优先搬输入单位、公式、端口的取值范围。Pass、宏、绑定和图的上下文重新接|
|Shader Graph 的 Custom Function|材质 Custom 表达式|检查函数签名与表达式函数体的区别、Float/Half 精度和输入哪些阶段可用|
|顶点阶段改 Position|World Position Offset|先确认前者端口要对象坐标、绝对位置还是偏移。UE 这条线接世界位移。沿一个轴移动一次|
|Shader 时间量或脚本传入相位|Time 节点或实例参数|在暂停、恢复和过场跳切时对同一个采样点。统一秒、帧、弧度和圈|
|全局 Shader 参数|Material Parameter Collection|两台相机、两个对象和两个世界分别改值。确认覆盖的上下文，别用全局颜色表达私人选中|
|Shader 关键字与剔除|Static Switch、使用项、排列和烹饪|收集实际材质、品质与平台组合。运行时调浮点与换成另一套编译结果分开测|
|正反面剔除与双面法线|Two Sided、双面朝向信息和着色模型|从布片两面看同一条折痕。双面可见不保证背面受光合理|
|Alpha Clipping 与裁剪阈值|Masked 和 Opacity Mask Clip Value|固定一片树叶，对照颜色、深度和投影轮廓。离远时再看 mip 覆盖|
|透明队列、深度写入和混合状态|Translucent、排序、独立透明与深度参与选项|交叉摆两块带编号的玻璃。先查预乘约定，再推前后顺序和是否需要分层|

## 受光、曝光与镜头

[图解 · 比较亮窗占屏比例变大时的曝光](../../04-实验/070.html)　·　[第 070 章](../../开始阅读.html#070)

|Unity 里从哪找|UE 里从哪找|如何验收|
|---|---|---|
|URP Lit 或自定义 BRDF|Default Lit 或其他着色模型|固定光源和法线，分开看漫反射、反射及间接光。光滑度数值换算不能保证高光形状相同|
|Directional、Point、Spot|Directional、Point、Spot 等灯型|固定几何与距离，测半米、一米、两米和离轴点。记录单位与衰减，避免直接抄 Intensity|
|烘焙光照与 Lightmap|Lightmass 路径、光照贴图和静态光照设置|在启用静态方案的工程试，区分表面 UV 问题和动态物体缺少间接光|
|Light Probe 与逐点插值|Volumetric Lightmap 等动态间接光来源|动态白球穿门进屋，逐点取样。Lumen 等动态方案需另画数据来源|
|Reflection Probe、天空与平面反射|Reflection Capture、Sky Light、Planar 或 Lumen 反射|先让一只红箱子移出屏幕。分别验证屏外信息、粗糙层和动态更新|
|阴影距离、级联、偏置|项目实际启用的 CSM、VSM 或其他阴影路径|测接触处、远处跳变和动态物体缓存失效。先记下方案再调数字|
|URP Volume 的调色和后处理|后处理体积、相机及优先级|一个全局、一处局部。分别测试插值边界、启用项和相机覆盖|
|曝光与色调映射|手动或自动曝光、预曝光、Filmic 映射等|用亮窗与中灰卡验证。先比同一线性阶段，再比显示输出，记录是否还要还原预曝光|

## 一帧的顺序与资源所有权

[图解 · 看临时图写完后有没有交回给下一步](../../04-实验/112.html)　·　[第 112 章](../../开始阅读.html#112)

|Unity 里从哪找|UE 里从哪找|如何验收|
|---|---|---|
|URP Renderer Feature|后处理材质、视图扩展或模块接入|先问需要哪个阶段的哪些信息，插件或改引擎放到最后评估。两边没有通用的一对一回调|
|URP 14 ScriptableRenderPass|渲染扩展中的具体工作与 RDG Pass|列清每道输入、输出和注入条件。同一回调里可能加多道操作，逐道查依赖|
|相机颜色目标、RTHandle、Blitter|PostProcessInput0、屏幕纹理、返回目标|加一块细红框，改变窗口尺寸、有效矩形和比例，检查链尾输出与覆盖目标|
|ConfigureInput、相机深度或不透明纹理|SceneTexture 的具体输入及可用阶段|比较看到天空、半透明、界面是在何时。名称带「场景」不表示所有内容都已画完|
|深度模板状态或另画遮罩|Custom Depth 和 Custom Stencil|同一块挡板后放两件道具。查深度单位、能否取到编号、被遮住的哪一层已丢|
|命令缓冲与临时图的申请释放|RDG 资源声明、提取与 RHI 命令|写下生产者和最后读者。实际排程、图执行与 GPU 完成分开量。不能只把释放函数删掉|
|Compute Shader 和 Dispatch|Global Shader 的计算入口与 RDG 调度|用 513 × 257 图片，8 × 8 线程组，安排 65 × 33 组，给越界线程加保护|
|Renderer 的相机筛选与堆叠|视图族、每个视图、Scene Capture 及合成策略|主相机、地图、编辑窗口各计一次，查哪一类视图应该应用效果|
|Motion Vectors 与时域后处理|Velocity 输出及 TAA 或 TSR|前帧风相位也要有效。用固定相机单独动鱼尾，查看速度图和重投影误差|
|SRP 版本与管线资产|引擎分支、渲染路径与平台能力|保留基线配置。URP 14 的旧接入和更新版本的图接口各自核对，不能按同名 API 生搬|

## 资源、世界和加载

[图解 · 查两页共用图集时，谁还握着一份引用](../../04-实验/033.html)　·　[第 033 章](../../开始阅读.html#033)

|Unity 里从哪找|UE 里从哪找|如何验收|
|---|---|---|
|场景增量加载与分区管理|关卡流送、World Partition 或按需载入|把地图切成相同长度的路段。给极速穿行和瞬移各做一遍，记录第一帧能碰撞的时刻|
|Addressables 地址和资源句柄|软引用、Asset Manager 及异步句柄|打开两个共用鱼纹的界面，先关其一。查是否过早释放，最后全部关闭再测驻留|
|加载标签和构建分组|Primary Asset 分类、Bundle 或烹饪规则|修改一张公共底图，记录补丁影响哪些包。检查隐式硬引用有没有把远区提前带进来|
|本地场景对象与持久对象|世界、关卡和跨关卡持有者|往返港口三次，数时钟、灯和事件订阅。每份状态写明归谁、何时清|
|对象池、实例化和停用|Spawn、复用、停用和销毁策略|重复借还同一只灯，检查旧目标标签、动态材质值、计时器和碰撞是否重置|
|LOD、合批与远景代理|实例化组件、HLOD 等|远景码头只换一次层级。近景有交互的道具仍应按身份查找，不用合并网格代替存档实体|
|植被实例、程序化分布|Foliage、PCG 生成与实例组件|只移动一株树，再生成一次。检查种子、稳定身份、密度与手改覆盖|

## 动画、特效与演出

[图解 · 把脚步驱动速度和角色位移分开量](../../04-实验/155.html)　·　[第 155 章](../../开始阅读.html#155)

|Unity 里从哪找|UE 里从哪找|如何验收|
|---|---|---|
|Animator Controller、状态与过渡|Animation Blueprint、状态机和混合|让相同输入在跑步中途停下，记录进入与退出的时刻，查过渡时是否仍接收事件|
|Blend Tree 与参数|Blend Space 与输入轴|在步速区间取五个样本。量实际根位移和脚跟滑动，不能只对比混合权重|
|Root Motion 与脚本位移|根运动模式、移动组件与网络处理|只允许一个系统拥有位移，走十步量总长。试斜坡、打断与回放|
|Avatar、重定向和绑定姿势|骨骼、IK Rig 和重定向设置|比较同一只手经过门框的轨迹。分开查骨长比例、基准姿势和末端约束|
|Animation Event 与技能时序|Anim Notify、Notify State 和玩法时序|在 15、30、60 帧和跳过时记录命中次数。视觉事件和权威结算拆开|
|Particle System 或 Visual Effect Graph|Niagara 的 System、Emitter 和模块阶段|把「每秒出生几个」「活多久」「每步受什么力」单独移植，比较一秒后的存活分布|
|世界 / 局部模拟空间与边界|发射器局部空间与组件边界|船开走时烟留在原地还是跟着船？转到画外再回来，查固定范围与剔除|
|序列帧、溶解曲线和软粒子|翻页动画、动态参数与深度淡化|在浅滩让水花穿过地面。分别对齐帧索引、深度恢复与距离单位|
|Timeline、Cinemachine 与运行时绑定|Sequencer、镜头切轨与对象绑定|从镜头中间开始播、拖到切口、直接跳过。相机控制、事件与游戏输入都应能恢复|

## 给美术用的工具

[图解 · 一条重叠端柱怎样绕过只检查外形的工具](../../04-实验/139.html)　·　[第 139 章](../../开始阅读.html#139)

|Unity 里从哪找|UE 里从哪找|如何验收|
|---|---|---|
|EditorWindow、Custom Inspector|Editor Utility Widget、细节面板扩展|摆一组重复端柱，显示具体实例路径。点击诊断能选择坏件，不能只报总数|
|AssetPostprocessor 与模型导入器|导入设置、Interchange 或重导流程|拿固定纹样重导两次。比较单位、法线、材质覆盖与重复生成的文件|
|SerializedObject、Undo 记录|编辑器事务与对象修改通知|一次批量操作包含十个网格。撤销一次、重做一次，重开再查是否真的保存|
|ScriptableObject 配置和校验器|数据资产和 Data Validation|给同材质两项冲突规则。先报优先级、受影响对象和修复预览，经选择再改|
|C# 编辑器批处理|Python Editor Scripting 或原生编辑模块|用三份合法资产和一份缺失贴图跑报告。命令行退出码与可读诊断都要保留|
|GUID 与文件元数据|对象路径、引用修复和重定向|在专用分支改名、挪路径、重建一次，同步检查场景引用、软引用和打包结果|
|Houdini Engine for Unity|Houdini Engine for Unreal|同一 HDA 先交换已烘焙几何，核单位、属性和材质槽。再查输入类型、Cook 与 Bake 结果|

## 性能和提测

[图解 · 让两段平均值一样的慢帧看起来完全不同](../../04-实验/119.html)　·　[第 119 章](../../开始阅读.html#119)

|Unity 里从哪找|UE 里从哪找|如何验收|
|---|---|---|
|Profiler 的主线程、渲染线程和 GPU 数据|Unreal Insights、线程轨迹与 GPU 时间线|同一设备、分辨率、路线和预热策略。分别定位卡在哪个等待，别把并行段简单相加|
|Frame Debugger 与帧捕获|RDG Insights 和图形调试工具|从一个错误像素逆查最后写入，拿出输入纹理、流水状态和绘制事件。图依赖和像素内容分两份证据|
|批处理、实例化与提交|Mesh Draw Command 缓存、实例绘制等|固定可见面积，只换材质实例数量。记录 CPU 构建提交和 GPU 耗时，批次数减少不保证更快|
|Shader Variant 与构建剔除|Shader Permutation、Cook 与 PSO 预缓存|冷启动首次见到特效卡住，第二次正常。分开查加载、驱动管线对象与实际编译事件|
|Quality 档与渲染资产|Scalability、Device Profile 与控制台项|低档也给一枚可交互道具作判断。阴影关掉后，玩家仍能否认出目标|
|构建平台、图形 API 与实际后端|Target Platform、RHI、Feature Level|留下版本、驱动、图形后端、开关与包号。同一桌面机换后端不等于已在手机验证|
|Development Build 与正式玩家版|Development 与 Shipping 等构建配置|调试包找因，接近发行的包量成本。先关覆盖层、采样和多余日志，再复查画面|
|资源进内存与稳定运行|加载跟踪、流送和预算|分别量冷启动、首次进城、走稳一圈、退回菜单。单次进程峰值不能直接算成鱼纹占用|

## 一次跨引擎交接只写半页

给另一位没有看过演示的人交一件东西，用下面这张已填的表做对照。然后换一件自己的作品，把括号里的口头解释也写成可测条件。对方只读这一页，能摆好同一机位、找到同一格、报告第一处分歧，交接才算有效。

|项目|这次风鲤的约定|拿什么检查|
|---|---|---|
|交付|静止网格、印花、相位输入、位移、两套接口|[模型往返记录](../../05-资源/风鲤/A11/Roundtrip.json)，GLB 接缝拆点后有 2,665 顶点，FBX 导回 2,600 顶点，两者都是 5,120 个三角形。按 UV 与物理位置核对|
|量尺|长 2.4 米，U 沿嘴到尾，摆向跟随世界|正侧、俯视和三支箭头，第一帧先把幅度设零|
|动作|相位以圈为单位，2 秒一圈，幅度是米|U=0、0.5、1 各取四分之一圈间隔的四份值，记下原生轴序和转回厘米后的方向|
|容差|独立顶点算式 10⁻⁶ 米，工程可先以 1 毫米作检查线|根据镜头距离、格式与量化重定工程标准。不能把前一项当成实机保证|
|已核|独立软件设备、网格和导出、网页、部分编译|[试验入口](../../05-资源/风鲤/A11/Probe.py)、[边界脚本](../../05-资源/风鲤/A11/Bounds.py)、[建模脚本](../../05-资源/风鲤/A11/Export.py)|
|待核|引擎内重导、材质接线、剔除、打包与目标平台|场景文件、版本、录屏、原始帧和性能分布。未做的格留空|

进阶练习。把蓝鲤换成游戏里一条只在下雨时摆动的招牌，白天用漫反射，夜间带一点自发光。先把条件拆成降雨信号、布料位移、灯光响应和显示四条。给每条各选一个最小失败输入。让接手者能在没有碰到天气系统时把位移测完，再接入真实降雨。商业项目里能反复用的往往是这一组按条件查错的方法。

## 继续核对

- [Unity 2022.3 · 旋转与朝向](https://docs.unity3d.com/2022.3/Documentation/Manual/QuaternionAndEulerRotationsInUnity.html)
- [Unity · 模型导入设置](https://docs.unity3d.com/2022.3/Documentation/Manual/FBXImporter-Model.html)
- [Unity 2022.3 · 渲染器局部范围](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/Renderer-localBounds.html)
- [Unity · 单对象材质属性块](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/MaterialPropertyBlock.html)
- [Unity 2022.3 · 线性工作流中的纹理](https://docs.unity3d.com/2022.3/Documentation/Manual/LinearRendering-LinearTextures.html)
- [Unity 2022.3 · 内置时间与相机变量](https://docs.unity3d.com/2022.3/Documentation/Manual/SL-UnityShaderVariables.html)
- [Epic · 坐标系统、空间和轴向](https://dev.epicgames.com/documentation/en-us/unreal-engine/coordinate-system-and-spaces-in-unreal-engine)
- [Epic · 测量单位](https://dev.epicgames.com/documentation/en-us/unreal-engine/units-of-measurement-in-unreal-engine)
- [Epic · 材质输入与顶点世界位移](https://dev.epicgames.com/documentation/en-us/unreal-engine/material-inputs-in-unreal-engine)
- [Epic · 材质属性与最大世界位置偏移](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-material-properties)
- [Epic · 材质坐标表达式](https://dev.epicgames.com/documentation/en-us/unreal-engine/coordinates-material-expressions-in-unreal-engine)
- [Epic · 材质常量表达式与时间](https://dev.epicgames.com/documentation/en-us/unreal-engine/constant-material-expressions-in-unreal-engine)
- [Epic · 纹理资产编辑器](https://dev.epicgames.com/documentation/en-us/unreal-engine/texture-asset-editor-in-unreal-engine)
- [Epic · FBX 导入选项](https://dev.epicgames.com/documentation/en-us/unreal-engine/fbx-import-options-reference-in-unreal-engine)
- [Epic · 材质自定义表达式](https://dev.epicgames.com/documentation/en-us/unreal-engine/custom-material-expressions-in-unreal-engine)
- [Epic · 动态材质实例](https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/Rendering/Material/CreateDynamicMaterialInstance)
- [Unity Graphics · URP Lit 贴图通道和读取实现](https://github.com/Unity-Technologies/Graphics/blob/2022.3/staging/Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl)
- [Epic · 大世界坐标渲染](https://dev.epicgames.com/documentation/en-us/unreal-engine/large-world-coordinates-rendering-in-unreal-engine-5)
- [Epic · Render Dependency Graph](https://dev.epicgames.com/documentation/en-us/unreal-engine/render-dependency-graph-in-unreal-engine)
- [Epic · 网格绘制管线](https://dev.epicgames.com/documentation/en-us/unreal-engine/mesh-drawing-pipeline-in-unreal-engine)
- [Unity URP 14 · ScriptableRenderPass 接口](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/api/UnityEngine.Rendering.Universal.ScriptableRenderPass.html)
- [Shader Graph 14 · 自定义函数](https://docs.unity3d.com/Packages/com.unity.shadergraph@14.0/manual/Custom-Function-Node.html)
- [Unity 2022.3 · Shader 变体](https://docs.unity3d.com/2022.3/Documentation/Manual/shader-variants.html)
- [Unity · 着色器变体剔除](https://docs.unity3d.com/2022.3/Documentation/Manual/shader-variant-stripping.html)
- [Epic · World Partition](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine)
- [Epic · World Partition HLOD](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition---hierarchical-level-of-detail-in-unreal-engine)
- [Epic · 流式虚拟纹理](https://dev.epicgames.com/documentation/en-us/unreal-engine/streaming-virtual-texturing-in-unreal-engine)
- [Epic · Niagara 基本概念](https://dev.epicgames.com/documentation/unreal-engine/key-concepts-in-niagara-effects-for-unreal-engine?lang=en-US)
- [Unreal · Data Validation](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-validation-in-unreal-engine)
- [Unity Addressables · 内存管理](https://docs.unity3d.com/Packages/com.unity.addressables@1.21/manual/MemoryManagement.html)
- [Epic · 动画蓝图](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprints-in-unreal-engine)
- [Epic · 资源管理](https://dev.epicgames.com/documentation/en-us/unreal-engine/asset-management-in-unreal-engine)
- [Epic · Sequencer 编辑器](https://dev.epicgames.com/documentation/en-us/unreal-engine/sequencer-cinematic-editor-unreal-engine)
- [Epic · Unreal Insights](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-insights-in-unreal-engine)
- [Epic · PSO 预缓存](https://dev.epicgames.com/documentation/en-us/unreal-engine/pso-precaching-for-unreal-engine)
- [Epic · Niagara 模块](https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-niagara-effects-for-unreal-engine)
- [Epic · 集成工具 Interchange](https://dev.epicgames.com/documentation/en-us/unreal-engine/interchange-framework-in-unreal-engine)
- [Epic · 资产引用](https://dev.epicgames.com/documentation/en-us/unreal-engine/referencing-assets-in-unreal-engine)
- [Epic · Blend Spaces](https://dev.epicgames.com/documentation/en-us/unreal-engine/blend-spaces-in-unreal-engine)
- [Epic · 根运动](https://dev.epicgames.com/documentation/en-us/unreal-engine/root-motion-in-unreal-engine)
- [Epic · PCG 框架](https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-framework-in-unreal-engine)
- [Epic · 碰撞响应与预设](https://dev.epicgames.com/documentation/en-us/unreal-engine/collision-response-reference-in-unreal-engine)
- [Epic · 实例化静态网格组件](https://dev.epicgames.com/documentation/en-us/unreal-engine/instanced-static-mesh-component-in-unreal-engine)
