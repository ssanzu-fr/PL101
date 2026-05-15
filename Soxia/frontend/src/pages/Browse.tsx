import { useState, useEffect, useRef } from "react";
import {
  Search,
  MapPin,
  Phone,
  Mail,
  Tag,
  X,
  ImageIcon,
  Pencil,
  Trash2,
  Check,
  Star,
} from "lucide-react";
import { Link } from "wouter";
import Navbar from "@/components/Navbar";
import { getSession } from "@/api";

// ─── Types ────────────────────────────────────────────────────────────────────
export interface BusinessEntry {
  id: string;
  name: string;
  contact: string;
  email: string;
  description: string;
  address: string;
  tags: string[];
  coverImage: string | null;
  contactName: string;
  ownerUsername: string;
}

export interface SoxiaProfile {
  id: string;
  name: string;
  role: "basic" | "business";
  avatar: string | null;
}

export interface Review {
  id: string;
  businessId: string;
  reviewerUsername: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const API = "http://localhost/soxia/api";

function mapRow(row: Record<string, string>): BusinessEntry {
  return {
    id: String(row.id),
    name: row.company_name ?? "",
    contact: row.contact_number ?? "",
    email: row.email ?? "",
    description: row.description ?? "",
    address: row.address ?? "",
    tags: row.tags
      ? row.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [],
    coverImage: row.cover_image
      ? `http://localhost/soxia/${row.cover_image}`
      : null,
    contactName: row.contact_person ?? "",
    ownerUsername: row.owner_username ?? "",
  };
}

function getAllReviews(): Review[] {
  try {
    return JSON.parse(localStorage.getItem("soxia_reviews") ?? "[]");
  } catch {
    return [];
  }
}
function saveAllReviews(reviews: Review[]) {
  localStorage.setItem("soxia_reviews", JSON.stringify(reviews));
}

function avgRating(reviews: Review[]) {
  if (!reviews.length) return 0;
  return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
}

function StarDisplay({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={size}
          className={
            s <= Math.round(rating)
              ? "fill-cyan-400 text-cyan-400"
              : "text-blue-900/40"
          }
        />
      ))}
    </span>
  );
}

function StarPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  return (
    <span className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          data-testid={`star-pick-${s}`}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(s)}
          className="focus:outline-none"
        >
          <Star
            size={22}
            className={
              s <= (hovered || value)
                ? "fill-cyan-400 text-cyan-400 transition-colors"
                : "text-blue-900/40 transition-colors"
            }
          />
        </button>
      ))}
    </span>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function Browse() {
  const session = getSession();

  const [query, setQuery] = useState(() =>
    typeof window !== "undefined"
      ? (new URLSearchParams(window.location.search).get("q") ?? "")
      : "",
  );

  const [businesses, setBusinesses] = useState<BusinessEntry[]>([]);
  const [allReviews, setAllReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [selected, setSelected] = useState<BusinessEntry | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editForm, setEditForm] = useState<BusinessEntry | null>(null);
  const [editTagInput, setEditTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState("");

  // ── Fetch ────────────────────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);
    setFetchError("");
    const url = query
      ? `${API}/browse.php?q=${encodeURIComponent(query)}`
      : `${API}/browse.php`;
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setBusinesses(data.businesses.map(mapRow));
        else setFetchError("Server returned an error. Check your PHP files.");
      })
      .catch(() =>
        setFetchError("Cannot reach server. Make sure XAMPP is running."),
      )
      .finally(() => setLoading(false));
  }, [query]);

  useEffect(() => {
    setAllReviews(getAllReviews());
  }, []);

  // ── Helpers (ALL LOGIC UNCHANGED) ────────────────────────────────────────────
  const bizReviews = (id: string) =>
    allReviews.filter((r) => r.businessId === id);
  const isOwner = (biz: BusinessEntry) =>
    !!session && session.username === biz.ownerUsername;
  const myReviewFor = (id: string) =>
    session
      ? allReviews.find(
          (r) => r.businessId === id && r.reviewerUsername === session.username,
        )
      : undefined;

  const closeModal = () => {
    setSelected(null);
    setEditing(false);
    setConfirmDelete(false);
    setEditForm(null);
    setEditTagInput("");
    setReviewRating(0);
    setReviewComment("");
    setReviewError("");
  };

  const openEdit = () => {
    if (!selected) return;
    setEditForm({ ...selected, tags: [...selected.tags] });
    setEditing(true);
    setConfirmDelete(false);
  };

  const handleEditChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    if (!editForm) return;
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editForm) return;
    const reader = new FileReader();
    reader.onload = (ev) =>
      setEditForm((f) =>
        f ? { ...f, coverImage: ev.target?.result as string } : f,
      );
    reader.readAsDataURL(file);
  };

  const addEditTag = () => {
    const t = editTagInput.trim();
    if (t && editForm && !editForm.tags.includes(t)) {
      setEditForm({ ...editForm, tags: [...editForm.tags, t] });
      setEditTagInput("");
    }
  };

  const removeEditTag = (tag: string) => {
    if (!editForm) return;
    setEditForm({ ...editForm, tags: editForm.tags.filter((t) => t !== tag) });
  };

  const handleSave = async () => {
    if (!editForm || !editForm.name.trim() || !session) return;
    setSaving(true);
    try {
      const res = await fetch(`${API}/business.php`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editForm.id,
          owner_username: session.username,
          company_name: editForm.name,
          contact_number: editForm.contact,
          email: editForm.email,
          description: editForm.description,
          address: editForm.address,
          tags: editForm.tags.join(","),
          contact_person: editForm.contactName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setBusinesses((prev) =>
          prev.map((b) => (b.id === editForm.id ? editForm : b)),
        );
        setSelected(editForm);
        setEditing(false);
        setEditForm(null);
      } else alert(data.error ?? "Save failed.");
    } catch {
      alert("Cannot reach server. Is XAMPP running?");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selected || !session) return;
    setDeleting(true);
    try {
      const res = await fetch(`${API}/business.php`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          owner_username: session.username,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setBusinesses((prev) => prev.filter((b) => b.id !== selected.id));
        const upd = allReviews.filter((r) => r.businessId !== selected.id);
        setAllReviews(upd);
        saveAllReviews(upd);
        closeModal();
      } else alert(data.error ?? "Delete failed.");
    } catch {
      alert("Cannot reach server. Is XAMPP running?");
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmitReview = () => {
    setReviewError("");
    if (!session) {
      setReviewError("You must be logged in to leave a review.");
      return;
    }
    if (!selected) return;
    if (isOwner(selected)) {
      setReviewError("You cannot review your own listing.");
      return;
    }
    if (myReviewFor(selected.id)) {
      setReviewError("You have already reviewed this business.");
      return;
    }
    if (reviewRating === 0) {
      setReviewError("Please select a star rating.");
      return;
    }
    const newReview: Review = {
      id: crypto.randomUUID(),
      businessId: selected.id,
      reviewerUsername: session.username,
      reviewerName: `${session.first_name} ${session.last_name}`,
      rating: reviewRating,
      comment: reviewComment.trim(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...allReviews, newReview];
    setAllReviews(updated);
    saveAllReviews(updated);
    setReviewRating(0);
    setReviewComment("");
  };

  const handleDeleteReview = (id: string) => {
    const updated = allReviews.filter((r) => r.id !== id);
    setAllReviews(updated);
    saveAllReviews(updated);
  };

  const filtered = businesses.filter((b) => {
    const q = query.toLowerCase();
    return (
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.description.toLowerCase().includes(q) ||
      b.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#020817" }}
    >
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-10">
        {/* Header + search */}
        <div className="mb-10">
          <h1
            className="text-3xl font-bold text-white mb-1"
            data-testid="text-browse-title"
          >
            Browse Businesses
          </h1>
          <p className="text-blue-300 text-sm mb-6">
            Discover local listings on SOXIA
          </p>

          <div className="relative">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search businesses..."
              data-testid="input-browse-search"
              className="w-full pl-10 pr-5 py-3 rounded-full text-sm text-white placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              style={{
                background: "rgba(37,99,235,0.08)",
                border: "1px solid rgba(37,99,235,0.3)",
              }}
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-24">
            <div className="inline-block w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-blue-300 text-sm">Loading businesses…</p>
          </div>
        )}

        {/* Error */}
        {!loading && fetchError && (
          <div className="text-center py-24" data-testid="text-fetch-error">
            <p className="text-red-400 text-sm font-medium mb-1">
              {fetchError}
            </p>
            <p className="text-blue-400 text-xs">
              Open XAMPP → Start Apache + MySQL, then refresh.
            </p>
          </div>
        )}

        {/* Empty */}
        {!loading && !fetchError && businesses.length === 0 && (
          <div className="text-center py-24" data-testid="text-empty-state">
            <p className="text-white text-base font-medium mb-1">
              No businesses yet
            </p>
            <p className="text-blue-300 text-sm">
              Deploy one from the Business tab and it will appear here.
            </p>
          </div>
        )}

        {/* No results */}
        {!loading &&
          !fetchError &&
          businesses.length > 0 &&
          filtered.length === 0 && (
            <div
              className="text-center py-20 text-blue-300"
              data-testid="text-no-results"
            >
              No businesses found matching &ldquo;{query}&rdquo;
            </div>
          )}

        {/* Business grid */}
        {!loading && !fetchError && filtered.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((biz) => {
              const reviews = bizReviews(biz.id);
              const avg = avgRating(reviews);
              return (
                <button
                  key={biz.id}
                  type="button"
                  onClick={() => {
                    setSelected(biz);
                    setEditing(false);
                    setConfirmDelete(false);
                    setReviewRating(0);
                    setReviewComment("");
                    setReviewError("");
                  }}
                  data-testid={`card-business-${biz.id}`}
                  className="text-left rounded-2xl overflow-hidden focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all hover:scale-[1.01]"
                  style={{
                    background: "rgba(37,99,235,0.07)",
                    border: "1px solid rgba(37,99,235,0.25)",
                    backdropFilter: "blur(12px)",
                    boxShadow: "0 0 24px rgba(6,182,212,0.06)",
                  }}
                >
                  {biz.coverImage ? (
                    <img
                      src={biz.coverImage}
                      alt={biz.name}
                      className="w-full h-36 object-cover"
                    />
                  ) : (
                    <div
                      className="w-full h-36 flex items-center justify-center"
                      style={{ background: "rgba(37,99,235,0.12)" }}
                    >
                      <ImageIcon size={28} className="text-blue-500" />
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h2
                        className="text-base font-bold text-white leading-tight"
                        data-testid={`text-biz-name-${biz.id}`}
                      >
                        {biz.name}
                      </h2>
                      {isOwner(biz) && (
                        <span className="shrink-0 text-xs text-cyan-400 border border-cyan-800 rounded-full px-2 py-0.5">
                          Your listing
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mb-3">
                      <StarDisplay rating={avg} size={12} />
                      <span className="text-xs text-blue-300">
                        {reviews.length > 0
                          ? `${avg.toFixed(1)} (${reviews.length} review${reviews.length !== 1 ? "s" : ""})`
                          : "No reviews yet"}
                      </span>
                    </div>

                    {biz.description && (
                      <p className="text-sm text-blue-200 mb-3 leading-relaxed line-clamp-2">
                        {biz.description}
                      </p>
                    )}

                    {biz.address && (
                      <div className="flex items-center gap-2 text-xs text-blue-300 mb-3">
                        <MapPin size={11} className="text-cyan-500 shrink-0" />
                        <span>{biz.address}</span>
                      </div>
                    )}

                    {biz.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {biz.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs text-cyan-300"
                            style={{
                              background: "rgba(6,182,212,0.1)",
                              border: "1px solid rgba(6,182,212,0.2)",
                            }}
                          >
                            <Tag size={9} className="text-cyan-400" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>

      {/* ── Modal ────────────────────────────────────────────────────────────── */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: "rgba(2,8,23,0.85)",
            backdropFilter: "blur(4px)",
          }}
          onClick={closeModal}
          data-testid="modal-overlay"
        >
          <div
            className="w-full max-w-lg overflow-hidden max-h-[90vh] flex flex-col rounded-2xl"
            style={{
              background: "rgba(10,20,50,0.97)",
              border: "1px solid rgba(37,99,235,0.35)",
              boxShadow:
                "0 0 60px rgba(6,182,212,0.12), 0 0 0 1px rgba(37,99,235,0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
            data-testid="modal-business-detail"
          >
            {/* ── EDIT MODE ─────────────────────────────────────────────────── */}
            {editing && editForm ? (
              <>
                <div className="relative">
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCoverChange}
                    className="hidden"
                    data-testid="input-edit-cover"
                  />
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    data-testid="button-edit-cover"
                    className="w-full h-40 flex flex-col items-center justify-center gap-2 overflow-hidden transition-opacity hover:opacity-80"
                    style={{ background: "rgba(37,99,235,0.1)" }}
                  >
                    {editForm.coverImage ? (
                      <img
                        src={editForm.coverImage}
                        alt="Cover"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <>
                        <ImageIcon size={28} className="text-blue-400" />
                        <span className="text-xs text-blue-300">
                          Click to change cover photo
                        </span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    data-testid="button-close-modal"
                    className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow transition-colors"
                    style={{
                      background: "rgba(10,20,50,0.8)",
                      border: "1px solid rgba(37,99,235,0.3)",
                    }}
                  >
                    <X size={15} className="text-blue-200" />
                  </button>
                </div>

                <div className="p-5 overflow-y-auto space-y-3 flex-1">
                  {[
                    {
                      label: "Company name",
                      name: "name",
                      value: editForm.name,
                      testid: "input-edit-name",
                    },
                    {
                      label: "Contact number",
                      name: "contact",
                      value: editForm.contact,
                      testid: "input-edit-contact",
                    },
                    {
                      label: "Email",
                      name: "email",
                      value: editForm.email,
                      testid: "input-edit-email",
                    },
                    {
                      label: "Address",
                      name: "address",
                      value: editForm.address,
                      testid: "input-edit-address",
                    },
                    {
                      label: "Contact name",
                      name: "contactName",
                      value: editForm.contactName,
                      testid: "input-edit-contact-name",
                    },
                  ].map(({ label, name, value, testid }) => (
                    <div key={name}>
                      <label className="block text-xs font-medium text-blue-300 mb-1">
                        {label}
                      </label>
                      <input
                        name={name}
                        value={value}
                        onChange={handleEditChange}
                        data-testid={testid}
                        className="w-full px-3 py-2 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        style={{
                          background: "rgba(37,99,235,0.08)",
                          border: "1px solid rgba(37,99,235,0.25)",
                        }}
                      />
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs font-medium text-blue-300 mb-1">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={editForm.description}
                      onChange={handleEditChange}
                      rows={3}
                      data-testid="input-edit-description"
                      className="w-full px-3 py-2 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
                      style={{
                        background: "rgba(37,99,235,0.08)",
                        border: "1px solid rgba(37,99,235,0.25)",
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-blue-300 mb-1">
                      Tags
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={editTagInput}
                        onChange={(e) => setEditTagInput(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" &&
                          (e.preventDefault(), addEditTag())
                        }
                        placeholder="Add tag"
                        data-testid="input-edit-tag"
                        className="flex-1 px-3 py-2 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        style={{
                          background: "rgba(37,99,235,0.08)",
                          border: "1px solid rgba(37,99,235,0.25)",
                        }}
                      />
                      <button
                        type="button"
                        onClick={addEditTag}
                        data-testid="button-edit-add-tag"
                        className="px-4 py-2 rounded-xl text-sm font-medium text-white transition-opacity hover:opacity-80"
                        style={{
                          background: "rgba(6,182,212,0.2)",
                          border: "1px solid rgba(6,182,212,0.4)",
                        }}
                      >
                        Add
                      </button>
                    </div>
                    {editForm.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {editForm.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs text-cyan-300"
                            style={{
                              background: "rgba(6,182,212,0.1)",
                              border: "1px solid rgba(6,182,212,0.25)",
                            }}
                          >
                            <Tag size={9} />
                            {tag}
                            <button
                              type="button"
                              onClick={() => removeEditTag(tag)}
                              data-testid={`button-edit-remove-tag-${tag}`}
                              className="text-blue-300 hover:text-red-400"
                            >
                              <X size={10} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className="px-5 pb-5 pt-3 flex gap-2"
                  style={{ borderTop: "1px solid rgba(37,99,235,0.2)" }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setEditForm(null);
                    }}
                    data-testid="button-cancel-edit"
                    className="flex-1 py-2.5 rounded-xl text-sm font-medium text-blue-200 transition-colors hover:opacity-80"
                    style={{ border: "1px solid rgba(37,99,235,0.3)" }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    data-testid="button-save-edit"
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-80 disabled:opacity-40"
                    style={{
                      background: "linear-gradient(135deg, #2563eb, #06b6d4)",
                    }}
                  >
                    <Check size={15} />
                    {saving ? "Saving…" : "Save changes"}
                  </button>
                </div>
              </>
            ) : (
              /* ── VIEW MODE ──────────────────────────────────────────────── */
              <>
                {selected.coverImage ? (
                  <img
                    src={selected.coverImage}
                    alt={selected.name}
                    className="w-full h-44 object-cover shrink-0"
                  />
                ) : (
                  <div
                    className="w-full h-44 flex items-center justify-center shrink-0"
                    style={{ background: "rgba(37,99,235,0.12)" }}
                  >
                    <ImageIcon size={36} className="text-blue-500" />
                  </div>
                )}

                <div className="p-6 relative overflow-y-auto flex-1 space-y-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    data-testid="button-close-modal"
                    className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:opacity-80"
                    style={{
                      background: "rgba(37,99,235,0.15)",
                      border: "1px solid rgba(37,99,235,0.3)",
                    }}
                  >
                    <X size={15} className="text-blue-300" />
                  </button>

                  {/* Name + owner + rating */}
                  <div>
                    <h2
                      className="text-xl font-bold text-white mb-0.5 pr-10"
                      data-testid="text-modal-name"
                    >
                      {selected.name}
                    </h2>
                    <p className="text-xs text-blue-400 mb-2">
                      Listed by @{selected.ownerUsername}
                    </p>
                    {(() => {
                      const reviews = bizReviews(selected.id);
                      const avg = avgRating(reviews);
                      return reviews.length > 0 ? (
                        <div className="flex items-center gap-2">
                          <StarDisplay rating={avg} size={14} />
                          <span className="text-sm font-medium text-white">
                            {avg.toFixed(1)}
                          </span>
                          <span className="text-xs text-blue-300">
                            ({reviews.length} review
                            {reviews.length !== 1 ? "s" : ""})
                          </span>
                        </div>
                      ) : (
                        <p className="text-xs text-blue-400">
                          No reviews yet — be the first!
                        </p>
                      );
                    })()}
                  </div>

                  {selected.description && (
                    <p
                      className="text-sm text-blue-200 leading-relaxed"
                      data-testid="text-modal-desc"
                    >
                      {selected.description}
                    </p>
                  )}

                  <div className="space-y-2">
                    {selected.address && (
                      <div className="flex items-center gap-2 text-sm text-blue-200">
                        <MapPin size={14} className="text-cyan-500 shrink-0" />
                        <span data-testid="text-modal-address">
                          {selected.address}
                        </span>
                      </div>
                    )}
                    {selected.contact && (
                      <div className="flex items-center gap-2 text-sm text-blue-200">
                        <Phone size={14} className="text-cyan-500 shrink-0" />
                        <span data-testid="text-modal-contact">
                          {selected.contact}
                        </span>
                      </div>
                    )}
                    {selected.email && (
                      <div className="flex items-center gap-2 text-sm text-blue-200">
                        <Mail size={14} className="text-cyan-500 shrink-0" />
                        <span data-testid="text-modal-email">
                          {selected.email}
                        </span>
                      </div>
                    )}
                    {selected.contactName && (
                      <div className="flex items-center gap-2 text-sm text-blue-200">
                        <span className="text-xs font-medium text-blue-300 shrink-0">
                          Contact:
                        </span>
                        <span data-testid="text-modal-contact-name">
                          {selected.contactName}
                        </span>
                      </div>
                    )}
                  </div>

                  {selected.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selected.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs text-cyan-300"
                          style={{
                            background: "rgba(6,182,212,0.1)",
                            border: "1px solid rgba(6,182,212,0.2)",
                          }}
                        >
                          <Tag size={9} className="text-cyan-400" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Owner controls */}
                  {isOwner(selected) && (
                    <div>
                      {confirmDelete ? (
                        <div
                          className="rounded-xl p-4"
                          style={{
                            background: "rgba(248,113,113,0.07)",
                            border: "1px solid rgba(248,113,113,0.25)",
                          }}
                        >
                          <p className="text-sm font-medium text-white mb-1">
                            Delete this listing?
                          </p>
                          <p className="text-xs text-blue-300 mb-4">
                            This will permanently remove{" "}
                            <strong className="text-white">
                              {selected.name}
                            </strong>{" "}
                            and all its reviews.
                          </p>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(false)}
                              data-testid="button-cancel-delete"
                              className="flex-1 py-2 rounded-xl text-sm font-medium text-blue-200 transition-colors hover:opacity-80"
                              style={{
                                border: "1px solid rgba(37,99,235,0.3)",
                              }}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={handleDelete}
                              disabled={deleting}
                              data-testid="button-confirm-delete"
                              className="flex-1 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-40"
                              style={{ background: "rgba(248,113,113,0.8)" }}
                            >
                              {deleting ? "Deleting…" : "Yes, delete"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(true)}
                            data-testid="button-delete"
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 transition-colors hover:opacity-80"
                            style={{
                              border: "1px solid rgba(248,113,113,0.3)",
                            }}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                          <button
                            type="button"
                            onClick={openEdit}
                            data-testid="button-edit"
                            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-80"
                            style={{
                              background:
                                "linear-gradient(135deg, #2563eb, #06b6d4)",
                            }}
                          >
                            <Pencil size={14} /> Edit listing
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Reviews section */}
                  <div
                    style={{ borderTop: "1px solid rgba(37,99,235,0.2)" }}
                    className="pt-4"
                  >
                    <h3 className="text-sm font-semibold text-white mb-3">
                      Reviews ({bizReviews(selected.id).length})
                    </h3>

                    {bizReviews(selected.id).length > 0 && (
                      <div className="space-y-3 mb-4">
                        {bizReviews(selected.id).map((r) => (
                          <div
                            key={r.id}
                            data-testid={`review-${r.id}`}
                            className="rounded-xl p-3"
                            style={{
                              background: "rgba(37,99,235,0.08)",
                              border: "1px solid rgba(37,99,235,0.15)",
                            }}
                          >
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <div>
                                <span className="text-xs font-semibold text-white">
                                  {r.reviewerName}
                                </span>
                                <span className="text-xs text-blue-400 ml-2">
                                  {new Date(r.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              {session &&
                                session.username === r.reviewerUsername && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteReview(r.id)}
                                    data-testid={`button-delete-review-${r.id}`}
                                    className="text-blue-400 hover:text-red-400 transition-colors shrink-0"
                                  >
                                    <X size={13} />
                                  </button>
                                )}
                            </div>
                            <StarDisplay rating={r.rating} size={12} />
                            {r.comment && (
                              <p className="text-xs text-blue-200 mt-1 leading-relaxed">
                                {r.comment}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Review form states */}
                    {!session ? (
                      <div
                        className="rounded-xl p-4 text-center"
                        style={{
                          background: "rgba(37,99,235,0.08)",
                          border: "1px solid rgba(37,99,235,0.2)",
                        }}
                      >
                        <p className="text-xs text-blue-300 mb-2">
                          Sign in to leave a review
                        </p>
                        <Link
                          href="/login"
                          onClick={closeModal}
                          className="inline-block px-4 py-1.5 rounded-lg text-xs font-medium text-white transition-opacity hover:opacity-80"
                          style={{
                            background:
                              "linear-gradient(135deg, #2563eb, #06b6d4)",
                          }}
                          data-testid="link-sign-in-review"
                        >
                          Sign in
                        </Link>
                      </div>
                    ) : isOwner(selected) ? (
                      <p className="text-xs text-blue-400 italic text-center py-2">
                        You can't review your own listing.
                      </p>
                    ) : myReviewFor(selected.id) ? (
                      <p className="text-xs text-blue-400 italic text-center py-2">
                        You've already reviewed this business. Delete your
                        review above to rewrite it.
                      </p>
                    ) : (
                      <div
                        className="rounded-xl p-4 space-y-3"
                        data-testid="review-form"
                        style={{
                          background: "rgba(37,99,235,0.07)",
                          border: "1px solid rgba(37,99,235,0.2)",
                        }}
                      >
                        <p className="text-xs font-semibold text-white">
                          Leave a review
                        </p>
                        <StarPicker
                          value={reviewRating}
                          onChange={setReviewRating}
                        />
                        <textarea
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share your experience (optional)"
                          rows={2}
                          data-testid="input-review-comment"
                          className="w-full px-3 py-2 rounded-xl text-sm text-white placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
                          style={{
                            background: "rgba(37,99,235,0.1)",
                            border: "1px solid rgba(37,99,235,0.25)",
                          }}
                        />
                        {reviewError && (
                          <p
                            className="text-xs text-red-400"
                            data-testid="text-review-error"
                          >
                            {reviewError}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={handleSubmitReview}
                          data-testid="button-submit-review"
                          className="w-full py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-80"
                          style={{
                            background:
                              "linear-gradient(135deg, #2563eb, #06b6d4)",
                          }}
                        >
                          <Star size={14} /> Submit review
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
