# 028　Python 与自动化

卷 03　计算机科学与游戏引擎　/　教学正文

**本章问题**　同一批网点图，有三张占的像素比约定多。美术只交给你一个文件夹，怎么把问题说清楚，又不改坏原图？

**交付**　一份只读 PNG 检查器、两轮可对照的 CSV，以及一条有证据的返工建议。。

**先修**　023 C# 程序设计　·　026 计算机组成原理

**检索词**　Python 基础、文件系统、批量处理、数据分析、图像数据、脚本工具

## 1　先约定一句能验收的话

你负责整理《汐灯渡》里印刷效果的预览图。界面同学说“这批先控制在 400 以内”。你看到一张文件只有几十 KB，顺手在表里打了通过。对方拖进排版页，发现原图长边有 480 像素。

这句话有三种读法。下载流量可以按文件字节算。界面布局可以按目标显示尺寸算。约束源图分辨率则要读图像宽高。假如没先问清楚，程序越快，错得越整齐。

本次约定为**用于预览的单帧 PNG，宽和高都不得超过 400 像素，等于 400 合格，完全透明也要复查**。规格只属于这次工作。交付一个清单，每行能找回原文件。坏图要留下记录，不能让排在它后面的图全部消失。

先人工做一遍。取 [基准图](../../05-资源/render0.png) 和 [错位局部图](../../05-资源/shift.png)，确认前者是 480×480，后者是 320×320。把判定写成“取宽高中的较大者，与 400 比较”。手上已经有了两条带答案的测试。再把工作交给 Python。

## 2　从读一张图开始学语法

建一个空目录 lab，下面建 inputs 文件夹。把刚才两张和 [第二张](../../05-资源/render1.png)、[第三张](../../05-资源/render2.png) 一起放进去，保留原名。使用解压后的书也可以直接从 05-资源 复制这四张。准备 Python 3.10 或更高版本和 Pillow，在 lab 目录的终端运行下列命令。这里用 python 代表你选中的解释器，Windows 也可统一替换成 py -3。

~~~text
python -m pip install Pillow
~~~

把下面保存为 lab/first.py，运行 python first.py。

~~~python
from pathlib import Path
from PIL import Image

p = Path("inputs") / "render0.png"
with Image.open(p) as image:
    w, h = image.size
    edge = max(w, h)
    print(p.name, w, h, edge > 400)
~~~

第一行从一个已有模块取出路径类型。斜杠把文件名接到目录后面，避免自己拼路径分隔符。with 的缩进范围规定了在什么地方持有打开的图像，离开就关闭。image.size 是一对数，按先宽后高分给两个变量。大于号生成布尔值，最后一项应显示 True。

先把 400 改成 480。你应立刻看到 False。如果依然为真，核对终端运行的文件、输入路径和实测尺寸。暂时别进循环。连一张图的含义都没对齐，做总表只会增加排查地点。

## 3　想知道图里有没有东西，光看宽高就不够了

同事又交来一张 320×320 的图，规格完全合格，打开却是空格。可能图像有颜色，但透明度全为零。现在需要读像素。将显示用 PNG 转成 RGBA 四个通道，A 代表不透明程度。这里限定为 Pillow 转换后的八位值。在这个量表里，0 完全透明，255 完全不透明，中间的 254 个整数允许部分透出背景。

若只检查左上角，带透明边的图标很容易被误判。若只求平均，半张实心、半张空白，与整张呈半透明的图可能非常接近。我们要回答“完全透明的像素有多少个”，所以让每种数值有一个计数格。扫过一个值就让对应格加一。256 个格排成的表叫直方图。

用手走六次。输入为 0、255、128、255、0、64。第 0 格是 2，第 255 格是 2，第 64 和 128 格各是 1。只关心透明、过渡和实心时，第三类可以用总数减另外两类得到。六个点应分到 2、2、2。把六个位置全打乱，再统计一次。计数相同，这也告诉你它无法判断主体是否偏到角落。

![第 028 章实验初始状态](../../04-实验/帧/028.png)

[打开可调实验](../../04-实验/028.html)　先将两端数量各设成 12，算出中间值数量。再只改过渡透明度，观察哪些计数保持不变、平均值怎样改变。

把下面三行放到 first.py 的 with 块内，与 print 对齐。Pillow 的 histogram 已经做了上述计数。先取出一个 A 通道，才可以用这两个下标。若把整张 RGBA 的多通道直方图当成 A，最先统计到的是红色。

