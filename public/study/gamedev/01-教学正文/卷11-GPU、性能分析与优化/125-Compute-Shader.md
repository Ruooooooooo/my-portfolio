# 125　Compute Shader

卷 11　GPU、性能分析与优化　/　教学正文

**本章问题**　巡灯员要按亮度清点 1,003 盏灯。让每个线程管一盏，为什么总数会偶尔变小？

**交付**　一份双实现的亮度直方图，能在空表、尾组、扎堆三种情况下逐箱对账。

**先修**　120 GPU 硬件原理　·　121 CPU 性能优化　·　124 Shader 性能优化

**检索词**　RWBuffer、线程组、共享内存、同步、原子操作、GPU 数据读写

## 1　先把一件数得清的事交给显卡

夜航时，画师说“把城里最亮那批灯减掉一半”。你把最终画面缩成一张亮度图，灯、月亮、船身反光全混在一起，近处一盏大灯占了几千个像素。她问的是**灯有几盏**，镜头一动不该变。你需要直接读灯的记录。

每盏灯有一个 0 到 1023 的功率码。先只数启用的，把 0～127 记入第 0 箱，128～255 记入第 1 箱，一共八箱。这张按区间数个数的表就叫直方图。功率码是场景数据，本章无须假定它和屏幕亮度成正比。

平时在 CPU 上用一个循环就能数。这里假定灯已由 GPU 上的天气模拟更新，后续也要在 GPU 调整亮度。每帧把整张表读回主机、算完再写回，会让两边互相等。我们试着把循环搬到数据旁边。若灯原本就在 CPU、只在导入时统计一次，保留那个简单的循环很合理。

先拿六张纸写上功率 0、127、128、129、511、1023，划掉 129。预期是 [2,1,0,1,0,0,0,1]。请保留它。即便以后用上几百万线程，也要先过这六张纸。

## 2　把循环变量交给调度器

片元程序要先有三角形覆盖像素。这次连相机都没有。Compute Shader 让主机发出一条 Dispatch 命令，指定有多少组工作。着色器里标明每组有多少个线程，系统给每个线程一个编号。把这个编号当成原本 for 循环的 i 就行。

假设每组 64 个，组从 0 编号。第 2 组的第 5 个槽位负责 2×64+5=133 号记录。沿 X 排成一排时，全局编号由 SV_DispatchThreadID.x 提供。同一个槽位号在各组会重复，用 SV_GroupIndex 取得，适合管理各组自己的小表。

1,003÷64 有 15 整组余 43 盏。只派 15 组会漏掉 960～1002 号。派 16 组有 1,024 个线程，最后 21 个没有记录。用整数算组数就是 (N+63)/64 向下取整。N=0 时仍要清零上一轮结果，跳过计数调度。

先看下图右边末组，再看左边。末组蓝灰槽没有记录，黄槽领到了关灯记录，绿槽才贡献计数。把 N 从 63 拨到 65，观察新组只有谁真正写入。然后把功率改成集中，先猜猜全局写次数哪个变了。

![第 125 章实验初始状态](../../04-实验/帧/125.png)

[打开可调实验](../../04-实验/125.html)　从 63、64、65 走过组边界，再切换集中模式。对照末组空槽和右下两种全局加法的次数。

## 3　给记录规定长相，才知道第 133 盏在哪里

紧密排放四个无符号 32 位整数，顺序为功率、启用位、街区行号、稳定 ID。每条 16 字节。第 133 条从字节 2,128 开始。着色器用 StructuredBuffer<uint4> 读第 i 条，CPU 侧用顺序布局和相同字段类型。布尔值在这里明确存成 0 或 1 的 uint，免得两端对大小的约定不同。

输出的每箱只存一个 uint，步长 4 字节。RWStructuredBuffer 表示可以读写结构化记录。若在 Direct3D 使用 RWBuffer<uint>，那是由视图声明元素格式的有类型缓冲，需匹配 R32_UINT 等格式。两者可以承载相同数值，创建和绑定方式得分别配对。后面间接绘制就会用上后者。

读完记录，先检查启用位。对非负整数按 128 分箱就是向右移 7 位，127 仍归 0，128 刚好归 1。示范核把超过上限的脏值夹进尾箱以保护地址，生产工具另设数据报警，免得极端值把尾箱悄悄污染。

## 4　单人看起来正确的加一，在并发下会丢票

