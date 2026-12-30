using System;
using System.Collections.Generic;

struct Input
{
    public int Id, Step;
    public Input(int id, int step) { Id = id; Step = step; }
}

sealed class Client
{
    readonly List<Input> pending = new List<Input>();
    public int X { get; private set; }
    public int Ack { get; private set; }

    public void Predict(Input next)
    {
        pending.Add(next);
        X += next.Step;
    }
    public void Snapshot(int through, int x)
    {
        if (through <= Ack) return;
        Ack = through;
        pending.RemoveAll(input => input.Id <= through);
        X = x;
        foreach (Input i in pending) X += i.Step;
    }
}
static class Program
{
    static void Check(bool ok)
    {
        if (!ok) throw new Exception("unexpected position");
    }
    public static void Main()
    {
        Client c = new Client();
        var seq = new[] { new Input(1,2), new Input(2,2), new Input(3,1) };
        foreach (var i in seq) c.Predict(i);
        Console.WriteLine($"predicted x={c.X}");
        Check(c.X == 5);

        int server = 0;
        for (int i=0; i<2; i++) server = Math.Min(3, server + seq[i].Step);
        c.Snapshot(2, server);
        Console.WriteLine($"ack 2 -> x={c.X}");
        Check(c.X == 4);
        c.Snapshot(1, 2);
        c.Snapshot(2, 3);
        Check(c.X == 4);

        server = Math.Min(3, server + seq[2].Step);
        c.Snapshot(3, server);
        Console.WriteLine($"ack 3 -> x={c.X}");
        Check(c.X == 3 && c.Ack == 3);
    }
}
