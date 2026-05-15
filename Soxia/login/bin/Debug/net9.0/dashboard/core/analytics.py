import configparser
import os
from collections import Counter

# ── Find survey.ini ───────────────────────────────────────────────────────────
#
# File layout after you copy dashboard/ next to login.exe:
#
#   net9.0/
#   ├── login.exe
#   ├── survey.ini          ← we need to reach THIS
#   └── dashboard/
#       ├── main.py
#       ├── core/
#       │   └── analytics.py   ← we are HERE
#       └── ui/
#
# From analytics.py:
#   __file__                   = net9.0/dashboard/core/analytics.py
#   os.path.dirname(__file__)  = net9.0/dashboard/core/
#   go up once  → dirname      = net9.0/dashboard/
#   go up again → dirname      = net9.0/              ← survey.ini lives here

_CORE_DIR      = os.path.dirname(os.path.abspath(__file__))   # .../dashboard/core
_DASHBOARD_DIR = os.path.dirname(_CORE_DIR)                   # .../dashboard
_ROOT_DIR      = os.path.dirname(_DASHBOARD_DIR)              # .../net9.0  (next to login.exe)

INI_PATH = os.path.join(_ROOT_DIR, "survey.ini")

# ── Legacy normalization maps ─────────────────────────────────────────────────
# Old entries written before label-mapping was added stored raw numbers.
# These dicts convert them to the same readable labels the C# code now writes.

_ROLE_MAP = {
    "1": "Student",
    "2": "Undergraduate",
    "3": "Small Business Owner",
}

_CATEGORY_MAP = {
    "1": "Food",
    "2": "Clothing",
    "3": "Technology",
    "4": "Digital Products",
}

_EXPERIENCE_MAP = {
    "1": "Yes",
    "2": "No",
}

_AGE_MAP = {
    "1": "Under 18",
    "2": "18-22",
    "3": "23-30",
    "4": "30+",
}

_SOURCE_MAP = {
    "1": "Friend/Classmate",
    "2": "Social Media",
    "3": "School/University",
    "4": "Stumbled Upon It",
}


def _normalize(value: str, mapping: dict) -> str:
    """Return the human-readable label for a value.
    If the value is already a label (new entries) it passes through unchanged.
    If it is a legacy numeric key it gets converted via the mapping."""
    return mapping.get(value, value)


def load_survey_data(custom_ini_path=None) -> dict:
    """
    Reads survey.ini and returns analytics summary.
    """

    empty = {
        "total": 0,
        "roles": {},
        "categories": {},
        "experience": {},
    }

    path = custom_ini_path or INI_PATH

    if not os.path.exists(path):
        return empty

    config = configparser.ConfigParser()
    config.read(path, encoding="utf-8")

    roles, categories, experience = [], [], []

    for section in config.sections():

        if not section.startswith("USER_"):
            continue

        raw_role = config.get(section, "role", fallback="Unknown")
        raw_category = config.get(section, "category", fallback="Unknown")
        raw_experience = config.get(section, "experience", fallback="Unknown")

        roles.append(_normalize(raw_role, _ROLE_MAP))
        categories.append(_normalize(raw_category, _CATEGORY_MAP))
        experience.append(_normalize(raw_experience, _EXPERIENCE_MAP))

    if not roles:
        return empty

    return {
        "total": len(roles),
        "roles": dict(Counter(roles)),
        "categories": dict(Counter(categories)),
        "experience": dict(Counter(experience)),
    }