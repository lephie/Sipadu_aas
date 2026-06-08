'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { userApi, authApi } from '../../../lib/api';
import Topbar from '../../../components/ui/Topbar';

export default function ProfilePage() {
  const { user, login } = useAuth();

  const [form, setForm]         = useState({ name: '', phone: '', password: '', confirm: '' });
  const [loading, setLoading]   = useState(false);
  const [fetching, setFetching] = useState(true);
  const [success, setSuccess]   = useState('');
  const [error, setError]       = useState('');
  const [showPass, setShowPass] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // Load current user data
  useEffect(() => {
    authApi.me()
      .then(res => {
        setForm(prev => ({
          ...prev,
          name:  res.data.name  || '',
          phone: res.data.phone || '',
        }));
      })
      .finally(() => setFetching(false));
  }, []);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password && form.password !== form.confirm) {
      setError('Password baru dan konfirmasi tidak cocok.');
      return;
    }

    if (form.password && form.password.length < 4) {
      setError('Password minimal 4 karakter.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const payload = { name: form.name, phone: form.phone };
      if (form.password) payload.password = form.password;

      await userApi.updateProfile(payload);

      // refresh user in context
      const res = await authApi.me();
      const token = localStorage.getItem('token');
      login(token, res.data);

      setSuccess('Profil berhasil diperbarui!');
      setEditMode(false);
      setForm(prev => ({ ...prev, password: '', confirm: '' }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditMode(false);
    setError('');
    setSuccess('');
    setForm(prev => ({
      ...prev,
      name:  user?.name  || '',
      phone: user?.phone || '',
      password: '',
      confirm: '',
    }));
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const roleLabel = { user: 'Masyarakat', admin: 'Admin', superadmin: 'Super Admin' };
  const roleBadge = {
    user:       'bg-[#F5F5F5] text-[#555]',
    admin:      'bg-[#2D2D2D] text-white',
    superadmin: 'bg-[#FF6B35] text-white',
  };

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Profil Saya"
        subtitle="Kelola informasi akun Anda"
      />

      <div className="p-6 max-w-2xl">
        {fetching ? (
          <div className="flex justify-center pt-20">
            <i className="ti ti-loader-2 animate-spin text-3xl text-[#FF6B35]" />
          </div>
        ) : (
          <div className="space-y-4">

            {/* Profile Header Card */}
            <div className="card p-6">
              <div className="flex items-center gap-5">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-[#FF6B35] flex items-center justify-center text-xl font-bold text-white flex-shrink-0">
                    {initials}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white" />
                </div>

                {/* Info */}
                <div className="flex-1">
                  <h2 className="text-[18px] font-bold text-[#2D2D2D]">{user?.name}</h2>
                  <p className="text-sm text-[#7A7A7A] mb-2">{user?.email}</p>
                  <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${roleBadge[user?.role]}`}>
                    {roleLabel[user?.role]}
                  </span>
                </div>

                {/* Edit button */}
                {!editMode && (
                  <button onClick={() => setEditMode(true)} className="btn-outline">
                    <i className="ti ti-edit text-sm" /> Edit Profil
                  </button>
                )}
              </div>
            </div>

            {/* Info / Edit Form Card */}
            <div className="card p-6">
              <h3 className="text-[13px] font-semibold text-[#2D2D2D] mb-5 flex items-center gap-2">
                <i className="ti ti-user-circle text-[#FF6B35] text-base" />
                {editMode ? 'Edit Informasi Akun' : 'Informasi Akun'}
              </h3>

              {/* Alerts */}
              {success && (
                <div className="bg-[#E8F5E9] border border-green-200 text-[#2E7D32] text-sm px-4 py-3 rounded-lg mb-5 flex items-center gap-2">
                  <i className="ti ti-circle-check text-base" /> {success}
                </div>
              )}
              {error && (
                <div className="bg-[#FEECEC] border border-red-200 text-[#B71C1C] text-sm px-4 py-3 rounded-lg mb-5 flex items-center gap-2">
                  <i className="ti ti-alert-circle text-base" /> {error}
                </div>
              )}

              {/* View mode */}
              {!editMode ? (
                <div className="space-y-4">
                  {[
                    { icon: 'ti-user',  label: 'Nama Lengkap', value: user?.name  || '-' },
                    { icon: 'ti-mail',  label: 'Email',        value: user?.email || '-' },
                    { icon: 'ti-phone', label: 'Nomor HP',     value: user?.phone || '-' },
                    { icon: 'ti-lock',  label: 'Password',     value: '••••••••' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-4 py-3 border-b border-[#F5F5F5] last:border-0">
                      <div className="w-8 h-8 bg-[#FFF0E8] rounded-lg flex items-center justify-center flex-shrink-0">
                        <i className={`ti ${item.icon} text-[#FF6B35] text-sm`} />
                      </div>
                      <div>
                        <p className="text-[11px] text-[#ABABAB] mb-0.5">{item.label}</p>
                        <p className="text-[13px] font-medium text-[#2D2D2D]">{item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Edit mode form */
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">Nama Lengkap</label>
                    <div className="relative">
                      <i className="ti ti-user absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB]" />
                      <input type="text" name="name" value={form.name} onChange={handleChange}
                        required className="input pl-9" placeholder="Nama lengkap" />
                    </div>
                  </div>

                  {/* Email - readonly */}
                  <div>
                    <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">
                      Email <span className="text-[#ABABAB] font-normal">(tidak dapat diubah)</span>
                    </label>
                    <div className="relative">
                      <i className="ti ti-mail absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB]" />
                      <input type="email" value={user?.email} disabled
                        className="input pl-9 opacity-50 cursor-not-allowed bg-[#F5F5F5]" />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">
                      Nomor HP <span className="text-[#ABABAB] font-normal">(opsional)</span>
                    </label>
                    <div className="relative">
                      <i className="ti ti-phone absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB]" />
                      <input type="tel" name="phone" value={form.phone} onChange={handleChange}
                        className="input pl-9" placeholder="08xxxxxxxxxx" />
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-[#F0F0F0] pt-4">
                    <p className="text-[13px] font-semibold text-[#2D2D2D] mb-1">Ganti Password</p>
                    <p className="text-[11px] text-[#ABABAB] mb-4">Kosongkan jika tidak ingin mengubah password</p>
                  </div>

                  {/* New password */}
                  <div>
                    <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">Password Baru</label>
                    <div className="relative">
                      <i className="ti ti-lock absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB]" />
                      <input type={showPass ? 'text' : 'password'} name="password" value={form.password}
                        onChange={handleChange} placeholder="Min. 8 karakter (opsional)"
                        className="input pl-9 pr-10" />
                      <button type="button" onClick={() => setShowPass(p => !p)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#ABABAB] hover:text-[#7A7A7A]">
                        <i className={`ti ${showPass ? 'ti-eye-off' : 'ti-eye'} text-base`} />
                      </button>
                    </div>
                  </div>

                  {/* Confirm password */}
                  <div>
                    <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">Konfirmasi Password Baru</label>
                    <div className="relative">
                      <i className="ti ti-lock-check absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB]" />
                      <input type={showPass ? 'text' : 'password'} name="confirm" value={form.confirm}
                        onChange={handleChange} placeholder="Ulangi password baru"
                        className="input pl-9" />
                    </div>
                    {/* Match indicator */}
                    {form.password && form.confirm && (
                      <p className={`text-[11px] mt-1 flex items-center gap-1 ${form.password === form.confirm ? 'text-green-600' : 'text-red-500'}`}>
                        <i className={`ti ${form.password === form.confirm ? 'ti-circle-check' : 'ti-circle-x'} text-sm`} />
                        {form.password === form.confirm ? 'Password cocok' : 'Password tidak cocok'}
                      </p>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-3 pt-2">
                    <button type="submit" disabled={loading}
                      className="flex-1 btn-primary justify-center py-2.5 disabled:opacity-60 disabled:cursor-not-allowed">
                      {loading
                        ? <><i className="ti ti-loader-2 animate-spin" /> Menyimpan...</>
                        : <><i className="ti ti-check" /> Simpan Perubahan</>}
                    </button>
                    <button type="button" onClick={handleCancel} className="btn-ghost px-6">
                      Batal
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Account meta info */}
            <div className="card p-5">
              <h3 className="text-[13px] font-semibold text-[#2D2D2D] mb-4 flex items-center gap-2">
                <i className="ti ti-info-circle text-[#FF6B35] text-base" />
                Informasi Akun
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Status Akun',    value: 'Aktif',          valueColor: 'text-green-600' },
                  { label: 'Role',           value: roleLabel[user?.role], valueColor: 'text-[#FF6B35]' },
                  { label: 'Member Sejak',   value: user?.created_at ? new Date(user.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-', valueColor: 'text-[#2D2D2D]' },
                  { label: 'ID Pengguna',    value: `#${user?.id}`,   valueColor: 'text-[#ABABAB]' },
                ].map((item, i) => (
                  <div key={i} className="bg-[#F5F5F5] rounded-lg px-4 py-3">
                    <p className="text-[11px] text-[#ABABAB] mb-0.5">{item.label}</p>
                    <p className={`text-[13px] font-semibold ${item.valueColor}`}>{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
