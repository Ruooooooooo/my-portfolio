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
