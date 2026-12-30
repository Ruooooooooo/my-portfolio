using System;
using System.Collections.Generic;
using System.Threading.Tasks;

sealed class Ledger
{
    readonly Dictionary<string,int> refs = new Dictionary<string,int>();
    public int Count(string key) => refs.TryGetValue(key, out var n) ? n : 0;

    public IDisposable Acquire(params string[] keys)
    {
        var owned = new HashSet<string>(keys);
        foreach (var key in owned) refs[key] = Count(key) + 1;
        return new Ticket(() =>
        {
            foreach (var key in owned)
            {
                int n = Count(key);
                if (n <= 0) throw new Exception("unbalanced release");
                if (n == 1) refs.Remove(key); else refs[key] = n - 1;
            }
        });
    }

    sealed class Ticket : IDisposable
    {
        Action release;
        public Ticket(Action f) { release = f; }
        public void Dispose() { Action f = release; release = null; f?.Invoke(); }
    }
}

sealed class Window
{
    readonly Ledger ledger;
    int revision;
    IDisposable visible;
    public Window(Ledger l) { ledger = l; }

    public async Task Request(string key, Task<bool> ready)
    {
        int v = ++revision;
        IDisposable pending = ledger.Acquire(key, "paper");
        try
        {
            if (!await ready || v != revision) return;
            visible?.Dispose();
            visible = pending;
            pending = null;
        }
        finally { pending?.Dispose(); }
    }
    public void Close()
    {
        ++revision;
        visible?.Dispose();
        visible = null;
    }
}

static class Program
{
    static void Check(bool ok)
    {
        if (!ok) throw new Exception("check");
    }
    static void Trace(Ledger l) => Console.WriteLine(
        $"dock={l.Count("dock")}  map={l.Count("map")}  paper={l.Count("paper")}");

    static async Task Test()
    {
        var l = new Ledger();
        var w = new Window(l);
        var slow = new TaskCompletionSource<bool>();
        Task old = w.Request("dock", slow.Task);
        await w.Request("map", Task.FromResult(true));
        Trace(l);
        Check(l.Count("paper") == 2);
        slow.SetResult(true);
        await old;
        Trace(l);
        Check(l.Count("dock") == 0 && l.Count("map") == 1);
        await w.Request("dock", Task.FromResult(false));
        Check(l.Count("dock") == 0 && l.Count("paper") == 1);
        var late = new TaskCompletionSource<bool>();
        Task p = w.Request("dock", late.Task);
        w.Close(); w.Close();
        Trace(l);
        late.SetResult(true);
        await p;
        Trace(l);
        Check(l.Count("paper") + l.Count("dock") + l.Count("map") == 0);
    }
    public static void Main() => Test().GetAwaiter().GetResult();
}
