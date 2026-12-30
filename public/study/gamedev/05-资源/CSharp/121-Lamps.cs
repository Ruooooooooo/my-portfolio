// C# console exercise. Run in a standalone directory. Same neighbour stencil, different schedules.
using System;
using System.Diagnostics;
using System.Globalization;
using System.Runtime.InteropServices;
using System.Threading.Tasks;

public static class Lamps121
{
    [StructLayout(LayoutKind.Sequential, Size=64)]
    struct HeavyLamp { public int Power; }
    const int N=131072;
    const int Steps=12;
    const int Trials=7;
    static HeavyLamp[] wide=new HeavyLamp[N], wideNext=new HeavyLamp[N];
    static int[] tight=new int[N], next=new int[N],reference=new int[N];
    static int Initial(int i) => i*37%1024;
    static void Reset()
    {
        for(int i=0;i<N;i++){wide[i].Power=tight[i]=Initial(i);wideNext[i].Power=next[i]=-999;}
    }
    static void Wide()
    {
        for(int i=0;i<N;i++)
            wideNext[i].Power=(wide[(i+N-1)%N].Power+2*wide[i].Power+wide[(i+1)%N].Power+2)/4;
        var temp=wide;wide=wideNext;wideNext=temp;
    }
    static void Range(int start,int end)
    {
        for(int i=start;i<end;i++)
            next[i]=(tight[(i+N-1)%N]+2*tight[i]+tight[(i+1)%N]+2)/4;
    }
    static void Compact(int chunk)
    {
        if(chunk==0)Range(0,N);
        else Parallel.For(0,(N+chunk-1)/chunk,
              j=>Range(j*chunk,Math.Min(N,(j+1)*chunk)));
        var tmp=tight;tight=next;next=tmp;
    }
    static long Verify(int chunk)
    {
        long sum=0;
        for(int i=0;i<N;i++)
        {
            int value=chunk<0?wide[i].Power:tight[i];
            if(value!=reference[i])throw new Exception("Mismatch "+i);
            sum+=(i%97+1L)*value;
        }
        return sum;
    }
    static double Trial(int chunk)
    {
        Reset();
        var t=Stopwatch.StartNew();
        for(int j=0;j<Steps;j++)if(chunk<0)Wide();else Compact(chunk);
        t.Stop();
        Verify(chunk);
        return t.Elapsed.TotalMilliseconds/Steps;
    }
    public static void Main()
    {
        if(Marshal.SizeOf(typeof(HeavyLamp))!=64)throw new Exception("stride");
        Reset();for(int i=0;i<Steps;i++)Compact(0);
        Array.Copy(tight,reference,N);
        long sum=Verify(0);
        var cases=new[]{-1,0,512,16384};
        foreach(var q in cases)Trial(q);
        Console.WriteLine("trial,widthBytes,chunkElements,msPerStep,checksum");
        for(int trial=0;trial<Trials;trial++)
            for(int k=0;k<cases.Length;k++)
            {
               int q=cases[(k+trial)%cases.Length];
               double ms=Trial(q);
               Console.WriteLine(String.Format(CultureInfo.InvariantCulture,"{0},{1},{2},{3:F6},{4}",
                                  trial,q==-1?64:4,Math.Max(0,q),ms,sum));
            }
    }
}
