using System;
using System.Diagnostics;

class LayoutDemo
{
    const int W=1024,H=1024;
    static long Sum(int[] a, bool down)
    {
        long s=0;
        if (down)
            for(int x=0;x<W;x++) for(int y=0;y<H;y++) s+=a[y*W+x];
        else
            for(int y=0;y<H;y++) for(int x=0;x<W;x++) s+=a[y*W+x];
        return s;
    }
    static double Measure(int[] a,bool down,long reference)
    {
        var timer=Stopwatch.StartNew();
        long v=0;
        for (int i=0;i<8;i++) v+=Sum(a,down);
        timer.Stop();
        if(v!=8*reference) throw new Exception("校验和不一致");
        return timer.Elapsed.TotalMilliseconds/8;
    }
    static void Main()
    {
        var a=new int[W*H];
        for(int i=0;i<a.Length;i++) a[i]=i%256;
        long target=Sum(a,false);
        if (target!=133693440 || Sum(a,true)!=target)
            throw new Exception("输入不一致");
        Console.WriteLine($"校验和 {target}，下列单位为 ms/遍");
        for(int trial=0;trial<5;trial++)
        {
            bool first=(trial%2==0);
            double t1=Measure(a,first,target);
            double t2=Measure(a,!first,target);
            Console.WriteLine($"行 {(first?t2:t1):F3} 列 {(first?t1:t2):F3}");
        }
    }
}
