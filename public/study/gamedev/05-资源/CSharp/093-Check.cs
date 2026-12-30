#if !UNITY_5_3_OR_NEWER
using System;
namespace HarborBook.Coast
{
    public struct HarborWeather
    {
        public double water,snow;
        public float rain,flakes,dust,fog,cover,sun;
        public void Segment(double seconds,double rainRate,double deposit,double melt,double dry)
        {
            if(seconds<=0)return;
            if(rainRate<0||deposit<0||melt<0||dry<0)throw new ArgumentOutOfRangeException("rates");
            double a=deposit+melt,b=rainRate+melt+dry;
            double inf=a>0?deposit/a:snow;
            double start=snow;
            double x=Math.Exp(-a*seconds),y=Math.Exp(-b*seconds);
            double link=Math.Abs(a-b)<1e-9?seconds*x:(x-y)/(b-a);
            snow=inf+(start-inf)*x;
            if(b>0)
            {
                double eq=(rainRate+melt*inf)/b;
                water=eq+(water-eq)*y+melt*(start-inf)*link;
            }
            water=Math.Max(0,Math.Min(1,water));
            snow=Math.Max(0,Math.Min(1,snow));
        }
        public static HarborWeather At(double time)
        {
            var w=new HarborWeather();
            double Span(double x,double y)=>Math.Max(0,Math.Min(y,time)-x);
            w.Segment(Span(0,8),0,0,0,.075);
            w.Segment(Span(8,18),.29,0,0,.018);
            w.Segment(Span(18,30),0,0,0,.091);
            w.Segment(Span(30,48),0,.14,0,.046);
            w.Segment(Span(48,64),0,0,.146,.043);
            w.Segment(Span(64,1e6),0,0,.109,.127);
            int k=time<8?0:time<18?1:time<30?2:time<48?3:time<64?4:time<78?5:6;
            w.rain=k==1?1:0;
            w.flakes=k==3?1:0;
            w.dust=k==5?.86f:0;
            w.fog=k==1?.76f:k==2?.51f:k==3?.62f:k==4?.31f:k==5?.24f:.1f;
            w.cover=k==1?.725f:k==2?.5f:k==3?.62f:k==5?.31f:.37f;
            w.sun=k==1?16:k==2?13:k==3?29:k==4?25:k==5?8:21;
            return w;
        }
    }
}
namespace HarborBook.Coast
{
    class Verify093
    {
        static void Test(double r,double d,double m,double loss)
        {
            var a=new HarborWeather{water=.17,snow=.81};
            var b=a;a.Segment(10,r,d,m,loss);
            for(int i=0;i<600;i++)b.Segment(1.0/60,r,d,m,loss);
            if(Math.Abs(a.water-b.water)>1e-9 || Math.Abs(a.snow-b.snow)>1e-9)
                throw new Exception("Time subdivision mismatch");
        }
        static void Main()
        {
            Test(.29,0,0,.018);Test(0,0,.146,.043);Test(0,0,.1,0);Test(.08,.05,.025,.013);
            foreach(int t in new int[]{5,8,12,18,22,30,43,48,53,57,64,70,82})
            {
                var s=HarborWeather.At(t);Console.WriteLine("{0}   W={1:F5} S={2:F5}",t,s.water,s.snow);
            }
        }
    }
}
#endif
