import { ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDocumentMeta } from "../hooks/useDocumentMeta";
import { useSchool } from "../context/useSchool";
import { apiFetch, ApiError, getAccessToken, setTokens } from "../lib/api";
import type { TokenResponse } from "../types/api";
import "../dashboard/dashboard.css";

export function MasukPage() {
  const navigate = useNavigate(),
    location = useLocation(),
    { profil } = useSchool();
  const [error, setError] = useState<string>(location.state?.message || ""),
    [busy, setBusy] = useState(false),
    [visible, setVisible] = useState(false);
  useDocumentMeta(
    "Masuk pengurus · " + (profil?.nama_singkat || "Portal sekolah"),
    "Akses pengelolaan portal sekolah.",
  );
  if (getAccessToken()) return <Navigate to="/kelola" replace />;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const tokens = await apiFetch<TokenResponse>("/api/auth/token/", {
        method: "POST",
        body: JSON.stringify({
          username: String(form.get("username")).trim(),
          password: form.get("password"),
        }),
      });
      await apiFetch("/api/kelola/saya/", {
        headers: { Authorization: "Bearer " + tokens.access },
      });
      setTokens(tokens);
      navigate("/kelola", { replace: true });
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 401
          ? "Nama pengguna atau kata sandi tidak sesuai."
          : e instanceof ApiError && e.status === 403
            ? "Akun ini belum memiliki akses staf."
            : "Gagal masuk. Silakan periksa koneksi dan coba kembali.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="cm-login">
      <div className="cm-login-art">
        <img src="/art/campus.svg" alt="Ilustrasi arsitektur pendidikan" />
        <div>
          <small>Ruang pengurus</small>
          <h2>{profil?.nama}</h2>
        </div>
      </div>
      <section className="cm-login-panel">
        <Link to="/" className="cm-link">
          <ArrowLeft size={16} />
          Kembali ke portal
        </Link>
        <div className="cm-login-box">
          <img
            src="/logo-muhammadiyah.svg"
            width="58"
            height="58"
            alt="Muhammadiyah"
          />
          <h1>Masuk pengurus</h1>
          <p>Gunakan akun staf untuk mengelola konten sekolah.</p>
          <form onSubmit={submit}>
            <label htmlFor="cm-user">Nama pengguna</label>
            <input
              name="username"
              id="cm-user"
              autoComplete="username"
              required
            />
            <label htmlFor="cm-pass">Kata sandi</label>
            <div className="cm-pass">
              <input
                name="password"
                id="cm-pass"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                required
              />
              <button
                className="cm-icon"
                type="button"
                aria-label={
                  visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                }
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {error && (
              <p role="alert" className="cm-alert">
                {error}
              </p>
            )}
            <button className="cm-primary" disabled={busy}>
              {busy ? "Memeriksa akun…" : "Masuk"}
              <ArrowRight size={17} />
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
