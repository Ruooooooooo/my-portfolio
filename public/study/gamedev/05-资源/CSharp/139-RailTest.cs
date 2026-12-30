// Millimetre-space L rail. No engine dependency.
using System;
using System.Collections.Generic;
namespace Tide.Pier139 {
 public static class RailPlan {
    public readonly struct Part {
        public readonly string id;
        public readonly double x,y,z,w,h,d;
        public Part(string id,double x,double y,double z,double w,double h,double d){
            this.id=id; this.x=x; this.y=y; this.z=z; this.w=w; this.h=h; this.d=d;
        }
    }
    public static int Spans(int length,int pitch)=>(length+pitch-1)/pitch;
    public static string Problem(int run,int turn,int pitch) {
        if(run<400||run>24000)return "直段应为 400 到 24000 mm";
        if(turn!=0&&(turn<400||turn>24000))return "折段为 0 或 400 到 24000 mm";
        if(pitch<400||pitch>2400)return "上限为 400 到 2400 mm";
        return "";
    }
    public static List<Part> Make(int run,int turn,int pitch) {
        var issue=Problem(run,turn,pitch);if(issue.Length>0)throw new ArgumentException(issue);
        var result=new List<Part>();
        void Build(string name,int len,bool corner){
            if(len==0)return;
            int n=Spans(len,pitch);
            double step=len/(double)n;
            for(int i=corner?1:0;i<=n;i++)
                result.Add(new Part(name+"P"+i,corner?run:i*step,540,corner?i*step:0,100,1080,100));
            for(int i=0;i<n;i++)for(int r=0;r<2;r++){
                double m=(i+.5)*step;
                result.Add(new Part(name+"B"+i+"_"+r,corner?run:m,460+460*r,corner?m:0,
                                    corner?60:step-100,60,corner?step-100:60));
            }
        }
        Build("X",run,false); Build("Z",turn,true); return result;
    }
 }
}
public class Check139 {
 public static void Main(){
    var r=new Random(139); int count=0;
    for(int i=0;i<2004;i++){
        int x=i<4?2400:r.Next(400,24001),z=i==0?1800:i==1?0:i==2?2401:i==3?2400:r.Next(400,24001),p=i<4?1200:r.Next(400,2401);
        var parts=Tide.Pier139.RailPlan.Make(x,z,p);
        int n=(int)Math.Ceiling((double)x/p)+(int)Math.Ceiling((double)z/p);
        var posts=new HashSet<(double,double)>();int corner=0;
        foreach(var m in parts){
            if(m.w<=0||m.d<=0||m.h<=0)throw new Exception();
            if(m.h!=1080)continue;
            if(!posts.Add((m.x,m.z)))throw new Exception("Duplicate");
            if(Math.Abs(m.x-x)<1e-5&&Math.Abs(m.z)<1e-5)corner++;
        }
        if(corner!=1||posts.Count!=n+1||parts.Count!=3*n+1)throw new Exception("count");
        if(i<4)Console.WriteLine($"{x} {z}: {n} spans, {posts.Count} posts, {parts.Count*12} tris");
        count++;
    }
    if(Tide.Pier139.RailPlan.Problem(2400,2,1200)==""||Tide.Pier139.RailPlan.Problem(2400,0,0)=="")throw new Exception();
    Console.WriteLine(count+" layouts checked");
 }
}
