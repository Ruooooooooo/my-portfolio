using UnityEngine;

// 放到有 3D Collider 的箱子根节点。拖动平面经过初次抓取点。
public sealed class DeckDrag : MonoBehaviour
{
    public Camera view;
    public Transform deck;
    [Range(0.001f, 0.5f)] public float minCos = 0.03f;
    [Min(0.1f)] public float maxDistance = 150f;
    public LayerMask pickLayers = ~0;

    Plane plane;
    Vector3 offset;
    bool dragging;

    void OnDisable() => dragging = false;
    void OnApplicationFocus(bool focused) { if (!focused) dragging = false; }

    void Update()
    {
        if (!view || !deck || !Input.GetMouseButton(0))
        {
            dragging = false;
            return;
        }
        Ray ray = view.ScreenPointToRay(Input.mousePosition);
        if (Input.GetMouseButtonDown(0))
        {
            dragging = false;
            if (!Physics.Raycast(ray, out RaycastHit pick, maxDistance,
                                 pickLayers, QueryTriggerInteraction.Ignore)) return;
            if (pick.transform != transform &&
                !pick.transform.IsChildOf(transform)) return;
            plane = new Plane(deck.up, pick.point);
            offset = transform.position - pick.point;
            dragging = true;
        }
        if (!dragging || Mathf.Abs(Vector3.Dot(plane.normal, ray.direction)) < minCos)
            return;
        if (plane.Raycast(ray, out float t) && t <= maxDistance)
            transform.position = ray.GetPoint(t) + offset;
    }
}
