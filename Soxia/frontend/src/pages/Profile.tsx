import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import {
  User,
  Camera,
  MapPin,
  Tag,
  ImageIcon,
  LogOut,
  Building2,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { useToast } from "@/hooks/use-toast";
import { getSession, clearSession, saveSession } from "@/api";

const API = "http://localhost/soxia/api";
const STATIC = "http://localhost/soxia/";

interface DbBusiness {
  id: number;
  owner_username: string;
  company_name: string;
  contact_number: string;
  email: string;
  description: string;
  address: string;
  cover_image: string | null;
  tags: string;
  contact_person: string;
  created_at: string;
}

export default function Profile() {
  const session = getSession();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // ── Avatar: prefer DB path, fallback to localStorage, fallback to null ──
  const [avatar, setAvatar] = useState<string | null>(() => {
    // If the session already has an avatar_url saved (we patch it on upload),
    // use that. Otherwise check localStorage as a last resort.
    const s = getSession() as any;
    if (s?.avatar_url) return s.avatar_url;
    return localStorage.getItem("soxia_avatar");
  });
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [myBusinesses, setMyBusinesses] = useState<DbBusiness[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);

  useEffect(() => {
    if (!session) {
      setLocation("/login");
      return;
    }

    // Fetch businesses from PHP
    setLoadingListings(true);
    fetch(`${API}/business.php?owner=${encodeURIComponent(session.username)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setMyBusinesses(data.businesses);
      })
      .catch(() =>
        toast({
          title: "Could not load listings",
          description: "Is XAMPP running?",
          variant: "destructive",
        }),
      )
      .finally(() => setLoadingListings(false));
  }, [session?.username]);

  // ── Avatar upload — sends to PHP, stores path in DB and session ──────────
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !session) return;

    // Immediate local preview so the user sees it right away
    const reader = new FileReader();
    reader.onload = (ev) => setAvatar(ev.target?.result as string);
    reader.readAsDataURL(file);

    setUploadingAvatar(true);
    try {
      const form = new FormData();
      form.append("username", session.username);
      form.append("avatar", file);

      const res = await fetch(`${API}/upload_avatar.php`, {
        method: "POST",
        body: form,
      });
      const data = await res.json();

      if (data.success) {
        // Persist the server URL so it survives refresh
        setAvatar(data.avatar_url);
        localStorage.setItem("soxia_avatar", data.avatar_url);
        // Patch session so Navbar and other pages see it immediately
        saveSession({ ...session, avatar_url: data.avatar_url } as any);
        toast({ title: "Profile photo updated!" });
      } else {
        toast({
          title: "Upload failed",
          description: data.error,
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Cannot reach server",
        description: "Is XAMPP running?",
        variant: "destructive",
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleLogout = () => {
    clearSession();
    localStorage.removeItem("soxia_avatar");
    toast({ title: "Logged out", description: "See you next time!" });
    setLocation("/login");
  };

  const handleDeleteBusiness = async (id: number) => {
    if (!session) return;
    try {
      const res = await fetch(`${API}/business.php`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, owner_username: session.username }),
      });
      const data = await res.json();
      if (data.success) {
        setMyBusinesses((prev) => prev.filter((b) => b.id !== id));
        toast({ title: "Listing removed" });
      } else {
        toast({
          title: "Delete failed",
          description: data.error,
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Cannot reach server",
        description: "Is XAMPP running?",
        variant: "destructive",
      });
    }
  };

  if (!session) return null;

  const fullName = `${session.first_name} ${session.last_name}`;
  const roleLabel =
    session.role === "business_owner" ? "Business Owner" : "Casual User";
  const isBusinessOwner = session.role === "business_owner";

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#020817" }}
    >
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-10">
        {/* ── Profile card ─────────────────────────────────────────────── */}
        <div
          className="rounded-2xl p-6 mb-6"
          style={{
            background: "rgba(37,99,235,0.07)",
            border: "1px solid rgba(37,99,235,0.25)",
          }}
        >
          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="w-20 h-20 rounded-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-opacity hover:opacity-80"
                style={{
                  border: "2px solid rgba(6,182,212,0.5)",
                  boxShadow: "0 0 16px rgba(6,182,212,0.2)",
                }}
                disabled={uploadingAvatar}
              >
                {avatar ? (
                  <img
                    src={avatar}
                    alt={fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center"
                    style={{ background: "rgba(37,99,235,0.2)" }}
                  >
                    <User size={30} className="text-blue-400" />
                  </div>
                )}
              </button>

              {/* Camera badge */}
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="absolute bottom-0 right-0 w-6 h-6 rounded-full flex items-center justify-center shadow transition-opacity hover:opacity-80"
                style={{
                  background: "linear-gradient(135deg,#2563eb,#06b6d4)",
                }}
              >
                {uploadingAvatar ? (
                  <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera size={11} className="text-white" />
                )}
              </button>

              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold text-white">{fullName}</h1>
              <p className="text-sm text-blue-300 mt-0.5">
                @{session.username}
              </p>
              <p className="text-xs text-cyan-400 mt-0.5">{roleLabel}</p>
            </div>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-blue-200 transition-colors hover:opacity-80"
              style={{ border: "1px solid rgba(37,99,235,0.35)" }}
            >
              <LogOut size={14} /> Log out
            </button>
          </div>
        </div>

        {/* ── My Listings ──────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">My Listings</h2>
            {isBusinessOwner && (
              <button
                type="button"
                onClick={() => setLocation("/business")}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white transition-opacity hover:opacity-80"
                style={{
                  background: "linear-gradient(135deg,#2563eb,#06b6d4)",
                }}
              >
                <Building2 size={14} /> Add listing
              </button>
            )}
          </div>

          {loadingListings && (
            <div
              className="rounded-2xl p-10 text-center"
              style={{
                background: "rgba(37,99,235,0.07)",
                border: "1px solid rgba(37,99,235,0.2)",
              }}
            >
              <div className="inline-block w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-sm text-blue-300">Loading listings…</p>
            </div>
          )}

          {!loadingListings && myBusinesses.length === 0 && (
            <div
              className="rounded-2xl p-10 text-center"
              style={{
                background: "rgba(37,99,235,0.07)",
                border: "1px solid rgba(37,99,235,0.2)",
              }}
            >
              <Building2 size={28} className="text-blue-500 mx-auto mb-3" />
              <p className="text-sm font-medium text-white mb-1">
                No listings yet
              </p>
              {isBusinessOwner ? (
                <p className="text-xs text-blue-400">
                  Deploy a business from the Business tab to see it here.
                </p>
              ) : (
                <p className="text-xs text-blue-400">
                  Only Business Owners can create listings.
                </p>
              )}
            </div>
          )}

          {!loadingListings && myBusinesses.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {myBusinesses.map((biz) => {
                const tagList = biz.tags
                  ? biz.tags
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean)
                  : [];
                // Always build cover URL from the DB path — never localStorage
                const coverSrc = biz.cover_image
                  ? `${STATIC}${biz.cover_image}`
                  : null;

                return (
                  <div
                    key={biz.id}
                    className="rounded-2xl overflow-hidden"
                    style={{
                      background: "rgba(37,99,235,0.07)",
                      border: "1px solid rgba(37,99,235,0.22)",
                    }}
                  >
                    {coverSrc ? (
                      <img
                        src={coverSrc}
                        alt={biz.company_name}
                        className="w-full h-28 object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-28 flex items-center justify-center"
                        style={{ background: "rgba(37,99,235,0.12)" }}
                      >
                        <ImageIcon size={20} className="text-blue-500" />
                      </div>
                    )}

                    <div className="p-4">
                      <h3 className="text-base font-semibold text-white mb-1">
                        {biz.company_name}
                      </h3>

                      {biz.address && (
                        <div className="flex items-center gap-1.5 text-xs text-blue-300 mb-2">
                          <MapPin size={11} className="text-cyan-500" />
                          <span>{biz.address}</span>
                        </div>
                      )}

                      {tagList.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {tagList.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs text-cyan-300"
                              style={{
                                background: "rgba(6,182,212,0.1)",
                                border: "1px solid rgba(6,182,212,0.2)",
                              }}
                            >
                              <Tag size={9} />
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div
                        className="flex gap-2 pt-2"
                        style={{ borderTop: "1px solid rgba(37,99,235,0.2)" }}
                      >
                        <button
                          type="button"
                          onClick={() => setLocation(`/business?id=${biz.id}`)}
                          className="flex-1 py-1.5 rounded-lg text-xs font-medium text-blue-200 transition-colors hover:opacity-80"
                          style={{ border: "1px solid rgba(37,99,235,0.3)" }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBusiness(biz.id)}
                          className="flex-1 py-1.5 rounded-lg text-xs font-medium text-red-400 transition-colors hover:opacity-80"
                          style={{ border: "1px solid rgba(248,113,113,0.3)" }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
