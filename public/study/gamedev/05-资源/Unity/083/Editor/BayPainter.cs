// Select a spare, axis-aligned Terrain. Outputs a NEW TerrainData asset only.
// Existing TerrainData is not changed, and the result is NOT assigned automatically.
using UnityEditor;
using UnityEngine;
namespace HarborBook.Coast
{
    public static class BayPainter
    {
        [MenuItem("Harbor Book/083/Create four-layer data copy")]
        public static void Paint()
        {
            var go=Selection.activeGameObject;
            var t=go?go.GetComponent<Terrain>():null;
            var src=t?t.terrainData:null;
            if(!t||!src||src.alphamapLayers!=4||src.alphamapResolution>1024||
                t.transform.rotation!=Quaternion.identity||t.transform.lossyScale!=Vector3.one)
            {
                Debug.LogWarning("Select a Terrain with 4 layers and alphamap resolution <=1024, no rotation or scale.");
                return;
            }
            var copy=Object.Instantiate(src);
            try
            {
                int w=src.alphamapWidth,h=src.alphamapHeight;
                var map=new float[h,w,4];
                for(int j=0;j<h;j++)for(int i=0;i<w;i++)
                {
                    float u=(i+.5f)/w,v=(j+.5f)/h;
                    float y=t.transform.position.y+src.GetInterpolatedHeight(u,v);
                    float ny=src.GetInterpolatedNormal(u,v).y;
                    float rock=1-Ramp(.62f,.8f,ny);
                    float sand=1-Ramp(.88f,2.48f,y);
                    float dx=Mathf.Abs((u-.5f)*src.size.x-5*Mathf.Sin(v*8));
                    float path=(1-Ramp(1.02f,1.95f,dx))*(1-rock);
                    map[j,i,0]=sand*(1-rock)*(1-path);
                    map[j,i,1]=(1-sand)*(1-rock)*(1-path);
                    map[j,i,2]=rock*(1-path);
                    map[j,i,3]=path;
                }
                copy.SetAlphamaps(0,0,map);
                string file=AssetDatabase.GenerateUniqueAssetPath("Assets/BayPainted.asset");
                AssetDatabase.CreateAsset(copy,file);
                EditorGUIUtility.PingObject(copy);
                Debug.Log("Check new TerrainData at "+file,copy);
            }
            finally{if(!AssetDatabase.Contains(copy))Object.DestroyImmediate(copy);}
        }
        static float Ramp(float lo,float hi,float t)
        {
            float k=Mathf.InverseLerp(lo,hi,t);
            return k*k*(3-2*k);
        }
    }
}
