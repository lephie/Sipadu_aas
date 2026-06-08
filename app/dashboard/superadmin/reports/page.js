'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { reportApi, categoryApi } from '../../../../lib/api.js';
import Topbar from '../../../../components/ui/Topbar.js';
import StatusBadge from '../../../../components/ui/StatusBadge.js';

const STATUS_FILTERS = [
  { value: '',            label: 'Semua' },
  { value: 'pending',     label: 'Menunggu' },
  { value: 'received',    label: 'Diterima' },
  { value: 'in_progress', label: 'Diproses' },
  { value: 'resolved',    label: 'Selesai' },
  { value: 'rejected',    label: 'Ditolak' },
];

export default function SuperAdminReportsPage() {
  const [reports,     setReports]     = useState([]);
  const [categories,  setCategories]  = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [meta,        setMeta]        = useState({});
  const [status,      setStatus]      = useState('');
  const [categoryId,  setCategoryId]  = useState('');
  const [search,      setSearch]      = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page,        setPage]        = useState(1);
  const [deleteId,    setDeleteId]    = useState(null);
  const [deleting,    setDeleting]    = useState(false);

  useEffect(() => {
    categoryApi.getAll().then(res => setCategories(res.data || []));
  }, []);

  const fetchReports = () => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 10 });
    if (status)     params.set('status', status);
    if (categoryId) params.set('category_id', categoryId);
    if (search)     params.set('search', search);
    reportApi.getAll(`?${params}`)
      .then(res => { setReports(res.data || []); setMeta(res.meta || {}); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchReports(); }, [status, categoryId, search, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await reportApi.delete(deleteId);
      setDeleteId(null);
      fetchReports();
    } catch (err) {
      alert(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Semua Laporan"
        subtitle={`${meta.total || 0} laporan ditemukan`}
        actions={
          <button className="btn-ghost">
            <i className="ti ti-download text-sm" /> Export CSV
          </button>
        }
      />

      <div className="p-6 flex-1">
        {/* Search + filters */}
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-[240px] max-w-sm">
            <div className="relative flex-1">
              <i className="ti ti-search absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB] text-sm" />
              <input type="text" value={searchInput} onChange={e => setSearchInput(e.target.value)}
                placeholder="Cari judul atau pelapor..." className="input pl-9 h-9 text-xs" />
            </div>
            <button type="submit" className="btn-primary h-9 px-3">
              <i className="ti ti-search text-sm" />
            </button>
          </form>
          <select value={categoryId} onChange={e => { setCategoryId(e.target.value); setPage(1); }}
            className="input h-9 text-xs w-auto min-w-[160px]">
            <option value="">Semua Kategori</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {(status || search || categoryId) && (
            <button onClick={() => { setStatus(''); setSearch(''); setSearchInput(''); setCategoryId(''); setPage(1); }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FEECEC] text-[#B71C1C] flex items-center gap-1">
              <i className="ti ti-x text-xs" /> Reset
            </button>
          )}
        </div>

        {/* Status tabs */}
        <div className="flex gap-2 mb-5 flex-wrap">
          {STATUS_FILTERS.map(f => (
            <button key={f.value} onClick={() => { setStatus(f.value); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors
                ${status === f.value ? 'bg-[#FF6B35] text-white' : 'bg-white border border-[#E0E0E0] text-[#7A7A7A] hover:border-[#FF6B35] hover:text-[#FF6B35]'}`}>
              {f.label}
            </button>
          ))}
        </div>

        <div className="card">
          {loading ? (
            <div className="p-12 flex justify-center">
              <i className="ti ti-loader-2 animate-spin text-3xl text-[#FF6B35]" />
            </div>
          ) : reports.length === 0 ? (
            <div className="p-12 text-center">
              <i className="ti ti-clipboard-off text-5xl text-[#ABABAB] block mb-3" />
              <p className="text-sm text-[#7A7A7A]">Tidak ada laporan ditemukan</p>
            </div>
          ) : (
            <>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#F0F0F0]">
                    {['ID', 'Judul', 'Kategori', 'Pelapor', 'Status', 'Tanggal', 'Aksi'].map(h => (
                      <th key={h} className="text-left text-[10px] font-semibold text-[#ABABAB] uppercase tracking-wide px-4 py-3 bg-[#FAFAFA]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reports.map(r => (
                    <tr key={r.id} className="border-b border-[#F5F5F5] last:border-0 hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3 text-[11px] font-semibold text-[#ABABAB]">#{String(r.id).padStart(4,'0')}</td>
                      <td className="px-4 py-3 max-w-[180px]">
                        <p className="text-xs font-semibold text-[#2D2D2D] truncate">{r.title}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-[#7A7A7A] bg-[#F5F5F5] px-2 py-0.5 rounded-full">{r.category}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#7A7A7A]">{r.reporter_name}</td>
                      <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                      <td className="px-4 py-3 text-xs text-[#ABABAB] whitespace-nowrap">
                        {new Date(r.created_at).toLocaleDateString('id-ID')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link href={`/dashboard/superadmin/reports/${r.id}`}
                            className="text-[11px] font-semibold text-[#FF6B35] border border-[#FF6B35] px-2.5 py-1 rounded-lg hover:bg-[#FFF0E8] transition-colors">
                            Detail
                          </Link>
                          <button onClick={() => setDeleteId(r.id)}
                            className="text-[11px] font-semibold text-[#B71C1C] border border-[#FEECEC] bg-[#FEECEC] px-2.5 py-1 rounded-lg hover:bg-red-100 transition-colors">
                            <i className="ti ti-trash text-xs" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {meta.totalPages > 1 && (
                <div className="px-4 py-3 border-t border-[#F0F0F0] flex items-center justify-between">
                  <p className="text-xs text-[#ABABAB]">Halaman {meta.page} dari {meta.totalPages} · {meta.total} laporan</p>
                  <div className="flex gap-1">
                    <button onClick={() => setPage(p => p - 1)} disabled={page === 1}
                      className="px-3 py-1.5 text-xs border border-[#E0E0E0] rounded-lg disabled:opacity-40 hover:bg-[#F5F5F5] flex items-center gap-1">
                      <i className="ti ti-chevron-left text-xs" /> Sebelumnya
                    </button>
                    <button onClick={() => setPage(p => p + 1)} disabled={page === meta.totalPages}
                      className="px-3 py-1.5 text-xs border border-[#E0E0E0] rounded-lg disabled:opacity-40 hover:bg-[#F5F5F5] flex items-center gap-1">
                      Berikutnya <i className="ti ti-chevron-right text-xs" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Delete confirmation modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <div className="w-12 h-12 bg-[#FEECEC] rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ti ti-trash text-[#B71C1C] text-xl" />
            </div>
            <h3 className="text-[15px] font-bold text-[#2D2D2D] text-center mb-2">Hapus Laporan?</h3>
            <p className="text-xs text-[#7A7A7A] text-center mb-6">
              Laporan <span className="font-semibold">#{String(deleteId).padStart(4,'0')}</span> akan dihapus permanen dan tidak dapat dipulihkan.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 btn-ghost justify-center">
                Batal
              </button>
              <button onClick={handleDelete} disabled={deleting}
                className="flex-1 h-9 px-4 bg-[#B71C1C] text-white text-sm font-semibold rounded-lg hover:bg-red-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
                {deleting ? <><i className="ti ti-loader-2 animate-spin" /> Menghapus...</> : <><i className="ti ti-trash" /> Hapus</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
