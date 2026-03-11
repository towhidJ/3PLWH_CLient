// src/pages/Login.jsx
import { useState } from "react";
import toast from "react-hot-toast";

import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.username, form.password);
      toast.success("স্বাগতম!");
      navigate("/");
    } catch {
      toast.error("Username বা Password ভুল হয়েছে");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#060b18] flex items-center justify-center p-4"
      style={{ fontFamily: "'IBM Plex Sans', sans-serif" }}
    >
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(#38bdf8 1px, transparent 1px), linear-gradient(90deg, #38bdf8 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-400 shadow-lg shadow-blue-900/50 mb-4">
            <span className="text-white font-black text-2xl">W</span>
          </div>
          <h1 className="text-2xl font-black text-slate-100 tracking-tight">
            WareStack
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            3PL Warehouse Management · Dhaka
          </p>
        </div>

        {/* Card */}
        <div className="bg-[#0a0f1e] border border-[#1e2d4a] rounded-2xl p-7 shadow-2xl">
          <h2 className="text-base font-bold text-slate-300 mb-5">
            Sign in to your account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">
                Username
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={form.username}
                onChange={(e) =>
                  setForm((f) => ({ ...f, username: e.target.value }))
                }
                placeholder="admin"
                className="w-full bg-[#080d1a] border border-[#1e2d4a] rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={form.password}
                onChange={(e) =>
                  setForm((f) => ({ ...f, password: e.target.value }))
                }
                placeholder="••••••••"
                className="w-full bg-[#080d1a] border border-[#1e2d4a] rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold rounded-xl py-3 text-sm transition-all duration-150 shadow-lg shadow-blue-900/40 disabled:opacity-50 mt-2"
            >
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-[#1e2d4a]">
            <p className="text-xs text-slate-600 text-center">
              Default:{" "}
              <span className="text-slate-400 font-mono">
                admin / Admin@1234
              </span>
            </p>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-700 mt-5">
          © 2026 WareStack · 12,000 sqft · Dhaka, Bangladesh
        </p>
      </div>
    </div>
  );
}
