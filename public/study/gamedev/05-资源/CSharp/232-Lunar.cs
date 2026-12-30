using System;
using System.Collections.Generic;
using System.Text.RegularExpressions;

namespace Tides.Moon {
 [Serializable] public sealed class Point {
    public int x,y;
    public Point() {}
    public Point(int x,int y){this.x=x; this.y=y;}
 }
 [Serializable] public sealed class Source {
    public int x,y,dir;
 }
 [Serializable] public sealed class Eye {
    public int x,y;
    public string id;
 }
 [Serializable] public sealed class Mirror {
    public int x,y,face;
    public string id,link;
 }
 [Serializable] public sealed class Room {
    public string schema,id;
    public int width,height,need,rev;
    public Point[] walls;
    public Mirror[] mirrors;
    public Source[] sources;
    public Eye[] eyes;
    public static Room Spring(){
        return new Room{
            schema="lunar/1",id="spring",width=9,height=7,rev=1,need=3,
            walls=new[]{new Point(1,2),new Point(1,3),new Point(5,3),new Point(6,3),new Point(6,5),new Point(6,6)},
            eyes=new[]{new Eye{x=8,y=1,id="east"}},
            mirrors=new[]{new Mirror{x=3,y=5,id="a",link="a",face=1},new Mirror{x=3,y=1,id="b",link="b",face=1}},
            sources=new[]{new Source{x=0,y=5,dir=0}}
        };
    }
    public void Validate(){
        void Demand(bool ok,string msg){if(!ok)throw new ArgumentException(msg);}
        bool Tag(string s)=>s!=null&&Regex.IsMatch(s,@"\A[a-z][a-z0-9_]{0,31}\z");
        Demand(schema=="lunar/1"&&Tag(id)&&rev>=1&&rev<=999999,"ID/version");
        Demand(width>=4&&width<=12&&height>=4&&height<=10&&need>=1&&need<=8,"size/need");
        Demand(walls!=null&&walls.Length<=120&&eyes!=null&&eyes.Length>=1&&eyes.Length<=4&&sources!=null&&sources.Length>=1&&sources.Length<=4&&mirrors!=null&&mirrors.Length>=1&&mirrors.Length<=10,"array lengths");
        var used=new HashSet<int>();var ids=new HashSet<string>();
        void Put(int x,int y){Demand(x>=0&&x<width&&y>=0&&y<height&&used.Add(x+y*width),"overlap/range");}
        foreach(var q in walls){Demand(q!=null,"wall"); Put(q.x,q.y);}
        foreach(var q in sources){Demand(q!=null&&q.dir>=0&&q.dir<=3,"origin"); Put(q.x,q.y);}
        foreach(var q in eyes){Demand(q!=null&&Tag(q.id)&&ids.Add(q.id),"eye"); Put(q.x,q.y);}
        foreach(var q in mirrors){Demand(q!=null&&Tag(q.id)&&q.id.Length==1&&ids.Add(q.id)&&Tag(q.link)&&(q.face==0||q.face==1),"mirror"); Put(q.x,q.y);}
    }
    // 只用于对比布局。调用者在一局中不得再改动房间。
    public string Signature(){
        var b=new System.Text.StringBuilder();
        b.Append(schema).Append('|').Append(id).Append('|').Append(rev).Append('|').Append(width).Append('|').Append(height).Append('|').Append(need);
        foreach(var s in sources)b.Append($"|S{s.x},{s.y},{s.dir}");
        foreach(var e in eyes)b.Append($"|E{e.x},{e.y},{e.id}");
        foreach(var m in mirrors)b.Append($"|M{m.x},{m.y},{m.id},{m.face},{m.link}");
        foreach(var p in walls)b.Append($"|W{p.x},{p.y}");
        return b.ToString();
    }
 }
 public readonly struct Dot {
    public readonly float x,y;
    public Dot(float u,float v){x=u;y=v;}
 }
 public sealed class Beam {
    public int Lit,Steps,Loops;
    public bool All;
    public readonly List<List<Dot>> Paths=new List<List<Dot>>();
 }
 public sealed class Compass {
    static readonly int[] DX={1,0,-1,0},DY={0,1,0,-1};
    readonly int[] reflect={3,2,1,0,1,0,3,2};
    readonly int[] grid,group;
    public readonly Room Map;
    public readonly int Initial;
    public Compass(Room r) {
        r.Validate(); Map=r;
        grid=new int[r.width*r.height];group=new int[r.mirrors.Length];
        foreach(var w in r.walls)grid[w.x+w.y*r.width]=-1;
        for(int i=0;i<r.eyes.Length;i++){
           var v=r.eyes[i];grid[v.x+v.y*r.width]=-2-i;
        }
        for(int i=0;i<r.mirrors.Length;i++){
           var q=r.mirrors[i];grid[q.x+q.y*r.width]=i+1;Initial|=q.face<<i;
           for(int j=0;j<group.Length;j++)if(r.mirrors[j].link==q.link)group[i]|=1<<j;
        }
    }
    public int Rotate(int mask,char command){
        if(command=='.')return mask;
        for(int i=0;i<group.Length;i++)if(Map.mirrors[i].id[0]==command)return mask^group[i];
        throw new ArgumentException("No such mirror");
    }
    public Beam Cast(int mask,bool describe=true){
        var m=Map;var b=new Beam();
        foreach(var s in m.sources){
            var pts=describe?new List<Dot>{new Dot(s.x,s.y)}:null;
            var seen=new bool[4*grid.Length];
            int x=s.x,y=s.y,d=s.dir;
            while(true){
                x+=DX[d];y+=DY[d];
                if(x<0||x>=m.width||y<0||y>=m.height){
                   pts?.Add(new Dot(x-DX[d]*.5f,y-DY[d]*.5f));break;
                }
                int id=y*m.width+x,k=4*id+d;
                if(seen[k]){b.Loops++;pts?.Add(new Dot(x,y));break;}
                seen[k]=true;b.Steps++;
                int c=grid[id];
                if(c==0)continue;
                pts?.Add(new Dot(x,y));
                if(c==-1)break;
                if(c< -1){b.Lit|=1<<(-2-c);break;}
                int face=(mask>>(c-1))&1;
                d=reflect[face*4+d];
            }
            if(describe)b.Paths.Add(pts);
        }
        b.All=b.Lit==((1<<m.eyes.Length)-1);
        return b;
    }
 }
 [Serializable] public sealed class Note {
    public string layout,seq;
 }
 public readonly struct Change {
    public readonly int At,Mask,Lit,N,Steps,Loops;
    public readonly bool Open,Raised;
    public readonly char Command;
    public Change(Round z,bool raised,char c){
        At=z.Seq.Length;Mask=z.Mask;Lit=z.Light.Lit;N=z.N;
        Open=z.Open;Raised=raised;Command=c;Steps=z.Light.Steps;Loops=z.Light.Loops;
    }
 }
 public sealed class Round {
    public readonly Compass Board;
    public string Seq { get; private set; }="";
    public Beam Light { get; private set; }
    public int Mask { get; private set; }
    public int N { get; private set; }
    public bool Open { get; private set; }
    public event Action<Change> Changed;
    bool dispatch;
    public Round(Compass board,bool view=true){
        Board=board; Mask=board.Initial; Light=board.Cast(Mask,view);
    }
    public Change Step(char c,bool view=true){
        if(dispatch)throw new InvalidOperationException("Nested move");
        if(Seq.Length>=4096)throw new InvalidOperationException("Full");
        int m=Board.Rotate(Mask,c);
        var b=Board.Cast(m,view);
        Mask=m;Light=b;
        N=b.All?Math.Min(N+1,Board.Map.need):0;
        bool raised=!Open&&N==Board.Map.need;Open|=raised;Seq+=c;
        var item=new Change(this,raised,c);
        try{dispatch=true;Changed?.Invoke(item);}finally{dispatch=false;}
        return item;
    }
    public Note Save()=>new Note{layout=Board.Map.Signature(),seq=Seq};
    public static Round Read(Compass board,Note record){
        if(record==null||record.layout!=board.Map.Signature()||record.seq==null||record.seq.Length>4096)throw new ArgumentException("Layout/record");
        var z=new Round(board);
        for(int i=0;i<record.seq.Length;i++)z.Step(record.seq[i],i==record.seq.Length-1);
        return z;
    }
 }
}
public static class Demo232 {
 static void Require(bool b){if(!b)throw new System.Exception("Check failed");}
 public static void Main(string[] args){
   var b=new Tides.Moon.Compass(Tides.Moon.Room.Spring());
   var r=new Tides.Moon.Round(b);
   int count=0;
   r.Changed+=x=>{if(x.Raised)count++;};
   foreach(var c in "ab..a")r.Step(c);
   Require(count==1&&r.N==0&&r.Open);
   var n=Tides.Moon.Round.Read(b,r.Save());
   Require(n.Seq==r.Seq&&n.Open&&n.N==0);
   if(args.Length>0){
    using(var o=new System.IO.BinaryWriter(new System.IO.FileStream(args[0],System.IO.FileMode.CreateNew))){
     int j=0;
     for(int i=0;i<19683;i++){
      var z=new Tides.Moon.Round(b,false);
      for(int t=i,k=0;k<9;k++,t/=3){
       var e=z.Step("ab."[t%3],false);
       foreach(var x in new int[]{e.Mask,e.Lit,e.N,e.Open?1:0,e.Raised?1:0,e.Steps,e.Loops})o.Write((byte)x);
       j++;
      }
     }
     System.Console.WriteLine(j);
    }
   }
   System.Console.WriteLine("spring ab..a opened exactly once and restored");
 }
}
