using UnityEngine;

[RequireComponent(typeof(Camera))]
public sealed class DepthWitness : MonoBehaviour
{
    [SerializeField] Vector2 uv = new Vector2(.5f,.5f);
    [SerializeField, Min(.001f)] float cellSize = 1f;
    [SerializeField] LayerMask layers = ~0;

    [ContextMenu("Measure Witness")]
    void Measure()
    {
        var cam = GetComponent<Camera>();
        var ray = cam.ViewportPointToRay(new Vector3(uv.x, uv.y, 0));
        Physics.SyncTransforms();
        if (!Physics.Raycast(ray, out RaycastHit hit, cam.farClipPlane * 4f,
                             layers, QueryTriggerInteraction.Ignore))
        {
            Debug.Log("No collider", this);
            return;
        }
        Vector3 v = cam.WorldToViewportPoint(hit.point);
        float length = Vector3.Distance(cam.transform.position, hit.point);
        float z = v.z;
        if (z < cam.nearClipPlane || z > cam.farClipPlane)
        {
            Debug.Log("Outside clip planes", this);
            return;
        }
        Vector3Int cell = Vector3Int.FloorToInt(hit.point / Mathf.Max(.001f, cellSize));
        int odd = (cell.x + cell.y + cell.z) & 1;
        Debug.Log($"hit={hit.collider.name} world={hit.point.ToString("F4")} " +
                  $"viewDepth={z:F5} length={length:F5} " +
                  $"cell={cell} odd={odd}", this);
    }
}
