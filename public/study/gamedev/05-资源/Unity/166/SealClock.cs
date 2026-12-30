using System;

namespace HarborBook.Seal166
{
    public enum Result { Ready, Safe, Block, Hit, Cancel }
    public struct Command
    {
        public int X,Z;
        public bool Guard,Cancel;
        public Command(int dx,int dz,bool guard=false,bool cancel=false)
        {X=dx;Z=dz;Guard=guard;Cancel=cancel;}
    }
    public sealed class SealClock
    {
        public int Frame {get;private set;}=-1;
        public int GuardAt {get;private set;}=-1;
        public double X {get;private set;}=.8;
        public double Z {get;private set;}=0;
        public int Health {get;private set;}=100;
        public int Judgements {get;private set;}=0;
        public Result Verdict {get;private set;}=Result.Ready;
        public bool Shield => GuardAt>=0 && Frame>=GuardAt && Frame-GuardAt<9;
        public double Distance => Math.Sqrt(X*X+Z*Z);

        public Result Step(Command c)
        {
            if(Frame>=72)throw new InvalidOperationException("end");
            if(c.X< -1||c.X>1||c.Z< -1||c.Z>1)throw new ArgumentOutOfRangeException();
            Frame++;
            if(c.Guard && GuardAt<0)GuardAt=Frame;
            double stride=.08/Math.Max(1,Math.Sqrt(c.X*c.X+c.Z*c.Z));
            X=Math.Max(-4.3,Math.Min(4.3,X+c.X*stride));
            Z=Math.Max(-2.88,Math.Min(2.88,Z+c.Z*stride));
            if(Verdict!=Result.Ready)return Result.Ready;
            if(c.Cancel && Frame<=36)return Verdict=Result.Cancel;
            if(Frame!=36)return Result.Ready;
            Judgements++;
            if(Distance>2.4+1e-9)return Verdict=Result.Safe;
            if(Shield)return Verdict=Result.Block;
            Health-=30;
            return Verdict=Result.Hit;
        }
        // Return the new notification (Ready if none); read Verdict for the held state.
        public void AdvanceTo(int target,Func<int,Command> read,Action<int,Result> emit)
        {
            if(target<Frame||target>72)throw new ArgumentOutOfRangeException(nameof(target));
            while(Frame<target)
            {
                var e=Step(read(Frame+1));
                if(e!=Result.Ready)emit?.Invoke(Frame,e);
            }
        }
    }
}
