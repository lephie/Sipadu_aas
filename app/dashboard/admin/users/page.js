'use client';
import { useEffect, useState } from 'react';
import { userApi } from '../../../../lib/api.js';
import Topbar from '../../../../components/ui/Topbar.js';

export default function AdminUsersPage() {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta,    setMeta]    = useState({});
  const [search,  setSearch]  = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [isActive, setIsActive] = useState('');
  const [page,    setPage]    = useState(1);

  const fetchUsers = () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 10 });
    if (search)   params.set('search', search);
    if (isActive !== '') params.set('is_active', isActive);

    userApi.getAll(`?${params}`)
      .then(res => { setUsers(res.data || []); setMeta(res.meta || {}); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [search, isActive, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Daftar Pengguna"
        subtitle="Daftar masyarakat terdaftar"
      />

      <div className="p-6 flex-1">
        {/* Search + filter */}
        <div className="flex gap-3 mb-5 flex-wrap">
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

          <select
            value={isActive}
            onChange={e => { setIsActive(e.target.value); setPage(1); }}
            className="input h-9 text-xs w-auto min-w-[140px]"
          >
            <option value="">Semua Status</option>
            <option value="true">Aktif</option>
            <option value="false">Tidak Aktif</option>
          </select>
        </div>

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
                    {['#', 'Nama', 'Email', 'No. HP', 'Status', 'Bergabung'].map(h => (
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
                      <tr key={u.id} className="border-b border-[#F5F5F5] last:border-0 hover:bg-[#FAFAFA]">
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
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${u.is_active ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FEECEC] text-[#B71C1C]'}`}>
                            {u.is_active ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#ABABAB]">
                          {new Date(u.created_at).toLocaleDateString('id-ID')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {meta.totalPages > 1 && (
                <div className="px-4 py-3 border-t border-[#F0F0F0] flex items-center justify-between">
                  <p className="text-xs text-[#ABABAB]">{users.length} pengguna ditampilkan</p>
                  <div className="flex gap-1">
                    <button onClick={() => setPage(p => p - 1)} disabled={page === 1}
                      className="px-3 py-1.5 text-xs border border-[#E0E0E0] rounded-lg disabled:opacity-40 hover:bg-[#F5F5F5]">
                      ← Sebelumnya
                    </button>
                    <button onClick={() => setPage(p => p + 1)} disabled={page === meta.totalPages}
                      className="px-3 py-1.5 text-xs border border-[#E0E0E0] rounded-lg disabled:opacity-40 hover:bg-[#F5F5F5]">
                      Berikutnya →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
