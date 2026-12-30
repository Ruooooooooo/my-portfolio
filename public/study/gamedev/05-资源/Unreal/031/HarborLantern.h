#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "HarborLantern.generated.h"

class UStaticMeshComponent;
class UBoxComponent;
class UMaterialInstanceDynamic;
class APawn;

UCLASS(Blueprintable)
class AHarborLantern : public AActor
{
    GENERATED_BODY()
public:
    AHarborLantern();

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category="Lantern")
    TObjectPtr<UStaticMeshComponent> Body;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category="Lantern")
    TObjectPtr<UBoxComponent> Reach;

    UPROPERTY(EditAnywhere, BlueprintReadOnly, Category="Lantern",
              meta=(ClampMin="0.0", ClampMax="12.0"))
    float GlowWhenOn = 4.f;

    UPROPERTY(VisibleInstanceOnly, BlueprintReadOnly, Transient, Category="Lantern")
    bool bLit = false;

    UFUNCTION(BlueprintCallable, Category="Lantern")
    bool TryToggle(APawn* Visitor);

    UFUNCTION(BlueprintImplementableEvent, Category="Lantern")
    void OnLampVisualChanged(bool bIsOn);

protected:
    virtual void BeginPlay() override;

private:
    UPROPERTY(Transient)
    TObjectPtr<UMaterialInstanceDynamic> RuntimeMat;

    void ApplyGlow();
};
