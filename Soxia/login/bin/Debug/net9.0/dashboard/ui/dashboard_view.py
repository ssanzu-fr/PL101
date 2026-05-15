# ─────────────────────────────────────────────────────────────────────────────
#  dashboard_view.py  —  Tkinter GUI for SOXIA Analytics Dashboard
#  Now receives pre-computed data from main.py (computed by C# DLL)
#  Added: PDF report generation, age + source panels
# ─────────────────────────────────────────────────────────────────────────────

import tkinter as tk
from tkinter import messagebox, filedialog
import sys
import os
from matplotlib.backends.backend_tkagg import FigureCanvasTkAgg
from matplotlib.figure import Figure
from ui.theme import *
from ui.widgets import StatCard

# ── PDF generation (fpdf2) ────────────────────────────────────────────────────
try:
    from fpdf import FPDF
    PDF_AVAILABLE = True
except ImportError:
    PDF_AVAILABLE = False


class DashboardView:
    def __init__(self, root, analytics_data: dict, ini_path: str = None):
        self.root      = root
        self.data      = analytics_data        # pre-computed dict from DLL
        self.ini_path  = ini_path

        self.root.title("SOXIA Analytics Dashboard")
        self.root.geometry("1280x780")
        self.root.configure(bg=BG_ROOT)
        self.root.resizable(True, True)

        self.build()

    def build(self):
        self.topbar()
        self.summary_cards()

        # Scrollable main area for panels
        canvas_frame = tk.Frame(self.root, bg=BG_ROOT)
        canvas_frame.pack(fill="both", expand=True)

        self.analytics_panels(canvas_frame)
        self.bottom_status()

    # ── Top bar ───────────────────────────────────────────────────────────────
    def topbar(self):
        top = tk.Frame(self.root, bg=BG_ROOT, height=80)
        top.pack(fill="x")

        left = tk.Frame(top, bg=BG_ROOT)
        left.pack(side="left", padx=20)

        tk.Label(
            left, text="SOXIA", bg=BG_ROOT, fg=ACCENT_CYAN,
            font=("Georgia", 26, "bold")
        ).pack(side="left", pady=16)

        tk.Label(
            left, text=" / Analytics Dashboard",
            bg=BG_ROOT, fg=TEXT_MUTED,
            font=("Segoe UI", 12)
        ).pack(side="left", pady=26)

        # Right side — PDF button + Exit button
        right = tk.Frame(top, bg=BG_ROOT)
        right.pack(side="right", padx=20, pady=20)

        btn_pdf = tk.Button(
            right, text="⬇  Export PDF",
            bg=GLOW_BLUE, fg=TEXT_INV,
            font=("Segoe UI", 10, "bold"),
            padx=16, pady=5, relief="flat",
            cursor="hand2",
            command=self.export_pdf
        )
        btn_pdf.pack(side="left", padx=(0, 10))

        btn_exit = tk.Button(
            right, text="✕  Exit",
            bg=BG_CARD, fg=ACCENT_CYAN,
            font=("Segoe UI", 10, "bold"),
            padx=16, pady=5, relief="flat",
            highlightbackground=GLOW_BLUE,
            highlightthickness=1,
            cursor="hand2",
            command=self.root.destroy
        )
        btn_exit.pack(side="left")

    # ── Summary stat cards ────────────────────────────────────────────────────
    def summary_cards(self):
        wrap = tk.Frame(self.root, bg=BG_ROOT)
        wrap.pack(fill="x", padx=18, pady=10)

        cards = [
            ("TOTAL RESPONSES",    str(self.data.get("total", 0))),
            ("MOST COMMON USER",   self.data.get("top_role", "N/A")),
            ("TOP CATEGORY",       self.data.get("top_category", "N/A")),
            ("TOP TRAFFIC SOURCE", self.data.get("top_source", "N/A")),
        ]

        for title, val in cards:
            c = StatCard(wrap, title, val)
            c.pack(side="left", expand=True, fill="x", padx=5)

    # ── Analytics panels ──────────────────────────────────────────────────────
    def analytics_panels(self, parent):
        # Row 1: Category bar chart + Role demographics
        row1 = tk.Frame(parent, bg=BG_ROOT)
        row1.pack(fill="both", expand=True, padx=18, pady=(6, 4))
        self.category_panel(row1)
        self.role_panel(row1)

        # Row 2: Age distribution + Source of awareness
        row2 = tk.Frame(parent, bg=BG_ROOT)
        row2.pack(fill="both", expand=True, padx=18, pady=(4, 6))
        self.age_panel(row2)
        self.source_panel(row2)

    # ── Panel: Product categories (bar chart) ─────────────────────────────────
    def category_panel(self, parent):
        panel = self._make_panel(parent, "■  Product Categories")

        fig = Figure(figsize=(5, 3), dpi=90, facecolor=BG_CARD)
        ax  = fig.add_subplot(111, facecolor=BG_CARD)

        cats = self.data.get("categories", {})
        if cats:
            bars = ax.bar(list(cats.keys()), list(cats.values()), color=ACCENT_CYAN, width=0.5)
            ax.bar_label(bars, color=TEXT_PRI, fontsize=9)
            ax.set_title("Category Distribution", color=TEXT_PRI, fontsize=10)
            ax.tick_params(colors=TEXT_SEC, which="both", labelsize=8)
            labels = list(cats.keys())
            values = list(cats.values())

            x = range(len(labels))

            ax.bar(x, values, color=ACCENT_CYAN, width=0.5)
            ax.set_xticks(x)
            ax.set_xticklabels(labels, rotation=15, ha="right", fontsize=7)
        else:
            ax.text(0.5, 0.5, "No data yet", color=TEXT_MUTED,
                    ha="center", va="center", transform=ax.transAxes)

        for spine in ax.spines.values():
            spine.set_color(GLOW_BLUE)

        FigureCanvasTkAgg(fig, master=panel).get_tk_widget().pack(
            fill="both", expand=True, padx=12, pady=12
        )

    # ── Panel: User roles (progress bars) ────────────────────────────────────
    def role_panel(self, parent):
        body = self._make_panel(parent, "■  User Demographics")
        roles = self.data.get("roles", {})
        total = max(sum(roles.values()), 1) if roles else 1

        for role, count in roles.items():
            pct = round((count / total) * 100)
            row = tk.Frame(body, bg=BG_CARD)
            row.pack(fill="x", pady=8, padx=12)

            tk.Label(
                row, text=role, bg=BG_CARD, fg=TEXT_PRI,
                font=("Segoe UI", 10, "bold"), width=22, anchor="w"
            ).pack(side="left")

            bar_bg = tk.Frame(row, bg=PROGRESS_BG, height=18)
            bar_bg.pack(side="left", fill="x", expand=True, padx=8)

            fill_w = max(int(pct * 2), 2)
            tk.Frame(bar_bg, bg=ACCENT_CYAN, width=fill_w, height=18).place(x=0, y=0)

            tk.Label(
                row, text=f"{count} ({pct}%)", bg=BG_CARD, fg=ACCENT_CYAN,
                font=("Segoe UI", 9, "bold")
            ).pack(side="right")

        if not roles:
            tk.Label(body, text="No data yet", bg=BG_CARD, fg=TEXT_MUTED,
                     font=("Segoe UI", 10)).pack(pady=20)

    # ── Panel: Age range (pie chart) ─────────────────────────────────────────
    def age_panel(self, parent):
        panel = self._make_panel(parent, "■  Age Range Distribution")

        fig = Figure(figsize=(5, 3), dpi=90, facecolor=BG_CARD)
        ax  = fig.add_subplot(111, facecolor=BG_CARD)

        ages = self.data.get("ages", {})
        colors = [ACCENT_CYAN, GLOW_BLUE, "#4ade80", "#f59e0b", "#f87171"]

        if ages:
            wedges, texts, autotexts = ax.pie(
                list(ages.values()),
                labels=list(ages.keys()),
                colors=colors[:len(ages)],
                autopct="%1.0f%%",
                textprops={"color": TEXT_PRI, "fontsize": 8},
                startangle=90
            )
            for at in autotexts:
                at.set_color(BG_ROOT)
                at.set_fontsize(8)
            ax.set_title("Age Range", color=TEXT_PRI, fontsize=10)
        else:
            ax.text(0.5, 0.5, "No data yet", color=TEXT_MUTED,
                    ha="center", va="center", transform=ax.transAxes)

        FigureCanvasTkAgg(fig, master=panel).get_tk_widget().pack(
            fill="both", expand=True, padx=12, pady=12
        )

    # ── Panel: Source of awareness (horizontal bar) ───────────────────────────
    def source_panel(self, parent):
        panel = self._make_panel(parent, "■  How Users Found SOXIA")

        fig = Figure(figsize=(5, 3), dpi=90, facecolor=BG_CARD)
        ax  = fig.add_subplot(111, facecolor=BG_CARD)

        sources = self.data.get("sources", {})
        if sources:
            bars = ax.barh(list(sources.keys()), list(sources.values()),
                           color=GLOW_BLUE, height=0.5)
            ax.bar_label(bars, color=TEXT_PRI, fontsize=9, padding=4)
            ax.set_title("Traffic Source", color=TEXT_PRI, fontsize=10)
            ax.tick_params(colors=TEXT_SEC, which="both", labelsize=8)
            ax.set_xlim(0, max(sources.values()) + 2)
        else:
            ax.text(0.5, 0.5, "No data yet", color=TEXT_MUTED,
                    ha="center", va="center", transform=ax.transAxes)

        for spine in ax.spines.values():
            spine.set_color(GLOW_BLUE)

        FigureCanvasTkAgg(fig, master=panel).get_tk_widget().pack(
            fill="both", expand=True, padx=12, pady=12
        )

    # ── Bottom status bar ─────────────────────────────────────────────────────
    def bottom_status(self):
        status = tk.Frame(self.root, bg=BG_ROOT, height=32)
        status.pack(fill="x")

        src = f"  Source: {self.ini_path}" if self.ini_path else "  Source: survey.ini"
        tk.Label(
            status, text="● SYSTEM ONLINE", bg=BG_ROOT, fg=ACCENT_CYAN,
            font=("Segoe UI", 9, "bold")
        ).pack(side="left", padx=14, pady=6)

        tk.Label(
            status, text=src, bg=BG_ROOT, fg=TEXT_MUTED,
            font=("Segoe UI", 8)
        ).pack(side="left", padx=4, pady=6)

        tk.Label(
            status,
            text=f"Powered by C# DLL + Python",
            bg=BG_ROOT, fg=TEXT_MUTED,
            font=("Segoe UI", 8)
        ).pack(side="right", padx=14, pady=6)

    # ── PDF Export ────────────────────────────────────────────────────────────
    def export_pdf(self):
        if not PDF_AVAILABLE:
            messagebox.showerror(
                "Missing Library",
                "fpdf2 is not installed.\n\nRun: pip install fpdf2"
            )
            return

        # Ask where to save
        save_path = filedialog.asksaveasfilename(
            defaultextension=".pdf",
            filetypes=[("PDF files", "*.pdf")],
            initialfile="SOXIA_Analytics_Report.pdf",
            title="Save Analytics Report"
        )
        if not save_path:
            return

        try:
            self._generate_pdf(save_path)
            messagebox.showinfo("PDF Exported", f"Report saved to:\n{save_path}")
        except Exception as e:
            messagebox.showerror("Export Failed", str(e))

    def _generate_pdf(self, path: str):
        pdf = FPDF()
        pdf.add_page()
        pdf.set_auto_page_break(auto=True, margin=15)

        # ── Header ────────────────────────────────────────────────────────────
        pdf.set_fill_color(37, 99, 235)      # blue
        pdf.rect(0, 0, 210, 30, "F")

        pdf.set_font("Helvetica", "B", 20)
        pdf.set_text_color(255, 255, 255)
        pdf.set_y(8)
        pdf.cell(0, 14, "SOXIA — Analytics Survey Report", align="C")

        pdf.set_y(32)
        pdf.set_font("Helvetica", "", 10)
        pdf.set_text_color(100, 116, 139)
        pdf.cell(0, 8, f"Generated by Python + C# DLL  |  Source: {self.ini_path or 'survey.ini'}", align="C")
        pdf.ln(10)

        # ── Summary boxes ─────────────────────────────────────────────────────
        pdf.set_font("Helvetica", "B", 12)
        pdf.set_text_color(30, 41, 59)
        pdf.cell(0, 8, "Survey Summary", ln=True)
        pdf.ln(2)

        summaries = [
            ("Total Responses",    str(self.data.get("total", 0))),
            ("Most Common User",   self.data.get("top_role", "N/A")),
            ("Top Category",       self.data.get("top_category", "N/A")),
            ("Top Traffic Source", self.data.get("top_source", "N/A")),
        ]

        pdf.set_font("Helvetica", "", 11)
        for label, val in summaries:
            pdf.set_fill_color(241, 245, 249)
            pdf.cell(80, 10, label, border=1, fill=True)
            pdf.set_fill_color(255, 255, 255)
            pdf.cell(110, 10, val, border=1, ln=True)

        pdf.ln(8)

        # ── Breakdown sections ─────────────────────────────────────────────────
        sections = [
            ("User Role Breakdown",         self.data.get("roles", {})),
            ("Product Category Breakdown",  self.data.get("categories", {})),
            ("Age Range Breakdown",         self.data.get("ages", {})),
            ("Source of Awareness",         self.data.get("sources", {})),
            ("Online Selling Experience",   self.data.get("experience", {})),
        ]

        total = max(self.data.get("total", 1), 1)

        for section_title, counts in sections:
            if not counts:
                continue

            pdf.set_font("Helvetica", "B", 12)
            pdf.set_text_color(37, 99, 235)
            pdf.cell(0, 8, section_title, ln=True)
            pdf.set_text_color(30, 41, 59)
            pdf.ln(1)

            pdf.set_font("Helvetica", "B", 10)
            pdf.set_fill_color(37, 99, 235)
            pdf.set_text_color(255, 255, 255)
            pdf.cell(100, 8, "Option", border=1, fill=True)
            pdf.cell(30,  8, "Count", border=1, fill=True)
            pdf.cell(60,  8, "Percentage", border=1, fill=True, ln=True)

            pdf.set_font("Helvetica", "", 10)
            pdf.set_text_color(30, 41, 59)
            for i, (key, val) in enumerate(counts.items()):
                fill = i % 2 == 0
                pdf.set_fill_color(241, 245, 249) if fill else pdf.set_fill_color(255, 255, 255)
                pct = f"{round((val / total) * 100)}%"
                pdf.cell(100, 8, key,        border=1, fill=fill)
                pdf.cell(30,  8, str(val),   border=1, fill=fill)
                pdf.cell(60,  8, pct,        border=1, fill=fill, ln=True)

            pdf.ln(6)

        # ── Footer ────────────────────────────────────────────────────────────
        pdf.set_y(-20)
        pdf.set_font("Helvetica", "I", 8)
        pdf.set_text_color(148, 163, 184)
        pdf.cell(0, 8, "SOXIA PL101 Project  |  C# · VB.NET · TypeScript · PHP · Python", align="C")

        pdf.output(path)

    # ── Helper: make a styled panel frame ────────────────────────────────────
    def _make_panel(self, parent, title: str) -> tk.Frame:
        panel = tk.Frame(
            parent, bg=BG_CARD,
            highlightbackground=GLOW_BLUE, highlightthickness=1
        )
        panel.pack(side="left", expand=True, fill="both", padx=5, pady=5)

        header = tk.Frame(panel, bg=GLOW_BLUE, height=40)
        header.pack(fill="x")
        header.pack_propagate(False)

        tk.Label(
            header, text=f"  {title}", bg=GLOW_BLUE, fg=TEXT_INV,
            font=("Segoe UI", 11, "bold")
        ).pack(side="left", pady=10)

        return panel