'use client';
import { useEffect, useState } from 'react';
import { userApi } from '../../../../lib/api';
import Topbar from '../../../../components/ui/Topbar';

const ROLES = ['user', 'admin', 'superadmin'];

const roleBadge = {
  user:       'bg-[#F5F5F5] text-[#555]',
  admin:      'bg-[#2D2D2D] text-white',
  superadmin: 'bg-[#FF6B35] text-white',
};

export default function SuperAdminUsersPage() {
  const [users,        setUsers]        = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [meta,         setMeta]         = useState({});
  const [search,       setSearch]       = useState('');
  const [searchInput,  setSearchInput]  = useState('');
  const [roleFilter,   setRoleFilter]   = useState('');
  const [isActive,     setIsActive]     = useState('');
  const [page,         setPage]         = useState(1);

  // Modal
  const [modal,        setModal]        = useState(null); // { type: 'role' | 'status', user }
  const [newRole,      setNewRole]      = useState('');
  const [saving,       setSaving]       = useState(false);
  const [modalError,   setModalError]   = useState('');
  const [modalSuccess, setModalSuccess] = useState('');

  // ── Fetch ────────────────────────────────────────────────────
  const fetchUsers = () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 10 });
    if (search)          params.set('search', search);
    if (roleFilter)      params.set('role', roleFilter);
    if (isActive !== '') params.set('is_active', isActive);

    userApi.getAll(`?${params}`)
      .then(res => { setUsers(res.data || []); setMeta(res.meta || {}); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [search, roleFilter, isActive, page]);

  // ── Handlers ─────────────────────────────────────────────────
  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch('');
    setSearchInput('');
    setRoleFilter('');
    setIsActive('');
    setPage(1);
  };

  const openModal = (type, user) => {
    setModal({ type, user });
    setNewRole(user.role);
    setModalError('');
    setModalSuccess('');
  };

  const closeModal = () => {
    setModal(null);
    setNewRole('');
    setModalError('');
    setModalSuccess('');
  };

  const handleUpdateRole = async () => {
    if (!newRole || newRole === modal.user.role) {
      setModalError('Pilih role yang berbeda dari role saat ini.');
      return;
    }
    setSaving(true);
    setModalError('');
    try {
      await userApi.updateRole(modal.user.id, newRole);
      setModalSuccess(`Role berhasil diubah menjadi "${newRole}".`);
      fetchUsers();
      setTimeout(closeModal, 1200);
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    setSaving(true);
    setModalError('');
    try {
      await userApi.updateStatus(modal.user.id, !modal.user.is_active);
      setModalSuccess(modal.user.is_active ? 'Akun berhasil dinonaktifkan.' : 'Akun berhasil diaktifkan.');
      fetchUsers();
      setTimeout(closeModal, 1200);
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const hasFilters = search || roleFilter || isActive !== '';

  // ── Render ───────────────────────────────────────────────────
  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Manajemen Pengguna"
        subtitle={`${meta.total || 0} pengguna terdaftar`}
      />

      <div className="p-6 flex-1">

        {/* ── Filters ── */}
        <div className="flex gap-3 mb-5 flex-wrap">
          {/* Search */}
          <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-[240px] max-w-sm">
            <div className="relative flex-1">
              <i className="ti ti-search absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB] text-sm" />
              <input
                type="text"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                placeholder="Cari nama atau email..."
                className="input pl-9 h-9 text-xs"
              />
            </div>
            <button type="submit" className="btn-primary h-9 px-3">
              <i className="ti ti-search text-sm" />
            </button>
          </form>

          {/* Role filter */}
          <select
            value={roleFilter}
            onChange={e => { setRoleFilter(e.target.value); setPage(1); }}
            className="input h-9 text-xs w-auto min-w-[130px]"
          >
            <option value="">Semua Role</option>
            {ROLES.map(r => (
              <option key={r} value={r} className="capitalize">{r}</option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={isActive}
            onChange={e => { setIsActive(e.target.value); setPage(1); }}
            className="input h-9 text-xs w-auto min-w-[140px]"
          >
            <option value="">Semua Status</option>
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </select>

          {/* Reset */}
          {hasFilters && (
            <button
              onClick={resetFilters}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FEECEC] text-[#B71C1C] flex items-center gap-1 hover:bg-red-100 transition-colors"
            >
              <i className="ti ti-x text-xs" /> Reset Filter
            </button>
          )}
        </div>

        {/* ── Table ── */}
        <div className="card">
          {loading ? (
            <div className="p-12 flex justify-center">
              <i className="ti ti-loader-2 animate-spin text-3xl text-[#FF6B35]" />
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center">
              <i className="ti ti-users-off text-5xl text-[#ABABAB] block mb-3" />
              <p className="text-sm text-[#7A7A7A]">Tidak ada pengguna ditemukan</p>
            </div>
          ) : (
            <>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#F0F0F0]">
                    {['#', 'Nama', 'Email', 'No. HP', 'Role', 'Status', 'Bergabung', 'Aksi'].map(h => (
                      <th key={h} className="text-left text-[10px] font-semibold text-[#ABABAB] uppercase tracking-wide px-4 py-3 bg-[#FAFAFA]">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => {
                    const initials = u.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                    return (
                      <tr key={u.id} className="border-b border-[#F5F5F5] last:border-0 hover:bg-[#FAFAFA] transition-colors">
                        <td className="px-4 py-3 text-[11px] text-[#ABABAB]">{u.id}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-[#FF6B35] flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
                              {initials}
                            </div>
                            <span className="text-xs font-semibold text-[#2D2D2D]">{u.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#7A7A7A]">{u.email}</td>
                        <td className="px-4 py-3 text-xs text-[#7A7A7A]">{u.phone || '-'}</td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${roleBadge[u.role]}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full
                            ${u.is_active ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FEECEC] text-[#B71C1C]'}`}>
                            {u.is_active ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#ABABAB] whitespace-nowrap">
                          {new Date(u.created_at).toLocaleDateString('id-ID')}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openModal('role', u)}
                              className="text-[11px] font-semibold text-[#FF6B35] border border-[#FF6B35] px-2.5 py-1 rounded-lg hover:bg-[#FFF0E8] transition-colors whitespace-nowrap"
                            >
                              Ubah Role
                            </button>
                            <button
                              onClick={() => openModal('status', u)}
                              className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-colors whitespace-nowrap
                                ${u.is_active
                                  ? 'text-[#B71C1C] border-[#B71C1C] hover:bg-[#FEECEC]'
                                  : 'text-[#2E7D32] border-[#2E7D32] hover:bg-[#E8F5E9]'}`}
                            >
                              {u.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Pagination */}
              {meta.totalPages > 1 && (
                <div className="px-4 py-3 border-t border-[#F0F0F0] flex items-center justify-between">
                  <p className="text-xs text-[#ABABAB]">
                    Halaman {page} dari {meta.totalPages} · {meta.total} pengguna
                  </p>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setPage(p => p - 1)}
                      disabled={page === 1}
                      className="px-3 py-1.5 text-xs border border-[#E0E0E0] rounded-lg disabled:opacity-40 hover:bg-[#F5F5F5] flex items-center gap-1"
                    >
                      <i className="ti ti-chevron-left text-xs" /> Sebelumnya
                    </button>
                    <button
                      onClick={() => setPage(p => p + 1)}
                      disabled={page === meta.totalPages}
                      className="px-3 py-1.5 text-xs border border-[#E0E0E0] rounded-lg disabled:opacity-40 hover:bg-[#F5F5F5] flex items-center gap-1"
                    >
                      Berikutnya <i className="ti ti-chevron-right text-xs" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* ── Modal ── */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">

            {/* Success state */}
            {modalSuccess ? (
              <div className="text-center py-4">
                <div className="w-12 h-12 bg-[#E8F5E9] rounded-full flex items-center justify-center mx-auto mb-3">
                  <i className="ti ti-circle-check text-[#2E7D32] text-2xl" />
                </div>
                <p className="text-[13px] font-semibold text-[#2D2D2D]">{modalSuccess}</p>
              </div>
            ) : modal.type === 'role' ? (
              /* ── Change Role ── */
              <>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[15px] font-bold text-[#2D2D2D]">Ubah Role Pengguna</h3>
                  <button onClick={closeModal} className="w-7 h-7 rounded-lg hover:bg-[#F5F5F5] flex items-center justify-center">
                    <i className="ti ti-x text-sm text-[#7A7A7A]" />
                  </button>
                </div>

                {/* User info */}
                <div className="flex items-center gap-3 bg-[#F5F5F5] rounded-xl px-4 py-3 mb-5">
                  <div className="w-8 h-8 rounded-full bg-[#FF6B35] flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0">
                    {modal.user.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-[#2D2D2D]">{modal.user.name}</p>
                    <p className="text-[11px] text-[#ABABAB]">{modal.user.email}</p>
                  </div>
                  <span className={`ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full ${roleBadge[modal.user.role]}`}>
                    {modal.user.role}
                  </span>
                </div>

                {modalError && (
                  <div className="bg-[#FEECEC] text-[#B71C1C] text-xs px-3 py-2 rounded-lg mb-4 flex items-center gap-2">
                    <i className="ti ti-alert-circle" /> {modalError}
                  </div>
                )}

                <p className="text-xs font-semibold text-[#ABABAB] uppercase tracking-wide mb-3">Pilih Role Baru</p>
                <div className="space-y-2 mb-5">
                  {ROLES.map(r => (
                    <button
                      key={r}
                      onClick={() => setNewRole(r)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-semibold capitalize transition-all
                        ${newRole === r
                          ? 'border-[#FF6B35] bg-[#FFF0E8] text-[#FF6B35]'
                          : 'border-[#E0E0E0] text-[#2D2D2D] hover:border-[#FF6B35]'}`}
                    >
                      <div className="flex items-center gap-2">
                        <i className={`ti ${r === 'superadmin' ? 'ti-shield-lock' : r === 'admin' ? 'ti-shield' : 'ti-user'} text-base`} />
                        {r}
                        {r === modal.user.role && (
                          <span className="text-[10px] font-normal text-[#ABABAB]">(saat ini)</span>
                        )}
                      </div>
                      {newRole === r && <i className="ti ti-circle-check text-[#FF6B35] text-base" />}
                    </button>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button onClick={closeModal} className="flex-1 btn-ghost justify-center">Batal</button>
                  <button
                    onClick={handleUpdateRole}
                    disabled={saving || newRole === modal.user.role}
                    className="flex-1 btn-primary justify-center disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {saving
                      ? <><i className="ti ti-loader-2 animate-spin" /> Menyimpan...</>
                      : <><i className="ti ti-check" /> Simpan</>}
                  </button>
                </div>
              </>
            ) : (
              /* ── Toggle Status ── */
              <>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[15px] font-bold text-[#2D2D2D]">
                    {modal.user.is_active ? 'Nonaktifkan Akun?' : 'Aktifkan Akun?'}
                  </h3>
                  <button onClick={closeModal} className="w-7 h-7 rounded-lg hover:bg-[#F5F5F5] flex items-center justify-center">
                    <i className="ti ti-x text-sm text-[#7A7A7A]" />
                  </button>
                </div>

                <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 ${modal.user.is_active ? 'bg-[#FEECEC]' : 'bg-[#E8F5E9]'}`}>
                  <i className={`ti ${modal.user.is_active ? 'ti-user-off' : 'ti-user-check'} text-2xl ${modal.user.is_active ? 'text-[#B71C1C]' : 'text-[#2E7D32]'}`} />
                </div>

                <p className="text-sm text-[#7A7A7A] text-center mb-1">
                  Akun <span className="font-semibold text-[#2D2D2D]">{modal.user.name}</span> akan
                </p>
                <p className={`text-sm font-semibold text-center mb-6 ${modal.user.is_active ? 'text-[#B71C1C]' : 'text-[#2E7D32]'}`}>
                  {modal.user.is_active ? 'dinonaktifkan — tidak bisa login.' : 'diaktifkan kembali.'}
                </p>

                {modalError && (
                  <div className="bg-[#FEECEC] text-[#B71C1C] text-xs px-3 py-2 rounded-lg mb-4 flex items-center gap-2">
                    <i className="ti ti-alert-circle" /> {modalError}
                  </div>
                )}

                <div className="flex gap-3">
                  <button onClick={closeModal} className="flex-1 btn-ghost justify-center">Batal</button>
                  <button
                    onClick={handleToggleStatus}
                    disabled={saving}
                    className={`flex-1 h-10 font-semibold text-sm rounded-lg disabled:opacity-60 flex items-center justify-center gap-2 text-white transition-colors
                      ${modal.user.is_active ? 'bg-[#B71C1C] hover:bg-red-800' : 'bg-[#2E7D32] hover:bg-green-800'}`}
                  >
                    {saving
                      ? <><i className="ti ti-loader-2 animate-spin" /> Menyimpan...</>
                      : modal.user.is_active ? 'Ya, Nonaktifkan' : 'Ya, Aktifkan'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
