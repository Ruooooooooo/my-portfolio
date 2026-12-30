using UnityEngine;
namespace HarborBook.Coast
{
    [RequireComponent(typeof(Renderer))]
    public sealed class WeatherScrub : MonoBehaviour
    {
        [Range(0,90)]public float seconds=12;
        public bool play;
        [Range(0,3)]public float rate=1;
        [Range(0,1)]public float manualFlash;
        [SerializeField]float film,coverSnow;
        Renderer mr;
        MaterialPropertyBlock block,before;
        void OnEnable()
        {
            mr=GetComponent<Renderer>();
            block=new MaterialPropertyBlock();before=new MaterialPropertyBlock();
            mr.GetPropertyBlock(block);mr.GetPropertyBlock(before);
        }
        void LateUpdate()
        {
            if(play)seconds=Mathf.Min(90,seconds+rate*Time.deltaTime);
            var w=HarborWeather.At(seconds);
            film=(float)w.water;coverSnow=(float)w.snow;
            block.SetFloat("_Rain",w.rain);block.SetFloat("_Fall",w.flakes);block.SetFloat("_Dust",w.dust);
            block.SetFloat("_Fog",w.fog);block.SetFloat("_Elevation",w.sun);block.SetFloat("_Cover",w.cover);
            block.SetFloat("_Wet",film);block.SetFloat("_Snow",coverSnow);
            block.SetFloat("_Flash",manualFlash);block.SetFloat("_Seconds",seconds);
            mr.SetPropertyBlock(block);
        }
        void OnDisable(){if(mr&&before!=null)mr.SetPropertyBlock(before.isEmpty?null:before);}
    }
}
