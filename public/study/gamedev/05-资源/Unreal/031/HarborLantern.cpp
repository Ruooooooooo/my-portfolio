#include "HarborLantern.h"
#include "Components/BoxComponent.h"
#include "Components/StaticMeshComponent.h"
#include "GameFramework/Pawn.h"
#include "Materials/MaterialInstanceDynamic.h"

AHarborLantern::AHarborLantern()
{
    PrimaryActorTick.bCanEverTick = false;
    Body = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Body"));
    SetRootComponent(Body);
    Body->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    Reach = CreateDefaultSubobject<UBoxComponent>(TEXT("Reach"));
    Reach->SetupAttachment(Body);
    Reach->SetBoxExtent(FVector(180.f, 180.f, 150.f));
    Reach->SetCollisionEnabled(ECollisionEnabled::QueryOnly);
    Reach->SetCollisionResponseToAllChannels(ECR_Ignore);
    Reach->SetCollisionResponseToChannel(ECC_Pawn, ECR_Overlap);
    Reach->SetGenerateOverlapEvents(true);
}

void AHarborLantern::BeginPlay()
{
    Super::BeginPlay();
    RuntimeMat = Body->CreateDynamicMaterialInstance(0);
    if (!RuntimeMat)
        UE_LOG(LogTemp, Warning, TEXT("%s: check Body material slot 0"), *GetName());
    ApplyGlow();
}

void AHarborLantern::ApplyGlow()
{
    if (RuntimeMat)
        RuntimeMat->SetScalarParameterValue(TEXT("Glow"),
            bLit ? FMath::Clamp(GlowWhenOn, 0.f, 12.f) : 0.f);
}

bool AHarborLantern::TryToggle(APawn* Visitor)
{
    if (!IsValid(Visitor) || !RuntimeMat ||
        !Reach->IsOverlappingActor(Visitor))
        return false;
    bLit = !bLit;
    ApplyGlow();
    OnLampVisualChanged(bLit);
    return true;
}
