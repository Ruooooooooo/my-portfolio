// 在 Unity 里文件名保留为 PaperDesk.cs。非 Unity 模式需要 System.Runtime.Serialization。
using System;
using System.Collections.Generic;
using System.Text;
#if UNITY_2022_3_OR_NEWER
using UnityEngine;
#else
using System.IO;
using System.Runtime.Serialization.Json;
#endif

namespace Delta194
{
    [Serializable]
    public sealed class Sheet
    {
        public string id, name, mode;
        public int limit, reward;
        public int[] start, goal, avoid;
        public static int Mask(int[] a, int min, int max)
        {
            if (a == null || a.Length < min || a.Length > max) throw new ArgumentException("list");
            int m = 0;
            foreach (int i in a)
            {
                if (i < 0 || i >= 25 || (m & (1 << i)) != 0) throw new ArgumentException("position");
                m |= 1 << i;
            }
            return m;
        }
        public void Check()
        {
            if (String.IsNullOrWhiteSpace(id) || String.IsNullOrWhiteSpace(name) ||
                (mode != "one" && mode != "all") || limit < 1 || limit > 6 || reward < 0 || reward > 99)
                throw new ArgumentException("fields");
            int a = Mask(start, 1, 4), b = Mask(goal, 1, 6), c = Mask(avoid, 0, 24);
            if (((a & b) | (b & c) | (a & c)) != 0) throw new ArgumentException("overlap");
        }
    }
    [Serializable]
    public sealed class Package
    {
        public string type;
        public int version;
        public Sheet[] sheets;
        // 读取已由作者端编译好的正式包。源表的继承、重复键和可解性验证在导出前完成。
        public static Package Load(string json)
        {
#if UNITY_2022_3_OR_NEWER
            var p = JsonUtility.FromJson<Package>(json);
#else
            var reader = new DataContractJsonSerializer(typeof(Package));
            Package p;
            using (var stream = new MemoryStream(Encoding.UTF8.GetBytes(json)))
                p = (Package)reader.ReadObject(stream);
#endif
            if (p == null || p.type != "press-runtime" || p.version != 1 ||
                p.sheets == null || p.sheets.Length == 0 || p.sheets.Length > 24)
                throw new ArgumentException("package");
            var ids = new HashSet<string>(StringComparer.Ordinal);
            foreach (Sheet s in p.sheets)
            {
                if (s == null || !ids.Add(s.id)) throw new ArgumentException("id");
                s.Check();
            }
            return p;
        }
    }
    public struct Run
    {
        public int ink, goal, avoid, left;
        public bool one;
        public string end;
        public static Run Start(Sheet s)
        {
            s.Check();
            return new Run { ink = Sheet.Mask(s.start, 1, 4), goal = Sheet.Mask(s.goal, 1, 6),
                avoid = Sheet.Mask(s.avoid, 0, 24), left = s.limit, one = s.mode == "one", end = "" };
        }
        // axis 0..3 是 V1..V4，4..7 是 H1..H4。one 模式只取 src 格。
        public bool Apply(int axis, int src)
        {
            if (axis < 0 || axis >= 8 || left <= 0 || end != "") return false;
            if (one && (src < 0 || src >= 25 || (ink & (1 << src)) == 0)) return false;
            int added = 0, mid = 2 * (axis % 4) + 1;
            for (int i = 0; i < 25; ++i)
            {
                if ((one && src != i) || (ink & (1 << i)) == 0) continue;
                int a = axis < 4 ? i % 5 : i / 5;
                int b = mid - a;
                if (b >= 0 && b < 5) added |= 1 << (i + (b - a) * (axis < 4 ? 1 : 5));
            }
            if ((added & ~ink) == 0) return false;
            ink |= added;
            --left;
            end = (ink & avoid) != 0 ? "smear" : (ink & goal) == goal ? "done" : left == 0 ? "out" : "";
            return true;
        }
    }
#if UNITY_2022_3_OR_NEWER
    public sealed class PaperDesk : MonoBehaviour
    {
        public TextAsset compiled;
        Package pack;
        Run state;
        int index, picked;
        string info = "";
        void Awake()
        {
            if (!compiled) { info = "Assign PrintPack.json to compiled."; return; }
            try { pack = Package.Load(compiled.text); Begin(0); }
            catch (Exception e) { info = "Rejected: " + e.Message; pack = null; }
        }
        void Begin(int i)
        {
            index = i;
            var s = pack.sheets[i];
            state = Run.Start(s);
            picked = s.start[0]; info = "";
        }
        void OnGUI()
        {
            if (pack == null) { GUI.Label(new Rect(8, 8, 600, 40), info); return; }
            var old = GUI.matrix;
            float factor = Mathf.Min(Screen.width/540f, Screen.height/510f);
            try
            {
                GUI.matrix = Matrix4x4.Scale(new Vector3(factor, factor, 1));
                GUI.Box(new Rect(6, 6, 524, 494), "");
                var s = pack.sheets[index];
                GUI.Label(new Rect(24, 12, 480, 24), s.id + "   " + s.mode + "   left " + state.left + "    reward " + s.reward);
                GUI.Label(new Rect(24, 36, 500, 24), "@ ink    O target    ~ forbidden    * selected (single)");
                for (int i=0; i<25; ++i)
                {
                    int mask = 1 << i;
                    string at = "" + (char)('A'+i%5) + (i/5+1);
                    string mark = ((state.ink & mask)!=0 ? "@" : "") + ((state.goal & mask)!=0 ? "O" : "") +
                        ((state.avoid & mask)!=0 ? "~" : "") + (state.one && picked==i ? "*" : "");
                    if (GUI.Button(new Rect(50+i%5*85,64+i/5*56,81,53),at+" "+mark) &&
                        state.one && (state.ink & mask)!=0) picked = i;
                }
                for (int i=0;i<8;i++)
                    if (GUI.Button(new Rect(50+i%4*106,349+i/4*35,102,31),(i<4?"V":"H")+(i%4+1)))
                        info = state.Apply(i, picked) ? "Printed" : "No change";
                if (GUI.Button(new Rect(50,425,150,34),"Restart")) Begin(index);
                if (GUI.Button(new Rect(207,425,150,34),"Next")) Begin((index+1)%pack.sheets.Length);
                GUI.Label(new Rect(50,463,460,30), state.end == "" ? info : state.end);
            }
            finally { GUI.matrix = old; }
        }
    }
#else
    static class Check194
    {
        static void Main(string[] a)
        {
            Package p = Package.Load(File.ReadAllText(a[0]));
            int n=0;
            foreach (string line in File.ReadLines(a[1]))
            {
                string[] t=line.Split('\t');
                Sheet sheet=Array.Find(p.sheets,x=>x.id==t[0]);
                Run s=Run.Start(sheet);
                s.ink=int.Parse(t[1]);s.left=int.Parse(t[2]);
                bool ok=s.Apply(int.Parse(t[3]),int.Parse(t[4]));
                if (ok!=(t[5]=="1")||s.ink!=int.Parse(t[6])||s.left!=int.Parse(t[7])||s.end!=t[8])
                    throw new Exception("Mismatch line "+(n+1));
                n++;
            }
            Console.WriteLine(p.sheets.Length+" sheets, "+n+" transitions OK");
        }
    }
#endif
}
