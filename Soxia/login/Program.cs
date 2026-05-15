using System;
using System.Diagnostics;
using System.IO;

// ─────────────────────────────────────────────────────────────────────────────
//  SOXIA CLI  —  PL101 C# Component
//  Role    : Survey collection + menu launcher
//  Writes  : survey.ini  (read by Python dashboard + C# DLL)
//  Launches: Python dashboard (main.py) for Reports & Analytics
//            Browser  (http://localhost:5173) for the web app
// ─────────────────────────────────────────────────────────────────────────────

class Program
{
    // survey.ini lives in the same folder as this .exe
    static readonly string IniPath = Path.Combine(
        AppDomain.CurrentDomain.BaseDirectory, "survey.ini"
    );

    // Python dashboard script lives in a subfolder called "dashboard"
    static readonly string DashboardPath = Path.Combine(
        AppDomain.CurrentDomain.BaseDirectory, "dashboard", "main.py"
    );

    // ── Entry point ──────────────────────────────────────────────────────────
    static void Main()
    {
        Console.Title = "SOXIA CLI";
        ShowWelcome();

        Console.Write("\nWould you like to take a quick survey before continuing? (Y/N): ");
        string consent = (Console.ReadLine()?.Trim().ToUpper()) ?? "";

        if (consent == "Y" || consent == "YES")
        {
            RunSurvey();
        }
        else
        {
            PrintColor("\nSkipping survey. Taking you to the menu...\n", ConsoleColor.DarkGray);
            Sleep(800);
        }

        ShowMenu();
    }

    // ── Welcome banner ───────────────────────────────────────────────────────
    static void ShowWelcome()
    {
        Console.Clear();
        PrintColor("==========================================================================", ConsoleColor.Cyan);
        PrintColor("                            PROJECT SOXIA", ConsoleColor.Cyan);
        PrintColor("==========================================================================", ConsoleColor.Cyan);
        Console.ResetColor();

        Console.WriteLine("\n  SOXIA is a digital marketplace platform designed to help students,");
        Console.WriteLine("  local businesses, and small sellers promote their products online.");
        Console.WriteLine("--------------------------------------------------------------------------");
    }

    // ── Survey ───────────────────────────────────────────────────────────────
    static void RunSurvey()
    {
        Console.Clear();
        PrintColor("======================================", ConsoleColor.DarkYellow);
        PrintColor("        SOXIA ANALYTICS SURVEY       ", ConsoleColor.DarkYellow);
        PrintColor("======================================", ConsoleColor.DarkYellow);
        Console.WriteLine("\nYour answers help us understand our users better.");
        Console.WriteLine("All responses are stored locally in survey.ini\n");

        // Q1 — Role
        string role = AskQuestion(
            "What best describes you?",
            new[] { "Student", "Undergraduate Entrepreneur", "Small Business Owner" }
        );

        // Q2 — Category
        string category = AskQuestion(
            "What product/service category interests you most?",
            new[] { "Food & Beverage", "Clothing & Fashion", "Technology & Gadgets", "Digital Products & Services" }
        );

        // Q3 — Online selling experience
        string experience = AskQuestion(
            "Have you sold products or services online before?",
            new[] { "Yes", "No" }
        );

        // Q4 — Age range
        string ageRange = AskQuestion(
            "What is your age range?",
            new[] { "Under 18", "18–22", "23–30", "30+" }
        );

        // Q5 — How they heard about SOXIA
        string source = AskQuestion(
            "How did you hear about SOXIA?",
            new[] { "Friend or Classmate", "Social Media", "School or University", "Stumbled Upon It" }
        );

        SaveSurvey(role, category, experience, ageRange, source);
    }

    // ─── Generic question prompt with validation ──────────────────────────────
    static string AskQuestion(string question, string[] options)
    {
        while (true)
        {
            Console.WriteLine($"\n{question}");
            for (int i = 0; i < options.Length; i++)
                Console.WriteLine($"  {i + 1}. {options[i]}");

            Console.Write("\nChoice: ");
            string input = Console.ReadLine()?.Trim() ?? "";

            if (int.TryParse(input, out int choice) && choice >= 1 && choice <= options.Length)
                return options[choice - 1];

            PrintColor($"  Please enter a number between 1 and {options.Length}.", ConsoleColor.Red);
        }
    }

    // ─── Save survey response to INI file ────────────────────────────────────
    // Format is standard INI so Python configparser can read it directly.
    // Section name uses timestamp to guarantee uniqueness and ordering.
    static void SaveSurvey(string role, string category, string experience,
                           string ageRange, string source)
    {
        // Timestamp-based section ID  →  USER_20240514_143022_7841
        string timestamp = DateTime.Now.ToString("yyyyMMdd_HHmmss");
        int    suffix    = new Random().Next(1000, 9999);
        string sectionId = $"USER_{timestamp}_{suffix}";

        // Build the INI block
        string block =
            $"[{sectionId}]\n" +
            $"role={role}\n" +
            $"category={category}\n" +
            $"experience={experience}\n" +
            $"age_range={ageRange}\n" +
            $"source={source}\n" +
            $"submitted={DateTime.Now:yyyy-MM-dd HH:mm:ss}\n";

        // Append to survey.ini  (creates the file if it doesn't exist)
        File.AppendAllText(IniPath, block + "\n");

        PrintColor("\n[✓] Survey saved successfully. Thank you!\n", ConsoleColor.Green);
        Sleep(1000);
    }

