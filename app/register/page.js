'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '../../lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm]       = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setError('Password dan konfirmasi password tidak cocok.');
      return;
    }
    setLoading(true);
    try {
      await authApi.register({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      router.push('/login?registered=1');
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

        <div className="bg-white border border-[#E0E0E0] rounded-2xl p-8 shadow-sm">
          <h1 className="text-[22px] font-bold text-[#2D2D2D] mb-1">Buat akun baru</h1>
          <p className="text-sm text-[#7A7A7A] mb-6">Bergabung dan mulai laporkan masalah di sekitarmu</p>

          {error && (
            <div className="bg-[#FEECEC] border border-red-200 text-[#B71C1C] text-sm px-4 py-3 rounded-lg mb-4 flex items-center gap-2">
              <i className="ti ti-alert-circle text-base" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">Nama Lengkap</label>
              <div className="relative">
                <i className="ti ti-user absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB] text-base" />
                <input type="text" name="name" value={form.name} onChange={handleChange}
                  placeholder="Nama lengkap" required className="input pl-9" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">Email</label>
              <div className="relative">
                <i className="ti ti-mail absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB] text-base" />
                <input type="email" name="email" value={form.email} onChange={handleChange}
                  placeholder="nama@email.com" required className="input pl-9" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">
                Nomor HP <span className="text-[#ABABAB] font-normal">(opsional)</span>
              </label>
              <div className="relative">
                <i className="ti ti-phone absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB] text-base" />
                <input type="tel" name="phone" value={form.phone} onChange={handleChange}
                  placeholder="08xxxxxxxxxx" className="input pl-9" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">Password</label>
              <div className="relative">
                <i className="ti ti-lock absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB] text-base" />
                <input type={showPass ? 'text' : 'password'} name="password" value={form.password}
                  onChange={handleChange} placeholder="Min. 8 karakter" required className="input pl-9 pr-10" />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#ABABAB] hover:text-[#7A7A7A]">
                  <i className={`ti ${showPass ? 'ti-eye-off' : 'ti-eye'} text-base`} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">Konfirmasi Password</label>
              <div className="relative">
                <i className="ti ti-lock-check absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB] text-base" />
                <input type={showPass ? 'text' : 'password'} name="confirm" value={form.confirm}
                  onChange={handleChange} placeholder="Ulangi password" required className="input pl-9" />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full btn-primary justify-center py-2.5 mt-2 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading
                ? <><i className="ti ti-loader-2 animate-spin text-base" /> Memproses...</>
                : <><i className="ti ti-user-plus text-base" /> Daftar Sekarang</>}
            </button>
          </form>

          <p className="text-center text-sm text-[#7A7A7A] mt-6">
            Sudah punya akun?{' '}
            <Link href="/login" className="text-[#FF6B35] font-semibold hover:underline">Masuk</Link>
          </p>
        </div>

        <p className="text-center text-xs text-[#ABABAB] mt-6">
          © 2025 SIPADU · Sistem Pelaporan Pengaduan Masyarakat
        </p>
      </div>
    </div>
  );
}
