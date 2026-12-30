using System;
using System.Collections.Generic;
using System.IO;
using System.Diagnostics;

namespace AtticRelay
{
    // C# implementation. Neighbour lists are prepared once, outside the simulation tick.
    public sealed class Circuit
    {
        static readonly int[] X={0,2,2,0,4,4,6,6,8};
        static readonly int[] Y={2,2,1,0,2,4,2,4,2};
        static readonly int[][] Next=Build();
        static int D(int i,int j){int dx=X[i]-X[j],dy=Y[i]-Y[j];return dx*dx+dy*dy;}
        static int[][] Build()
        {
            var edges=new int[9][];
            for(int i=0;i<9;i++){
                var list=new List<int>(8);
                for(int j=1;j<9;j++)if(j!=i&&D(i,j)<=5)list.Add(j);
                edges[i]=list.ToArray();
            }
            return edges;
        }
        readonly int[] queue=new int[9],parent=new int[9];
        public int Frame,Source,Target,Due,Visited,Left,Serial,Events,Last,Checks;
        int policy,budget;
        public Circuit(int mode=1,int limit=4){Reset(mode,limit);}
        public void Reset(int mode,int limit)
        {
            if(mode<0||mode>1||limit<1||limit>8)throw new ArgumentOutOfRangeException();
            policy=mode;budget=limit;
            Frame=Last=Target=Due=-1; Visited=1;
            Serial=Source=Events=Left=Checks=0;
        }
        int Pick(int avoid)
        {
            if(policy==0){
                int b=-1;
                foreach(int v in Next[Source]){
                    Checks++;
                    if(((1<<v)&avoid)==0&&(b<0||D(Source,v)<D(Source,b)))b=v;
                }
                return b;
            }
            int p=0,n=1;
            queue[0]=Source;
            while(p<n){
                int k=queue[p++];
                foreach(int v in Next[k]){
                    Checks++;
                    if(((1<<v)&avoid)!=0)continue;
                    parent[v]=k; avoid|=1<<v;
                    if(v==8){
                        int cur=v;
                        while(parent[cur]!=Source)cur=parent[cur];
                        return cur;
                    }
                    queue[n++]=v;
                }
            }
            return -1;
        }
        void Finish(int why){Events|=why; Target=Due=-1;}
        void Plan(int blocked,int dt)
        {
            int v=Pick(blocked|Visited);
            if(v<0){Finish(64);return;}
            Target=v; Due=Frame+dt; Events|=1;
        }
        public int Tick(int command,int blocked)
        {
            if(command<0||command>3||blocked<0||blocked>510||(blocked&1)!=0||Frame>=1000000)
                throw new ArgumentOutOfRangeException();
            Frame++; Last=-1; Events=Checks=0;
            if((command&2)!=0){if(Target>=0) Finish(8);return Events;}
            if((command&1)!=0){
                if(Target>=0)Events=128;
                else {Serial++;Source=0;Visited=1;Left=budget;Plan(blocked,32);}
            }
            if(Frame!=Due)return Events;
            if((blocked&(1<<Target))!=0){Finish(16);return Events;}
            Visited|=1<<Target; Last=Source=Target;
            Events|=2;
            if(--Left==0||Source==8)Finish(Source==8?4:32);
            else Plan(blocked,6);
            return Events;
        }
        public void Write(BinaryWriter w)
        {
            w.Write(Frame);w.Write(Source);w.Write(Target);w.Write(Due);w.Write(Visited);
            w.Write(Left);w.Write(Serial);w.Write(Events);w.Write(Last);w.Write(Checks);
        }
    }
}
namespace AtticRelay
{
    public static class Program
    {
        public static void Main(string[] args)
        {
            var c=new Circuit();
            for(int f=0;f<=50;f++){
                int ev=c.Tick(f==0?1:0,0);
                if(ev!=0)Console.WriteLine("F{0} arrived={1} lock={2} mask={3}",f,c.Last,c.Target,ev);
            }
            if(c.Events!=6||c.Source!=8||c.Visited!=339)throw new Exception("wheel");
            var watch=Stopwatch.StartNew();
            int steps=0,win=0;
            using(var w=args.Length==0?null:new BinaryWriter(File.Create(args[0]))){
                for(int j=0;j<5120;j++){
                    bool varied=j>=4096;
                    int m=j%2,limit=1+(j/2)%8,mask=(j/16%256)*2;
                    c.Reset(m,limit);
                    uint seed=(uint)j+833;
                    for(int f=0;f<(varied?128:80);f++){
                        int command=(f==0)?1:0;
                        if(varied){
                            seed=unchecked(seed*1664525U+1013904223U);
                            if(f%7==0)mask=(int)((seed>>25)&31)*2;
                            if(f>0)command=(seed%41==1)?2:(seed%17==0)?1:0;
                        }
                        c.Tick(command,mask);steps++;
                        if((c.Events&4)!=0)win++;
                        if(w!=null)c.Write(w);
                    }
                }
            }
            Console.WriteLine("frames={0}, successes={1}, elapsed={2}ms",steps,win,watch.ElapsedMilliseconds);
            if(steps!=458752)throw new Exception("coverage");
        }
    }
}
