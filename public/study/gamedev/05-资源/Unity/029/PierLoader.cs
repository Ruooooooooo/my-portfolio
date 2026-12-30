using UnityEngine;
using UnityEngine.SceneManagement;

public sealed class PierLoader : MonoBehaviour
{
    [SerializeField] string pierName = "Pier";
    bool busy;

    [ContextMenu("Toggle Pier In Play")]
    public void TogglePier()
    {
        if (!Application.isPlaying || busy) return;
        Scene s = SceneManager.GetSceneByName(pierName);
        AsyncOperation op = s.isLoaded
            ? SceneManager.UnloadSceneAsync(s)
            : SceneManager.LoadSceneAsync(pierName, LoadSceneMode.Additive);
        if (op == null) { Debug.LogError("Check the Pier scene", this); return; }
        busy = true;
        op.completed += done => busy = false;
    }
}
