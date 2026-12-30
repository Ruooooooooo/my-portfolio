using System;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;

public static class HarborBuild
{
    [MenuItem("Harbor/Build Windows Candidate")]
    public static void Run()
    {
        string[] scenes = EditorBuildSettings.scenes.Where(s => s.enabled)
            .Select(s => s.path).ToArray();
        if (scenes.Length == 0 || scenes.Any(p => !File.Exists(p)))
            throw new InvalidOperationException("No valid scene list");
        if (Path.GetFileNameWithoutExtension(scenes[0]) != "Harbor")
            throw new InvalidOperationException("Expected Harbor as first scene");
        var target = BuildTarget.StandaloneWindows64;
        if (EditorUserBuildSettings.activeBuildTarget != target)
            throw new InvalidOperationException("Choose Windows x64 first");
        string stamp = DateTime.UtcNow.ToString("yyyyMMdd-HHmmss-fff");
        string folder = Path.Combine("Builds", "Harbor-" + stamp);
        if (Directory.Exists(folder)) throw new IOException("New folder required");
        Directory.CreateDirectory(folder);
        var options = new BuildPlayerOptions
        {
            scenes = scenes,
            locationPathName = Path.Combine(folder, "Harbor.exe"),
            target = target,
            options = BuildOptions.None
        };
        var report = BuildPipeline.BuildPlayer(options);
        if (report == null) throw new InvalidOperationException("No BuildReport");
        var s = report.summary;
        string line = $"result={s.result} bytes={s.totalSize} " +
                      $"errors={s.totalErrors} warnings={s.totalWarnings} " +
                      $"unity={Application.unityVersion}\n" + string.Join("\n", scenes);
        File.WriteAllText(Path.Combine(folder, "build-record.txt"), line);
        Debug.Log(line);
        if (s.result != BuildResult.Succeeded)
            throw new InvalidOperationException("Build failed: " + folder);
    }
}
