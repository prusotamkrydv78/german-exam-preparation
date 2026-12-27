namespace A2Api;

/// <summary>The levels, as in levels.ts of the website. Every stage has one number: A2 is 1 to 20, A1 is 101 to 112.</summary>
public static class Levels
{
    public static bool IsLevel(string? s) => s is "a1" or "a2";
    /// <summary>"" means all levels.</summary>
    public static string Clean(string? s) => IsLevel(s) ? s! : "";
    public static bool IsStage(int n) => n is >= 1 and <= 20 or >= 101 and <= 112;
}
