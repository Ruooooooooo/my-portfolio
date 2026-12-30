using System;
using System.Collections.Generic;

class StockDemo
{
    // 先做纯计算，不直接改库存。单次消耗必须是正数。
    static int Craftable(int stock, int cost)
    {
        if (stock < 0 || cost <= 0) throw new ArgumentOutOfRangeException();
        return stock / cost;
    }

    static void Main()
    {
        string[] items = { "麻绳", "木板", "铜钉" };
        int[] need = { 2, 3, 4 };
        var bag = new Dictionary<string, int> {
            { "麻绳", 7 }, { "木板", 8 }, { "铜钉", 17 }
        };
        int limit = int.MaxValue;
        string bottleneck = "";
        if (items.Length == 0 || items.Length != need.Length)
            throw new InvalidOperationException("配方字段不完整");
        var seen = new HashSet<string>();
        for (int i=0; i<items.Length; ++i)
        {
            string name = items[i];
            if (!seen.Add(name)) throw new InvalidOperationException("重复材料 " + name);
            bag.TryGetValue(name, out int n);
            int count = Craftable(n, need[i]);
            Console.WriteLine($"{name} 可供 {count} 份，单独余 {n % need[i]}");
            if (i == 0 || count < limit) { limit = count; bottleneck = name; }
        }
        Console.WriteLine($"最多制作 {limit} 个，首先受限于{bottleneck}");
        for (int i=0; i<items.Length; ++i)
        {
            bag.TryGetValue(items[i], out int n);
            Console.WriteLine($"{items[i]} 预计剩余 {n - limit * need[i]}");
        }
        if (limit != 2) throw new Exception("默认配方回归失败");
        try { Craftable(7, 0); }
        catch (ArgumentOutOfRangeException) {
            Console.WriteLine("已拦截零消耗");
            return;
        }
        throw new Exception("零消耗没有被拦截");
    }
}
