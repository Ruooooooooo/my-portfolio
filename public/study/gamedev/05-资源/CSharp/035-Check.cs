using System;

enum Reason { Ready, InvalidSize, TooLarge, Empty }

static class Review
{
    public static Reason Validate(int w, int h, int edge, long visible)
    {
        if (w <= 0 || h <= 0 || edge <= 0 || visible < 0 ||
            visible > (long)w * h) return Reason.InvalidSize;
        if (Math.Max(w, h) > edge) return Reason.TooLarge;
        if (visible == 0) return Reason.Empty;
        return Reason.Ready;
    }
}

static class Tests
{
    static int failed;
    static void Case(string id, int w, int h, int limit, long visible, Reason expected)
    {
        var actual = Review.Validate(w, h, limit, visible);
        bool ok = actual == expected;
        if (!ok) ++failed;
        Console.WriteLine($"{id} {w}x{h} limit={limit} visible={visible}" +
                          $" expected={expected} actual={actual} pass={ok}");
    }

    static int Main()
    {
        Case("edge",400,399,400,1,Reason.Ready);
        Case("tall",1,401,400,1,Reason.TooLarge);
        Case("empty",320,320,400,0,Reason.Empty);
        Case("negative",-1,1,400,0,Reason.InvalidSize);
        Case("priority",401,1,400,0,Reason.TooLarge);
        Case("overflow",65536,65536,65536,4294967296L,Reason.Ready);
        Case("impossible",1,1,400,2,Reason.InvalidSize);
        Console.WriteLine("failures=" + failed);
        return failed == 0 ? 0 : 1;
    }
}
