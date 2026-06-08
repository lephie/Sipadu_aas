'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { reportApi, userApi } from '../../../lib/api';
import Topbar from '../../../components/ui/Topbar';
import StatCard from '../../../components/ui/StatCard';
import StatusBadge from '../../../components/ui/StatusBadge';

export default function SuperAdminDashboard() {
  const [reportStats, setReportStats] = useState(null);
  const [userStats,   setUserStats]   = useState(null);
  const [reports,     setReports]     = useState([]);
  const [users,       setUsers]       = useState([]);
  const [loading,     setLoading]     = useState(true);

Promise.allSettled([
  reportApi.getStats(),
  userApi.getStats(),
  reportApi.getAll('?limit=5'),
  userApi.getAll('?limit=4'),
]).then(([rsR, usR, repR, usrR]) => {
  if (rsR.status  === 'fulfilled') setReportStats(rsR.value.data);
  if (usR.status  === 'fulfilled') setUserStats(usR.value.data);
  if (repR.status === 'fulfilled') setReports(repR.value.data || []);
  if (usrR.status === 'fulfilled') setUsers(usrR.value.data || []);
}).finally(() => setLoading(false));
  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  const trend  = reportStats?.dailyTrend || [];
  const maxVal = Math.max(...trend.map(d => d.total), 1);

  const roleColor = {
    user:       'bg-[#F5F5F5] text-[#555]',
    admin:      'bg-[#2D2D2D] text-white',
    superadmin: 'bg-[#FF6B35] text-white',
  };

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Dashboard Super Admin"
        subtitle={`${today} · Akses penuh sistem`}
        actions={
          <>
            <button className="btn-ghost">
              <i className="ti ti-file-export text-sm" /> Export CSV
            </button>
            <Link href="/dashboard/superadmin/settings" className="btn-primary">
              <i className="ti ti-settings text-sm" /> Konfigurasi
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
            {/* Stats Row */}
            <div className="grid grid-cols-4 gap-3 mb-5">
              <StatCard
                icon="ti-users" iconBg="bg-[#FFF0E8]" iconColor="text-[#FF6B35]"
                value={userStats?.total || 0} label="Total Pengguna"
                trend={`+${userStats?.total || 0}`} trendColor="bg-[#E8F5E9] text-[#2E7D32]"
              />
              <StatCard
                icon="ti-clipboard-list" iconBg="bg-[#FFF0E8]" iconColor="text-[#FF9A6C]"
                value={reportStats?.totals?.total || 0} label="Total Laporan"
                trend="+12%" trendColor="bg-[#E8F5E9] text-[#2E7D32]"
              />
              <StatCard
                icon="ti-circle-check" iconBg="bg-[#E8F5E9]" iconColor="text-[#2E7D32]"
                value={`${reportStats?.totals?.total
                  ? Math.round((reportStats.totals.resolved / reportStats.totals.total) * 100)
                  : 0}%`}
                label="Tingkat Penyelesaian"
                trend="96%" trendColor="bg-[#E8F5E9] text-[#2E7D32]"
              />
              <StatCard
                icon="ti-clock" iconBg="bg-[#F5F5F5]" iconColor="text-[#7A7A7A]"
                value={reportStats?.totals?.pending || 0} label="Menunggu Tindakan"
                trend={String(reportStats?.totals?.pending || 0)} trendColor="bg-[#FEECEC] text-[#B71C1C]"
              />
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-[1.5fr_1fr] gap-3 mb-3">
              {/* Trend chart */}
              <div className="card">
                <div className="px-4 py-3 border-b border-[#F0F0F0] flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#2D2D2D]">Tren laporan — 7 hari terakhir</span>
                  <select className="text-[11px] border border-[#E0E0E0] rounded-lg px-2 py-1 text-[#7A7A7A] bg-white">
                    <option>7 hari</option>
                    <option>30 hari</option>
                  </select>
                </div>
                <div className="p-4">
                  <div className="flex items-end gap-2 h-[90px]">
                    {trend.length > 0 ? trend.map((d, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className="w-full bg-[#FF6B35] rounded-t-sm"
                          style={{ height: `${(d.total / maxVal) * 80}px`, minHeight: '4px' }}
                        />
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
                  <div className="flex gap-3 mt-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-sm bg-[#FF6B35]" />
                      <span className="text-[11px] text-[#7A7A7A]">Laporan masuk</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status distribution donut-style */}
              <div className="card">
                <div className="px-4 py-3 border-b border-[#F0F0F0]">
                  <span className="text-[13px] font-semibold text-[#2D2D2D]">Distribusi status</span>
                </div>
                <div className="p-4 space-y-3">
                  {[
                    { label: 'Selesai',    key: 'resolved',    color: '#22C55E' },
                    { label: 'Diproses',   key: 'in_progress', color: '#FF6B35' },
                    { label: 'Diterima',   key: 'received',    color: '#3B82F6' },
                    { label: 'Menunggu',   key: 'pending',     color: '#ABABAB' },
                    { label: 'Ditolak',    key: 'rejected',    color: '#EF4444' },
                  ].map(s => {
                    const val = reportStats?.totals?.[s.key] || 0;
                    const pct = reportStats?.totals?.total
                      ? Math.round((val / reportStats.totals.total) * 100)
                      : 0;
                    return (
                      <div key={s.key}>
                        <div className="flex justify-between mb-1">
                          <span className="text-xs text-[#7A7A7A]">{s.label}</span>
                          <span className="text-xs font-semibold text-[#2D2D2D]">{val} ({pct}%)</span>
                        </div>
                        <div className="h-1.5 bg-[#F5F5F5] rounded-full">
                          <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: s.color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Category + System Health */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              {/* Category breakdown */}
              <div className="card">
                <div className="px-4 py-3 border-b border-[#F0F0F0]">
                  <span className="text-[13px] font-semibold text-[#2D2D2D]">Laporan per kategori</span>
                </div>
                <div className="p-4 space-y-3">
                  {(reportStats?.byCategory || []).map(c => {
                    const pct = reportStats?.totals?.total
                      ? (c.total / reportStats.totals.total) * 100
                      : 0;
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
                  {!reportStats?.byCategory?.length && (
                    <p className="text-xs text-[#ABABAB] text-center py-4">Belum ada data</p>
                  )}
                </div>
              </div>

              {/* System health */}
              <div className="card">
                <div className="px-4 py-3 border-b border-[#F0F0F0]">
                  <span className="text-[13px] font-semibold text-[#2D2D2D]">Kesehatan sistem</span>
                </div>
                <div>
                  {[
                    { label: 'Total user aktif',    value: userStats?.active || 0,         bar: null },
                    { label: 'Total admin',          value: userStats?.total_admins || 0,   bar: null },
                    { label: 'User tidak aktif',     value: userStats?.inactive || 0,       bar: null },
                    { label: 'Penyelesaian laporan', value: `${reportStats?.totals?.total
                        ? Math.round((reportStats.totals.resolved / reportStats.totals.total) * 100)
                        : 0}%`,
                      bar: reportStats?.totals?.total
                        ? Math.round((reportStats.totals.resolved / reportStats.totals.total) * 100)
                        : 0
                    },
                  ].map((item, i) => (
                    <div key={i} className="px-4 py-3 flex items-center justify-between border-b border-[#F5F5F5] last:border-0">
                      <span className="text-xs text-[#7A7A7A]">{item.label}</span>
                      <div className="flex items-center gap-2">
                        {item.bar !== null && (
                          <div className="w-16 h-1.5 bg-[#F5F5F5] rounded-full">
                            <div className="h-1.5 bg-[#FF6B35] rounded-full" style={{ width: `${item.bar}%` }} />
                          </div>
                        )}
                        <span className="text-xs font-semibold text-[#2D2D2D]">{item.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Users + Audit log */}
            <div className="grid grid-cols-2 gap-3">
              {/* Recent users */}
              <div className="card">
                <div className="px-4 py-3 border-b border-[#F0F0F0] flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#2D2D2D]">Pengguna terbaru</span>
                  <Link href="/dashboard/superadmin/users"
                    className="text-[11px] text-[#FF6B35] font-semibold hover:underline">
                    Kelola semua →
                  </Link>
                </div>
                {users.map(u => {
                  const initials = u.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
                  return (
                    <div key={u.id} className="px-4 py-3 flex items-center gap-3 border-b border-[#F5F5F5] last:border-0">
                      <div className="w-7 h-7 rounded-full bg-[#FF6B35] flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-[#2D2D2D] truncate">{u.name}</p>
                        <p className="text-[11px] text-[#ABABAB] truncate">{u.email}</p>
                      </div>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${roleColor[u.role]}`}>
                        {u.role}
                      </span>
                    </div>
                  );
                })}
                {users.length === 0 && (
                  <div className="p-6 text-center text-sm text-[#ABABAB]">Belum ada pengguna</div>
                )}
              </div>

              {/* Recent reports */}
              <div className="card">
                <div className="px-4 py-3 border-b border-[#F0F0F0] flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#2D2D2D]">Laporan terbaru</span>
                  <Link href="/dashboard/superadmin/reports"
                    className="text-[11px] text-[#FF6B35] font-semibold hover:underline">
                    Lihat semua →
                  </Link>
                </div>
                {reports.map(r => (
                  <div key={r.id} className="px-4 py-3 flex items-center gap-3 border-b border-[#F5F5F5] last:border-0">
                    <span className="text-[11px] font-semibold text-[#ABABAB] min-w-[36px]">
                      #{String(r.id).padStart(4, '0')}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#2D2D2D] truncate">{r.title}</p>
                      <p className="text-[11px] text-[#ABABAB]">{r.reporter_name} · {r.category}</p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                ))}
                {reports.length === 0 && (
                  <div className="p-6 text-center text-sm text-[#ABABAB]">Belum ada laporan</div>
                )}
              </div>
            </div>

          </>
        )}
      </div>
    </div>
  );
}
