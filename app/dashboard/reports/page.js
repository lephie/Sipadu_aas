'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { reportApi } from '@/lib/api';
import Topbar from '@/components/ui/Topbar';
import StatusBadge from '@/components/ui/StatusBadge';

const STATUS_FILTERS = [
  { value: '', label: 'Semua' },
  { value: 'pending',     label: 'Menunggu' },
  { value: 'received',    label: 'Diterima' },
  { value: 'in_progress', label: 'Diproses' },
  { value: 'resolved',    label: 'Selesai' },
  { value: 'rejected',    label: 'Ditolak' },
];

export default function MyReportsPage() {
  const [reports, setReports]   = useState([]);
  const [status, setStatus]     = useState('');
  const [loading, setLoading]   = useState(true);
  const [page, setPage]         = useState(1);
  const [meta, setMeta]         = useState({});

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 10 });
    if (status) params.set('status', status);
    reportApi.getMy(`?${params}`)
      .then(res => { setReports(res.data || []); setMeta(res.meta || {}); })
      .finally(() => setLoading(false));
  }, [status, page]);

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Laporan Saya"
        actions={
          <Link href="/dashboard/reports/new" className="btn-primary">
            <i className="ti ti-plus text-sm" /> Buat Laporan
          </Link>
        }
      />

      <div className="p-6 flex-1">
        {/* Filter tabs */}
        <div className="flex gap-2 mb-5 flex-wrap">
          {STATUS_FILTERS.map(f => (
            <button key={f.value} onClick={() => { setStatus(f.value); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors
                ${status === f.value
                  ? 'bg-[#FF6B35] text-white'
                  : 'bg-white border border-[#E0E0E0] text-[#7A7A7A] hover:border-[#FF6B35] hover:text-[#FF6B35]'
                }`}>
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
              <p className="text-sm text-[#7A7A7A] mb-4">Belum ada laporan</p>
              <Link href="/dashboard/reports/new" className="btn-primary inline-flex">
                <i className="ti ti-plus text-sm" /> Buat Laporan Pertama
              </Link>
            </div>
          ) : (
            <>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#F0F0F0]">
                    <th className="text-left text-[11px] font-semibold text-[#ABABAB] uppercase tracking-wide px-4 py-3">ID</th>
                    <th className="text-left text-[11px] font-semibold text-[#ABABAB] uppercase tracking-wide px-4 py-3">Judul</th>
                    <th className="text-left text-[11px] font-semibold text-[#ABABAB] uppercase tracking-wide px-4 py-3">Kategori</th>
                    <th className="text-left text-[11px] font-semibold text-[#ABABAB] uppercase tracking-wide px-4 py-3">Status</th>
                    <th className="text-left text-[11px] font-semibold text-[#ABABAB] uppercase tracking-wide px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {reports.map(r => (
                    <tr key={r.id} className="border-b border-[#F5F5F5] last:border-0 hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3 text-[11px] font-semibold text-[#ABABAB]">#{String(r.id).padStart(4, '0')}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#2D2D2D] max-w-[200px] truncate">{r.title}</td>
                      <td className="px-4 py-3 text-xs text-[#7A7A7A]">{r.category}</td>
                      <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                      <td className="px-4 py-3 text-xs text-[#ABABAB]">
                        {new Date(r.created_at).toLocaleDateString('id-ID')}
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/dashboard/reports/${r.id}`}
                          className="text-[11px] text-[#FF6B35] font-semibold hover:underline">
                          Detail →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {meta.totalPages > 1 && (
                <div className="px-4 py-3 border-t border-[#F0F0F0] flex items-center justify-between">
                  <p className="text-xs text-[#ABABAB]">
                    Menampilkan {reports.length} dari {meta.total} laporan
                  </p>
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
