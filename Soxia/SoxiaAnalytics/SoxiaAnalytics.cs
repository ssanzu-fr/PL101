// ─────────────────────────────────────────────────────────────────────────────
//  SoxiaAnalytics.cs  —  C# Class Library (compiles to SoxiaAnalytics.dll)
//  PL101 Role : DLL component — reads survey.ini and computes analytics
//  Used by    : Python (main.py) via pythonnet
//  OOP        : SurveyResponse (entity), SurveyAnalytics (service class)
// ─────────────────────────────────────────────────────────────────────────────

using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;

namespace SoxiaAnalytics
{
    // ── Entity class — represents one survey response ─────────────────────────
    public class SurveyResponse
    {
        public string SectionId  { get; set; }
        public string Role       { get; set; }
        public string Category   { get; set; }
        public string Experience { get; set; }
        public string AgeRange   { get; set; }
        public string Source     { get; set; }
        public string Submitted  { get; set; }
    }

    // ── Analytics result — returned to Python ─────────────────────────────────
    public class AnalyticsResult
    {
        public int    TotalResponses   { get; set; }
        public string MostCommonRole   { get; set; }
        public string TopCategory      { get; set; }
        public string TopSource        { get; set; }

        // These are returned as parallel string arrays so Python can iterate them
        // without needing Dictionary<> interop (simpler with pythonnet)
        public string[] RoleKeys       { get; set; }
        public int[]    RoleValues     { get; set; }

        public string[] CategoryKeys   { get; set; }
        public int[]    CategoryValues { get; set; }

        public string[] AgeKeys        { get; set; }
        public int[]    AgeValues      { get; set; }

        public string[] SourceKeys     { get; set; }
        public int[]    SourceValues   { get; set; }

        public string[] ExperienceKeys { get; set; }
        public int[]    ExperienceValues { get; set; }
    }

    // ── Service class — all computation logic lives here ──────────────────────
    public class SurveyLoader
    {
        private readonly string _iniPath;

        public SurveyLoader(string iniPath)
        {
            _iniPath = iniPath;
        }

        // ─── Read survey.ini → list of SurveyResponse objects ────────────────
        public List<SurveyResponse> LoadResponses()
        {
            var responses = new List<SurveyResponse>();

            if (!File.Exists(_iniPath))
                return responses;

            var lines        = File.ReadAllLines(_iniPath);
            SurveyResponse current = null;

            foreach (string rawLine in lines)
            {
                string line = rawLine.Trim();

                // New section like [USER_20240514_143022_7841]
                if (line.StartsWith("[USER_") && line.EndsWith("]"))
                {
                    if (current != null)
                        responses.Add(current);

                    current = new SurveyResponse
                    {
                        SectionId = line.Trim('[', ']')
                    };
                    continue;
                }

                // Key=Value line inside a section
                if (current != null && line.Contains("="))
                {
                    int    eqIdx = line.IndexOf('=');
                    string key   = line.Substring(0, eqIdx).Trim().ToLower();
                    string val   = line.Substring(eqIdx + 1).Trim();

                    switch (key)
                    {
                        case "role":       current.Role       = val; break;
                        case "category":   current.Category   = val; break;
                        case "experience": current.Experience = val; break;
                        case "age_range":  current.AgeRange   = val; break;
                        case "source":     current.Source     = val; break;
                        case "submitted":  current.Submitted  = val; break;
                    }
                }
            }

            // Don't forget the last section
            if (current != null)
                responses.Add(current);

            return responses;
        }

        // ─── Compute analytics from responses → AnalyticsResult ──────────────
        public AnalyticsResult Compute()
        {
            var responses = LoadResponses();

            if (responses.Count == 0)
            {
                return new AnalyticsResult
                {
                    TotalResponses   = 0,
                    MostCommonRole   = "N/A",
                    TopCategory      = "N/A",
                    TopSource        = "N/A",
                    RoleKeys         = Array.Empty<string>(),
                    RoleValues       = Array.Empty<int>(),
                    CategoryKeys     = Array.Empty<string>(),
                    CategoryValues   = Array.Empty<int>(),
                    AgeKeys          = Array.Empty<string>(),
                    AgeValues        = Array.Empty<int>(),
                    SourceKeys       = Array.Empty<string>(),
                    SourceValues     = Array.Empty<int>(),
                    ExperienceKeys   = Array.Empty<string>(),
                    ExperienceValues = Array.Empty<int>(),
                };
            }

            // Count each field using LINQ
            var roles      = CountField(responses, r => r.Role);
            var categories = CountField(responses, r => r.Category);
            var ages       = CountField(responses, r => r.AgeRange);
            var sources    = CountField(responses, r => r.Source);
            var experience = CountField(responses, r => r.Experience);

            return new AnalyticsResult
            {
                TotalResponses   = responses.Count,
                MostCommonRole   = roles.OrderByDescending(kv => kv.Value).First().Key,
                TopCategory      = categories.OrderByDescending(kv => kv.Value).First().Key,
                TopSource        = sources.OrderByDescending(kv => kv.Value).First().Key,

                RoleKeys         = roles.Keys.ToArray(),
                RoleValues       = roles.Values.ToArray(),

                CategoryKeys     = categories.Keys.ToArray(),
                CategoryValues   = categories.Values.ToArray(),

                AgeKeys          = ages.Keys.ToArray(),
                AgeValues        = ages.Values.ToArray(),

                SourceKeys       = sources.Keys.ToArray(),
                SourceValues     = sources.Values.ToArray(),

                ExperienceKeys   = experience.Keys.ToArray(),
                ExperienceValues = experience.Values.ToArray(),
            };
        }

        // ─── Helper: group by a field and count occurrences ───────────────────
        private Dictionary<string, int> CountField(
            List<SurveyResponse> responses,
            Func<SurveyResponse, string> selector)
        {
            return responses
                .Select(selector)
                .Where(v => !string.IsNullOrWhiteSpace(v))
                .GroupBy(v => v)
                .OrderByDescending(g => g.Count())
                .ToDictionary(g => g.Key, g => g.Count());
        }
    }
}