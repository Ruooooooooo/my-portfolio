#include "LunarRulesLibrary.h"
#include "MoonKernel232.h"

static void SetPath232(FLunarTurn232& Out, const Moon232::Ray& R)
{
    Out.Turns.Reset();
    for (int i = 0; i < R.length; ++i)
        Out.Turns.Add(FIntPoint(R.point[i].x, R.point[i].y));
    Out.bLit = R.lit != 0;
}
bool ULunarRulesLibrary::StepMoon232(FLunarTurn232 Previous, int32 Action, FLunarTurn232& Next)
{
    Next = Previous;
    Next.bJustOpened = false;
    Moon232::State C;
    C.mask = Previous.Faces;
    C.streak = Previous.Streak;
    C.open = Previous.bOpen ? 1 : 0;
    if (!C.Move(Action)) return false;
    Next.Faces = C.mask;
    Next.Streak = C.streak;
    Next.bOpen = C.open != 0;
    Next.bJustOpened = C.raised != 0;
    SetPath232(Next, C.path);
    return true;
}
FLunarTurn232 ULunarRulesLibrary::PreviewMoon232(FLunarTurn232 Current)
{
    Current.bJustOpened = false;
    SetPath232(Current, Moon232::Trace(Current.Faces));
    return Current;
}
