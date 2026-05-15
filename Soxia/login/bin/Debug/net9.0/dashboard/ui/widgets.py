import tkinter as tk
from ui.theme import *

class StatCard(tk.Frame):
    def __init__(self, parent, title, value):
        super().__init__(
            parent,
            bg=BG_CARD,
            # Swapped #DDDDDD for the Deep Blue Glow
            highlightbackground=GLOW_BLUE, 
            highlightthickness=1
        )

        self.configure(padx=20, pady=15)

        # Title Label (Small muted text)
        tk.Label(
            self,
            text=title,
            bg=BG_CARD,
            fg=TEXT_SEC,
            font=FONT_SMALL
        ).pack(anchor="w")

        # Value Label (The "Glow" number)
        tk.Label(
            self,
            text=value,
            bg=BG_CARD,
            # Swapped GREEN_DARK for ACCENT_CYAN
            fg=ACCENT_CYAN, 
            font=("Segoe UI", 22, "bold")
        ).pack(anchor="w", pady=(8, 0))