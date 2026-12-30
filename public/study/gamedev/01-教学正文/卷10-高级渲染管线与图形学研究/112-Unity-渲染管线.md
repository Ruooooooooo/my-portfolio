# 112　Unity 渲染管线

卷 10　高级渲染管线与图形学研究　/　教学正文

**本章问题**　材质预览看着对，怎么把它接到整台相机上，又不让它读写同一张图？

**交付**　一套 URP 14 全屏邮戳效果、四张诊断输出和从相机到提交的源码跟踪记录。

**先修**　037 一帧画面的诞生　·　040 Shader 编程语言　·　043 纹理采样　·　048 工程化 Shader　·　108 后处理系统　·　111 渲染路径

**检索词**　Built-in、URP、HDRP、SRP、Renderer Feature、自定义 Pass、源码阅读

## 1　这次要处理的是刚刚画好的整张夜景

![邮戳效果接入前的夜航](../../05-资源/Shader/图/108-14.png)

![对整台相机做一次压线与限色](../../05-资源/Shader/图/112-3.png)

玩家买票后，游戏把眼前的夜景印成船票。铜牌、人物、窗户和水面全都能看到同一层深青压线。购买面板要保持清楚，不参加印刷。你有一个把颜色变成油墨的函数。把它给窗户换材质，能画出窗框的暗线，可函数怎么知道窗外那条船恰好从此处经过？

如果一条线要由相邻像素的最终颜色差决定，就得等两边的画面都存在。这个简单要求已经帮我们决定了接入的位置。先把相机看到的不透明物、天空和透明物画好，再得到这时的相机颜色。处理整幅图，交回给后面的环节。购买面板若由屏幕叠加界面最后画，就能避开这次处理。

这一步由谁安排，取决于工程使用的渲染管线。先找对入口，再讨论采样公式。全章的可操作版本固定在 **Unity 2022.3、URP 14.0.12、Windows DX11、Linear**。先用一台不叠加其他相机的 Base Game 相机，MSAA 关闭，渲染比例 1，不用 XR 和动态分辨率。这个约束属于随书例子。

## 2　在项目里找到真正生效的那条路

Unity 的内置管线有自己的相机渲染流程。旧资料里常见把脚本挂在相机上，在 OnRenderImage 里拿到源图和目标图。可编程渲染管线 SRP 把组织渲染的工作交给管线实现。URP 和 HDRP 都建立在 SRP 上，各自有自己的扩展方式。把原来依靠 OnRenderImage 的脚本直接搬到 URP，入口就可能根本没被调用。

做一次环境记录。先看当前 Quality 等级是否指定了渲染管线资源，若没有再看 Graphics 的默认设置。用 GraphicsSettings.currentRenderPipeline 看此刻有效的资源对象。确认使用 URP 后，查它引用的 Renderer 列表和默认项，再看实际相机的 Renderer 选择。两台相机可以指向不同配置。你在资源 A 里加了一次后处理，Game 相机却在用 B，这是很常见的无声失败。

URP 里可以给 Renderer Data 加 Renderer Feature。它负责决定要安排哪些实际操作。操作本身由一个或多个 ScriptableRenderPass 表达。像“只为买票的相机加一道邮戳”属于前者，“从颜色目标取五次样本并把结果写进临时图”属于后者。HDRP 则有自己的 Custom Pass、注入时机与缓冲访问规则。做相同效果时可以迁移颜色函数，资源与时序要按新管线重新接。

## 3　先在一张能数像素的卡片上接通

取[邮戳练习包](../../05-资源/管线/112-Unity.zip)。只在独立 URP 演练工程操作。把包里的 Assets/HarborBookPostmark 放到工程的 Assets 下。这里要看到一个运行时脚本、一个 Editor 目录下的脚本、一张 480×270 的 PNG，以及一个 Shader。避免把同一份脚本又从资源目录单独导入一遍。

