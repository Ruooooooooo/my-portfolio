using System;
using System.IO;
using System.Text;
namespace Ferry.Book223 {
  public sealed class Reel {
    public sealed class Cut {
      public string id;
      public int start, end, camera;
    }
    public sealed class Geom {
      public string name;
      public float[] xyz;
      public uint[] paint;
    }
    public Geom[] parts;
    public Cut[] cuts;
    public float[][] frames;
    public const int FPS = 24, Frames = 1440, Header = 15;
    static int N(BinaryReader b, int limit) {
      int v=b.ReadInt32();
      if(v<0||v>limit)throw new InvalidDataException("Invalid count");
      return v;
    }
    static string Word(BinaryReader b) {
      int n=N(b,48);
      var data=b.ReadBytes(n);
      if(n==0||data.Length!=n)throw new InvalidDataException("Invalid word");
      return Encoding.ASCII.GetString(data);
    }
    static float Number(BinaryReader b) {
      float x=b.ReadSingle();
      if(float.IsNaN(x)||float.IsInfinity(x)||Math.Abs(x)>5000f)throw new InvalidDataException("Invalid transform");
      return x;
    }
    public static Reel Read(byte[] data) {
      var r=new Reel();
      using(var b=new BinaryReader(new MemoryStream(data))) {
        if(b.ReadUInt32()!=0x504d414c||N(b,1)!=1||N(b,24)!=24||N(b,1440)!=1440)
          throw new InvalidDataException("Expected LAMP 1, 24, 1440");
        int meshes=N(b,64), nc=N(b,36), cursor=0;
        if(meshes!=28||nc==0)throw new InvalidDataException("Wrong rig");
        r.cuts=new Cut[nc];
        for(int i=0;i<nc;i++){
          var q=new Cut{id=Word(b),start=N(b,Frames),end=N(b,Frames),camera=N(b,17)};
          if(q.start!=cursor||q.end<=q.start)throw new InvalidDataException("Cut gap or overlap");
          r.cuts[i]=q;
          cursor=q.end;
        }
        if(cursor!=Frames)throw new InvalidDataException("Missing last frame");
        r.parts=new Geom[meshes];
        for(int j=0;j<meshes;j++){
          var q=new Geom{name=Word(b)};
          int n=N(b,90000);
          q.xyz=new float[9*n];
          q.paint=new uint[n];
          for(int i=0;i<n;i++){
            for(int k=0;k<9;k++)q.xyz[i*9+k]=Number(b);
            q.paint[i]=b.ReadUInt32();
          }
          r.parts[j]=q;
        }
        r.frames=new float[Frames][];
        for(int i=0;i<Frames;i++){
          var v=r.frames[i]=new float[Header+16*meshes];
          for(int j=0;j<v.Length;j++)v[j]=Number(b);
          if(v[9]<10||v[9]>120)throw new InvalidDataException("Field of view");
        }
        if(b.BaseStream.Position!=b.BaseStream.Length)throw new InvalidDataException("Unexpected data");
      }
      return r;
    }
    public int Frame(double time) {
      return Math.Min(Frames-1,Math.Max(0,(int)Math.Floor(time*FPS+1e-7)));
    }
    public Cut At(int f) {
      foreach(var q in cuts)if(q.start<=f&&f<q.end)return q;
      throw new ArgumentOutOfRangeException(nameof(f));
    }
  }
  // 离线视觉演出的一次性提示。没有改玩家背包的权限。
  public sealed class Crossing {
    public static readonly int[] Mark={511,744,866,1152,1274,1404};
    int before=-1;
    readonly bool[] sent=new bool[Mark.Length];
    public void Begin(){before=-1;Array.Clear(sent,0,sent.Length);}
    public void Scrub(int t){before=t;}
    public int Advance(int t, Action<int> send) {
      int n=0;
      for(int i=0;i<Mark.Length;i++)if(!sent[i]&&before<Mark[i]&&Mark[i]<=t) {
        sent[i]=true;n++;send?.Invoke(Mark[i]);
      }
      before=t;return n;
    }
  }
}
public static class Test223 {
  static void Need(bool ok){if(!ok)throw new Exception("Check failed");}
  public static void Main(string[] args) {
    var e=new Ferry.Book223.Crossing();
    for(int n=1;n<=1500;n++){
      e.Begin();
      int v=0;
      for(int j=0;j<1440;j+=n){v+=e.Advance(j,null);Need(e.Advance(j,null)==0);}
      v+=e.Advance(1439,null);
      Need(v==6);e.Scrub(0);Need(e.Advance(1439,null)==0);
    }
    Console.WriteLine("1500 cadences, no repeated crossings");
    if(args.Length==0)return;
    var d=Ferry.Book223.Reel.Read(File.ReadAllBytes(args[0]));
    int t=0;
    foreach(var p in d.parts)t+=p.paint.Length;
    for(int i=0;i<1440;i++){
      Need(d.Frame(i/24.0)==i&&d.Frame((i+.95)/24.0)==i);
      var q=d.At(i);Need(q.start<=i&&i<q.end);
      float[] row=d.frames[i];
      float dot=0;
      for(int j=0;j<3;j++)dot+=row[3+j]*row[6+j];
      Need(Math.Abs(dot)<1e-5);
      for(int j=15;j<row.Length;j+=16)Need(row[j+15]==1f);
    }
    Need(d.Frame(60)==1439);
    Console.WriteLine("meshes "+d.parts.Length+" tris "+t+" frames "+d.frames.Length+" cuts "+d.cuts.Length+" F1152="+d.At(1152).id);
  }
}
