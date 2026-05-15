const BASE_URL = "http://localhost/soxia/api";

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  role: "casual_user" | "business_owner";
}

export interface Business {
  id: number;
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

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function loginUser(data: {
  username: string;
  password: string;
}): Promise<{ success: boolean; user?: User; error?: string }> {
  const res = await fetch(`${BASE_URL}/login.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // sends session cookie
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function registerUser(data: {
  first_name: string;
  last_name: string;
  email: string;
  username: string;
  password: string;
  role: "casual_user" | "business_owner";
}): Promise<{ success: boolean; user_id?: number; error?: string }> {
  const res = await fetch(`${BASE_URL}/register.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function upgradeRole(data: {
  username: string;
  role: "business_owner";
}): Promise<{ success: boolean; error?: string }> {
  const res = await fetch(`${BASE_URL}/update-role.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(data),
  });

  return res.json();
}

// ── Business ──────────────────────────────────────────────────────────────────

export async function deployBusiness(data: {
  company_name: string;
  contact_number: string;
  email: string;
  description: string;
  address: string;
  tags: string;
  contact_person: string;
}): Promise<{ success: boolean; business_id?: number; error?: string }> {
  const res = await fetch(`${BASE_URL}/business.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function browseBusinesses(
  query = "",
): Promise<{ success: boolean; businesses: Business[] }> {
  const url = query
    ? `${BASE_URL}/browse.php?q=${encodeURIComponent(query)}`
    : `${BASE_URL}/browse.php`;
  const res = await fetch(url, { credentials: "include" });
  return res.json();
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Save logged-in user to localStorage */
export function saveSession(user: User) {
  localStorage.setItem("soxia_user", JSON.stringify(user));
}

/** Get current user from localStorage (returns null if not logged in) */
export function getSession(): User | null {
  const raw = localStorage.getItem("soxia_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

/** Clear session on logout */
export function clearSession() {
  localStorage.removeItem("soxia_user");
}
