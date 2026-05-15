import { useState } from "react";
import { useLocation } from "wouter";
import { registerUser } from "../api";

type Mode = "casual_user" | "business_owner" | "";

export default function Signup() {
  const [, navigate] = useLocation();

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    username: "",
    password: "",
  });

  const [mode, setMode] = useState<Mode>("");
  const [modeOpen, setModeOpen] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const modeLabel: Record<string, string> = {
    casual_user: "Casual user",
    business_owner: "Business owner",
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignUp = async () => {
    const { first_name, last_name, email, username, password } = formData;

    if (
      !first_name ||
      !last_name ||
      !email ||
      !username ||
      !password ||
      !mode
    ) {
      setStatus("error");
      setErrorMsg("Please fill in all fields and select a mode.");
      return;
    }

    if (password.length < 6) {
      setStatus("error");
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    try {
      const result = await registerUser({
        first_name,
        last_name,
        email,
        username,
        password,
        role: mode,
      });

      if (result.success) {
        setStatus("success");
        setTimeout(() => navigate("/login"), 1200);
      } else {
        setStatus("error");
        setErrorMsg(result.error ?? "Registration failed.");
      }
    } catch {
      setStatus("error");
      setErrorMsg("Could not reach the server. Is XAMPP running?");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 w-full max-w-sm px-8 py-9">
        {/* First name */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-800 mb-1.5">
            First name
          </label>
          <input
            type="text"
            name="first_name"
            placeholder="First name"
            value={formData.first_name}
            onChange={handleChange}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition"
          />
        </div>

        {/* Last name */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-800 mb-1.5">
            Last name
          </label>
          <input
            type="text"
            name="last_name"
            placeholder="Last name"
            value={formData.last_name}
            onChange={handleChange}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition"
          />
        </div>

        {/* Mode dropdown */}
        <div className="mb-4 relative">
          <label className="block text-sm font-medium text-gray-800 mb-1.5">
            Mode
          </label>
          <button
            type="button"
            onClick={() => setModeOpen(!modeOpen)}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-left focus:outline-none focus:ring-2 focus:ring-black transition"
          >
            <span className={mode ? "text-gray-900" : "text-gray-400"}>
              {mode ? modeLabel[mode] : "Casual user or Business owner"}
            </span>
            <span className="float-right text-gray-400">▾</span>
          </button>

          {modeOpen && (
            <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-md overflow-hidden">
              {(["casual_user", "business_owner"] as Mode[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  className="w-full text-left px-4 py-2.5 text-sm text-gray-800 hover:bg-gray-50 transition"
                  onClick={() => {
                    setMode(opt);
                    setModeOpen(false);
                  }}
                >
                  {modeLabel[opt]}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Email */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-800 mb-1.5">
            Email
          </label>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition"
          />
        </div>

        {/* Username */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-800 mb-1.5">
            Username
          </label>
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition"
          />
        </div>

        {/* Password */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-800 mb-1.5">
            Password
          </label>
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition"
          />
        </div>

        {/* Error */}
        {status === "error" && (
          <p className="text-red-500 text-xs mb-4 -mt-2">{errorMsg}</p>
        )}

        {/* Success */}
        {status === "success" && (
          <p className="text-green-600 text-xs mb-4 -mt-2">
            Account created! Redirecting to login...
          </p>
        )}

        {/* Sign Up button */}
        <button
          onClick={handleSignUp}
          disabled={status === "loading" || status === "success"}
          className="w-full bg-black text-white text-sm font-semibold py-3 rounded-lg hover:bg-gray-900 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {status === "loading" ? "Creating account..." : "Sign up"}
        </button>
      </div>
    </div>
  );
}
