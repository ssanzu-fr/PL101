import { useState } from "react";
import { useLocation, Link } from "wouter";
import { loginUser, saveSession } from "../api";

export default function Login() {
  const [, navigate] = useLocation();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignIn = async () => {
    if (!formData.username || !formData.password) {
      setStatus("error");
      setErrorMsg("Please fill in all fields.");
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    try {
      const result = await loginUser({
        username: formData.username,
        password: formData.password,
      });

      if (result.success && result.user) {
        saveSession(result.user);
        navigate("/");
      } else {
        setStatus("error");
        setErrorMsg(result.error ?? "Invalid username or password.");
      }
    } catch {
      setStatus("error");
      setErrorMsg("Could not reach the server. Is XAMPP running?");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSignIn();
  };

  // NEW: Function to return to the C# Menu
  const handleExitToMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    // In a web context, we typically close the window.
    // The C# app will be waiting or can be re-focused.
    window.close();
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center px-4">
      {/* Logo */}
      <h1 className="text-6xl font-black tracking-tight text-black mb-10 select-none">
        SOXIA
      </h1>

      {/* Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 w-full max-w-sm px-8 py-9">
        {/* Username */}
        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-800 mb-1.5">
            Username
          </label>
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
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
            onKeyDown={handleKeyDown}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition"
          />
        </div>

        {/* Error message */}
        {status === "error" && (
          <p className="text-red-500 text-xs mb-4 -mt-2">{errorMsg}</p>
        )}

        {/* Sign In button */}
        <button
          onClick={handleSignIn}
          disabled={status === "loading"}
          className="w-full bg-black text-white text-sm font-semibold py-3 rounded-lg hover:bg-gray-900 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {status === "loading" ? "Signing in..." : "Sign In"}
        </button>

        {/* Footer links */}
        <div className="flex items-center justify-between mt-5">
          {/* CHANGED: Now an <a> tag styled as a hyperlink to Exit to Menu */}
          <a
            href="#"
            onClick={handleExitToMenu}
            className="text-xs text-gray-400 hover:text-black hover:underline underline-offset-2 transition cursor-pointer"
          >
            Exit to Menu
          </a>

          <Link
            to="/signup"
            className="text-xs text-gray-800 font-medium underline underline-offset-2 hover:text-black transition"
          >
            Sign-up
          </Link>
        </div>
      </div>
    </div>
  );
}
