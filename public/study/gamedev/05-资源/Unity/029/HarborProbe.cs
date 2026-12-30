using UnityEngine;
using UnityEngine.SceneManagement;

public sealed class HarborProbe : MonoBehaviour
{
    [SerializeField] string station = "Pier-A";
    [SerializeField] int detailFrames = 4;
    int firstFrame, fixedSteps, uses;

    void Mark(string message)
    {
        Debug.Log($"[{station} {GetInstanceID()} f{Time.frameCount} " +
                  $"{gameObject.scene.name}] {message}", this);
    }

    void Awake() => Mark("Awake");

    void OnEnable()
    {
        firstFrame = Time.frameCount;
        fixedSteps = 0;
        ++uses;
        SceneManager.sceneLoaded += Loaded;
        Mark("Enable #" + uses);
    }

    void Loaded(Scene scene, LoadSceneMode mode) =>
        Mark("Loaded " + scene.name + " " + mode);

    void Start() => Mark("Start");
    void FixedUpdate() => ++fixedSteps;

    void Update()
    {
        if (Time.frameCount - firstFrame < detailFrames)
            Mark("Update after " + fixedSteps + " fixed steps");
        fixedSteps = 0;
    }

    void LateUpdate()
    {
        if (Time.frameCount - firstFrame < detailFrames) Mark("LateUpdate");
    }

    void OnDisable()
    {
        SceneManager.sceneLoaded -= Loaded;
        Mark("Disable");
    }

    void OnDestroy() => Mark("Destroy");
}
