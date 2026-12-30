# 借月门　第一间

## 最短验收次序
网页《镜桥》点 A、B、等一拍、留存、再等一拍。第 4 拍首开。转暗仍开。读回还在第 3 拍、亮 2、门关。再等才开。封闭诊断室只限网页或加载该数据的通用规则。

## JS 与 C# 复算
- 在本目录运行 node Check.cjs，与四种镜向的手表对照。node CheckWasm.cjs 再比纯 C++ 核。
- 单独建一个 C# 控制台，把 232-Lunar.cs 作为唯一源码。它已经包含 Moon.cs，不要一并编入两份。支持 C# 9。无参运行自检。传一个不存在的输出文件名时，另写 177147 条二进制记录，每条 7 字节，依次为镜向、收光掩码、亮拍、门、刚开、步数、循环数。
- 在目录里运行 node Check.cjs 输出文件名 按同一顺序比对。
- 记录串从最低位起按三进制取 a、b、点，共 9 步，考虑所有 19683 个端点。没有覆盖所有可能布局。

## Unity 练习
1. 用 Unity 2022.3、URP 14 的空场景副本。只放入 Assets 内两份源文件。若另用 JSON，将 Spring.json 当作文本资源，拖入 roomJson。为空时使用内置第一间。配置须先通过数据检查，不能只靠引擎反序列化判定原文合法。
2. 为避免多机位叠加，使用没有其他启用相机的练习场景。建空物体，挂 MoonStage。可将 URP Unlit 材质拖进 paint，确保构建时包含该着色器。头部镜名依次与配置中镜数组相同。用足够宽的 Game 视图，建议 1280×720。
3. 进入播放。面板按钮会转镜。按 Wait、Save、Read、Reset。Save 在这个组件中只留内存。场景对象没有碰撞控制，物理转角、实体进门与落盘另做。相机从上看，格子 y 变大时世界 Z 减小。
4. 若要从 UI 接入，用一个 MonoBehaviour 持有 Round。游戏命令在事件回调处受理。显示读取 Mask、Light.Paths 与 Open。将保存的 Note 序列化时先标明房间版本。先创建新局重演，再换事件订阅。收到 Change 不要再次 Step。
5. 修改房间后替换整份配置并重建 Compass。不要在已有一局内部修改数组。变化通知在状态更新后发出，处理函数抛错不会撤销刚才已经执行的拍。

## Unreal 蓝图桥接
1. 只把 Unreal 目录的 LunarRulesLibrary.h、LunarRulesLibrary.cpp、MoonKernel232.h 放进同一个 C++ 游戏模块，依赖 Core、CoreUObject、Engine。不要复制另一个目录里的 Probe.cpp。编译模块使 UHT 生成反射信息。跨模块引用需要项目自己的导出宏。例子只支持第一间。
2. 建 BP_Moon，变量 State 用 Lunar Turn 232 结构，默认 Faces 3、Streak 0、Open 假。BeginPlay 取 Preview Moon 232 的结果写回 State，再调用自定义 Refresh。不要在 Tick 推拍。
3. 做三个按钮 A、B、Wait，将一次点击送往同一个自定义事件 Send(int Action)，值分别为 0、1、2。按执行线连接 Send → Step Moon 232 → Branch(Return Value) → True 时 Set State(Next) → Refresh → Branch(State.JustOpened)。最后一个 True 才触发首开演出。False 时保持旧状态。演出可通过事件分发器通知门与 UI。
4. Refresh 拆结构。Faces 的第 0、1 位分别指 A、B 的倾向。Turns 是本次折线各点的格坐标。For Loop 从 0 到 Length−2，取相邻两点，用同一基底转世界坐标，例如每格 100、东沿 X、南沿 Y，Z 固定 50。用调试线先核对两次转折。出界的调试线止在末格中心，与网页画到格边的位置略有差异。
5. 只用蓝图也可替代 Step。第一间恰好是四种状态。Action 0 对 Faces 异或 1，Action 1 异或 2，2 原样，其他拒绝。新 Faces 等于 0 代表受光。Select Int 在受光时取 Min(3, Streak+1)，否则 0。先用旧 Open 求本次刚开，再写新的 Open。使用 Switch on Int 按四个镜向画线，记得这是只适合这一间的快速样机。
6. 给 State 设观察点，在第四拍暂停，预期 Faces 0、Lit 真、Streak 3、Open 真、JustOpened 真。再等一拍，只有 JustOpened 应归假。恢复不能重发已发生的表现。保存的镜向及进度需另由工程绑定到存档。

## 验证边界
随书网页已做离线互动测试，C# 控制台与 JS 对照，Unity 独立脚本编译，C++17 纯规则核经 clang++ 编译到 WebAssembly 核对。没有本机 Unity 编辑器播放或 Unreal 引擎编译运行记录。蓝图桥源码和接线步骤属于移植练习，未提供 .uasset。
