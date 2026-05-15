import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { User, Menu, X } from "lucide-react";
import { getSession } from "@/api";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Browse", path: "/browse" },
  { label: "Business", path: "/business" },
  { label: "How to use", path: "/how-to-use" },
  { label: "About Us", path: "/about" },
];

export default function Navbar() {
  const [location] = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);

  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const loadSession = () => {
      const session = getSession();
      setProfile(session);
    };

    loadSession();

    window.addEventListener("storage", loadSession);

    return () => {
      window.removeEventListener("storage", loadSession);
    };
  }, []);

  const profilePath = profile ? "/profile" : "/login";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#020817]/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 shrink-0"
          data-testid="logo-link"
        >
          <div className="hidden sm:block">
            <p className="bg-gradient-to-r from-[#2563EB] to-[#06B6D4] bg-clip-text text-transparent font-bold text-xl leading-none">
              SOXIA
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden md:flex items-center gap-1 bg-white/5 border border-white/10 rounded-full p-1"
          data-testid="nav-main"
        >
          {navLinks.map((link) => {
            const isActive = location === link.path;

            return (
              <Link
                key={link.path}
                href={link.path}
                data-testid={`nav-link-${link.label
                  .toLowerCase()
                  .replace(/\s+/g, "-")}`}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white shadow-lg"
                    : "text-[#DBEAFE] hover:bg-white/10 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Profile */}
          <Link
            href={profilePath}
            data-testid="link-profile-icon"
            className="w-10 h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all overflow-hidden"
          >
            {profile?.avatar ? (
              <img
                src={profile.avatar}
                alt="Profile"
                className="w-full h-full object-cover"
                data-testid="img-nav-avatar"
              />
            ) : (
              <User size={18} className="text-[#DBEAFE]" />
            )}
          </Link>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-[#DBEAFE]"
            data-testid="button-mobile-menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#020817]">
          <nav className="flex flex-col p-4 gap-2">
            {navLinks.map((link) => {
              const isActive = location === link.path;

              return (
                <Link
                  key={link.path}
                  href={link.path}
                  onClick={() => setMobileOpen(false)}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white"
                      : "text-[#DBEAFE] hover:bg-white/10"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
