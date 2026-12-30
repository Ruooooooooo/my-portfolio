using System;
using System.Collections.Generic;

enum Stage { Closed, Boarding, Sailing }
sealed class Rules
{
    public readonly int Seats, TravelTicks;
    public Rules(int seats, int travel)
    {
        if (seats < 1 || travel < 1) throw new ArgumentException();
        Seats = seats;
        TravelTicks = travel;
    }
}

sealed class Board
{
    public event Action<int, string> Changed;
    public void Post(int trip, string message) => Changed?.Invoke(trip, message);
}

sealed class Ferry
{
    readonly Board bus;
    readonly Rules rules;
    readonly HashSet<int> crew = new HashSet<int>();
    public Stage State { get; private set; }
    public int Trip { get; private set; }
    public int Left { get; private set; }
    public int Count => crew.Count;

    public Ferry(Board bus, Rules rules)
    {
        this.bus = bus;
        this.rules = rules;
        State = Stage.Closed;
    }

    public bool Open()
    {
        if (State != Stage.Closed) return false;
        ++Trip;
        State = Stage.Boarding;
        bus.Post(Trip, "open");
        return true;
    }

    public bool Join(int ticketTrip, int id)
    {
        if (State != Stage.Boarding || ticketTrip != Trip ||
            Count >= rules.Seats || !crew.Add(id)) return false;
        if (Count == rules.Seats)
        {
            State = Stage.Sailing;
            Left = rules.TravelTicks;
        }
        bus.Post(Trip, "seat " + id + " -> " + State);
        return true;
    }

    public void Tick()
    {
        if (State != Stage.Sailing || --Left != 0) return;
        State = Stage.Closed;
        crew.Clear();
        bus.Post(Trip, "arrived");
    }
}

sealed class Toast
{
    public string Text = "";
}

static class Program
{
    static readonly Stack<Toast> spare = new Stack<Toast>();
    static int created, shown;
    static void Show(int trip, string s)
    {
        Toast t;
        if (spare.Count == 0) { t = new Toast(); created++; }
        else t = spare.Pop();
        if (t.Text != "") throw new Exception("stale text");
        t.Text = $"#{trip} {s}";
        Console.WriteLine(t.Text);
        shown++;
        t.Text = "";
        spare.Push(t);
    }

    static void Check(bool ok)
    {
        if (!ok) throw new Exception("failed");
    }

    public static void Main()
    {
        Board bus = new Board();
        bus.Changed += Show;
        Ferry f = new Ferry(bus, new Rules(2, 3));
        Check(f.Open() && !f.Open());
        Check(f.Join(1, 8) && !f.Join(1, 8));
        Check(f.Join(1, 9) && !f.Join(1, 10));
        f.Tick(); f.Tick();
        Check(f.Left == 1 && f.State == Stage.Sailing);
        f.Tick();
        Check(f.Count == 0 && f.State == Stage.Closed);
        bus.Changed -= Show;
        Check(f.Open() && !f.Join(1, 10) && f.Join(2, 8));
        Check(shown == 4 && created == 1);
        Console.WriteLine($"trip={f.Trip} occupied={f.Count} shown={shown} new={created}");
    }
}
