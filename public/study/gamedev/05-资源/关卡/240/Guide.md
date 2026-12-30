# 三印药船 · 还原关卡

## 试玩
打开三印药船.html。想保留盲走，先别开地图和设计台。存档可再读回，导出复盘为日志，不是存档。选设计台中的“先收鼓”“回来补”“不坐船”会替换当前记录，先保存自己的版本。拖动滑块，按手动操作便从那一步分叉。

Main.json、Rescue.json、Outside.json 三个存档保存到通关。Half.json 在顺流到岸后。Board.json 存机关图而非玩家档，可交给第 238 章《换潮》的读入功能。Pilgrim.mp4 是 56 秒 24 帧无声路线图解。每个按键统一给 30 帧，演出另给 48 帧，镜头速度为讲解而改，并非实测通关时间。

## 复核
~~~sh
node Check.cjs
node Clearance.cjs
node Costs.cjs
node Make.cjs Design
~~~

Check 对每种逻辑局面测试方向、W 和 E、提示与后续解，并比较三条记录每个前缀的续走结果。进入交件终态后不再旋转，按一个终态代表处理。四种场景都抽查沿街宽度和三个高度，另查腰高、眼高与桥心短向下线。Audit.json 里 samples 是九根偏移线中撞到东西的根数。脚下短线只到 −0.125 m，不把潮面算作桥。顺流为特殊位移，不要求连续干桥。逆行还得独立按图判断。

Clearance 抽出 F 南轮的三角形，用反向平移采样位置重现旧版轮圈。它报告固定高度下沿 X 每厘米首次接触的位置，不是通行证书。Costs 从朝向、位置、水位、持印组成的状态图比较三种目标。Make 输出四份 Blender 所需 JSON。网页与 Rules.cjs 用同一份原始规则内嵌，单独编辑 Rules.cjs 不会改动已封装的网页。

## 拆景

解压后直接用 Blender 打开 Scene 内的四份文件，Block 为白盒，Dress 为街市，Low 和 High 分别对应低水和高水。物件按基础、建筑、街段、任务点、细节、摊位和地景分组。View_F 等为站位相机，All 为鸟瞰，Anchor_F 保留任务属性。若要重建，请在空目标目录下逐个执行。

~~~sh
blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Build.py -- Design/BlockLow.json NewScene
blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Build.py -- Design/BlockHigh.json NewScene
blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Build.py -- Design/DressLow.json NewScene
blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P Build.py -- Design/DressHigh.json NewScene
~~~

按 Blender 5.0.1 编排。调用系统中实际安装的 blender 可执行文件。重建会覆盖对应目标，保留自己的修改前换目录。Blender 文件是独立布景快照，不含浏览器的镜面着色程序和关卡逻辑。修改一份不会传到另三份。
