#if !UNITY_5_3_OR_NEWER
using System;
namespace HarborBook.Coast
{
    // A fixed 10 metre square centred on the origin. X goes right, Z goes up.
    public sealed class TrampleGrid
    {
        public const int N=128;
        public readonly float[] pressure=new float[N*N];
        public void Relax(float dt,float halfSeconds)
        {
            float f=(float)Math.Pow(.5,Math.Max(dt,0)/Math.Max(.01f,halfSeconds));
            for(int i=0;i<pressure.Length;i++)pressure[i]*=f;
        }
        public void Stroke(float x0,float z0,float x1,float z1,float radius,float force=1)
        {
            float dx=x1-x0,dz=z1-z0,d2=dx*dx+dz*dz;
            float r=Math.Max(.02f,radius),f=Math.Min(1,Math.Max(0,force));
            int Pix(float a)=>(int)Math.Floor((a/10+.5)*N);
            int l=Math.Max(0,Pix(Math.Min(x0,x1)-r)),b=Math.Max(0,Pix(Math.Min(z0,z1)-r));
            int h=Math.Min(N-1,Pix(Math.Max(x0,x1)+r)),t=Math.Min(N-1,Pix(Math.Max(z0,z1)+r));
            for(int j=b;j<=t;j++)for(int i=l;i<=h;i++)
            {
                float x=10*((i+.5f)/N-.5f)-x0,z=10*((j+.5f)/N-.5f)-z0;
                float u=d2<1e-9f?0:Math.Min(1,Math.Max(0,(x*dx+z*dz)/d2));
                x-=u*dx;z-=u*dz;
                float a=Math.Max(0,1-(x*x+z*z)/(r*r));
                int k=j*N+i;
                pressure[k]=Math.Max(pressure[k],f*a*a*(3-2*a));
            }
        }
        public void ReadR8(byte[] dst)
        {
            if(dst.Length!=N*N)throw new ArgumentException("Expected 128x128");
            for(int i=0;i<dst.Length;i++)dst[i]=(byte)(pressure[i]*255+.5f);
        }
    }
}
static class Check087
{
    static void Check(bool yes){if(!yes)throw new Exception("TrampleGrid check failed");}
    static void Main(string[] args)
    {
        var g=new HarborBook.Coast.TrampleGrid();
        g.Stroke(-1,-1.2f,2.7f,-1.2f,.68f);
        g.Stroke(1.95f,-1.2f,1.63f,1.9f,.62f);
        var bytes=new byte[128*128];g.ReadR8(bytes);
        int k=48*128+64;
        Check(bytes[k]>250 && bytes[0]==0);
        if(args.Length==1)System.IO.File.WriteAllBytes(args[0],bytes);
        float v=g.pressure[k];g.Relax(.25f,.5f);g.Relax(.25f,.5f);
        Check(Math.Abs(g.pressure[k]-.5f*v)<.00001);
        g.Stroke(0,-1.2f,0,-1.2f,.29f);
        Check(g.pressure[k]>.99f);
        g.Stroke(8,0,8,0,.35f);
        Check(g.pressure[64*128+127]==0);
        Console.WriteLine("Continuous segment, half life, zero-length stamp and outside bounds OK");
    }
}
#endif