    // ── Main menu ────────────────────────────────────────────────────────────
    static void ShowMenu()
    {
        while (true)
        {
            Console.Clear();
            PrintColor("======================================", ConsoleColor.DarkYellow);
            PrintColor("          SOXIA — MAIN MENU          ", ConsoleColor.DarkYellow);
            PrintColor("======================================", ConsoleColor.DarkYellow);

            // Show how many survey responses are stored
            int responseCount = CountSurveyResponses();
            PrintColor($"\n  Survey responses collected: {responseCount}", ConsoleColor.DarkCyan);
            Console.WriteLine();

            Console.WriteLine("  1. Open Analytics Dashboard  (Python)");
            Console.WriteLine("  2. Open Soxia Website        (Browser → React app)");
            Console.WriteLine("  3. Retake Survey");
            Console.WriteLine("  4. Exit");
            Console.Write("\nSelect option: ");

            string option = Console.ReadLine()?.Trim() ?? "";

            switch (option)
            {
                case "1": OpenDashboard(); break;
                case "2": OpenWebsite();   break;
                case "3": RunSurvey();     break;
                case "4":
                    PrintColor("\nGoodbye! Have a great day.\n", ConsoleColor.Cyan);
                    Sleep(800);
                    Environment.Exit(0);
                    break;
                default:
                    PrintColor("\nInvalid choice. Press any key to try again.", ConsoleColor.Red);
                    Console.ReadKey();
                    break;
            }
        }
    }

    // ─── Count how many [USER_...] sections are in survey.ini ────────────────
    static int CountSurveyResponses()
    {
        if (!File.Exists(IniPath)) return 0;
        int count = 0;
        foreach (string line in File.ReadAllLines(IniPath))
            if (line.StartsWith("[USER_")) count++;
        return count;
    }

    // ─── Option 1: Open Python analytics dashboard ───────────────────────────
    static void OpenDashboard()
    {
        if (!File.Exists(DashboardPath))
        {
            PrintColor("\n[ERROR] dashboard/main.py not found.", ConsoleColor.Red);
            Console.WriteLine("  Make sure the 'dashboard' folder is next to this .exe");
            Console.WriteLine("  and contains main.py");
            Console.ReadKey();
            return;
        }

        if (!File.Exists(IniPath) || CountSurveyResponses() == 0)
        {
            PrintColor("\n[!] No survey data found yet.", ConsoleColor.Yellow);
            Console.WriteLine("  Take the survey first (option 4) so the dashboard has data to show.");
            Console.ReadKey();
            return;
        }

        try
        {
            PrintColor("\nLaunching Python Analytics Dashboard...", ConsoleColor.Cyan);

            ProcessStartInfo psi = new ProcessStartInfo
            {
                FileName        = "python",
                // Pass the INI file path so Python knows exactly where to read from
                Arguments       = $"\"{DashboardPath}\" \"{IniPath}\"",
                UseShellExecute = false,
                CreateNoWindow  = false,
            };

            Process.Start(psi);
            Sleep(1200);
            // Do NOT exit here — user can keep using the menu and re-open dashboard
        }
        catch (Exception ex)
        {
            PrintColor($"\n[ERROR] Could not launch Python: {ex.Message}", ConsoleColor.Red);
            Console.WriteLine("  Make sure Python is installed and added to PATH.");
            Console.ReadKey();
        }
    }

    // ─── Option 2: Open the React web app in the default browser ─────────────
    static void OpenWebsite()
    {
        try
        {
            Process.Start(new ProcessStartInfo
            {
                FileName        = "http://localhost:5173",
                UseShellExecute = true
            });
            PrintColor("\nOpening browser to http://localhost:5173 ...", ConsoleColor.Cyan);
            Sleep(800);
        }
        catch
        {
            PrintColor("\n[ERROR] Could not open browser.", ConsoleColor.Red);
            Console.WriteLine("  Is your React app running? Try: npm run dev");
            Console.ReadKey();
        }
    }

    // ─── Option 3: Open VB.NET launcher ─────────────────────────────────────

    // ── Utility helpers ──────────────────────────────────────────────────────
    static void PrintColor(string text, ConsoleColor color)
    {
        Console.ForegroundColor = color;
        Console.WriteLine(text);
        Console.ResetColor();
    }

    static void Sleep(int ms) => System.Threading.Thread.Sleep(ms);
}