1. 先选标准 Universal Renderer，起步用 Forward，检查本章开头的设置。保存正在编辑的场景，执行 Harbor Book 菜单中 112 的 Create night card。[生成器](../../05-资源/Unity/112/Editor/PostmarkStage.cs)会另建材质、无压缩颜色图副本和一个未保存的附加场景，不会替你改 Renderer Data。
2. 把刚生成的场景另存，随后单独打开它。Game 设固定尺寸 480×270。确认 03 在左边，灯塔在右边，船在中间。相机正交，正对 16∶9 的不受光方片，关掉额外调色和雾。先保留一张没有新功能的截图。
3. 在这台相机真正使用的 Universal Renderer Data 上选 Add Renderer Feature，加入 Postmark Feature。把 [112-Postmark.shader](../../05-资源/Shader/112-Postmark.shader) 拖到 Shader 字段。它使用全屏三角形的输入约定，由 Blitter 调用。方片仍然使用原来的 Unlit 材质。
4. 先把 View 设成 3。应该看到一张沿两个轴变化的[坐标图](../../05-资源/Shader/图/112-2.png)。再用 1 看[直通](../../05-资源/Shader/图/112-0.png)，2 看[边缘](../../05-资源/Shader/图/112-1.png)，0 看合成。最后把 Strength 降到 0，再次对照步骤 2。相机自带的 Post Processing 复选框可以关闭，这个自定义 Pass 并没有以它为入队条件。

为什么先放一张静态图片？一个会动的场景，曝光、雾、风、反射都有可能改变相邻帧。固定卡片、固定曝光、固定尺寸后，差异来自哪里更好追。等直通没有问题，再换实际三维场景。

## 4　从一个读写冲突推到一张临时图

要在位置 x 描线，先拿 x−1 和 x+1 两点的亮度做差。同样，x+1 也要拿 x 的原色。如果我们一边读旧图，一边把线直接涂回同一张纹理，旁边的计算到底拿到的是哪一个 x？串行模拟里可能受扫描方向影响，图形 API 中同一子资源还可能根本不允许以这两个角色同时绑定。

画两张方框。A 是管线借给我们的相机颜色，B 是这道效果自己申请的临时颜色。第一步只读 A，用材质把结果写到 B。第二步只读 B，普通拷贝回 A。后面的管线照旧拿 A，只是内容已经更新。

~~~csharp
Blitter.BlitCameraTexture(cmd, source, scratch, material, 0);
Blitter.BlitCameraTexture(cmd, scratch, source);
~~~

这两句是[完整功能脚本](../../05-资源/Unity/112/PostmarkFeature.cs)里最短、也是最值得先读懂的部分。第一句末尾的 0 是材质的 Pass 序号。第二句省掉自定义材质，使用拷贝。若渲染架构允许后面直接接手 B，可以另行安排省掉一次整屏回写。但仅把第二句删掉，下一道仍读 A，效果就留在没人看见的 B 里。

![第 112 章实验初始状态](../../04-实验/帧/112.png)

[打开可调实验](../../04-实验/112.html)　先把处理写到临时图，再观察谁读它。丢掉回写，或故意让第一步写回原图，看看最后一格和冲突标记怎样变。

先故意把第二步去掉，观察最终相机拿到的内容。再把第一步改成原地读写。图里标出的冲突是用来检查依赖的示意，不能依靠某台显卡恰好显示的一帧去定义这种非法读写会产生的颜色。

