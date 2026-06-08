'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../hooks/useAuth';
import { reportApi, notifApi } from '../../lib/api';
import Topbar from '../../components/ui/Topbar.js';
import StatCard from '../../components/ui/StatCard.js';
import StatusBadge from '../../components/ui/StatusBadge.js';

export default function UserDashboard() {
  const { user } = useAuth();
  const [reports, setReports]   = useState([]);
  const [notifs, setNotifs]     = useState([]);
  const [unread, setUnread]     = useState(0);
  const [loading, setLoading]   = useState(true);

useEffect(() => {
  Promise.allSettled([
    reportApi.getMy('?limit=4'),
    notifApi.getAll(),
  ]).then(([repResult, notifResult]) => {
    if (repResult.status === 'fulfilled') {
      setReports(repResult.value.data || []);
    }
    if (notifResult.status === 'fulfilled') {
      setNotifs((notifResult.value.data || []).slice(0, 3));
      setUnread(notifResult.value.unread || 0);
    }
  }).finally(() => setLoading(false));
}, []);

  const firstName = user?.name?.split(' ')[0] || 'Pengguna';

  // Stat counts from reports
  const total       = reports.length;
  const inProgress  = reports.filter(r => r.status === 'in_progress').length;
  const resolved    = reports.filter(r => r.status === 'resolved').length;
  const rejected    = reports.filter(r => r.status === 'rejected').length;

  const categoryColors = {
    Infrastruktur:  'bg-[#FFF0E8]',
    Lingkungan:     'bg-[#E8F5E9]',
    'Fasilitas Umum': 'bg-[#E3F2FD]',
    Keamanan:       'bg-[#FEECEC]',
    Lainnya:        'bg-[#F5F5F5]',
  };

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Beranda"
        actions={
          <Link href="/dashboard/reports/new" className="btn-primary">
            <i className="ti ti-plus text-sm" /> Buat Laporan
          </Link>
        }
      />

      <div className="p-6 flex-1">
        {/* Greeting */}
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#2D2D2D]">Selamat datang, {firstName} 👋</h2>
          <p className="text-sm text-[#7A7A7A]">Berikut ringkasan aktivitas laporan pengaduan Anda.</p>
        </div>

        {/* CTA Banner */}
        <div className="bg-[#FF6B35] rounded-xl px-5 py-4 flex items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-white font-bold text-sm mb-0.5">Ada masalah di sekitar Anda?</p>
            <p className="text-[#FFD5BE] text-xs">Laporkan sekarang dan kami akan menindaklanjuti dalam 3 hari kerja.</p>
          </div>
          <Link href="/dashboard/reports/new"
            className="flex-shrink-0 bg-white text-[#FF6B35] font-bold text-xs px-4 py-2 rounded-lg hover:bg-orange-50 transition-colors flex items-center gap-1.5">
            <i className="ti ti-edit text-sm" /> Laporkan Sekarang
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          <StatCard icon="ti-clipboard-list" iconBg="bg-[#FFF0E8]" iconColor="text-[#FF6B35]"
            value={total} label="Total Laporan" />
          <StatCard icon="ti-loader" iconBg="bg-[#F5F5F5]" iconColor="text-[#FF9A6C]"
            value={inProgress} label="Sedang Diproses" />
          <StatCard icon="ti-circle-check" iconBg="bg-[#E8F5E9]" iconColor="text-[#2E7D32]"
            value={resolved} label="Selesai" />
          <StatCard icon="ti-circle-x" iconBg="bg-[#FEECEC]" iconColor="text-[#B71C1C]"
            value={rejected} label="Ditolak" />
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-[1.4fr_1fr] gap-3 mb-3">
          {/* Recent Reports */}
          <div className="card">
            <div className="px-4 py-3 border-b border-[#F0F0F0] flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#2D2D2D]">Laporan terbaru</span>
              <Link href="/dashboard/reports" className="text-[11px] text-[#FF6B35] font-semibold hover:underline">
                Lihat semua →
              </Link>
            </div>
            {loading ? (
              <div className="p-8 flex justify-center">
                <i className="ti ti-loader-2 animate-spin text-2xl text-[#FF6B35]" />
              </div>
            ) : reports.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#ABABAB]">
                <i className="ti ti-clipboard-off text-3xl block mb-2" />
                Belum ada laporan
              </div>
            ) : (
              reports.map(r => (
                <Link key={r.id} href={`/dashboard/reports/${r.id}`}
                  className="px-4 py-3 flex items-center gap-3 border-b border-[#F5F5F5] last:border-0 hover:bg-[#FAFAFA] transition-colors">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    r.status === 'resolved' ? 'bg-green-500' :
                    r.status === 'in_progress' ? 'bg-[#FF9A6C]' :
                    r.status === 'rejected' ? 'bg-red-400' : 'bg-blue-400'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#2D2D2D] truncate">{r.title}</p>
                    <p className="text-[11px] text-[#ABABAB] mt-0.5">{r.category} · {new Date(r.created_at).toLocaleDateString('id-ID')}</p>
                  </div>
                  <StatusBadge status={r.status} />
                </Link>
              ))
            )}
          </div>

          {/* Quick Actions */}
          <div className="card">
            <div className="px-4 py-3 border-b border-[#F0F0F0]">
              <span className="text-[13px] font-semibold text-[#2D2D2D]">Aksi cepat</span>
            </div>
            {[
              { href: '/dashboard/reports/new', icon: 'ti-file-plus', bg: 'bg-[#FFF0E8]', color: 'text-[#FF6B35]', label: 'Buat laporan baru', desc: 'Isi formulir pengaduan' },
              { href: '/dashboard/reports',     icon: 'ti-radar',      bg: 'bg-[#F5F5F5]',  color: 'text-[#2D2D2D]', label: 'Cek status laporan', desc: 'Pantau progres real-time' },
              { href: '/dashboard/profile',     icon: 'ti-user',       bg: 'bg-[#F5F5F5]',  color: 'text-[#2D2D2D]', label: 'Lengkapi profil',    desc: 'Tambahkan data diri' },
            ].map(item => (
              <Link key={item.href} href={item.href}
                className="px-4 py-3 flex items-center gap-3 border-b border-[#F5F5F5] last:border-0 hover:bg-[#FAFAFA] transition-colors">
                <div className={`w-[34px] h-[34px] rounded-lg flex items-center justify-center flex-shrink-0 ${item.bg}`}>
                  <i className={`ti ${item.icon} text-lg ${item.color}`} />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-[#2D2D2D]">{item.label}</p>
                  <p className="text-[11px] text-[#ABABAB] mt-0.5">{item.desc}</p>
                </div>
                <i className="ti ti-chevron-right text-[#ABABAB] text-sm" />
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Notifications */}
          <div className="card">
            <div className="px-4 py-3 border-b border-[#F0F0F0] flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#2D2D2D]">Notifikasi terbaru</span>
              <Link href="/dashboard/notifications" className="text-[11px] text-[#FF6B35] font-semibold hover:underline">
                Tandai dibaca
              </Link>
            </div>
            {notifs.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#ABABAB]">Tidak ada notifikasi</div>
            ) : notifs.map(n => (
              <div key={n.id} className="px-4 py-3 flex items-start gap-2.5 border-b border-[#F5F5F5] last:border-0">
                <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${n.is_read ? 'bg-[#E0E0E0]' : 'bg-[#FF6B35]'}`} />
                <div>
                  <p className="text-xs text-[#2D2D2D] leading-relaxed">{n.message}</p>
                  <p className="text-[10px] text-[#ABABAB] mt-1">{new Date(n.created_at).toLocaleDateString('id-ID')}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Category breakdown */}
          <div className="card">
            <div className="px-4 py-3 border-b border-[#F0F0F0]">
              <span className="text-[13px] font-semibold text-[#2D2D2D]">Kategori laporan</span>
            </div>
            <div className="p-4 space-y-3">
              {Object.entries(
                reports.reduce((acc, r) => {
                  acc[r.category] = (acc[r.category] || 0) + 1;
                  return acc;
                }, {})
              ).map(([cat, count]) => (
                <div key={cat}>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-[#7A7A7A]">{cat}</span>
                    <span className="text-xs font-semibold text-[#2D2D2D]">{count}</span>
                  </div>
                  <div className="h-1.5 bg-[#F5F5F5] rounded-full">
                    <div
                      className="h-1.5 bg-[#FF6B35] rounded-full"
                      style={{ width: `${(count / total) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
              {reports.length === 0 && (
                <p className="text-xs text-[#ABABAB] text-center py-4">Belum ada data</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
