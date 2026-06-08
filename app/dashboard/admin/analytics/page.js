'use client';
import { useEffect, useState } from 'react';
import { reportApi } from '../../../../lib/api';
import Topbar from '../../../../components/ui/Topbar';
import StatCard from '../../../../components/ui/StatCard';

export default function AdminAnalyticsPage() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [period,  setPeriod]  = useState('7'); // '7' or '30'

  useEffect(() => {
    reportApi.getStats()
      .then(res => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  // ── Chart helpers ─────────────────────────────────────────────────────
  const trend   = stats?.dailyTrend || [];
  const maxVal  = Math.max(...trend.map(d => d.total), 1);
  const total   = stats?.totals?.total || 0;

  const resolutionRate = total
    ? Math.round((stats.totals.resolved / total) * 100)
    : 0;

  const rejectionRate = total
    ? Math.round((stats.totals.rejected / total) * 100)
    : 0;

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  // Status distribution for donut-style bars
  const statusDist = [
    { label: 'Selesai',    key: 'resolved',    color: '#22C55E', bg: '#E8F5E9' },
    { label: 'Diproses',   key: 'in_progress', color: '#FF6B35', bg: '#FFF0E8' },
    { label: 'Diterima',   key: 'received',    color: '#3B82F6', bg: '#E3F2FD' },
    { label: 'Menunggu',   key: 'pending',     color: '#ABABAB', bg: '#F5F5F5' },
    { label: 'Ditolak',    key: 'rejected',    color: '#EF4444', bg: '#FEECEC' },
  ];

  // ─────────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Analitik & Tren"
        subtitle={today}
        actions={
          <div className="flex items-center gap-2 bg-[#F5F5F5] rounded-lg p-1">
            {['7', '30'].map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors
                  ${period === p ? 'bg-white text-[#FF6B35] shadow-sm' : 'text-[#7A7A7A] hover:text-[#2D2D2D]'}`}
              >
                {p} Hari
              </button>
            ))}
          </div>
        }
      />

      <div className="p-6 flex-1">
        {loading ? (
          <div className="flex justify-center pt-20">
            <i className="ti ti-loader-2 animate-spin text-4xl text-[#FF6B35]" />
          </div>
        ) : (
          <>
            {/* ── Stats row ── */}
            <div className="grid grid-cols-4 gap-3 mb-5">
              <StatCard
                icon="ti-clipboard-list" iconBg="bg-[#FFF0E8]" iconColor="text-[#FF6B35]"
                value={total} label="Total Laporan"
              />
              <StatCard
                icon="ti-circle-check" iconBg="bg-[#E8F5E9]" iconColor="text-[#2E7D32]"
                value={`${resolutionRate}%`} label="Tingkat Penyelesaian"
                trend={`${resolutionRate}%`} trendColor="bg-[#E8F5E9] text-[#2E7D32]"
              />
              <StatCard
                icon="ti-clock" iconBg="bg-[#FEECEC]" iconColor="text-[#B71C1C]"
                value={stats?.totals?.pending || 0} label="Masih Pending"
                trend={String(stats?.totals?.pending || 0)} trendColor="bg-[#FEECEC] text-[#B71C1C]"
              />
              <StatCard
                icon="ti-circle-x" iconBg="bg-[#F5F5F5]" iconColor="text-[#ABABAB]"
                value={`${rejectionRate}%`} label="Tingkat Penolakan"
              />
            </div>

            {/* ── Main charts row ── */}
            <div className="grid grid-cols-[1.6fr_1fr] gap-4 mb-4">

              {/* Trend bar chart */}
              <div className="card">
                <div className="px-5 py-3.5 border-b border-[#F0F0F0] flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-semibold text-[#2D2D2D]">Tren Laporan Masuk</p>
                    <p className="text-[11px] text-[#ABABAB]">{period} hari terakhir</p>
                  </div>
                  {trend.length > 0 && (
                    <div className="text-right">
                      <p className="text-[20px] font-bold text-[#FF6B35]">
                        {trend.reduce((a, b) => a + b.total, 0)}
                      </p>
                      <p className="text-[10px] text-[#ABABAB]">total laporan</p>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  {trend.length === 0 ? (
                    <div className="h-[120px] flex items-center justify-center">
                      <div className="text-center">
                        <i className="ti ti-chart-bar-off text-3xl text-[#ABABAB] block mb-2" />
                        <p className="text-sm text-[#ABABAB]">Belum ada data tren</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-end gap-1.5 h-[120px] mb-3">
                        {trend.slice(-(parseInt(period))).map((d, i) => {
                          const height = Math.max((d.total / maxVal) * 110, 4);
                          const isWeekend = new Date(d.date).getDay() === 0 || new Date(d.date).getDay() === 6;
                          return (
                            <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
                              {/* Tooltip */}
                              <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-[#2D2D2D] text-white text-[9px] font-semibold px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                {d.total} laporan
                              </div>
                              <div
                                className={`w-full rounded-t-sm transition-all duration-300 ${isWeekend ? 'bg-[#FF9A6C] opacity-60' : 'bg-[#FF6B35]'}`}
                                style={{ height: `${height}px` }}
                              />
                            </div>
                          );
                        })}
                      </div>
                      {/* X axis labels */}
                      <div className="flex items-center gap-1.5">
                        {trend.slice(-(parseInt(period))).map((d, i) => (
                          <div key={i} className="flex-1 text-center">
                            <span className="text-[9px] text-[#ABABAB]">
                              {new Date(d.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'numeric' })}
                            </span>
                          </div>
                        ))}
                      </div>
                      {/* Legend */}
                      <div className="flex gap-4 mt-3 pt-3 border-t border-[#F5F5F5]">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-sm bg-[#FF6B35]" />
                          <span className="text-[11px] text-[#7A7A7A]">Hari kerja</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-sm bg-[#FF9A6C] opacity-60" />
                          <span className="text-[11px] text-[#7A7A7A]">Akhir pekan</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Status distribution */}
              <div className="card">
                <div className="px-5 py-3.5 border-b border-[#F0F0F0]">
                  <p className="text-[13px] font-semibold text-[#2D2D2D]">Distribusi Status</p>
                  <p className="text-[11px] text-[#ABABAB]">dari total {total} laporan</p>
                </div>
                <div className="p-5 space-y-3.5">
                  {statusDist.map(s => {
                    const val = stats?.totals?.[s.key] || 0;
                    const pct = total ? Math.round((val / total) * 100) : 0;
                    return (
                      <div key={s.key}>
                        <div className="flex justify-between items-center mb-1.5">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: s.color }} />
                            <span className="text-[12px] text-[#2D2D2D] font-medium">{s.label}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-[#ABABAB]">{val}</span>
                            <span className="text-[11px] font-bold text-[#2D2D2D] w-8 text-right">{pct}%</span>
                          </div>
                        </div>
                        <div className="h-2 bg-[#F5F5F5] rounded-full overflow-hidden">
                          <div
                            className="h-2 rounded-full transition-all duration-500"
                            style={{ width: `${pct}%`, background: s.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* ── Category + Summary row ── */}
            <div className="grid grid-cols-2 gap-4">

              {/* Category breakdown */}
              <div className="card">
                <div className="px-5 py-3.5 border-b border-[#F0F0F0]">
                  <p className="text-[13px] font-semibold text-[#2D2D2D]">Laporan per Kategori</p>
                  <p className="text-[11px] text-[#ABABAB]">Berdasarkan jumlah laporan masuk</p>
                </div>
                <div className="p-5 space-y-4">
                  {(stats?.byCategory || []).length === 0 ? (
                    <p className="text-sm text-[#ABABAB] text-center py-4">Belum ada data</p>
                  ) : (
                    (stats?.byCategory || []).map((c, i) => {
                      const pct = total ? Math.round((c.total / total) * 100) : 0;
                      const colors = ['#FF6B35', '#FF9A6C', '#3B82F6', '#22C55E', '#ABABAB'];
                      return (
                        <div key={c.category}>
                          <div className="flex justify-between items-center mb-1.5">
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ background: colors[i % colors.length] }} />
                              <span className="text-[12px] text-[#2D2D2D] font-medium">{c.category}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] text-[#ABABAB]">{c.total} laporan</span>
                              <span className="text-[11px] font-bold text-[#2D2D2D] w-8 text-right">{pct}%</span>
                            </div>
                          </div>
                          <div className="h-2 bg-[#F5F5F5] rounded-full overflow-hidden">
                            <div
                              className="h-2 rounded-full"
                              style={{ width: `${pct}%`, background: colors[i % colors.length] }}
                            />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Summary insights */}
              <div className="card">
                <div className="px-5 py-3.5 border-b border-[#F0F0F0]">
                  <p className="text-[13px] font-semibold text-[#2D2D2D]">Ringkasan Kinerja</p>
                  <p className="text-[11px] text-[#ABABAB]">Gambaran umum penanganan laporan</p>
                </div>
                <div className="p-5 space-y-3">
                  {/* Resolution rate gauge */}
                  <div className="bg-[#FFF7F3] rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[12px] font-semibold text-[#2D2D2D]">Tingkat Penyelesaian</p>
                      <p className="text-[20px] font-bold text-[#FF6B35]">{resolutionRate}%</p>
                    </div>
                    <div className="h-3 bg-[#F0E0D8] rounded-full overflow-hidden">
                      <div
                        className="h-3 bg-[#FF6B35] rounded-full transition-all duration-700"
                        style={{ width: `${resolutionRate}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-[#ABABAB] mt-1.5">
                      {stats?.totals?.resolved || 0} dari {total} laporan diselesaikan
                    </p>
                  </div>

                  {/* Key metrics */}
                  <div className="space-y-0">
                    {[
                      {
                        icon: 'ti-trending-up',
                        label: 'Laporan terbanyak hari ini',
                        value: trend.length > 0 ? `${trend[trend.length - 1]?.total || 0} laporan` : '-',
                        color: 'text-[#FF6B35]',
                        bg: 'bg-[#FFF0E8]',
                      },
                      {
                        icon: 'ti-alert-triangle',
                        label: 'Menunggu tindakan',
                        value: `${stats?.totals?.pending || 0} laporan`,
                        color: 'text-[#B71C1C]',
                        bg: 'bg-[#FEECEC]',
                      },
                      {
                        icon: 'ti-loader',
                        label: 'Sedang diproses',
                        value: `${stats?.totals?.in_progress || 0} laporan`,
                        color: 'text-[#BF5000]',
                        bg: 'bg-[#FFF0E8]',
                      },
                      {
                        icon: 'ti-category',
                        label: 'Jumlah kategori',
                        value: `${stats?.byCategory?.length || 0} kategori`,
                        color: 'text-[#2D2D2D]',
                        bg: 'bg-[#F5F5F5]',
                      },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-3 py-2.5 border-b border-[#F5F5F5] last:border-0">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${item.bg}`}>
                          <i className={`ti ${item.icon} text-sm ${item.color}`} />
                        </div>
                        <span className="text-[12px] text-[#7A7A7A] flex-1">{item.label}</span>
                        <span className="text-[12px] font-semibold text-[#2D2D2D]">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
