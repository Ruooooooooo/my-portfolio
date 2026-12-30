using System;
using System.Threading.Tasks;

sealed class Preview
{
    readonly object gate=new object();
    int ticket;
    string current="空";
    public int Begin() { lock(gate) return ++ticket; }
    public string Read() { lock(gate) return current; }

    // 提交普通字符串，不在这里操作 Unity 对象。
    public async Task<bool> Complete(int id, Task<string> pending)
    {
        string result=await pending.ConfigureAwait(false);
        lock(gate)
        {
            if(id!=ticket) return false;
            current=result;
            return true;
        }
    }
    public void Close()
    {
        lock(gate){ ++ticket; current="已关闭"; }
    }
}

class LatestDemo
{
    static async Task Main()
    {
        var p=new Preview();
        var left=new TaskCompletionSource<string>();
        var right=new TaskCompletionSource<string>();
        var a=p.Complete(p.Begin(),left.Task);
        var b=p.Complete(p.Begin(),right.Task);
        right.SetResult("B 铜灯");
        bool keptB=await b;
        left.SetResult("A 木箱");
        bool keptA=await a;
        Console.WriteLine($"B 接收={keptB}，A 接收={keptA}，当前={p.Read()}");
        if(!keptB || keptA || p.Read()!="B 铜灯") throw new Exception("旧结果覆盖");

        var last=new TaskCompletionSource<string>();
        var job=p.Complete(p.Begin(),last.Task);
        p.Close();
        last.SetResult("迟来的 C");
        bool keptC=await job;
        Console.WriteLine($"C 接收={keptC}，当前={p.Read()}");
        if(keptC || p.Read()!="已关闭") throw new Exception("窗口关闭后仍提交");
    }
}
