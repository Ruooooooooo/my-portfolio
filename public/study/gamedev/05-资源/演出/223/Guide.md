# 渡灯　/　223　跟帧
双击跟帧.html，按「跨过交接」。默认按源分镜算实时姿态。读 Rehearsal.json 可换编辑版本，读 Show.bytes 可播放烘焙的矩阵与相机，网页沿用同一版内置几何。Show.bytes 和本包的 Unity 与 Blender 读取器还包含网格数据。所有演示均为本地教学原型。

## 可复验
- node Test.cjs。与实时姿态对 17,280 个投影样本，检查 1,500 种递进间距。
- node Bake.cjs Rehearsal.json MyShow.bytes。输出文件必须使用新的名称，支持上一章画镜台导出的同格式改稿。自定义比对用 node Test.cjs MyShow.bytes Rehearsal.json。改稿若改了文件名，两个命令中都用你的新名。
- 在支持 C# 9 的控制台编译器里单独编译 Verify/223-Reel.cs。无参验证六个提示，传 Show.bytes 还能核对格式与帧数据。不要和 Assets 内的 Reel.cs 一起编，因为这里已含同一套解析器。
- Stage.blend 已烘焙 28 件网格、13 个镜头标记、镜头与灯、关节动画。打开即可拖动。时间比书中编号大一。Workbench 布局视图展示材质色与体块，光影和水面效果与浏览器不同。
- 在 Blender 5.0 独立后台重新生成可用 blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Build.py -- Show.bytes MyStage.blend。Check.py 固定验证随附的 Stage.blend 和 Samples.json，执行 blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Check.py --。额外加 --pictures 会写四张同名布局图，建议用副本。

## Unity 示例
1. 用独立练习工程，Unity 2022.3，URP 14，Timeline 1.7。只复制 Assets 目录里的 Ferry223Source 文件夹到项目的 Assets 下。把根目录的 Show.bytes 也复制进去。无需把校验控制台、网页和其他文件一起导入。
2. 在 Project 选中 Show.bytes，运行 Tools / Ferry 223 / Create shot from selected bytes。脚本在新文件夹中生成一个时间轴、网格、材质和 Ferry.unity。只打开这份新场景，使用 16∶9 游戏视图。确保没有第二台相机渲染到同一目标。
3. 选场景根 Ferry223，看 PlayableDirector 的 Take 和绑定到同物件 FerryStage 的自定义轨。运行时用 Pause、F1151、Resume 测试。手动时钟在执行视觉取样后处理跨帧提示。New take 清除本轮事件集合。
4. 剪辑片段上的 cameraOffset 和 fovDelta 是对烘焙镜头的独立修正。每次只改一项再重新播放。移动片段边界只会移动修正，不会重排已烘焙的表演。换摄影机或改切点，在上一章改 JSON，再重新烘焙并生成一份新场景。不要沿用旧网格名称或顺序不同的文件。
5. 相机仅由自定义轨写入，未绑定 Cinemachine。练习 Cinemachine 和 Sequencer 时请另用副本，按书中手动重建。没有随包分发 Unity 引擎、Cinemachine 包或 UE 工程。

实测范围为浏览器、Node 数据对照、C# 读取器、Blender 5.0.1 生成重开、Unity 2022.3.62f3c1 引用下分程序集 C# 编译、URP 14 头文件对应的 DX11 顶点和片元编译。Unity 编辑器播放、Cinemachine 现场接线、UE 实装须另验。