把第 0 箱写成 12，让两位同学各加 1。甲读到 12，乙也读到 12，甲写回 13，乙也写回 13。两人都做完，纸上却少了一票。加一实际拆成读取、计算、写回，几步之间容得下别人。

InterlockedAdd 把对**同一地址**的这次加法作为原子操作。顺序可以是甲先也可以乙先，两个结果必定累加，前提是别的写入也遵守协议，且没有溢出。它没有顺便把旁边七个箱也锁住，更不能保证全体线程已数完。

先写 CountDirect，越界线程直接退出，其他线程只要亮灯就去全局表加一。清零放在前一条单独的 Dispatch 中。若让第 0 组一边清零，其他组一边计数，你无法指定第 0 组一定先来，正确的加法也会被迟到的清零覆盖。

## 5　八个窗口前排了八百个人

同一箱上大量竞争时，换一种分工。每组先在自己的八个小箱上数，结束后每个非空箱由一个代表把总数交上去。小箱放在 groupshared 内存，组内都看得见，别组摸不到。这就多出两次必须等人的地方。

1. 槽位 0～7 各清一个小箱。64 个线程到齐，所有人才能往里加，否则有人会把刚加的数清零。
2. 有记录且启用的线程才加。小箱也会冲突，仍要原子加。再等所有人到齐，代表才能读出最终值。
3. 前八个槽位各领一个箱，非零才合并。别组也会来交账，全局加法仍要原子化。

这里的 GroupMemoryBarrierWithGroupSync 确保组内共享内存的相关访问完成并让同组线程会合。尾组里那 21 个没有记录的线程也必须走过两道屏障。把直接版的提前 return 抄过来会让屏障出现在分歧路径，行为未定义。不要靠在某张卡上碰巧能跑来证明安全。

~~~hlsl
// One uint4 (16 bytes) per light: power in [0,1023], enabled, row, ID.
#pragma kernel ClearBins
#pragma kernel CountDirect
#pragma kernel CountTiled
StructuredBuffer<uint4> _Lamps : register(t0);
RWStructuredBuffer<uint> _Bins : register(u0);
uint _Count;
groupshared uint localBins[8];

[numthreads(8,1,1)]
void ClearBins(uint3 id : SV_DispatchThreadID)
{
    if(id.x<8)_Bins[id.x]=0;
}

[numthreads(64,1,1)]
void CountDirect(uint3 id : SV_DispatchThreadID)
{
    if(id.x>=_Count)return;
    uint4 item=_Lamps[id.x];
    if(item.y!=0) InterlockedAdd(_Bins[min(item.x>>7,7u)],1u);
}

[numthreads(64,1,1)]
void CountTiled(uint3 id : SV_DispatchThreadID,uint slot : SV_GroupIndex)
{
    if(slot<8)localBins[slot]=0;
    GroupMemoryBarrierWithGroupSync();
    if(id.x<_Count)
    {
        uint4 item=_Lamps[id.x];
        if(item.y!=0)InterlockedAdd(localBins[min(item.x>>7,7u)],1u);
    }
    GroupMemoryBarrierWithGroupSync();
    if(slot<8)
    {
        uint value=localBins[slot];
        if(value>0)InterlockedAdd(_Bins[slot],value);
    }
}
~~~

看代码时拿手指遮住 CountTiled 的后半截。若把第二次等待删掉，槽位 0 可能已读完第 0 箱，槽位 63 还没有把票投进去。即使每次加法都用了原子操作，代表交出去的总数也会错。

## 6　用两套互相独立的算法交账

下载 [Unity 练习包](../../05-资源/性能/125-Unity.zip)。在独立练习工程导入 Assets，给空物体挂 LampHistogram，把 125-Count.compute 拖给 Program。先保留 Count=1003，运行一次。组件从核读取组尺寸，在每个核分别绑定缓冲，按清零、计数、回读的顺序做两轮，和 CPU 逐箱比较。可直接读 [组件完整源码](../../05-资源/Unity/125/LampHistogram.cs)。

没有编辑器也能在 64 位 Windows 解压 [D3D11 软件设备复核包](../../05-资源/性能/125-Replay.zip)，准备 Python 3.10+ 和 Pillow，运行 python run.py。它在新目录编译同一份 HLSL，预先把输出填成全 1 位，检查清零，再对两套实现断言。以下是软件设备回读和按输入推算的计数，后者没有用硬件计数器。

