import { useState, useRef, useEffect } from "react";
import { ImageIcon, X, Lock, ArrowUpCircle } from "lucide-react";
import { useLocation, Link } from "wouter";
import Navbar from "@/components/Navbar";
import { useToast } from "@/hooks/use-toast";
import { getSession, saveSession, upgradeRole } from "@/api";

const API = "http://localhost/soxia/api";
const STATIC = "http://localhost/soxia/";

export default function Business() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const session = getSession();

  // Read ?id= from URL — present when coming from Profile "Edit" button
  const businessId = new URLSearchParams(window.location.search).get("id");
  const isEditing = !!businessId;

  const [form, setForm] = useState({
    companyName: "",
    contactNumber: "",
    email: "",
    description: "",
    address: "",
    contactName: "",
  });
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [existingCoverPath, setExistingCoverPath] = useState<string | null>(
    null,
  );
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [deploying, setDeploying] = useState(false);
  const [upgrading, setUpgrading] = useState(false);

  // ── Load existing business data when editing ──────────────────────────────
  useEffect(() => {
    if (!businessId) return;
    fetch(`${API}/business.php?id=${businessId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) return;
        const biz = data.business;
        setForm({
          companyName: biz.company_name ?? "",
          contactNumber: biz.contact_number ?? "",
          email: biz.email ?? "",
          description: biz.description ?? "",
          address: biz.address ?? "",
          contactName: biz.contact_person ?? "",
        });
        setTags(
          biz.tags
            ? biz.tags
                .split(",")
                .map((t: string) => t.trim())
                .filter(Boolean)
            : [],
        );
        if (biz.cover_image) {
          // Store the server path so we can keep it if user doesn't pick a new file
          setExistingCoverPath(biz.cover_image);
          setCoverPreview(`${STATIC}${biz.cover_image}`);
        }
      })
      .catch(() =>
        toast({ title: "Could not load listing", variant: "destructive" }),
      );
  }, [businessId]);

  // ── Guard: not logged in ──────────────────────────────────────────────────
  if (!session) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
          <div className="bg-white border border-card-border rounded-2xl p-10 shadow-sm max-w-sm w-full">
            <Lock size={32} className="text-muted-foreground mx-auto mb-4" />
            <h2 className="text-lg font-bold text-foreground mb-2">
              Sign in required
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              You need to be logged in to deploy a business listing.
            </p>
            <Link
              href="/login"
              className="block w-full py-3 rounded-xl bg-foreground text-background text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Go to Login
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // ── Guard: casual_user — inline upgrade ──────────────────────────────────
  if (session.role !== "business_owner") {
    const handleUpgrade = async () => {
      setUpgrading(true);
      try {
        const result = await upgradeRole({
          username: session.username,
          role: "business_owner",
        });
        if (result.success) {
          saveSession({ ...session, role: "business_owner" });
          toast({
            title: "Account upgraded!",
            description: "You are now a Business Owner.",
          });
          window.location.reload();
        } else {
          toast({
            title: "Upgrade failed",
            description: result.error,
            variant: "destructive",
          });
        }
      } catch {
        toast({
          title: "Server error",
          description: "Is XAMPP running?",
          variant: "destructive",
        });
      } finally {
        setUpgrading(false);
      }
    };

    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
          <div className="bg-white border border-card-border rounded-2xl p-10 shadow-sm max-w-sm w-full">
            <ArrowUpCircle
              size={36}
              className="text-muted-foreground mx-auto mb-4"
            />
            <h2 className="text-lg font-bold text-foreground mb-2">
              Upgrade to Business Owner
            </h2>
            <p className="text-sm text-muted-foreground mb-1">
              Hi <strong>{session.first_name}</strong>, your account is
              currently a <strong>Casual User</strong>.
            </p>
            <p className="text-sm text-muted-foreground mb-8">
              Upgrade instantly to start deploying and managing business
              listings — no new account needed.
            </p>
            <button
              onClick={handleUpgrade}
              disabled={upgrading}
              className="w-full py-3 rounded-xl bg-foreground text-background text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 mb-3"
            >
              {upgrading ? "Upgrading…" : "Upgrade my account"}
            </button>
            <button
              onClick={() => setLocation("/profile")}
              className="w-full py-3 rounded-xl border border-input text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              Back to Profile
            </button>
          </div>
        </main>
      </div>
    );
  }

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setCoverPreview(ev.target?.result as string);
      // Clear existing path — user picked a new file so we'll upload it
      setExistingCoverPath(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAddTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) {
      setTags((p) => [...p, t]);
      setTagInput("");
    }
  };
  const handleDeleteTag = () => {
    if (tags.length > 0) setTags((p) => p.slice(0, -1));
  };

  // ── Deploy / Update ───────────────────────────────────────────────────────
  const handleDeploy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.companyName.trim()) {
      toast({ title: "Company name is required", variant: "destructive" });
      return;
    }
    setDeploying(true);

    try {
      const file = fileInputRef.current?.files?.[0];
      const hasNewFile = !!file;

      if (isEditing) {
        // ── EDIT PATH ──────────────────────────────────────────────────────
        // If user picked a new cover image, upload it first via FormData
        let newCoverPath = existingCoverPath; // keep old path by default

        if (hasNewFile) {
          const imgForm = new FormData();
          imgForm.append("owner_username", session.username);
          imgForm.append("company_name", form.companyName.trim());
          imgForm.append("cover_image", file!);
          // We re-use a small dedicated endpoint for just the image
          const imgRes = await fetch(`${API}/upload_cover.php`, {
            method: "POST",
            body: imgForm,
          });
          const imgData = await imgRes.json();
          if (imgData.success) newCoverPath = imgData.cover_path;
        }

        const res = await fetch(`${API}/business.php`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: Number(businessId),
            owner_username: session.username,
            company_name: form.companyName.trim(),
            contact_number: form.contactNumber.trim(),
            email: form.email.trim(),
            description: form.description.trim(),
            address: form.address.trim(),
            tags: tags.join(","),
            contact_person: form.contactName.trim(),
            cover_image: newCoverPath, // send updated or kept path
          }),
        });
        const data = await res.json();
        if (data.success) {
          toast({
            title: "Listing updated!",
            description: `${form.companyName} has been updated.`,
          });
          setLocation("/profile");
        } else {
          toast({
            title: "Update failed",
            description: data.error,
            variant: "destructive",
          });
        }
      } else {
        // ── NEW DEPLOY PATH — always multipart ────────────────────────────
        const formData = new FormData();
        formData.append("owner_username", session.username);
        formData.append("company_name", form.companyName.trim());
        formData.append("contact_number", form.contactNumber.trim());
        formData.append("email", form.email.trim());
        formData.append("description", form.description.trim());
        formData.append("address", form.address.trim());
        formData.append("tags", tags.join(","));
        formData.append("contact_person", form.contactName.trim());
        if (file) formData.append("cover_image", file);

        const res = await fetch(`${API}/business.php`, {
          method: "POST",
          body: formData,
        });
        const text = await res.text();
        const data = JSON.parse(text);

        if (data.success) {
          toast({
            title: "Business deployed!",
            description: `${form.companyName} is now live on SOXIA.`,
          });
          setForm({
            companyName: "",
            contactNumber: "",
            email: "",
            description: "",
            address: "",
            contactName: "",
          });
          setCoverPreview(null);
          setExistingCoverPath(null);
          setTags([]);
          setTagInput("");
          if (fileInputRef.current) fileInputRef.current.value = "";
          setLocation("/browse");
        } else {
          toast({
            title: "Deploy failed",
            description: data.error,
            variant: "destructive",
          });
        }
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Cannot reach server",
        description: "Make sure XAMPP Apache is running.",
        variant: "destructive",
      });
    } finally {
      setDeploying(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#020617] via-[#031633] to-[#001b44] flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-10">
        {isEditing && (
          <div className="mb-6 flex items-center gap-3">
            <button
              onClick={() => setLocation("/profile")}
              className="text-sm text-blue-300 hover:text-white transition-colors"
            >
              ← Back to Profile
            </button>
            <span className="text-blue-600">|</span>
            <p className="text-sm text-blue-300">
              Editing:{" "}
              <span className="text-white font-medium">
                {form.companyName || "…"}
              </span>
            </p>
          </div>
        )}

        <form onSubmit={handleDeploy} data-testid="form-business">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4">
              {[
                {
                  id: "companyName",
                  label: "Company name",
                  placeholder: "Company",
                  type: "text",
                },
                {
                  id: "contactNumber",
                  label: "Contact number",
                  placeholder: "Contact",
                  type: "text",
                },
                {
                  id: "email",
                  label: "Email",
                  placeholder: "Email",
                  type: "email",
                },
              ].map(({ id, label, placeholder, type }) => (
                <div key={id}>
                  <label
                    className="block text-sm font-medium text-white mb-1.5"
                    htmlFor={id}
                  >
                    {label}
                  </label>
                  <input
                    id={id}
                    name={id}
                    type={type}
                    value={(form as any)[id]}
                    onChange={handleChange}
                    placeholder={placeholder}
                    data-testid={`input-${id.replace(/([A-Z])/g, (m) => "-" + m.toLowerCase())}`}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/10 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
              <div>
                <label
                  className="block text-sm font-medium text-white mb-1.5"
                  htmlFor="description"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Description"
                  rows={4}
                  data-testid="input-description"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/10 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                />
              </div>
              <button
                type="submit"
                data-testid="button-deploy"
                disabled={deploying}
                className="w-full py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deploying
                  ? isEditing
                    ? "Updating…"
                    : "Deploying…"
                  : isEditing
                    ? "Update Listing"
                    : "Deploy"}
              </button>
            </div>

            {/* Right */}
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4">
              <div>
                <label className="block text-sm font-medium text-white mb-1.5">
                  Cover image
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  data-testid="input-cover-image-file"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="button-upload-cover"
                  className="w-full h-36 rounded-xl border-2 border-dashed border-white/20 bg-white/5 flex flex-col items-center justify-center gap-2 hover:bg-white/10 transition-colors overflow-hidden"
                >
                  {coverPreview ? (
                    <img
                      src={coverPreview}
                      alt="Cover"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <>
                      <ImageIcon size={24} className="text-gray-300" />
                      <span className="text-xs text-gray-300">
                        Click to upload a photo
                      </span>
                    </>
                  )}
                </button>
                {isEditing &&
                  existingCoverPath &&
                  !fileInputRef.current?.files?.[0] && (
                    <p className="text-xs text-blue-400 mt-1">
                      Current image will be kept unless you pick a new one.
                    </p>
                  )}
              </div>

              <div>
                <label
                  className="block text-sm font-medium text-white mb-1.5"
                  htmlFor="address"
                >
                  Address
                </label>
                <input
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Address"
                  data-testid="input-address"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/10 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && (e.preventDefault(), handleAddTag())
                    }
                    placeholder="Tag name"
                    data-testid="input-tag"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/10 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleDeleteTag}
                    data-testid="button-del-tag"
                    className="px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 text-sm font-medium text-white hover:bg-white/10 transition-colors"
                  >
                    Del
                  </button>
                  <button
                    type="button"
                    onClick={handleAddTag}
                    data-testid="button-add-tag"
                    className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 transition-colors"
                  >
                    Add
                  </button>
                </div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        data-testid={`tag-item-${tag}`}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-xs text-blue-100 border border-blue-400/20"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() =>
                            setTags((p) => p.filter((t) => t !== tag))
                          }
                          data-testid={`button-remove-tag-${tag}`}
                        >
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label
                  className="block text-sm font-medium text-white mb-1.5"
                  htmlFor="contactName"
                >
                  Contact name
                </label>
                <input
                  id="contactName"
                  name="contactName"
                  value={form.contactName}
                  onChange={handleChange}
                  placeholder="Auto fill of their name"
                  data-testid="input-contact-name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/10 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