~~~python
    counts = image.convert("RGBA").getchannel("A").histogram()
    empty, solid = counts[0], counts[255]
    print(empty, w*h - empty - solid, solid)
~~~

基准图会得到 0、0、230400。截图里的纸白也被画进了像素，整页都是实心。交付预览图是合理的。若同一文件被当作需要透明底的贴花，就该复查用途。工具负责提供事实，规则归具体接收方。

## 4　把一张变成一批，先定好失败的样子

把“读文件、提取计数”放进 inspect 函数。函数收一个路径，交回一行数据。把“递归找文件、判断规格、写出结果”放进 main 函数。以后想让界面按钮复用检查逻辑，直接调用 inspect 即可，无须模拟终端输入。

用 rglob 扫子目录，后缀先转小写。输出保留相对路径，两个子文件夹都叫 lamp.png 也分得开。排序使同一机器上连续两轮容易逐行比较。脚本跳过文件符号链接，练习请用自己复制的普通目录。它没有全面处理所有挂载点和目录权限异常。

规定三类异常。打不开的候选文件写明异常名，数值留空。动画图、或像素数超过本例解码预算的图只记录尺寸并标复查。能解码但全透明则如实填数，再标 transparent。空值保留“未知”，0 保留“检查过且一个也没有”。一旦把两者合并，下游就无法分辨需要重新导出还是重新运行。

[下载完整检查器](../../05-资源/Python/028-audit.py)，保存到 lab。逐行跟程序时，从最后调用 main 的地方往上读。先找 paths 再找 for，遇到 inspect 才回到顶部。冒号和缩进标明每个条件控制哪几行。列表前的星号会把其中的成员依次放入新列表。

~~~python
"""Read-only PNG audit. Python 3.10+ and Pillow. Report must be new."""
from argparse import ArgumentParser
from pathlib import Path
import csv
import warnings
from PIL import Image

def inspect(path):
    with Image.open(path, formats=["PNG"]) as im:
        w, h = im.size
        if w * h > 4096 * 4096 or im.is_animated:
            return [w, h, "", "", "", "review"]
        alpha = im.convert("RGBA").getchannel("A").histogram()
        opaque = alpha[255]
        empty = alpha[0]
        mixed = w * h - empty - opaque
        assert empty + mixed + opaque == w * h
        return [w, h, empty, mixed, opaque,
                "transparent" if empty == w * h else "read"]

def main():
    parser = ArgumentParser()
    parser.add_argument("folder", type=Path)
    parser.add_argument("report", type=Path)
    parser.add_argument("--edge", type=int, default=400)
    args = parser.parse_args()
    if not args.folder.is_dir() or args.report.suffix.lower() != ".csv" or args.edge < 1:
        parser.error("expected: a folder, a new .csv path, a positive edge limit")
    warnings.simplefilter("error", Image.DecompressionBombWarning)
    paths = sorted(p for p in args.folder.rglob("*")
                   if p.suffix.lower() == ".png" and p.is_file() and not p.is_symlink())
    rows, total, alerts = [], 0, 0
    for p in paths:
        name = "./" + p.relative_to(args.folder).as_posix()
        try:
            row = inspect(p)
        except (OSError, ValueError, SyntaxError, Image.DecompressionBombError,
                Image.DecompressionBombWarning) as err:
            rows.append([name, "", "", "", "", "", type(err).__name__, "check"])
            alerts += 1
            continue
        w, h = row[:2]
        total += w * h
        over = max(w, h) > args.edge
        flag = "check" if over or row[-1] != "read" else "ok"
        alerts += int(flag == "check")
        rows.append([name, *row, flag])
    with args.report.open("x", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["path","w","h","alpha0","alpha1_254","alpha255","state","flag"])
        writer.writerows(rows)
    print(f"files={len(rows)}  check={alerts}  known_pixels={total}  rgba8_bytes={total*4}")
    if not rows:
        print("No PNG found. Check your input path.")

if __name__ == "__main__":
    main()
~~~

## 5　执行两轮，解释每一列

在 lab 目录运行。每一轮用新名字，x 模式会拒绝覆盖已有报告。两个输入之间只改阈值。

~~~text
python 028-audit.py inputs first.csv --edge 400
python 028-audit.py inputs second.csv --edge 480
~~~