在[相机路线](../../05-资源/管线索引/读源码.html#03-01)先辨清哪台相机，接着沿[自定义功能路线](../../05-资源/管线索引/读源码.html#04-01)看入队、设置目标、排序和实际执行。表中行号对照 URP 14.0.12。

## 5　按一次相机渲染的时间顺序读代码

第一次读脚本时，可以把 Create 圈到旁边。它负责建立材质和 Pass，序列化或重新验证也可能引起它再次执行。因此入口先释放自己上一次创建的资源。没有 Shader 或 Shader 不受支持就不创建。不要把材质新建操作塞到每个相机每帧都会走的地方。

剩下几步按相机发生。

- **AddRenderPasses 决定进不进队。** 看 Eligible。不是 Game、不是独立 Base、无法在这里得到最终目标、多重采样未关，或启用立体相机时，这个例子会跳过。普通场景视图没有效果是预期现象。这里通过 ConfigureInput 声明需要颜色，随后把 Pass 放进队列。
- **SetupRenderPasses 拿到已经准备好的相机资源。** 这时才借用 renderer.cameraColorTargetHandle。提前在入队时就去抓手柄，可能遇到目标还没初始化。两个入口采用同一套过滤条件，避免给一台相机排队，却沿用另一台的输入。
- **OnCameraSetup 准备自己的临时目标。** 从相机描述符拷贝尺寸与颜色格式，去掉不需要的深度、多重采样和 mip。用 ReAllocateIfNeeded 检查能否复用。RTHandle 是对渲染目标的管理对象。这里用固定描述符重分配，不假定相机永远是第一帧的尺寸。
- **Execute 记录并交出工作。** 从池里拿命令缓冲，放入带名称的测量范围和两次全屏操作。context.ExecuteCommandBuffer 把记录交到渲染上下文。finally 归还命令缓冲。管线在合适位置 Submit。交出命令和 GPU 已经做完是两件事，不能靠两行 C# 的执行时间推断图像处理耗时。
- **OnCameraCleanup 清掉借用关系。** source 来自渲染器，只清引用。scratch 是自己创建的，可跨帧复用，重建或释放功能时才 Release。运行时创建的材质由创建者销毁。不要把使用者和拥有者混在一起。

Pass 选在 BeforeRenderingPostProcessing。这样常规场景透明物已经画入，后面仍有机会做管线后处理。若船票不想带上玻璃反光，就要改变接入点或给玻璃单独一层。若后面的 Bloom 把刚压下去的线重新冲亮，也需要看注入时机。屏幕空间 Overlay 画布与在相机里绘制的界面可能走不同路径，必须在真实 UI 的绘制事件前后各看一次。

## 6　声明读颜色，究竟读了哪一张

程序前面有一句 ConfigureInput(ScriptableRenderPassInput.Color)。在本章 URP 版本中，这项需求会影响中间颜色目标的创建判断，也可能促使渲染器另作一次 CopyColor。那张不透明物颜色副本往往在透明物之前准备。此例实际给 Blitter 的输入是当时的 cameraColorTargetHandle，着色器里通过 _BlitTexture 读取。它和透明物之前复制的 _CameraOpaqueTexture 不是一张概念上可以随时互换的图。

往场景里加一块明显的半透明蓝玻璃。关掉邮戳存一次，再看 View 1。若直通里玻璃消失，先去帧调试器找玻璃绘制、颜色复制和自定义 Pass 三者的次序。再看实际绑定资源。确认是读得太早，还是读错了副本。最后问那次不透明颜色拷贝有没有其他使用者。若确定管线在所有目标相机上已经提供可读取中间颜色，可以实验减少多余请求，必须再测直出后备缓冲的相机。单独关闭一项声明并不能保证仍然有可采样的相机纹理。

## 7　拆开五次采样

像素程序先读中心留住原色和 alpha，再读左、右、上、下。把亮度 Y 变成 √(Y/(1+Y))，降低强光处数值过大的影响，暗部也保留一定的差别。这一变换只用于找边和选色，不覆盖原输入。横向用右减左，纵向用上、下差，最后只要长度。长度从 0.055 到 0.305 之间逐渐转为边线。

假设左右亮度分别为 0.04、0.36，变换后约为 0.196、0.514，上下相同。长度约 0.318，超过了 0.305，会压实成最强的一档线。若四周都一样，唯独中心是一个亮点，两组差都是零。回到第 099 章，用中心与邻居的差再做一张图，看细小星点是否因此更清晰。别盲目把两个检测器都调到最强，墙板上也会长出多余的细线。

采样位移来自输入纹理的实际宽高。480 宽的图，横向取一纹素是 1/480。立刻改成 960 宽，仍写死 1/480 就跨了两格。还要分清被分配的整张图和本次真正使用的视口，样例根据 _BlitScaleBias 限制取样范围。拿[线宽加大版](../../05-资源/Shader/图/112-4.png)与开头对照，再看[人物试印](../../05-资源/Shader/图/112-6.png)。脸被染上青色，说明单靠全屏亮度规则仍然不知道哪里是皮肤。第 106 章的保护数据此时就有用了。

## 8　从菜单项追到源码，不求一次读完整包

先写一个能用断点回答的问题。“我决定入队时，相机颜色是不是已经能拿到？”在本版本的 Runtime/UniversalRenderPipeline.cs 找 RenderSingleCamera，沿普通执行分支标出 renderer.AddRenderPasses、renderer.Setup、renderer.Execute 与 context.Submit。打开 Runtime/UniversalRenderer.cs，搜索 requiresColorTexture 和 copyColorPass，看看前面的一句需求如何影响这里。然后到 Runtime/ScriptableRenderer.cs 找 SetupRenderPasses、InternalStartRendering、SortStable、ExecuteBlock 和清理函数。最后在 Core 包里查 Runtime/Utilities/Blitter.cs 与旁边的 Blit.hlsl，看材质接收的贴图名字与全屏三角形如何对应。

不要在包缓存中直接改代码。给自己留一张“观察到的函数、输入已经准备好没有、下一次读取在哪里”的便签。打开帧调试器，在 Game 相机下查找 112 Postmark 或相邻的全屏绘制。分别截效果前、临时目标、拷回与 UI 之后。若连记录都没有，先查当前的 Renderer、是否激活与相机过滤，再查 Shader 支持。若能看到绘制但没有效果，排查输入绑定、View、Strength、临时结果是否交回和后续覆盖。

本书单独编译了 C# 与引用对应包头文件的 HLSL。D3D11 软件设备用真实全屏三角形处理了 480×270、560×560 两张输入。直通与强度为零的四次读回，RGBA8 逐字节最大差为 0。这项测试覆盖材质和采样链。编辑器批处理启动时没有可用授权，未取得 Unity 相机和渲染功能完整执行的实测结果。给项目交接时，务必把这两类证据分开。

## 练到能交付

### 1　固定卡片

按包内步骤先做无效果截图，再看 3、1、2、0。将 Strength 置零，保持尺寸与曝光

**检查**　能指出是否执行、坐标方向、输入颜色、边缘诊断四张不同证据。截图缩放和显示编码的影响单列

### 2　加玻璃

在测试片前加一块半透明蓝板。查透明绘制和特效的先后，比较实际颜色与不透明副本

**检查**　能说明绑定 _BlitTexture 的来源，并指出当前相机是否真的发生了额外 CopyColor

### 3　改尺寸

将 480×270 改成 960×540 和一个非 16∶9 的尺寸，检查黑边、UV、临时图尺寸和相机裁切

**检查**　区分方片构图变化与采样越界。不同分辨率下能说清像素宽与画面比例两种线宽目标

### 4　独立交付

增加一套购票后渐显再退场的参数控制，让 Overlay 文字保持清楚。加入第二台不需要效果的相机

**检查**　只让指定相机收到参数，不让另一个 Game 相机误入。记录重建、停用与释放。无编辑器时保留明确的待测清单

## 合上书，再做一次

1. Color 输入已声明，为什么处理到的相机颜色有玻璃，而某张不透明颜色副本没有
2. 若将事件挪到透明物前以避开玻璃，站牌文字也恰好使用透明材质，能保证文字继续被压线吗

## 继续核对

- [Unity 2022.3 · 内置相机的 OnRenderImage](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/Camera.OnRenderImage.html)
- [Unity 2022.3 · 自定义渲染管线](https://docs.unity3d.com/2022.3/Documentation/Manual/srp-creating-simple-render-loop.html)
- [Unity URP 14 · ScriptableRendererFeature 接口](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/api/UnityEngine.Rendering.Universal.ScriptableRendererFeature.html)
- [Unity URP 14 · ScriptableRenderPass 接口](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/api/UnityEngine.Rendering.Universal.ScriptableRenderPass.html)
- [Unity Core 14 · Blitter](https://docs.unity3d.com/Packages/com.unity.render-pipelines.core@14.0/api/UnityEngine.Rendering.Blitter.html)
- [Unity URP 14 · 全屏拷贝实践](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/customize/blit-overview.html)
- [Unity Core 14 · RTHandle 生命周期](https://docs.unity3d.com/Packages/com.unity.render-pipelines.core@14.0/manual/rthandle-system-using.html)
- [Unity URP 14 · 全屏图像处理示例](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@14.0/manual/renderer-features/how-to-fullscreen-blit.html)
- [Unity HDRP 14 · 自定义 Pass](https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@14.0/manual/Custom-Pass.html)
- [Unity 2022.3 · Frame Debugger](https://docs.unity3d.com/2022.3/Documentation/Manual/FrameDebugger.html)

---

[个人速查](../../02-个人速查/卷10-高级渲染管线与图形学研究/112-Unity-渲染管线.md)　·　[AI教师](../../03-AI教师/卷10-高级渲染管线与图形学研究/112-Unity-渲染管线.md)　·　[全书目录](../../全书目录.md)
