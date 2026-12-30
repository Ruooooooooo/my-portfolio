using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

[RequireComponent(typeof(BoxCollider))]
public sealed class LampStation : MonoBehaviour
{
    [SerializeField] LampSpec spec = null;
    [SerializeField] Light beacon = null;
    [SerializeField] Animator lever = null;
    [SerializeField] Button button = null;
    [SerializeField] Image stateChip = null;
    readonly HashSet<Collider> visitors = new HashSet<Collider>();
    bool lit;

    void Awake()
    {
        if (!spec || !beacon || !button || !stateChip || !GetComponent<BoxCollider>().isTrigger)
        {
            Debug.LogError("Assign lamp fields and enable Is Trigger", this);
            enabled = false;
            return;
        }
        lit = spec.initialLit;
        beacon.color = spec.tint;
        beacon.intensity = spec.intensity;
    }

    void OnEnable()
    {
        button.onClick.AddListener(Toggle);
        Refresh();
    }

    void OnDisable()
    {
        if (button == null) return;
        button.onClick.RemoveListener(Toggle);
        visitors.Clear();
        button.interactable = false;
    }

    void OnTriggerStay(Collider other)
    {
        if (isActiveAndEnabled && other.attachedRigidbody != null &&
            other.attachedRigidbody.CompareTag("Player") && visitors.Add(other))
            Refresh();
    }

    void OnTriggerExit(Collider other)
    {
        if (visitors.Remove(other)) Refresh();
    }

    static bool Gone(Collider c) =>
        c == null || !c.enabled || !c.gameObject.activeInHierarchy ||
        c.attachedRigidbody == null || !c.attachedRigidbody.CompareTag("Player");

    void Update()
    {
        if (visitors.Count > 0 && visitors.RemoveWhere(Gone) > 0) Refresh();
    }

    public void Toggle()
    {
        visitors.RemoveWhere(Gone);
        if (!isActiveAndEnabled || visitors.Count == 0) return;
        lit = !lit;
        Refresh();
        Debug.Log($"{name} lit={lit}, contacts={visitors.Count}", this);
    }

    void Refresh()
    {
        button.interactable = visitors.Count > 0;
        beacon.enabled = lit;
        stateChip.color = lit ? spec.tint : Color.gray;
        if (lever != null) lever.SetBool("Lit", lit);
    }
}
