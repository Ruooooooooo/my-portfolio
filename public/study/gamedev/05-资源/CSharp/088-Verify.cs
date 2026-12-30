#if !UNITY_5_3_OR_NEWER
using System;
namespace HarborBook.Coast
{
    // Same five directions as 088-Gerstner.shader. Coordinates are local to the 24 m patch.
    public static class WaveProbe
    {
        public struct Params
        {
            public int countMode;
            public double seconds,depth,gain,chop;
        }
        public struct Point
        {
            public double x,y,z;
            public Point(double x,double y,double z){this.x=x;this.y=y;this.z=z;}
        }
        static readonly double[,] Waves={
            {2,1,.355},{1,-3,.169},{4,3,.113},{-6,4,.058},{3,9,.036}
        };
        public static Point At(double x,double z,Params p)
        {
            double X=x,Z=z,H=0,scale=Math.PI*2/24.0;
            for(int j=0;j<(p.countMode==2?5:1);j++)
            {
                double m=Waves[j,0],n=Waves[j,1],A=Waves[j,2]*p.gain;
                double norm=Math.Sqrt(m*m+n*n),k=scale*norm;
                double wt=Math.Sqrt(9.81*k*Math.Tanh(k*p.depth))*p.seconds;
                double phase=scale*(m*(x+12)+n*(z+12))-wt;
                double off=(p.countMode==0?0:p.chop)*A*Math.Cos(phase);
                H+=A*Math.Sin(phase);X+=off*m/norm;Z+=off*n/norm;
            }
            return new Point(X,H,Z);
        }
        public static bool TryFixed(double x,double z,Params p,out Point point,out double error,
            double tolerance=.001,int budget=20)
        {
            double u=x,v=z;
            point=new Point();error=double.PositiveInfinity;
            for(int j=0;j<budget;j++)
            {
                point=At(u,v,p);
                double dx=x-point.x,dz=z-point.z;
                error=Math.Sqrt(dx*dx+dz*dz);
                if(error<=tolerance)return Math.Abs(u)<=12 && Math.Abs(v)<=12;
                u+=dx;v+=dz;
            }
            return false;
        }
    }
}
namespace HarborBook.Coast
{
    static class Verify
    {
        static void Main()
        {
            var p=new WaveProbe.Params{countMode=2,gain=1,chop=.74,depth=3};
            double max=0,miss=0;
            for(int j=0;j<=180;j++)
            {
                p.seconds=j/60.0;
                if(!WaveProbe.TryFixed(0,0,p,out var r,out double d))throw new Exception("missing sample");
                max=Math.Max(max,d);miss=Math.Max(miss,Math.Abs(r.y-WaveProbe.At(0,0,p).y));
                if(j%45==0)Console.WriteLine("{0:F2}s   y={1:F5} m   residual={2:E3} m",p.seconds,r.y,d);
            }
            Console.WriteLine("max residual={0:E4} m, direct height error max={1:F5} m",max,miss);
            if(max>.001||miss<.001)throw new Exception("unexpected result");
            if(WaveProbe.TryFixed(30,30,p,out _,out _))throw new Exception("outside");
            p.countMode=0;
            if(!WaveProbe.TryFixed(0,0,p,out var a,out double e)||e!=0)throw new Exception("sine");
        }
    }
}
#endif
