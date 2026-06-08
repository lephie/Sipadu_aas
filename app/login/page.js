'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [form, setForm]       = useState({ email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const redirectByRole = (role) => {
    if (role === 'superadmin') router.push('/dashboard/superadmin');
    else if (role === 'admin') router.push('/dashboard/admin');
    else router.push('/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await authApi.login(form);
      login(res.token, res.data);
      redirectByRole(res.data.role);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF0E8] flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 bg-[#FF6B35] rounded-xl flex items-center justify-center">
            <i className="ti ti-speakerphone text-white text-xl" />
          </div>
          <span className="text-[#2D2D2D] font-bold text-xl">SIPADU</span>
        </div>

        {/* Card */}
        <div className="bg-white border border-[#E0E0E0] rounded-2xl p-8 shadow-sm">
          <h1 className="text-[22px] font-bold text-[#2D2D2D] mb-1">Masuk ke akun</h1>
          <p className="text-sm text-[#7A7A7A] mb-6">Selamat datang kembali di SIPADU</p>

          {error && (
            <div className="bg-[#FEECEC] border border-red-200 text-[#B71C1C] text-sm px-4 py-3 rounded-lg mb-4 flex items-center gap-2">
              <i className="ti ti-alert-circle text-base" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">Email</label>
              <div className="relative">
                <i className="ti ti-mail absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB] text-base" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="nama@email.com"
                  required
                  className="input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">Password</label>
              <div className="relative">
                <i className="ti ti-lock absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB] text-base" />
                <input
                  type={showPass ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Masukkan password"
                  required
                  className="input pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#ABABAB] hover:text-[#7A7A7A]"
                >
                  <i className={`ti ${showPass ? 'ti-eye-off' : 'ti-eye'} text-base`} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary justify-center py-2.5 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <><i className="ti ti-loader-2 animate-spin text-base" /> Memproses...</>
              ) : (
                <><i className="ti ti-login text-base" /> Masuk</>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-[#7A7A7A] mt-6">
            Belum punya akun?{' '}
            <Link href="/register" className="text-[#FF6B35] font-semibold hover:underline">
              Daftar sekarang
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-[#ABABAB] mt-6">
          © 2025 SIPADU · Sistem Pelaporan Pengaduan Masyarakat
        </p>
      </div>
    </div>
  );
}
