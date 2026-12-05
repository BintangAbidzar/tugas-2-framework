import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import { apiClient } from '../services/api';
import { Button, Card, InputField, PageMeta } from '../components/ui';

export const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await apiClient.post('auth/token/', { username, password });
      sessionStorage.setItem('access_token', res.data.access);
      sessionStorage.setItem('refresh_token', res.data.refresh);
      navigate('/kelola');
    } catch (err) {
      console.error('Login error:', err);
      setError('Username atau password salah, atau akun Anda tidak memiliki akses staf.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <PageMeta
        title="Masuk Pengurus — SD Muhammadiyah 19 Kemlayan"
        description="Halaman masuk pengurus untuk mengelola berita dan pesan masuk SD Muhammadiyah 19 Kemlayan."
      />

      <Card className="auth-card">
        <div className="auth-card__head">
          <div className="auth-card__icon" aria-hidden="true">
            <ShieldCheck size={28} />
          </div>
          <h1 style={{ fontSize: '1.5rem' }}>Login Pengurus</h1>
          <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)' }}>
            Masuk menggunakan akun staf untuk mengelola berita dan kotak masuk sekolah.
          </p>
        </div>

        {error && (
          <div className="ds-alert ds-alert--danger" role="alert">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '0.1rem' }} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={handleLogin}
          style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}
        >
          <InputField
            label="Username Staf"
            id="username"
            name="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="username"
            placeholder="Masukkan username"
            icon={<User size={18} />}
          />

          <InputField
            label="Password"
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            placeholder="Masukkan password"
            icon={<Lock size={18} />}
            rightAction={
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            }
          />

          <Button type="submit" size="lg" fullWidth loading={loading}>
            {loading ? 'Memproses Masuk...' : 'Masuk ke Dashboard'}
          </Button>
        </form>
      </Card>
    </div>
  );
};
