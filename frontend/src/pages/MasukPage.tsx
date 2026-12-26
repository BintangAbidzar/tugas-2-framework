import { LogIn } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { ApiError, apiFetch, getAccessToken, setTokens } from "../lib/api";
import type { TokenResponse } from "../types/api";

export function MasukPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useDocumentMeta(
    "Masuk Staf | SD Muhammadiyah 19 Kemlayan",
    "Halaman autentikasi pengurus untuk mengelola berita dan pesan masuk SD Muhammadiyah 19 Kemlayan.",
  );

  if (getAccessToken()) {
    return <Navigate to="/kelola" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const tokens = await apiFetch<TokenResponse>("/api/auth/token/", {
        method: "POST",
        body: JSON.stringify({ username: username.trim(), password }),
      });
      setTokens(tokens);
      navigate("/kelola", { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Nama pengguna atau kata sandi tidak valid.");
      } else {
        setError(err instanceof Error ? err.message : "Gagal masuk ke sistem.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-lg border border-stone-300 bg-white p-6 sm:p-8">
        <div>
          <p className="eyeline">Redaksi sekolah</p>
          <h1 className="mt-4 font-serif text-3xl font-bold">
            Masuk Staf
          </h1>
        </div>
        <p className="mt-2 text-sm text-[#57534E]">
          Gunakan akun staf sekolah untuk mengelola berita dan pesan masuk.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-username" className="block text-sm font-semibold text-[#1C1917]">
              Nama pengguna
            </label>
            <input
              id="login-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              className="mt-1.5 min-h-11 w-full rounded-sm border border-stone-300 px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#0B4F3A]"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-semibold text-[#1C1917]">
              Kata Sandi
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="mt-1.5 min-h-11 w-full rounded-sm border border-stone-300 px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#0B4F3A]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm bg-[#0B4F3A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#083D2D] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            <span>{submitting ? "Memproses..." : "Masuk"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
