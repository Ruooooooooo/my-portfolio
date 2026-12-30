using System;
using System.Collections.Generic;

readonly struct Receipt
{
    public readonly int Id;
    public readonly int Spent;
    public readonly int Remaining;
    public Receipt(int id, int spent, int remaining)
    { Id=id; Spent=spent; Remaining=remaining; }
}

interface ICost { int PerCrate { get; } }
sealed class Standard : ICost { public int PerCrate => 3; }
sealed class ReuseOffcuts : ICost { public int PerCrate => 2; }

abstract class Display
{
    public void Show(Receipt r) { Console.WriteLine(Render(r)); }
    protected abstract string Render(Receipt r);
}
sealed class Board : Display
{
    protected override string Render(Receipt r)
        => $"工单 {r.Id}，用木板 {r.Spent}，余 {r.Remaining}";
}

sealed class Workshop
{
    public int Wood { get; private set; }
    int id;
    public event Action<Receipt> Crafted;
    public Workshop(int wood)
    {
        if(wood<0) throw new ArgumentOutOfRangeException(nameof(wood));
        Wood=wood;
    }
    public int Preview(ICost rule)
    {
        int cost=rule.PerCrate;
        if(cost<=0) throw new ArgumentOutOfRangeException(nameof(rule));
        return Wood/cost;
    }
    public bool TryOne(ICost rule)
    {
        int price=rule.PerCrate;
        if(price<=0) throw new ArgumentOutOfRangeException(nameof(rule));
        if(Wood<price) return false;
        Wood-=price;
        var receipt=new Receipt(++id,price,Wood);
        Crafted?.Invoke(receipt);
        return true;
    }
}

class WorkshopDemo
{
    static void Main()
    {
        var shop=new Workshop(8);
        var log=new List<Receipt>();
        Display board=new Board();
        ICost standard=new Standard(), reuse=new ReuseOffcuts();
        shop.Crafted+=log.Add;
        shop.Crafted+=board.Show;
        Console.WriteLine($"普通 {shop.Preview(standard)}，余料方案 {shop.Preview(reuse)}");
        shop.TryOne(standard);
        shop.Crafted-=board.Show;
        shop.TryOne(reuse);
        shop.Crafted+=board.Show;
        shop.TryOne(standard);
        bool accepted=shop.TryOne(standard);
        Console.WriteLine($"最后一次成功 {accepted}，历史 {log.Count} 条");
        if(accepted || shop.Wood!=0 || log.Count!=3 || log[0].Remaining!=5)
            throw new Exception("工坊状态与回执不一致");
        shop.Crafted-=board.Show;
        shop.Crafted-=log.Add;
    }
}
