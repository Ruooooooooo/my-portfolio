// C# 9. Methods have no static board. Use a separate Pond instance for each map.
using System;

namespace HarborBook.Tiles
{
    public sealed class Pond
    {
        static readonly int[] DX = { 0,1,0,-1,1,1,-1,-1 };
        static readonly int[] DY = { -1,0,1,0,-1,1,1,-1 };
        public int Width { get; }
        public int Height { get; }
        readonly bool[] wet;
        readonly int[] output;

        public Pond(string code)
        {
            if (code == null) throw new ArgumentNullException(nameof(code));
            string[] rows = code.Split('/');
            Width=rows[0].Length;
            Height=rows.Length;
            if (Width<1 || Width>64 || Height<1 || Height>48)
                throw new ArgumentException("board dimensions");
            wet=new bool[Width*Height];
            output=new int[wet.Length];
            for(int y=0; y<Height; y++) {
                if(rows[y].Length!=Width) throw new ArgumentException("uneven rows");
                for(int x=0; x<Width; x++) {
                    char c=rows[y][x];
                    if(c!='0' && c!='1') throw new ArgumentException("unknown cell");
                    wet[y*Width+x]=c=='1';
                }
            }
            for(int y=0;y<Height;y++)
                for(int x=0;x<Width;x++) UpdateCell(x,y);
        }
        static int Spin(int n)
        {
            return ((n & 0x77)<<1) | ((n & 0x88)>>3);
        }
        public static int Describe(int raw)
        {
            if(raw<0||raw>255) throw new ArgumentOutOfRangeException(nameof(raw));
            int n=raw & 15;
            if((raw&19)==19) n|=16;
            if((raw&38)==38) n|=32;
            if((raw&76)==76) n|=64;
            if((raw&137)==137) n|=128;
            int s=n, lowest=n;
            for(int i=1;i<4;i++) {
                s=Spin(s);
                if(s<lowest) lowest=s;
            }
            int r=0;
            for(s=lowest; s!=n; s=Spin(s)) r++;
            return raw|(n<<8)|(lowest<<16)|(r<<24);
        }
        public bool Inside(int x,int y) => x>=0 && y>=0 && x<Width && y<Height;
        bool IsWet(int x,int y) => Inside(x,y) && wet[y*Width+x];
        void UpdateCell(int x,int y)
        {
            if(!Inside(x,y)) return;
            int k=y*Width+x;
            if(!wet[k]) {output[k]=-1;return;}
            int m=0;
            for(int d=0;d<8;d++)
                if(IsWet(x+DX[d],y+DY[d])) m|=1<<d;
            output[k]=Describe(m);
        }
        public int Read(int x,int y)=>Inside(x,y)?output[y*Width+x]:-2;
        public bool Toggle(int x,int y)
        {
            if(!Inside(x,y)) return false;
            int at=y*Width+x;
            wet[at]=!wet[at];
            for(int j=y-1;j<=y+1;j++)
                for(int i=x-1;i<=x+1;i++) UpdateCell(i,j);
            return true;
        }
        public int[] Snapshot() => (int[])output.Clone();
    }
#if !UNITY_5_3_OR_NEWER
    static class Demo
    {
        static void Check(bool ok) { if(!ok)throw new Exception("Pond check"); }
        static void Main(string[] args)
        {
            if(args.Length==1 && args[0]=="--gray") {
                var state=new Pond("0000/0000/0000/0000");
                int old=0;
                for(int id=0;id<65536;++id){
                    int gray=id^(id>>1);
                    int delta=old^gray;
                    if(delta!=0){
                        int bit=0;
                        while((delta & (1<<bit))==0)bit++;
                        Check(state.Toggle(bit%4,bit/4));
                    }
                    Console.WriteLine(string.Join(",",state.Snapshot()));
                    old=gray;
                }
                return;
            }
            if(args.Length==1 && args[0]=="--batch") {
                string s;
                while((s=Console.ReadLine())!=null)
                    Console.WriteLine(string.Join(",",new Pond(s).Snapshot()));
                return;
            }
            if(args.Length==1 && args[0]=="--table") {
                for(int i=0;i<256;i++)Console.WriteLine(Pond.Describe(i));
                return;
            }
            if(args.Length==1 && args[0]=="--test") {
                var p=new Pond("011/010/000");
                int[] a=p.Snapshot();
                Check(p.Read(1,1)==Pond.Describe(17));
                Check(p.Toggle(2,1)&&p.Read(1,1)==Pond.Describe(19));
                Check(a[4]==Pond.Describe(17)&&p.Read(-1,0)==-2&&!p.Toggle(3,0));
                foreach(string bad in new[]{"","/0","00/0","2","1/","10a",new string('0',65)}){
                    try { new Pond(bad); Check(false); }
                    catch(ArgumentException) {}
                }
                Console.WriteLine("OK");
                return;
            }
            var model=new Pond(args.Length==0?"011/010/000":args[0]);
            foreach(int v in model.Snapshot()){
                if(v<0)Console.WriteLine("-");
                else Console.WriteLine($"{v&255} {(v>>8)&255} {(v>>16)&255} {v>>24}");
            }
        }
    }
#endif
}
