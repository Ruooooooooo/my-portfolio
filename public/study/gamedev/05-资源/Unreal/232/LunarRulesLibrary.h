#pragma once
#include "CoreMinimal.h"
#include "Kismet/BlueprintFunctionLibrary.h"
#include "LunarRulesLibrary.generated.h"

USTRUCT(BlueprintType)
struct FLunarTurn232
{
    GENERATED_BODY()
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category="Lunar")
    int32 Faces = 3;
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category="Lunar")
    int32 Streak = 0;
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category="Lunar")
    bool bOpen = false;
    UPROPERTY(BlueprintReadOnly, Category="Lunar")
    bool bLit = false;
    UPROPERTY(BlueprintReadOnly, Category="Lunar")
    bool bJustOpened = false;
    UPROPERTY(BlueprintReadOnly, Category="Lunar")
    TArray<FIntPoint> Turns;
};

UCLASS()
class ULunarRulesLibrary : public UBlueprintFunctionLibrary
{
    GENERATED_BODY()
public:
    // In the classic room only. 0 = mirror A, 1 = mirror B, 2 = wait.
    UFUNCTION(BlueprintCallable, Category="Lunar")
    static bool StepMoon232(FLunarTurn232 Previous, int32 Action, FLunarTurn232& Next);

    UFUNCTION(BlueprintPure, Category="Lunar")
    static FLunarTurn232 PreviewMoon232(FLunarTurn232 Current);
};
