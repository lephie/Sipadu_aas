'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../hooks/useAuth';
import { reportApi } from '../../../lib/api';
import Topbar from '../../../components/ui/Topbar';
import StatCard from '../../../components/ui/StatCard';
import StatusBadge from '../../../components/ui/StatusBadge';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats]     = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role === 'user') return;
    Promise.all([
      reportApi.getStats(),
      reportApi.getAll('?limit=5&page=1'),
    ]).then(([s, r]) => {
      setStats(s.data);
      setReports(r.data || []);
    }).finally(() => setLoading(false));
  }, [user]);

  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  // Simple bar chart heights
  const trend = stats?.dailyTrend || [];
  const maxVal = Math.max(...trend.map(d => d.total), 1);

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Dashboard Admin"
        subtitle={today}
        actions={
          <>
            <button className="btn-ghost"><i className="ti ti-download text-sm" /> Export</button>
            <Link href="/dashboard/reports" className="btn-primary">
              <i className="ti ti-filter text-sm" /> Filter Laporan
            </Link>
          </>
        }
      />

      <div className="p-6 flex-1">
        {loading ? (
          <div className="flex justify-center pt-20">
            <i className="ti ti-loader-2 animate-spin text-4xl text-[#FF6B35]" />
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-4 gap-3 mb-5">
              <StatCard icon="ti-clipboard-list" iconBg="bg-[#FFF0E8]" iconColor="text-[#FF6B35]"
                value={stats?.totals?.total || 0} label="Total Laporan Masuk"
                trend="+12%" trendColor="bg-[#E8F5E9] text-[#2E7D32]" />
              <StatCard icon="ti-loader" iconBg="bg-[#FFF0E8]" iconColor="text-[#FF9A6C]"
                value={stats?.totals?.in_progress || 0} label="Sedang Diproses"
                trend={`+${stats?.totals?.in_progress || 0}`} trendColor="bg-[#FFF0E8] text-[#BF5000]" />
              <StatCard icon="ti-circle-check" iconBg="bg-[#E8F5E9]" iconColor="text-[#2E7D32]"
                value={stats?.totals?.resolved || 0} label="Laporan Selesai"
                trend="+8%" trendColor="bg-[#E8F5E9] text-[#2E7D32]" />
              <StatCard icon="ti-clock" iconBg="bg-[#FEECEC]" iconColor="text-[#B71C1C]"
                value={stats?.totals?.pending || 0} label="Menunggu Tindakan"
                trend={String(stats?.totals?.pending || 0)} trendColor="bg-[#FEECEC] text-[#B71C1C]" />
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-[1.5fr_1fr] gap-3 mb-3">
              {/* Trend bar chart */}
              <div className="card">
                <div className="px-4 py-3 border-b border-[#F0F0F0] flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#2D2D2D]">Laporan masuk — 7 hari terakhir</span>
                </div>
                <div className="p-4">
                  <div className="flex items-end gap-2 h-[90px]">
                    {trend.length > 0 ? trend.map((d, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full bg-[#FF6B35] rounded-t-sm"
                          style={{ height: `${(d.total / maxVal) * 80}px`, minHeight: '4px' }} />
                        <span className="text-[10px] text-[#ABABAB]">
                          {new Date(d.date).toLocaleDateString('id-ID', { weekday: 'short' })}
                        </span>
                      </div>
                    )) : (
                      <div className="flex-1 flex items-center justify-center text-sm text-[#ABABAB]">
                        Belum ada data
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Category breakdown */}
              <div className="card">
                <div className="px-4 py-3 border-b border-[#F0F0F0]">
                  <span className="text-[13px] font-semibold text-[#2D2D2D]">Per kategori</span>
                </div>
                <div className="p-4 space-y-3">
                  {(stats?.byCategory || []).map(c => {
                    const pct = stats?.totals?.total ? (c.total / stats.totals.total) * 100 : 0;
                    return (
                      <div key={c.category}>
                        <div className="flex justify-between mb-1">
                          <span className="text-xs text-[#7A7A7A]">{c.category}</span>
                          <span className="text-xs font-semibold text-[#2D2D2D]">{c.total}</span>
                        </div>
                        <div className="h-2 bg-[#F5F5F5] rounded-full">
                          <div className="h-2 bg-[#FF6B35] rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Recent reports table */}
            <div className="card mb-3">
              <div className="px-4 py-3 border-b border-[#F0F0F0] flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#2D2D2D]">Laporan terbaru</span>
                <Link href="/dashboard/reports" className="text-[11px] text-[#FF6B35] font-semibold hover:underline">
                  Lihat semua →
                </Link>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#F5F5F5]">
                    {['ID', 'Judul', 'Kategori', 'Pelapor', 'Status', 'Tanggal', ''].map(h => (
                      <th key={h} className="text-left text-[11px] font-semibold text-[#ABABAB] uppercase tracking-wide px-4 py-2.5">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reports.map(r => (
                    <tr key={r.id} className="border-b border-[#F5F5F5] last:border-0 hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3 text-[11px] font-semibold text-[#ABABAB]">#{String(r.id).padStart(4,'0')}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#2D2D2D] max-w-[180px] truncate">{r.title}</td>
                      <td className="px-4 py-3 text-xs text-[#7A7A7A]">{r.category}</td>
                      <td className="px-4 py-3 text-xs text-[#7A7A7A]">{r.reporter_name}</td>
                      <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                      <td className="px-4 py-3 text-xs text-[#ABABAB]">{new Date(r.created_at).toLocaleDateString('id-ID')}</td>
                      <td className="px-4 py-3">
                        <Link href={`/dashboard/admin/reports/${r.id}`}
                          className="text-[11px] text-[#FF6B35] font-semibold hover:underline">Kelola →</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pending attention */}
            <div className="grid grid-cols-2 gap-3">
              <div className="card">
                <div className="px-4 py-3 border-b border-[#F0F0F0] flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#2D2D2D]">Laporan butuh perhatian</span>
                  <span className="text-[11px] font-semibold text-[#B71C1C]">{stats?.totals?.pending || 0} pending</span>
                </div>
                {reports.filter(r => r.status === 'pending').slice(0, 3).map(r => (
                  <div key={r.id} className="px-4 py-3 flex items-center gap-3 border-b border-[#F5F5F5] last:border-0">
                    <div className="w-2 h-2 rounded-full bg-red-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#2D2D2D] truncate">{r.title}</p>
                      <p className="text-[11px] text-[#ABABAB]">{r.category}</p>
                    </div>
                    <Link href={`/dashboard/reports/${r.id}`}
                      className="text-[11px] font-semibold text-[#FF6B35] border border-[#FF6B35] px-2.5 py-1 rounded-lg hover:bg-[#FFF0E8] flex-shrink-0">
                      Proses
                    </Link>
                  </div>
                ))}
                {reports.filter(r => r.status === 'pending').length === 0 && (
                  <div className="p-6 text-center text-sm text-[#ABABAB]">Semua laporan sudah ditangani 🎉</div>
                )}
              </div>

              {/* Activity log placeholder */}
              <div className="card">
                <div className="px-4 py-3 border-b border-[#F0F0F0]">
                  <span className="text-[13px] font-semibold text-[#2D2D2D]">Aktivitas terbaru</span>
                </div>
                <div className="p-4 text-center text-sm text-[#ABABAB] py-8">
                  <i className="ti ti-history text-3xl block mb-2" />
                  Log aktivitas ditampilkan di sini
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
