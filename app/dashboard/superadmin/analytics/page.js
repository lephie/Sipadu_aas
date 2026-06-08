'use client';
import { useEffect, useState } from 'react';
import { reportApi, userApi } from '../../../../lib/api';
import Topbar from '../../../../components/ui/Topbar';
import StatCard from '../../../../components/ui/StatCard';

// ─── Mini helpers ─────────────────────────────────────────────────────────────
function Badge({ children, color, bg }) {
  return (
    <span
      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ color, background: bg }}
    >
      {children}
    </span>
  );
}

function SectionCard({ title, subtitle, children, action }) {
  return (
    <div className="card">
      <div className="px-5 py-3.5 border-b border-[#F0F0F0] flex items-center justify-between">
        <div>
          <p className="text-[13px] font-semibold text-[#2D2D2D]">{title}</p>
          {subtitle && <p className="text-[11px] text-[#ABABAB]">{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function ProgressBar({ pct, color }) {
  return (
    <div className="h-2 bg-[#F5F5F5] rounded-full overflow-hidden">
      <div
        className="h-2 rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}

// ─── Sparkline (tiny SVG line chart) ─────────────────────────────────────────
function Sparkline({ data = [], color = '#FF6B35', width = 80, height = 28 }) {
  if (data.length < 2) return null;
  const max = Math.max(...data, 1);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - (v / max) * height;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <polyline fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" points={pts} />
    </svg>
  );
}

// ─── Donut chart (SVG) ────────────────────────────────────────────────────────
function DonutChart({ segments = [], size = 80 }) {
  const r = (size - 12) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const total = segments.reduce((a, s) => a + s.value, 0);
  let offset = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F0F0F0" strokeWidth="10" />
      {segments.map((s, i) => {
        const pct = total ? s.value / total : 0;
        const dash = pct * circ;
        const gap = circ - dash;
        const el = (
          <circle
            key={i}
            cx={cx} cy={cy} r={r}
            fill="none"
            stroke={s.color}
            strokeWidth="10"
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={-offset}
            strokeLinecap="butt"
            style={{ transform: 'rotate(-90deg)', transformOrigin: `${cx}px ${cy}px` }}
          />
        );
        offset += dash;
        return el;
      })}
    </svg>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function SuperAdminAnalyticsPage() {
  const [stats,      setStats]      = useState(null);
  const [userStats,  setUserStats]  = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [period,     setPeriod]     = useState('30');
  const [activeTab,  setActiveTab]  = useState('overview'); // 'overview' | 'reports' | 'users' | 'system'

  useEffect(() => {
    Promise.all([
      reportApi.getStats(),
      userApi.getStats(),
    ]).then(([rRes, uRes]) => {
      setStats(rRes.data);
      setUserStats(uRes.data);
    }).finally(() => setLoading(false));
  }, []);

  // ── Derived values ───────────────────────────────────────────────────────
  const trend      = stats?.dailyTrend || [];
  const sliced     = trend.slice(-(parseInt(period)));
  const maxVal     = Math.max(...sliced.map(d => d.total), 1);
  const totalRep   = stats?.totals?.total || 0;
  const totalUsers = userStats?.total || 0;
  const activeUsers = userStats?.active || 0;

  const resolutionRate = totalRep
    ? Math.round((stats.totals.resolved / totalRep) * 100) : 0;
  const rejectionRate  = totalRep
    ? Math.round((stats.totals.rejected / totalRep) * 100) : 0;
  const pendingRate    = totalRep
    ? Math.round((stats.totals.pending / totalRep) * 100) : 0;

  // Weekly comparison (last 7 vs prior 7)
  const last7  = trend.slice(-7).reduce((a, d) => a + d.total, 0);
  const prev7  = trend.slice(-14, -7).reduce((a, d) => a + d.total, 0);
  const weekDelta = prev7 ? Math.round(((last7 - prev7) / prev7) * 100) : 0;

  // Average per day
  const avgPerDay = sliced.length
    ? Math.round(sliced.reduce((a, d) => a + d.total, 0) / sliced.length * 10) / 10
    : 0;

  // Peak day
  const peakDay = sliced.reduce((best, d) => d.total > (best?.total || 0) ? d : best, null);

  // Sparkline data (last 14 days totals)
  const sparkData = trend.slice(-14).map(d => d.total);

  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  const statusConfig = [
    { label: 'Selesai',    key: 'resolved',    color: '#22C55E', bg: '#E8F5E9' },
    { label: 'Diproses',   key: 'in_progress', color: '#FF6B35', bg: '#FFF0E8' },
    { label: 'Diterima',   key: 'received',    color: '#3B82F6', bg: '#E3F2FD' },
    { label: 'Menunggu',   key: 'pending',     color: '#ABABAB', bg: '#F5F5F5' },
    { label: 'Ditolak',    key: 'rejected',    color: '#EF4444', bg: '#FEECEC' },
  ];

  const donutSegments = statusConfig.map(s => ({
    color: s.color,
    value: stats?.totals?.[s.key] || 0,
  }));

  const tabs = [
    { id: 'overview', label: 'Overview',    icon: 'ti-layout-dashboard' },
    { id: 'reports',  label: 'Laporan',     icon: 'ti-clipboard-list' },
    { id: 'users',    label: 'Pengguna',    icon: 'ti-users' },
    { id: 'system',   label: 'Sistem',      icon: 'ti-settings' },
  ];

  // ── User role distribution ────────────────────────────────────────────────
  const userRoles = [
    { label: 'Masyarakat', key: 'user',       color: '#3B82F6', bg: '#E3F2FD',  value: userStats?.byRole?.user || 0 },
    { label: 'Admin',      key: 'admin',      color: '#FF6B35', bg: '#FFF0E8',  value: userStats?.byRole?.admin || 0 },
    { label: 'Super Admin',key: 'superadmin', color: '#8B5CF6', bg: '#EDE9FE',  value: userStats?.byRole?.superadmin || 0 },
  ];

  // ── System health mock indicators (would come from a health endpoint) ─────
  const systemHealth = [
    { label: 'API Response Time',  value: '142ms',  status: 'good',    icon: 'ti-bolt' },
    { label: 'Database Load',      value: '34%',    status: 'good',    icon: 'ti-database' },
    { label: 'Storage Used',       value: '61%',    status: 'warning', icon: 'ti-folder' },
    { label: 'Active Sessions',    value: activeUsers, status: 'good', icon: 'ti-users' },
  ];

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Analitik Super Admin"
        subtitle={today}
        actions={
          <div className="flex items-center gap-2">
            {/* Period toggle */}
            <div className="flex items-center gap-1 bg-[#F5F5F5] rounded-lg p-1">
              {['7', '30', '90'].map(p => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors
                    ${period === p
                      ? 'bg-white text-[#FF6B35] shadow-sm'
                      : 'text-[#7A7A7A] hover:text-[#2D2D2D]'}`}
                >
                  {p}H
                </button>
              ))}
            </div>
            {/* Export button */}
            <button className="flex items-center gap-1.5 px-3 py-2 bg-[#FF6B35] text-white text-xs font-semibold rounded-lg hover:bg-[#e55a25] transition-colors">
              <i className="ti ti-download text-sm" />
              Export CSV
            </button>
          </div>
        }
      />

      {/* Tab navigation */}
      <div className="flex gap-1 px-6 pt-4 border-b border-[#F0F0F0]">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-t-lg border-b-2 transition-colors
              ${activeTab === t.id
                ? 'border-[#FF6B35] text-[#FF6B35] bg-[#FFF7F3]'
                : 'border-transparent text-[#7A7A7A] hover:text-[#2D2D2D]'}`}
          >
            <i className={`ti ${t.icon} text-sm`} />
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-6 flex-1 overflow-auto">
        {loading ? (
          <div className="flex justify-center pt-20">
            <i className="ti ti-loader-2 animate-spin text-4xl text-[#FF6B35]" />
          </div>
        ) : (
          <>

            {/* ═══════════════════════════════════════════════════
                TAB: OVERVIEW
            ══════════════════════════════════════════════════════ */}
            {activeTab === 'overview' && (
              <>
                {/* Top KPI row — 5 cards */}
                <div className="grid grid-cols-5 gap-3 mb-5">
                  <StatCard
                    icon="ti-clipboard-list" iconBg="bg-[#FFF0E8]" iconColor="text-[#FF6B35]"
                    value={totalRep} label="Total Laporan"
                  />
                  <StatCard
                    icon="ti-users" iconBg="bg-[#E3F2FD]" iconColor="text-[#1565C0]"
                    value={totalUsers} label="Total Pengguna"
                  />
                  <StatCard
                    icon="ti-circle-check" iconBg="bg-[#E8F5E9]" iconColor="text-[#2E7D32]"
                    value={`${resolutionRate}%`} label="Penyelesaian"
                    trend={`+${resolutionRate}%`} trendColor="bg-[#E8F5E9] text-[#2E7D32]"
                  />
                  <StatCard
                    icon="ti-trending-up" iconBg="bg-[#EDE9FE]" iconColor="text-[#6D28D9]"
                    value={last7} label="7 Hari Terakhir"
                    trend={weekDelta >= 0 ? `+${weekDelta}%` : `${weekDelta}%`}
                    trendColor={weekDelta >= 0 ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FEECEC] text-[#B71C1C]'}
                  />
                  <StatCard
                    icon="ti-clock" iconBg="bg-[#FEECEC]" iconColor="text-[#B71C1C]"
                    value={stats?.totals?.pending || 0} label="Pending"
                    trend={`${pendingRate}%`} trendColor="bg-[#FEECEC] text-[#B71C1C]"
                  />
                </div>

                {/* Alert banner if pending is high */}
                {(stats?.totals?.pending || 0) > 10 && (
                  <div className="flex items-center gap-3 bg-[#FFF8E1] border border-[#FFD54F] rounded-xl px-4 py-3 mb-4 text-[12px]">
                    <i className="ti ti-alert-triangle text-[#F57F17] text-base flex-shrink-0" />
                    <p className="text-[#5D4037]">
                      Terdapat <span className="font-bold">{stats?.totals?.pending}</span> laporan yang belum ditindaklanjuti. Pertimbangkan untuk menugaskan admin tambahan.
                    </p>
                  </div>
                )}

                {/* Charts: trend + donut + user growth */}
                <div className="grid grid-cols-[2fr_1fr_1fr] gap-4 mb-4">

                  {/* Trend bar chart */}
                  <SectionCard
                    title="Tren Laporan Masuk"
                    subtitle={`${period} hari terakhir · rata-rata ${avgPerDay}/hari`}
                    action={
                      peakDay && (
                        <div className="text-right">
                          <p className="text-[18px] font-bold text-[#FF6B35] leading-none">
                            {sliced.reduce((a, b) => a + b.total, 0)}
                          </p>
                          <p className="text-[10px] text-[#ABABAB]">total</p>
                        </div>
                      )
                    }
                  >
                    {sliced.length === 0 ? (
                      <div className="h-[130px] flex items-center justify-center">
                        <p className="text-sm text-[#ABABAB]">Belum ada data</p>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-end gap-1 h-[130px] mb-2">
                          {sliced.map((d, i) => {
                            const height = Math.max((d.total / maxVal) * 120, 3);
                            const isWeekend = [0, 6].includes(new Date(d.date).getDay());
                            const isToday = new Date(d.date).toDateString() === new Date().toDateString();
                            return (
                              <div key={i} className="flex-1 flex flex-col items-center group relative">
                                <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-[#2D2D2D] text-white text-[9px] font-semibold px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                  {new Date(d.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} · {d.total}
                                </div>
                                <div
                                  className={`w-full rounded-t-sm transition-all duration-300 ${
                                    isToday ? 'bg-[#FDBA74]' : isWeekend ? 'bg-[#FF9A6C] opacity-60' : 'bg-[#FF6B35]'
                                  }`}
                                  style={{ height: `${height}px` }}
                                />
                              </div>
                            );
                          })}
                        </div>
                        {/* X labels — show fewer if many days */}
                        <div className="flex items-center gap-1">
                          {sliced.map((d, i) => {
                            const show = parseInt(period) <= 14 || i % Math.ceil(parseInt(period) / 10) === 0;
                            return (
                              <div key={i} className="flex-1 text-center">
                                {show && (
                                  <span className="text-[8px] text-[#ABABAB]">
                                    {new Date(d.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'numeric' })}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex gap-4 mt-2 pt-2 border-t border-[#F5F5F5]">
                          {[
                            { color: '#FF6B35', label: 'Hari kerja' },
                            { color: '#FF9A6C', label: 'Akhir pekan', opacity: true },
                            { color: '#FDBA74', label: 'Hari ini' },
                          ].map((l, i) => (
                            <div key={i} className="flex items-center gap-1.5">
                              <div className={`w-2.5 h-2.5 rounded-sm ${l.opacity ? 'opacity-60' : ''}`} style={{ background: l.color }} />
                              <span className="text-[10px] text-[#7A7A7A]">{l.label}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </SectionCard>

                  {/* Status donut */}
                  <SectionCard title="Status Laporan" subtitle={`${totalRep} total`}>
                    <div className="flex flex-col items-center gap-3">
                      <div className="relative">
                        <DonutChart segments={donutSegments} size={100} />
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <p className="text-[16px] font-bold text-[#2D2D2D] leading-none">{resolutionRate}%</p>
                          <p className="text-[9px] text-[#ABABAB]">selesai</p>
                        </div>
                      </div>
                      <div className="w-full space-y-2">
                        {statusConfig.map(s => {
                          const val = stats?.totals?.[s.key] || 0;
                          const pct = totalRep ? Math.round((val / totalRep) * 100) : 0;
                          return (
                            <div key={s.key} className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: s.color }} />
                              <span className="text-[11px] text-[#7A7A7A] flex-1">{s.label}</span>
                              <span className="text-[11px] font-semibold text-[#2D2D2D]">{val}</span>
                              <span className="text-[10px] text-[#ABABAB] w-7 text-right">{pct}%</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </SectionCard>

                  {/* User overview */}
                  <SectionCard title="Pengguna" subtitle="Distribusi & aktivitas">
                    <div className="space-y-4">
                      {/* Total + active */}
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { label: 'Total', value: totalUsers, color: '#3B82F6', bg: '#E3F2FD' },
                          { label: 'Aktif', value: activeUsers, color: '#22C55E', bg: '#E8F5E9' },
                        ].map((u, i) => (
                          <div key={i} className="rounded-xl p-3" style={{ background: u.bg }}>
                            <p className="text-[18px] font-bold leading-none" style={{ color: u.color }}>{u.value}</p>
                            <p className="text-[10px] mt-0.5" style={{ color: u.color }}>{u.label}</p>
                          </div>
                        ))}
                      </div>
                      {/* Role distribution */}
                      <div className="space-y-2.5">
                        {userRoles.map(r => {
                          const pct = totalUsers ? Math.round((r.value / totalUsers) * 100) : 0;
                          return (
                            <div key={r.key}>
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-[11px] text-[#7A7A7A]">{r.label}</span>
                                <span className="text-[11px] font-semibold text-[#2D2D2D]">{r.value}</span>
                              </div>
                              <ProgressBar pct={pct} color={r.color} />
                            </div>
                          );
                        })}
                      </div>
                      {/* New this week */}
                      <div className="flex items-center gap-2 bg-[#F5F5F5] rounded-lg px-3 py-2">
                        <i className="ti ti-user-plus text-sm text-[#FF6B35]" />
                        <span className="text-[11px] text-[#7A7A7A] flex-1">Baru minggu ini</span>
                        <span className="text-[11px] font-bold text-[#2D2D2D]">{userStats?.newThisWeek || 0}</span>
                      </div>
                    </div>
                  </SectionCard>
                </div>

                {/* Bottom row: category + performance + audit preview */}
                <div className="grid grid-cols-3 gap-4">

                  {/* Category breakdown */}
                  <SectionCard title="Laporan per Kategori" subtitle="Berdasarkan jumlah laporan">
                    <div className="space-y-3.5">
                      {(stats?.byCategory || []).length === 0 ? (
                        <p className="text-sm text-[#ABABAB] text-center py-4">Belum ada data</p>
                      ) : (
                        (stats?.byCategory || []).map((c, i) => {
                          const pct = totalRep ? Math.round((c.total / totalRep) * 100) : 0;
                          const colors = ['#FF6B35', '#3B82F6', '#22C55E', '#8B5CF6', '#EF4444', '#F59E0B'];
                          return (
                            <div key={c.category}>
                              <div className="flex justify-between items-center mb-1.5">
                                <div className="flex items-center gap-2">
                                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: colors[i % colors.length] }} />
                                  <span className="text-[12px] text-[#2D2D2D] font-medium">{c.category}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-[11px] text-[#ABABAB]">{c.total}</span>
                                  <span className="text-[11px] font-bold text-[#2D2D2D] w-7 text-right">{pct}%</span>
                                </div>
                              </div>
                              <ProgressBar pct={pct} color={colors[i % colors.length]} />
                            </div>
                          );
                        })
                      )}
                    </div>
                  </SectionCard>

                  {/* Performance summary */}
                  <SectionCard title="Ringkasan Kinerja" subtitle="Gambaran penanganan laporan">
                    <div className="space-y-3">
                      {/* Resolution gauge */}
                      <div className="bg-[#FFF7F3] rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-[12px] font-semibold text-[#2D2D2D]">Tingkat Penyelesaian</p>
                          <p className="text-[20px] font-bold text-[#FF6B35]">{resolutionRate}%</p>
                        </div>
                        <div className="h-3 bg-[#F0E0D8] rounded-full overflow-hidden">
                          <div className="h-3 bg-[#FF6B35] rounded-full transition-all duration-700" style={{ width: `${resolutionRate}%` }} />
                        </div>
                        <p className="text-[10px] text-[#ABABAB] mt-1.5">
                          {stats?.totals?.resolved || 0} dari {totalRep} laporan diselesaikan
                        </p>
                      </div>
                      {/* Rejection gauge */}
                      <div className="bg-[#FFF5F5] rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-[12px] font-semibold text-[#2D2D2D]">Tingkat Penolakan</p>
                          <p className="text-[20px] font-bold text-[#EF4444]">{rejectionRate}%</p>
                        </div>
                        <div className="h-3 bg-[#FECACA] rounded-full overflow-hidden">
                          <div className="h-3 bg-[#EF4444] rounded-full transition-all duration-700" style={{ width: `${rejectionRate}%` }} />
                        </div>
                        <p className="text-[10px] text-[#ABABAB] mt-1.5">
                          {stats?.totals?.rejected || 0} laporan ditolak
                        </p>
                      </div>
                      {/* Week comparison */}
                      <div className="flex items-center gap-3 bg-[#F5F5F5] rounded-xl p-3">
                        <i className={`ti ${weekDelta >= 0 ? 'ti-trending-up text-[#22C55E]' : 'ti-trending-down text-[#EF4444]'} text-base`} />
                        <div className="flex-1">
                          <p className="text-[11px] font-semibold text-[#2D2D2D]">
                            {weekDelta >= 0 ? 'Naik' : 'Turun'} {Math.abs(weekDelta)}% dari minggu lalu
                          </p>
                          <p className="text-[10px] text-[#ABABAB]">{last7} laporan 7 hari ini vs {prev7} sebelumnya</p>
                        </div>
                      </div>
                    </div>
                  </SectionCard>

                  {/* System health */}
                  <SectionCard title="Kesehatan Sistem" subtitle="Status infrastruktur saat ini">
                    <div className="space-y-3">
                      {systemHealth.map((h, i) => (
                        <div key={i} className="flex items-center gap-3 py-2 border-b border-[#F5F5F5] last:border-0">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            h.status === 'good' ? 'bg-[#E8F5E9]' : 'bg-[#FFF8E1]'
                          }`}>
                            <i className={`ti ${h.icon} text-sm ${h.status === 'good' ? 'text-[#2E7D32]' : 'text-[#F57F17]'}`} />
                          </div>
                          <span className="text-[12px] text-[#7A7A7A] flex-1">{h.label}</span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[12px] font-semibold text-[#2D2D2D]">{h.value}</span>
                            <div className={`w-1.5 h-1.5 rounded-full ${h.status === 'good' ? 'bg-[#22C55E]' : 'bg-[#FFC107]'}`} />
                          </div>
                        </div>
                      ))}
                      {/* Storage bar */}
                      <div className="pt-1">
                        <div className="flex justify-between mb-1">
                          <span className="text-[11px] text-[#7A7A7A]">Penyimpanan foto bukti</span>
                          <span className="text-[11px] font-semibold text-[#2D2D2D]">61%</span>
                        </div>
                        <ProgressBar pct={61} color="#FFC107" />
                      </div>
                    </div>
                  </SectionCard>
                </div>
              </>
            )}

            {/* ═══════════════════════════════════════════════════
                TAB: LAPORAN
            ══════════════════════════════════════════════════════ */}
            {activeTab === 'reports' && (
              <>
                <div className="grid grid-cols-4 gap-3 mb-5">
                  {[
                    { label: 'Total',      value: totalRep,                        icon: 'ti-clipboard-list', color: '#FF6B35', bg: '#FFF0E8' },
                    { label: 'Selesai',    value: stats?.totals?.resolved || 0,    icon: 'ti-circle-check',   color: '#22C55E', bg: '#E8F5E9' },
                    { label: 'Diproses',   value: stats?.totals?.in_progress || 0, icon: 'ti-loader',         color: '#FF6B35', bg: '#FFF0E8' },
                    { label: 'Ditolak',    value: stats?.totals?.rejected || 0,    icon: 'ti-circle-x',       color: '#EF4444', bg: '#FEECEC' },
                  ].map((s, i) => (
                    <StatCard key={i} icon={s.icon} iconBg={`bg-[${s.bg}]`} iconColor={`text-[${s.color}]`}
                      value={s.value} label={s.label} />
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  {/* Full status distribution */}
                  <SectionCard title="Distribusi Status Detail" subtitle={`dari ${totalRep} total laporan`}>
                    <div className="space-y-4">
                      {statusConfig.map(s => {
                        const val = stats?.totals?.[s.key] || 0;
                        const pct = totalRep ? Math.round((val / totalRep) * 100) : 0;
                        return (
                          <div key={s.key}>
                            <div className="flex justify-between items-center mb-1.5">
                              <div className="flex items-center gap-2">
                                <Badge color={s.color} bg={s.bg}>{s.label}</Badge>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[12px] font-bold text-[#2D2D2D]">{val} laporan</span>
                                <span className="text-[11px] text-[#ABABAB]">({pct}%)</span>
                              </div>
                            </div>
                            <ProgressBar pct={pct} color={s.color} />
                          </div>
                        );
                      })}
                    </div>
                  </SectionCard>

                  {/* Sparkline mini trends */}
                  <SectionCard title="Tren 14 Hari" subtitle="Perbandingan harian">
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[28px] font-bold text-[#2D2D2D] leading-none">{last7}</p>
                          <p className="text-[11px] text-[#ABABAB] mt-0.5">laporan 7 hari ini</p>
                        </div>
                        <Sparkline data={sparkData} color="#FF6B35" width={120} height={40} />
                      </div>
                      <div className={`flex items-center gap-2 rounded-xl px-4 py-3 ${weekDelta >= 0 ? 'bg-[#E8F5E9]' : 'bg-[#FEECEC]'}`}>
                        <i className={`ti ${weekDelta >= 0 ? 'ti-trending-up text-[#22C55E]' : 'ti-trending-down text-[#EF4444]'} text-lg`} />
                        <div>
                          <p className="text-[12px] font-semibold" style={{ color: weekDelta >= 0 ? '#2E7D32' : '#B71C1C' }}>
                            {weekDelta >= 0 ? '+' : ''}{weekDelta}% dibanding 7 hari sebelumnya
                          </p>
                          <p className="text-[10px]" style={{ color: weekDelta >= 0 ? '#388E3C' : '#C62828' }}>
                            Periode sebelumnya: {prev7} laporan
                          </p>
                        </div>
                      </div>
                      {peakDay && (
                        <div className="flex items-center gap-3 bg-[#F5F5F5] rounded-xl px-4 py-3">
                          <i className="ti ti-flame text-[#FF6B35] text-lg" />
                          <div>
                            <p className="text-[12px] font-semibold text-[#2D2D2D]">Hari tersibuk</p>
                            <p className="text-[11px] text-[#7A7A7A]">
                              {new Date(peakDay.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })} · {peakDay.total} laporan
                            </p>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center gap-3 bg-[#F5F5F5] rounded-xl px-4 py-3">
                        <i className="ti ti-calculator text-[#3B82F6] text-lg" />
                        <div>
                          <p className="text-[12px] font-semibold text-[#2D2D2D]">Rata-rata harian</p>
                          <p className="text-[11px] text-[#7A7A7A]">{avgPerDay} laporan/hari dalam {period} hari terakhir</p>
                        </div>
                      </div>
                    </div>
                  </SectionCard>
                </div>

                {/* Category full table */}
                <SectionCard title="Rincian per Kategori" subtitle="Semua kategori pengaduan">
                  <div className="overflow-x-auto">
                    <table className="w-full text-[12px]">
                      <thead>
                        <tr className="border-b border-[#F0F0F0]">
                          {['Kategori', 'Total', 'Selesai', 'Proses', 'Pending', 'Ditolak', '% Selesai'].map(h => (
                            <th key={h} className="text-left text-[11px] text-[#ABABAB] font-semibold pb-2 pr-4 last:pr-0">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(stats?.byCategory || []).map((c, i) => {
                          const resolvedPct = c.total ? Math.round(((c.resolved || 0) / c.total) * 100) : 0;
                          return (
                            <tr key={i} className="border-b border-[#F5F5F5] last:border-0">
                              <td className="py-2.5 pr-4 font-medium text-[#2D2D2D]">{c.category}</td>
                              <td className="py-2.5 pr-4 font-bold text-[#FF6B35]">{c.total}</td>
                              <td className="py-2.5 pr-4 text-[#22C55E]">{c.resolved || 0}</td>
                              <td className="py-2.5 pr-4 text-[#FF6B35]">{c.in_progress || 0}</td>
                              <td className="py-2.5 pr-4 text-[#ABABAB]">{c.pending || 0}</td>
                              <td className="py-2.5 pr-4 text-[#EF4444]">{c.rejected || 0}</td>
                              <td className="py-2.5">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 h-1.5 bg-[#F5F5F5] rounded-full overflow-hidden w-16">
                                    <div className="h-1.5 bg-[#22C55E] rounded-full" style={{ width: `${resolvedPct}%` }} />
                                  </div>
                                  <span className="font-semibold text-[#2D2D2D]">{resolvedPct}%</span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </SectionCard>
              </>
            )}

            {/* ═══════════════════════════════════════════════════
                TAB: PENGGUNA
            ══════════════════════════════════════════════════════ */}
            {activeTab === 'users' && (
              <>
                <div className="grid grid-cols-4 gap-3 mb-5">
                  {[
                    { label: 'Total Pengguna', value: totalUsers,              icon: 'ti-users',       color: '#3B82F6', bg: '#E3F2FD' },
                    { label: 'Akun Aktif',      value: activeUsers,             icon: 'ti-user-check',  color: '#22C55E', bg: '#E8F5E9' },
                    { label: 'Nonaktif',        value: userStats?.inactive || 0, icon: 'ti-user-off',   color: '#ABABAB', bg: '#F5F5F5' },
                    { label: 'Baru Minggu Ini', value: userStats?.newThisWeek || 0, icon: 'ti-user-plus', color: '#8B5CF6', bg: '#EDE9FE' },
                  ].map((s, i) => (
                    <StatCard key={i} icon={s.icon} iconBg={`bg-[${s.bg}]`} iconColor={`text-[${s.color}]`}
                      value={s.value} label={s.label} />
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Role distribution */}
                  <SectionCard title="Distribusi Role" subtitle="Berdasarkan jenis akun">
                    <div className="space-y-4">
                      {userRoles.map(r => {
                        const pct = totalUsers ? Math.round((r.value / totalUsers) * 100) : 0;
                        return (
                          <div key={r.key}>
                            <div className="flex justify-between items-center mb-1.5">
                              <div className="flex items-center gap-2">
                                <Badge color={r.color} bg={r.bg}>{r.label}</Badge>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[12px] font-bold text-[#2D2D2D]">{r.value}</span>
                                <span className="text-[11px] text-[#ABABAB]">({pct}%)</span>
                              </div>
                            </div>
                            <ProgressBar pct={pct} color={r.color} />
                          </div>
                        );
                      })}
                    </div>
                  </SectionCard>

                  {/* User activity summary */}
                  <SectionCard title="Aktivitas Pengguna" subtitle="Ringkasan keterlibatan">
                    <div className="space-y-3">
                      {[
                        { icon: 'ti-user-check', label: 'Akun aktif',             value: activeUsers,             color: '#22C55E', bg: '#E8F5E9' },
                        { icon: 'ti-user-off',   label: 'Akun nonaktif',          value: userStats?.inactive || 0, color: '#ABABAB', bg: '#F5F5F5' },
                        { icon: 'ti-user-plus',  label: 'Registrasi minggu ini',  value: userStats?.newThisWeek || 0, color: '#8B5CF6', bg: '#EDE9FE' },
                        { icon: 'ti-user-star',  label: 'Pengguna paling aktif',  value: userStats?.topReporter || '-', color: '#FF6B35', bg: '#FFF0E8' },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-3 py-2.5 border-b border-[#F5F5F5] last:border-0">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0`} style={{ background: item.bg }}>
                            <i className={`ti ${item.icon} text-sm`} style={{ color: item.color }} />
                          </div>
                          <span className="text-[12px] text-[#7A7A7A] flex-1">{item.label}</span>
                          <span className="text-[12px] font-semibold text-[#2D2D2D]">{item.value}</span>
                        </div>
                      ))}
                      {/* Active rate gauge */}
                      <div className="bg-[#F0F7FF] rounded-xl p-3 mt-2">
                        <div className="flex justify-between mb-1.5">
                          <span className="text-[11px] font-semibold text-[#2D2D2D]">Tingkat Akun Aktif</span>
                          <span className="text-[14px] font-bold text-[#3B82F6]">
                            {totalUsers ? Math.round((activeUsers / totalUsers) * 100) : 0}%
                          </span>
                        </div>
                        <ProgressBar pct={totalUsers ? Math.round((activeUsers / totalUsers) * 100) : 0} color="#3B82F6" />
                      </div>
                    </div>
                  </SectionCard>
                </div>
              </>
            )}

            {/* ═══════════════════════════════════════════════════
                TAB: SISTEM
            ══════════════════════════════════════════════════════ */}
            {activeTab === 'system' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  {/* System health */}
                  <SectionCard title="Kesehatan Sistem" subtitle="Status real-time infrastruktur">
                    <div className="space-y-3">
                      {[
                        { label: 'API Server',       status: 'online',   value: '99.9% uptime',  icon: 'ti-server',    color: '#22C55E', bg: '#E8F5E9' },
                        { label: 'Database MySQL',   status: 'online',   value: 'Connected',     icon: 'ti-database',  color: '#22C55E', bg: '#E8F5E9' },
                        { label: 'File Storage',     status: 'warning',  value: '61% penuh',     icon: 'ti-folder',    color: '#F57F17', bg: '#FFF8E1' },
                        { label: 'JWT Auth Service', status: 'online',   value: 'Aktif',         icon: 'ti-lock',      color: '#22C55E', bg: '#E8F5E9' },
                        { label: 'Notifikasi',       status: 'online',   value: 'Berjalan',      icon: 'ti-bell',      color: '#22C55E', bg: '#E8F5E9' },
                      ].map((s, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-[#F0F0F0]">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: s.bg }}>
                            <i className={`ti ${s.icon} text-base`} style={{ color: s.color }} />
                          </div>
                          <span className="text-[12px] font-medium text-[#2D2D2D] flex-1">{s.label}</span>
                          <Badge color={s.color} bg={s.bg}>{s.value}</Badge>
                          <div className={`w-2 h-2 rounded-full ${s.status === 'online' ? 'bg-[#22C55E]' : 'bg-[#FFC107]'}`} />
                        </div>
                      ))}
                    </div>
                  </SectionCard>

                  {/* Audit log preview */}
                  <SectionCard
                    title="Audit Log Terbaru"
                    subtitle="Aktivitas sistem terakhir"
                    action={
                      <a href="/dashboard/superadmin/audit" className="text-[11px] text-[#FF6B35] font-semibold hover:underline">
                        Lihat Semua →
                      </a>
                    }
                  >
                    <div className="space-y-0">
                      {(stats?.recentAuditLog || [
                        { action: 'Status laporan diubah ke selesai', user: 'Admin', time: '2 menit lalu', icon: 'ti-circle-check', color: '#22C55E' },
                        { action: 'Pengguna baru terdaftar',           user: 'System', time: '15 menit lalu', icon: 'ti-user-plus', color: '#3B82F6' },
                        { action: 'Laporan ditolak',                   user: 'Admin',  time: '1 jam lalu', icon: 'ti-circle-x',    color: '#EF4444' },
                        { action: 'Kategori baru ditambahkan',          user: 'Super Admin', time: '3 jam lalu', icon: 'ti-tag', color: '#8B5CF6' },
                        { action: 'Export CSV dijalankan',             user: 'Super Admin', time: '5 jam lalu', icon: 'ti-download', color: '#FF6B35' },
                      ]).map((log, i) => (
                        <div key={i} className="flex items-start gap-3 py-2.5 border-b border-[#F5F5F5] last:border-0">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 bg-[#F5F5F5] mt-0.5">
                            <i className={`ti ${log.icon} text-[11px]`} style={{ color: log.color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] text-[#2D2D2D] font-medium leading-snug">{log.action}</p>
                            <p className="text-[10px] text-[#ABABAB]">{log.user} · {log.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </SectionCard>

                  {/* Quick actions */}
                  <SectionCard title="Aksi Cepat" subtitle="Tindakan administratif">
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: 'Export Semua Laporan', icon: 'ti-download',      color: '#FF6B35', href: '#' },
                        { label: 'Kelola Kategori',       icon: 'ti-tag',           color: '#8B5CF6', href: '/dashboard/superadmin/categories' },
                        { label: 'Manajemen Admin',       icon: 'ti-user-cog',      color: '#3B82F6', href: '/dashboard/superadmin/users' },
                        { label: 'Lihat Audit Log',       icon: 'ti-shield-check',  color: '#22C55E', href: '/dashboard/superadmin/audit' },
                      ].map((a, i) => (
                        <a
                          key={i} href={a.href}
                          className="flex items-center gap-2.5 p-3 rounded-xl border border-[#F0F0F0] hover:border-[#FF6B35] hover:bg-[#FFF7F3] transition-colors group"
                        >
                          <i className={`ti ${a.icon} text-base transition-colors`} style={{ color: a.color }} />
                          <span className="text-[12px] font-medium text-[#2D2D2D] group-hover:text-[#FF6B35] transition-colors">{a.label}</span>
                        </a>
                      ))}
                    </div>
                  </SectionCard>

                  {/* Storage details */}
                  <SectionCard title="Penggunaan Penyimpanan" subtitle="Foto bukti laporan">
                    <div className="space-y-4">
                      <div className="flex items-end gap-3">
                        <p className="text-[32px] font-bold text-[#2D2D2D] leading-none">61%</p>
                        <p className="text-[12px] text-[#ABABAB] pb-1">dari kapasitas tersedia</p>
                      </div>
                      <div className="h-4 bg-[#F5F5F5] rounded-full overflow-hidden">
                        <div className="h-4 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FFC107] transition-all duration-700" style={{ width: '61%' }} />
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        {[
                          { label: 'Terpakai', value: '3.1 GB', color: '#FF6B35' },
                          { label: 'Bebas',    value: '1.9 GB', color: '#22C55E' },
                          { label: 'Total',    value: '5 GB',   color: '#3B82F6' },
                        ].map((s, i) => (
                          <div key={i} className="text-center bg-[#F5F5F5] rounded-lg py-2">
                            <p className="text-[13px] font-bold" style={{ color: s.color }}>{s.value}</p>
                            <p className="text-[10px] text-[#ABABAB]">{s.label}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </SectionCard>
                </div>
              </>
            )}

          </>
        )}
      </div>
    </div>
  );
}