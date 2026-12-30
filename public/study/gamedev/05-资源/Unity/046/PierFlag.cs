using UnityEngine;

[RequireComponent(typeof(MeshFilter), typeof(MeshRenderer))]
public sealed class PierFlag : MonoBehaviour
{
    [SerializeField,Range(1,128)] int columns = 48;
    [SerializeField,Range(1,64)] int rows = 16;
    Mesh owned;
    Mesh previous;

    void OnEnable()
    {
        var filter = GetComponent<MeshFilter>();
        previous = filter.sharedMesh;
        int w = Mathf.Clamp(columns,1,128), h = Mathf.Clamp(rows,1,64);
        int n = (w+1)*(h+1);
        var pos = new Vector3[n];
        var uv = new Vector2[n];
        var color = new Color[n];
        var indices = new int[6*w*h];
        int k=0;
        for (int y=0; y<=h; y++)
        for (int x=0; x<=w; x++)
        {
            int a=y*(w+1)+x;
            float u=x/(float)w, v=y/(float)h;
            pos[a]=new Vector3(1.5f*(u-.5f),.86f*(v-.5f),0);
            uv[a]=new Vector2(u,v);
            color[a]=new Color(u*u,0,0,1);
            if(x==w || y==h) continue;
            int b=a+1, c=a+w+1, d=c+1;
            indices[k++]=c; indices[k++]=d; indices[k++]=b;
            indices[k++]=c; indices[k++]=b; indices[k++]=a;
        }
        owned=new Mesh { name = "Pier Flag" };
        owned.vertices=pos;
        owned.uv=uv;
        owned.colors=color;
        owned.triangles=indices;
        owned.bounds=new Bounds(Vector3.zero,new Vector3(1.54f,1.44f,.70f));
        filter.sharedMesh=owned;
    }

    void OnDisable()
    {
        var filter=GetComponent<MeshFilter>();
        if(filter && filter.sharedMesh==owned) filter.sharedMesh=previous;
        if(owned) Destroy(owned);
    }
}