|N 与分布|八箱回读|合计|直接 / 分组的全局原子加次数|
|---|---|---|---|
|0|0 0 0 0 0 0 0 0|0|0 / 0|
|65，分散|9 8 7 6 6 5 6 5|52|52 / 9|
|1003，分散|102 102 103 99 100 98 100 98|802|802 / 128|
|1003，集中|0 0 0 0 0 0 0 802|802|802 / 16|

输入规则是 i 从 0 开始，每逢 5 的倍数关灯。功率取 (37i+⌊i/7⌋) 除以 1024 的余数，集中模式全改成 1000。0～1002 中共有 201 个 5 的倍数，所以 802 可以脱离程序手算。每组最多报八次，集中模式每个非空组只报一次。

## 7　把一次验证改成生产功能

验证程序的 GetData 会等结果。拿它包在秒表里，同时测到的还有回读与等待。实际画面可让下一段 GPU 计算直接读八箱。如果控制台每秒显示一次，改成降频的异步请求。请求发出时附帧号和场景版本，回调先查错误和版本，及时复制八个数。读完之前保留对应缓冲，切场景时停止新请求，等未完成请求结清再释放。还要给请求积压设上限，宁可跳过一期显示。

分组版减少了全局竞争，同时增加了共享内存操作、等待和局部清零。只有两盏灯时，直接版可能更省。交付时固定输入与画质，在目标机只测对应 GPU 区间，分散与集中分别采样。没测过的格子保留“未测”。本例软件执行能确认计数，无法代表手机功耗。

最后给画师一个完整答复。分散样本中最高一档有 98 盏，要保留一半就是 49 盏。直方图能告诉她有多少，**还没有告诉她是哪 49 个 ID**。若每次抢到名额的灯都不同，夜景会闪。下一步要让每盏灯知道自己在名单里排第几。

## 练到能交付

### 1　先造裁判

用六张纸例子覆盖分箱两侧，给功率 129 的记录写关灯。把程序生成循环替换为手填数组，保留独立预期。

**检查**　两个核均得到 2、1、0、1、0、0、0、1，能定位 128 的归属。

### 2　越过组界

让组件依次处理 63、64、65、0 四个 N。每轮改变后从组件菜单再执行一次，记录末组人数与回读。

**检查**　总数 50、51、52、0。0 这一轮没有遗留旧票。

### 3　做一次工程判断

比较 1,003 盏灯的两种分布。统计组内加法和全局加法，另开一列填写目标机 GPU 区间，缺设备时明示。

**检查**　能解释 802、128、16 三个数分别数什么，不拿比例当作提速倍数。

### 4　把箱数改成十六

每箱宽改为 64，更新核、清零线程、上下限、代表人数、缓冲和参考。将相邻两箱加起来复核旧表。

**检查**　16 个新计数两两合并与原八箱逐一相等，开关集中模式仍正确。

## 合上书，再做一次

1. 每组 32 线程，N=97，全部启用且功率相同。求组数、空槽数、两种全局加法次数。
2. 让每个线程原子地把自己的箱加一，紧接着由组 0 读取八箱求总和。为何有时不足？请写出修复。

## 继续核对

- [Microsoft · SV_DispatchThreadID](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/sv-dispatchthreadid)
- [Microsoft · InterlockedAdd](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/interlockedadd)
- [Microsoft · 线程组共享内存屏障与同步](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/groupmemorybarrierwithgroupsync)
- [Microsoft · 设备内存屏障与组同步](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/devicememorybarrierwithgroupsync)
- [Microsoft · RWStructuredBuffer](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/sm5-object-rwstructuredbuffer)
- [Unity 2022.3 · 计算着色器](https://docs.unity3d.com/2022.3/Documentation/Manual/class-ComputeShader.html)
- [Unity 2022.3 · 结构化缓冲](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/GraphicsBuffer.Target.Structured.html)
- [Unity 2022.3 · 取得线程组大小](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/ComputeShader.GetKernelThreadGroupSizes.html)
- [Unity · 请求异步回读](https://docs.unity3d.com/2022.3/Documentation/ScriptReference/Rendering.AsyncGPUReadback.Request.html)
- [Microsoft · D3D11 计算调度](https://learn.microsoft.com/en-us/windows/win32/api/d3d11/nf-d3d11-id3d11devicecontext-dispatch)

---

[个人速查](../../02-个人速查/卷11-GPU、性能分析与优化/125-Compute-Shader.md)　·　[AI教师](../../03-AI教师/卷11-GPU、性能分析与优化/125-Compute-Shader.md)　·　[全书目录](../../全书目录.md)