四张指定样图在 Python 3.12 与 Pillow 13 上跑过第一轮，得到 [这份原始 CSV](../../05-资源/Python/028-已知结果.csv)。逐行数一遍，三个 render 都标 check，shift 标 ok。第二轮应全部 ok。若出现 No PNG found，先检查当前工作目录和扩展名。空表不能当作零缺陷报告。

三张各有 230400 个像素，一张有 102400 个，共 793600。假设把每个像素解码成四个八位分量，第一层数据要 3174400 字节，约 3.03 MiB。两次执行这个值都一样。你改的是检查条件，图像没有重采样。图形内存还受导入格式、层级、对齐和驻留影响，不能拿这份表替代实际设备测量。

## 6　亲手制造一个坏输入，检查程序会不会说谎

在 inputs 新建子目录 broken，用文本编辑器保存一份只含 test 的纯文本，文件名设为 fake.png，核对系统没追加 .txt。再运行一次，输出 third.csv。预期出现五行数据，四张原图仍有各自的结果。坏文件路径在表内，后三个像素计数为空。若中途异常退出，先读错误类别，区分目录不可读与单个 PNG 不合法。

要更严格，可在新的小目录里用下面的代码制造边界样本。空白图片用于测试检查器，不会覆盖任何已有文件。

~~~python
from pathlib import Path
from PIL import Image
d = Path("tiny_case")
d.mkdir(exist_ok=False)
for edge, a in [(400,255),(401,255),(399,0),(1,128)]:
    Image.new("RGBA", (edge, 1), (250,80,32,a)).save(d / f"{edge}.png")
~~~

若脚本写成大于等于，第一张会被误报。若只验宽高，第三张会漏报。若把所有非零值都叫实心，最后一张的计数会出问题。每张图都对应一个容易写错的判断。

## 7　交给下一位使用者

交付检查器、命令、输入说明、原始 CSV 和四条边界样本的期望值。向美术写一条能执行的建议。例如“预览目录内三张 480 方图超过本次 400 的约定。请保留效果母版，另导出 400 方图，再看细网点缩小后有无花纹跳动”。如果显示尺寸实际是 480，则先找界面同学复核规格。只为消掉红色标记而提高阈值，会让数据变好看，却没有减少一个像素。

下一步把这套检查移到资源导入环节。先弄清编辑时保存了什么、进入游戏后产生了几份实例、退出场景时谁释放它们。源文件清单回答不了这三件事，因此下一章要进入引擎。

## 练到能交付

### 1　读一张

把 first.py 跑起来，记录 400 和 480 两个阈值下的布尔值和 A 的三个计数。

**检查**　基准图的结果分别为真、假，透明和过渡均为 0，实心为 230400。

### 2　跑成批

用四张样图做两个同名的子目录副本，合并在独立测试目录下运行一次。

**检查**　共 8 行，400 限制下 6 行复查，按相对路径可以区分同名文件。

### 3　制造错误

另建 tiny_case 边界组，加入一个假 PNG，写下每行的预测再执行。

**检查**　五条中 401、399 和坏文件应复查，1×1 的灰 A 进入过渡类。

### 4　独立交付

给检查器加一列原因码，能同时写出超尺寸和全透明。留一个全透明的 401×1 正例和两个单因样本。

**检查**　将两个条件分别加入列表再拼接，空值有单独解释。改变阈值时，透明原因不会一同消失。

## 合上书，再做一次

1. 一张 1024×512 的图，透明 80000、实心 430000，过渡有多少，RGBA8 首层多大？
2. 目录里有同名的两张徽章，要求检查图案离画布边缘至少两像素。工程师只存了文件名和 A 直方图，如何改？

## 继续核对

- [Python 3 官方教程](https://docs.python.org/zh-cn/3/tutorial/)
- [Python 3 · 文件系统路径](https://docs.python.org/zh-cn/3/library/pathlib.html)
- [Python · CSV 文件读写](https://docs.python.org/zh-cn/3/library/csv.html)
- [Pillow · Image 通道与直方图](https://pillow.readthedocs.io/en/stable/reference/Image.html)

---

[个人速查](../../02-个人速查/卷03-计算机科学与游戏引擎/028-Python-与自动化.md)　·　[AI教师](../../03-AI教师/卷03-计算机科学与游戏引擎/028-Python-与自动化.md)　·　[全书目录](../../全书目录.md)
