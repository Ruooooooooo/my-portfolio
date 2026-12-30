# A04　HLSL与Shader常用函数手册

在码头铺一根带刻度的木尺。右边每米的刻度都能重复，往左穿过世界原点，刻度突然糊在了一起。查了半天，原图、分辨率和采样器都没换。真正变的是取到的坐标。

先搜「负数」，查 frac 和 fmod。也可以直接打开[四块底色的采样台](../../05-资源/函数/一枚像素.html)，把手放在一个小数上，看看换了它会影响哪几块颜色。

[带源程序的算例包](../../05-资源/函数/A04-Pixel.zip)　·　[直接读 HLSL](../../05-资源/函数/A04/Probe.hlsl)　·　[本机逐题记录](../../05-资源/函数/A04/Baseline.json)

下表每一行只观察一个量。中栏给手算目标，近似值最多保留七位小数。有向量返回时用分量、长度或点积读取。x、a、b、k 从常量缓冲传入，固定为 −1.375、0.625、0.25、3。受限于位数，表里显示相同的两个数，底层也可能有微小差别。

## 负数坐标上的刻度

同一条纹进到负坐标后偏了半个周期，先分清「向下取整」和「向零截断」。这里 x = −1.375，a = 0.625，b = 0.25。

[图解 · 看坐标如何变成轮廓](../../04-实验/042.html)　·　[第 042 章](../../开始阅读.html#042)

|表达式或输出|应得|用在哪里，何时出错|
|---|---|---|
|`abs(x)`|1.375|距零点的大小。做镜像缝前先把中心移到零。|
|`sign(x)`|-1|保留方向。负数给 −1，正数给 1，零单独给 0。|
|`sign(a - a)`|0|把它当左右两种朝向时，接缝本身会出现第三种结果。|
|`floor(x)`|-2|向负无穷。用来找正在穿过的格子编号。|
|`ceil(x)`|-1|向正无穷。向上补齐线程组时要先做浮点除法或用整数公式。|
|`trunc(x)`|-1|去掉小数，朝零靠。用它当格号时零附近的格子会变宽。|
|`(int)x`|-1|这里有限且在表示范围内，转换成有符号整数也向零截断。|
|`round(x)`|-1|取最近整数。放到中点上再试，别用 floor(x+0.5) 推断所有情况。|
|`round(k - 0.5)`|2|2.5 平局选偶数 2。对齐像素中心前先决定平局归哪边。|
|`round(k + 0.5)`|4|3.5 同样选偶数，这回向上。|
|`frac(x)`|0.625|用 x 减 floor(x)，负坐标仍落在 0 到 1 之间，不含 1。|
|`fmod(x, 1.0)`|-0.375|余数随被除数保留符号。不能直接拿来代替负坐标的 frac。|
|`modf(x, whole)`|-0.375|返回有符号小数部分，整数部分写入第二个参数。|
|`whole`|-1|上一行的输出参数。仪表里先执行 modf，再读这里。|
|`frac(x / 0.5) * 0.5`|0.125|按正周期 0.5 循环。把世界坐标移入半米宽的局部单元。|
|`k / 2.0`|1.5|k 来自浮点常量缓冲，这里保留小数。|
|`(int)k / 2`|1|整数除完才转浮点，小数不会回来。编译警告 X3556 提醒检查这类除法的代价。|

## 遮罩、边缘和颜色

a 与 b 相差 0.375。把起点标成暗、终点标成亮，先问阈值上那一个样本属于哪边。

[图解 · 调一条输入输出曲线](../../04-实验/009.html)　·　[第 009 章](../../开始阅读.html#009)

|表达式或输出|应得|用在哪里，何时出错|
|---|---|---|
|`min(a, b)`|0.25|取较小者。合并两个负内正外的距离场时常用作并集。|
|`max(a, b)`|0.625|取较大者。相同符号约定下可取距离场交集。|
|`clamp(x, -0.5, a)`|-0.5|把输入限制在给定上下界内，先保证上下界有序。|
|`saturate(x)`|0|限制在 0 到 1。若拿它处理有正有负的法线，负半边就丢了。|
|`saturate(a + a)`|1|两个遮罩可以相加再截顶。HDR 辐亮度不应在此提前截顶。|
|`step(a, b)`|0|第一个参数是边界，第二个是要测的值。0.25 未到 0.625。|
|`step(a, a)`|1|恰好相等时进亮侧。反过来的 1−step 会把边界留在另一侧。|
|`smoothstep(0, 1, b)`|0.15625|先得 t=0.25，再算 t²(3−2t)。边缘两端斜率会归零。|
|`smoothstep(b, a, 0.4375)`|0.5|正好位于两边界中点。区间宽度为零要另外处理。|
|`1 - smoothstep(0, 1, b)`|0.84375|做反向过渡可用一减结果，仍然保持两个边界升序。|
|`lerp(a, b, 0.5)`|0.4375|沿 a 到 b 走一半。混光前确认数值在同一线性域。|
|`lerp(a, b, 2.0)`|-0.125|权重为 2 是外推。想停在 b 要自己限制权重。|
|`mad(k, b, a)`|1.375|乘后加。使用 mad 不能据此保证跨设备只舍入一次。|
|`rcp(k)`|0.3333333|取倒数。分母可能接近零时先定义无效分支。|
|`clip(-b)`|-777|负输入丢弃，读回的是原清屏红通道 −777。clip 自己没有返回值。|
|`clip(a - a)`|1|恰好为零仍保留。这一格约定幸存就写 1。|
|`clip(float2(a,x))`|-777|向量里有一个负分量也会丢弃。|

## 角度、衰减与曲线

k = 3。先写单位。手里是度数，还是已经是一圈中的比例？光强每多一档翻倍，距离每多一米按比例衰减，两个指数也别混用。

[图解 · 把角度换成平面方向](../../04-实验/010.html)　·　[第 010 章](../../开始阅读.html#010)

|表达式或输出|应得|用在哪里，何时出错|
|---|---|---|
|`radians(60.0 * k)`|3.1415927|度转弧度。180° 转成 π。|
|`degrees(PI * b)`|45|弧度转度。编辑器用度显示时在接口处转一次。|
|`sin(PI * b)`|0.7071068|输入是弧度。若 a 表示完整周期的比例，用 2πa。|
|`cos(PI * b)`|0.7071068|绕单位圆，x 分量常用余弦。|
|`tan(PI * b)`|1|45° 的正切为 1。接近直角时斜率急变。|
|`asin(b * 2)`|0.5235988|反正弦取主值。数值误差可能使原本合法的输入略超 ±1。 本次读回 0.5236450。|
|`acos(b * 2)`|1.0471976|夹角常用它。只判断是否在锥内时可对比余弦。 本次读回 1.0471513。|
|`atan(-1.0)`|-0.7853982|单参数只知道比值，不能区分相对的两个象限。|
|`atan2(1.0, -1.0)`|2.3561945|先 y 后 x，返回第二象限的 135° 弧度值。原点要另作约定。|
|`sinPart`|0.7071068|sincos(πb, sinPart, cosPart) 通过输出参数同时给出正余弦。|
|`cosPart`|0.7071068|与上一行使用同一次 sincos 调用。实际指令看编译目标。|
|`pow(b, k)`|0.015625|底数从缓冲读，X3571 提醒它可能为负。本题固定为 0.25。若只要平方可直接相乘。|
|`sqrt(b)`|0.5|开平方。极小负值若只是舍入误差可先限到零。|
|`rsqrt(b)`|2|平方根倒数。归一化时要处理零长情况。|
|`exp(-b)`|0.7788008|自然指数衰减。光学厚度 0.25 对应这份直达比例。|
|`exp2(k)`|8|以 2 为底。曝光补偿增加 3 档时线性值乘 8。|
|`log(exp(b))`|0.25|自然对数与自然指数在这里相消。前者要求正输入。|
|`log2(b)`|-2|线性亮度降到四分之一，相当于 −2 档。|
|`log10(1000.0)`|3|十进制量级。显示仪表前要给零和负输入规定行为。|
|`sinh(b)`|0.2526123|双曲正弦。与有固定周期的 sin 不同，在正侧不断增大。|
|`cosh(b)`|1.0314131|双曲余弦。可用于悬链线，输入太大会溢出。|
|`tanh(b)`|0.2449187|双曲正切。常用来平滑压缩带符号数，不能原样保住亮部比例。|

## 方向、光路和矩阵

v = (3,4,0)，n = (0,1,0)，i = (0.6,−0.8,0) 指向表面，M 两行分别为 (1,2)、(3,4)。点号接 x 或 y 只读对应分量。

[图解 · 区分长度与夹角](../../04-实验/011.html)　·　[第 011 章](../../开始阅读.html#011)

|表达式或输出|应得|用在哪里，何时出错|
|---|---|---|
|`length(v)`|5|三维长度。算半径以内可改成平方距离比较。|
|`dot(v, v)`|25|长度平方。没有开方，不是长度本身。|
|`dot(v, n)`|4|n 已单位化，结果是 v 沿 n 的带符号长度。|
|`dot(normalize(v), n)`|0.8|两边都归一，结果才是夹角余弦。|
|`normalize(v).x`|0.6|读出单位向量第一项。零向量要先决定回退朝向。|
|`distance(v, n)`|4.2426407|按两个点来读，差是 (3,3,0)。|
|`cross(v, n).z`|3|叉积垂直于输入。这里给出的 z 也是 xy 平面两向量的带符号面积。|
|`cross(n, v).z`|-3|调换边的次序，朝向反转。|
|`reflect(i, n).y`|0.8|i 沿光线走向表面。镜面反射后向上，水平分量仍为 0.6。|
|`refract(i, n, 2.0 / 3.0).x`|0.4|折射率比为入射侧除以透射侧。这里横向分量乘 2/3。|
|`refract(i, n, 2.0 / 3.0).y`|-0.9165151|仍穿向下方，方向长度接近 1。|
|`length(refract(i,n,2.0))`|0|这次超过临界条件，HLSL 给零向量。再归一会出错。|
|`faceforward(n, i, n).y`|1|参照法线与入射方向点积为负，保留第一个参数。|
|`faceforward(n, -i, n).y`|-1|改变入射方向，翻转法线。切线情形要说清零点约定。|
|`determinant(M)`|-2|1×4−2×3。二维面积放大两倍，朝向也翻转。|
|`transpose(M)[0][1]`|3|转置后第 0 行第 1 列来自原第 1 行第 0 列。|
|`mul(M, v.xy).x`|11|按列向量乘，得 1×3+2×4。|
|`mul(v.xy, M).x`|15|按行向量乘，得 3×1+4×3。行列角色和缓冲存储约定要分开。|
|`(M * M)[0][1]`|4|这里星号是同位置相乘，第 0 行第 1 列为 2×2。|
|`mul(M, M)[0][1]`|10|矩阵乘积对应 1×2+2×4。|

## 布尔、位和精度

u=44，二进制低八位为 00101100。先用纸写下哪些位为 1。c=(a,b,−1,0) 用来检查分量和条件。

[图解 · 检查数据进了哪条通道](../../04-实验/040.html)　·　[第 040 章](../../开始阅读.html#040)

|表达式或输出|应得|用在哪里，何时出错|
|---|---|---|
|`any(c.xy < 0.0)`|0|前两项都非负。表里把假写成 0，真写成 1。|
|`any(c < 0.0)`|1|至少一个分量为负。常用于检测是否越界。|
|`all(c.xy > 0.0)`|1|两项都为正。把向量条件归并成单个布尔值。|
|`all(c > 0.0)`|0|只要有一项不满足就为假。|
|`c.yx.x`|0.25|重排后再取第一项，实际读的是原 y。|
|`c.rrrr.w`|0.625|颜色和坐标两套分量可以分步使用，同一段重排不要混用。|
|`isfinite(a)`|1|有限数。只抽查一个分量不能保证整个向量都有效。|
|`isnan(a)`|0|测试是否为非数。注意编译优化可能假定输入有限。|
|`isinf(a)`|0|测试是否为正负无穷。用这里的普通输入作对照。|
|`asuint(1.0f) >> 23u`|127|按位看 float 的表示，高九位含符号及指数字段。这里正好读出偏置指数 127。|
|`(uint)a`|0|按数值转成非负整数。和按位重读是两条路。|
|`asfloat(0x3f000000u)`|0.5|将给定位模式当作浮点解释。纹理转换与过滤可能改掉原始位。|
|`asint(0xffffffffu)`|-1|同一串位以有符号整数解释。|
|`countbits(u)`|3|44 有三个置位。统计启用多少种标记时有用。|
|`firstbitlow(u)`|2|从最低位开始的索引，从 0 数起。零输入没有首个位。|
|`firstbithigh(u)`|5|无符号数最高置位在第 5 位。传有符号负数时规则不同。|
|`reversebits(u) >> 24u`|52|逆转 32 位再取高八位，00101100 变成 00110100。|
|`(u >> 2u) & 3u`|3|取第 2 和第 3 位组成的低两位值。|
|`u ^ 8u`|36|异或翻转第 3 位。这里 44 失去 8。|
|`f32tof16(a)`|14592|返回低 16 位中的半精度编码。此处是 0x3900，别把数值大小当成亮度。|
|`f16tof32(f32tof16(a))`|0.625|0.625 可以精确往返，不意味着任意小数也行。|
|`f16tof32(f32tof16(1024.25))`|1024|在 1024 附近，半精度间距已超过 0.25。远处顶点会跳。|

## 屏幕导数和纹理

屏幕坐标 p 的 x 向右、y 向下。f = 2p.x − 3p.y。T 的第 0 层红通道按行是 (0,0.25)、(0.5,0.75)，第 1 层仅 0.375。S 为线性过滤、夹到边缘。uv = (0.375,0.625)。

[图解 · 看一个像素覆盖了多少纹素](../../04-实验/043.html)　·　[第 043 章](../../开始阅读.html#043)

|表达式或输出|应得|用在哪里，何时出错|
|---|---|---|
|`ddx(f)`|2|右一像素增 2。测试使用仿射值，不涉及曲面或边界分歧。|
|`ddy(f)`|-3|下一像素减 3。若翻转画面坐标，符号会变。|
|`fwidth(f)`|5|两个导数绝对值之和，不是开根号的欧氏长度。|
|`ddx_fine(f)`|2|更细粒度的横向导数，这条平面斜坡上各处相同。|
|`ddy_coarse(f)`|-3|较粗粒度的纵向导数。非线性信号上未必与 fine 相等。|
|`length(float2(ddx(f),ddy(f)))`|3.6055513|根号 13。与 fwidth 的 5 对照看斜线的过渡宽度。|
|`texWidth`|2|T.GetDimensions 的输出宽度，单位是纹素。|
|`texHeight`|2|第 0 层高度。查图集时要看整张图的大小。|
|`mipCount`|2|这里用带 mip 层号和层数输出的重载。|
|`T.Load(int3(1,0,0)).r`|0.25|按整数位置直接读右上纹素。第三项是 mip 层号。|
|`T.Load(int3(0,0,1)).r`|0.375|直接读唯一的低分辨率纹素。Load 本身没有寻址采样器。|
|`T.Sample(S,uv).r`|0.4375|常量 UV 的梯度为零，取最细层，仍进行层内双线性插值。|
|`T.SampleLevel(S,uv,0).r`|0.4375|指定第 0 层。这里与上一行相同，但选层来源不同。|
|`T.SampleLevel(S,uv,1).r`|0.375|Level 指定 1，无论屏幕上占多大都读这一层。|
|`T.SampleLevel(S,uv,0.5).r`|0.40625|采样器允许层间线性插值，因此取两层结果的均值。|
|`T.SampleLevel(S,float2(-1,2),0).r`|0.5|夹紧后读左下角。换 Repeat 会得到别的采样位置。|
|`T.SampleGrad(S,uv,float2(1,0),float2(0,1)).r`|0.375|每像素跨整幅两纹素，显式梯度让它选到 1×1。|
|`T.SampleGrad(S,uv,float2(0.5,0),float2(0,0.5)).r`|0.4375|每像素跨一个纹素，选细层。|
|`T.SampleBias(S,p.xy * 0.5,1.0).r`|0.375|基础梯度对应第 0 层，再加 1 层偏移。这里粗层只有一个值。|
|`dot(T.GatherRed(S,uv),float4(1,1,1,1))`|1.5|拿到参与过滤的四个 R 后求和。没有按到纹素中心的距离加权。|
|`T.GatherGreen(S,uv).x`|1|本测试里读到的第一个 G 为 1。不要拿这个分量当作最终过滤值。|
|`T.CalculateLevelOfDetail(S,p.xy).x`|1|每像素跨 2 个纹素，理想层号 log₂2=1。硬件求层可有近似。|
|`T.CalculateLevelOfDetailUnclamped(S,p.xy * 0.25).x`|-1|每像素跨半个纹素，未夹紧层号为 −1。实际可读层从 0 起。|

## 木尺穿过零点以后

用一个重复单元代表一米，那么世界位置 1.625 应落到第 1 格里的 62.5%。现在往左走三米。图案没变，把原读数减 3 得到 −1.375，它应落在第 −2 格的 62.5%。你现在有了一个不依赖着色器实现的验收条件。

算术上，两种拆法都能把原数拼回去。−2 加 0.625 等于 −1.375，−1 加 −0.375 也等于 −1.375。为什么第一种才适合这个纹理坐标？因为这把尺子把每格的左端定义为 0，右端即将碰到 1。第二种算法会把负坐标送到供样范围外，碰巧又是 Clamp，就全吸到左边界了。改成 Repeat 可能掩盖这个错误，不能据此认定函数一样。

~~~hlsl
// A one-metre repeat with a positive length in world units.
float u = worldX / period;
float cell = floor(u);
float local = frac(u);
~~~

此处约定 period 严格大于零。现在还有一个更难察觉的问题。相邻两像素分别读到 1.99 和 2.01，真正跨了 0.02 个周期。先 frac 再让硬件算差，0.99 到 0.01 的差却是 −0.98。梯度被放大 49 倍，采样会误以为当前一个像素要盖住更大范围，切到很粗的 mip。

若整张纹理都能平铺，优先用连续的 u 交给 Repeat 采样器。若需要取局部图集的一块，先对连续坐标求导，再把导数按图块尺寸缩放。这是像素阶段写法。给图块留足过滤边缘并分别生成合适的 mip，才能避免颜色串到相邻图块。

~~~hlsl
float4 ReadTile(Texture2D<float4> tex, SamplerState smp,
                float2 continuousUV, float2 tileMin, float2 tileSize)
{
    float2 dx = ddx(continuousUV) * tileSize;
    float2 dy = ddy(continuousUV) * tileSize;
    float2 uv = tileMin + frac(continuousUV) * tileSize;
    return tex.SampleGrad(smp, uv, dx, dy);
}
~~~

此段说明调用方式。还要在项目里接入纹理、采样器、图集、顶点数据和输出。分歧分支、提前丢弃和图元边缘都可能改变导数的可信度。第 043 章能看到换过滤策略以后，远处的线怎样忽隐忽现。

## 0.4375 从哪里来

打开[一个像素，四块底色](../../05-资源/函数/一枚像素.html)。勾选「显示原纹素」。为什么十字已经在左下那一格里，右侧显示的红色却小于 0.5？

先认清刻度。归一化坐标从边到边，两个纹素的中心在 0.25、0.75。横坐标 0.375 刚好从左中心走到右中心的四分之一，纵坐标 0.625 从上向下走了四分之三。这个比例写作 2 × UV − 0.5，因为 UV 乘 2 换成了纹素单位，减 0.5 才把第一个中心当成零点。

- 上排两个红色读数 0 和 0.25，横向取四分之一，得到 0.0625。
- 下排两个读数 0.5 和 0.75，同样得到 0.5625。
- 纵向走四分之三。从 0.0625 再走 0.5 × 0.75，正好到 0.4375。对着四格权重逐项乘加，也会得到这个数。

把层号放到 0.5。另一层只有四格平均值 0.375，此时层间线性过滤会再做一次插值，得到 0.40625。拖到第 1 层，再把十字移到原图最亮的右下角。表里的四格权重变了，最后的读数仍是 0.375，因为已经完全没有使用细层的颜色。

最后关掉例子重来。UV 换成 (0.625,0.375)，先算再拖。横向 0.75、纵向 0.25，结果为 0.3125。若仍算出 0.4375，检查屏幕 y 的方向和横纵两排是否抄反。切换原纹素显示只改变左图的呈现，不改变计算。

## 亲自查出一次错误

解压[算例包](../../05-资源/函数/A04-Pixel.zip)，在可写的副本里运行。使用 Windows 64 位、64 位 Python 3.10 或更高版本和系统自带的 D3D11、D3DCompiler_47。无第三方 Python 包，手机可只做上面的实验。

~~~text
python -B Run.py
~~~

1. Run.py 把四个常量交给 Probe.hlsl。WarpDesk.py 创建 WARP 软件设备和 32 位浮点 RGBA 目标，按 Shader Model 5.0 编译一个顶点和一个像素入口。每题占 4×2 像素。表达式先求值，再分配读回位置。
2. 本书留存 121 个算例共 968 个像素。Readback.json 里 expected 是目标，observed 取第一像素，maxError 查同题八个像素的最大绝对误差。丢弃题还会看 α。逐题容差在 tolerance 字段，弧度反函数等留了近似空间。此运行不测硬件速度，也没经过 Unity 的 ShaderLab 导入。
3. 本次编译同时提示 X3556、X3571。前者是整数除法开销提示。后者担心 pow 的底数可能为负，编译时看不见缓冲里将填 0.25。不要用 abs 偷改需要保留正负的函数。写明允许域，非法输入先查来源。
4. 在副本中只把 r11 的 frac(x) 改成 fmod(x,1.0)，不改 Values.json。重跑应只报第 11 题，误差正好 1。恢复它，再试着把第 0 层左上纹素的红色改为 0.125。你能预测哪些采样读数受影响，哪些不会吗？

第一种改动已随书复测。第二种留给你做。注意本包第 1 层由代码独立提供，不自动重建。左上权重为 0.1875，所以原测试点第 0 层应增加 0.0234375，第 1 层不动，两个层各用一半时只增加前者的一半。还要查 GatherRed 四个数的和。

## 继续核对

- [Microsoft · HLSL 内置函数](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-intrinsic-functions)
- [Microsoft · HLSL 数据类型](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-data-types)
- [Microsoft · HLSL 计算与类型](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-operators)
- [Microsoft · round 与平局](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-round)
- [Microsoft · fmod 余数](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-fmod)
- [Microsoft · frac](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-frac)
- [Microsoft · step 参数次序](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-step)
- [Microsoft · clip 条件丢弃](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-clip)
- [Microsoft · HLSL pow](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-pow)
- [Microsoft · atan2 参数次序](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-atan2)
- [Microsoft · HLSL normalize](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-normalize)
- [Microsoft · HLSL reflect](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-reflect)
- [Microsoft · HLSL refract](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-refract)
- [Microsoft · 矩阵和向量相乘](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-mul)
- [Microsoft · firstbithigh 位序](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/firstbithigh)
- [Microsoft · asuint 与位重读](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-asuint)
- [Microsoft · HLSL 浮点转换 f32tof16](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/f32tof16)
- [Microsoft　HLSL fwidth 的精确定义](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-fwidth)
- [HLSL · ddx](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-ddx)
- [Microsoft · Texture2D 对象方法](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/sm5-object-texture2d)
- [Microsoft · SampleLevel](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-to-samplelevel)
- [HLSL · SampleGrad](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl-to-samplegrad)
