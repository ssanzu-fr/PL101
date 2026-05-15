# ─────────────────────────────────────────────────────────────────────────────
#  main.py  —  Python entry point for SOXIA Analytics Dashboard
#  PL101 Role : Reports + Analytics + PDF generation
#  Loads      : SoxiaAnalytics.dll (C# DLL) via pythonnet
#  Receives   : survey.ini path as sys.argv[1] from C# CLI
# ─────────────────────────────────────────────────────────────────────────────

import sys
import os
import tkinter as tk
from tkinter import messagebox

# ── Locate the survey.ini path passed from C# CLI ────────────────────────────
# C# calls: python main.py "C:\path\to\survey.ini"
INI_PATH = sys.argv[1] if len(sys.argv) > 1 else None

# ── Locate the DLL next to main.py ───────────────────────────────────────────
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DLL_PATH   = os.path.join(SCRIPT_DIR, "SoxiaAnalytics.dll")

# ── Load the C# DLL via pythonnet ─────────────────────────────────────────────
analytics_data = None

try:
    import clr                                          # pip install pythonnet
    clr.AddReference(DLL_PATH)                         # load the compiled DLL
    from SoxiaAnalytics import SurveyLoader            # import the C# class

    if INI_PATH and os.path.exists(INI_PATH):
        loader         = SurveyLoader(INI_PATH)        # instantiate C# class
        result         = loader.Compute()              # call C# computation

        # Convert C# AnalyticsResult into a plain Python dict
        # (zip parallel string[] and int[] arrays back into dicts)
        analytics_data = {
            "total"      : result.TotalResponses,
            "top_role"   : result.MostCommonRole,
            "top_category": result.TopCategory,
            "top_source" : result.TopSource,
            "roles"      : dict(zip(list(result.RoleKeys),
                                    list(result.RoleValues))),
            "categories" : dict(zip(list(result.CategoryKeys),
                                    list(result.CategoryValues))),
            "ages"       : dict(zip(list(result.AgeKeys),
                                    list(result.AgeValues))),
            "sources"    : dict(zip(list(result.SourceKeys),
                                    list(result.SourceValues))),
            "experience" : dict(zip(list(result.ExperienceKeys),
                                    list(result.ExperienceValues))),
        }
    else:
        # INI not found — show empty state
        analytics_data = {
            "total": 0, "top_role": "N/A",
            "top_category": "N/A", "top_source": "N/A",
            "roles": {}, "categories": {},
            "ages": {}, "sources": {}, "experience": {},
        }

except ImportError:
    # pythonnet not installed — fall back to built-in Python INI reader
    print("[WARN] pythonnet not found. Falling back to Python-native INI reader.")
    print("       Install with: pip install pythonnet")
    from core.analytics import load_survey_data
    analytics_data = load_survey_data(INI_PATH)

except Exception as e:
    print(f"[ERROR] DLL load failed: {e}")
    print("        Make sure SoxiaAnalytics.dll is next to main.py")
    print("        and was compiled for the same .NET version as pythonnet.")
    # Still show dashboard with empty data rather than crashing
    analytics_data = {
        "total": 0, "top_role": "N/A",
        "top_category": "N/A", "top_source": "N/A",
        "roles": {}, "categories": {},
        "ages": {}, "sources": {}, "experience": {},
    }

# ── Launch the Tkinter dashboard ──────────────────────────────────────────────
from ui.dashboard_view import DashboardView

root = tk.Tk()
DashboardView(root, analytics_data, INI_PATH)
root.mainloop()