using System;
using System.Collections.Generic;

class Routes
{
    // 按无向、等代价通道寻找最少路段。返回空数组表示不可达。
    static string[] Fewest(Dictionary<string,string[]> g, string start, string end)
    {
        if (!g.ContainsKey(start) || !g.ContainsKey(end)) return Array.Empty<string>();
        var q = new Queue<string>();
        var parent = new Dictionary<string,string>();
        parent.Add(start,start); q.Enqueue(start);
        while(q.Count>0)
        {
            string u = q.Dequeue();
            if(u==end) break;
            foreach(string v in g[u])
            {
                if(!g.ContainsKey(v)) throw new Exception("缺少节点 "+v);
                if(parent.ContainsKey(v)) continue;
                parent.Add(v,u); q.Enqueue(v);
            }
        }
        if(!parent.ContainsKey(end)) return Array.Empty<string>();
        var path=new Stack<string>();
        for(string v=end; v!=start; v=parent[v]) path.Push(v);
        path.Push(start);
        return path.ToArray();
    }

    // 每个包只取一次。倒序更新，避免同一轮重复使用刚算出的值。
    static int Best(int[] mass,int[] value,int capacity)
    {
        if(capacity<0 || mass.Length!=value.Length) throw new ArgumentException();
        var dp=new int[capacity+1];
        for(int i=0;i<mass.Length;i++){
            if(mass[i]<=0) throw new ArgumentException("重量须为正整数");
            for(int c=capacity;c>=mass[i];--c)
                dp[c]=Math.Max(dp[c],checked(dp[c-mass[i]]+value[i]));
        }
        return dp[capacity];
    }

    static void Main()
    {
        var g=new Dictionary<string,string[]>{
            {"仓",new[]{"桥","市"}}, {"桥",new[]{"仓","塔"}},
            {"市",new[]{"仓","库"}}, {"库",new[]{"市","塔"}},
            {"塔",new[]{"桥","库"}}, {"礁",Array.Empty<string>()}
        };
        string path=string.Join("→",Fewest(g,"仓","塔"));
        int best=Best(new[]{2,3,4},new[]{3,4,5},5);
        Console.WriteLine(path+"，价值 "+best);
        if(path!="仓→桥→塔" || best!=7 || Fewest(g,"仓","礁").Length!=0 ||
           Fewest(g,"塔","塔").Length!=1 || Best(new[]{2},new[]{3},4)!=3)
            throw new Exception("回归失败");
    }
}
