'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { reportApi } from '../../../../lib/api';
import Topbar from '../../../../components/ui/Topbar';
import StatusBadge from '../../../../components/ui/StatusBadge';

// Status step config for progress tracker
const STATUS_STEPS = [
  { key: 'pending',     label: 'Menunggu',  icon: 'ti-clock',        desc: 'Laporan diterima sistem' },
  { key: 'received',    label: 'Diterima',  icon: 'ti-circle-check', desc: 'Dikonfirmasi petugas' },
  { key: 'in_progress', label: 'Diproses',  icon: 'ti-loader',       desc: 'Sedang ditangani' },
  { key: 'resolved',    label: 'Selesai',   icon: 'ti-check',        desc: 'Laporan selesai' },
];

const STATUS_ORDER = ['pending', 'received', 'in_progress', 'resolved'];

export default function UserReportDetailPage() {
  const { id }  = useParams();
  const router  = useRouter();

  const [report,    setReport]    = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [activeImg, setActiveImg] = useState(null);

  const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace('/api', '');

  const locationData = report?.location || '';

  const [addressText, coordinates] = locationData.includes('|')
  ?locationData.split('|')
  : [locationData, null];

  const Url = coordinates
  ? `https://maps.google.com/maps?q=${coordinates}&z=15&output=embed`
  :null;

  const externalMapsUrl = coordinates
  ? `https://www.google.com/maps/search/?api=1&query=${coordinates}`
  : null;

  useEffect(() => {
    if (!id) return;
    reportApi.getById(id)
      .then(res => setReport(res.data))
      .catch(() => router.push('/dashboard/reports'))
      .finally(() => setLoading(false));
  }, [id]);

  // ── Compute step progress ────────────────────────────────────────────
  const isRejected    = report?.status === 'rejected';
  const currentStep   = isRejected ? -1 : STATUS_ORDER.indexOf(report?.status);

  if (loading) {
    return (
      <div className="flex flex-col flex-1">
        <Topbar title="Detail Laporan" />
        <div className="flex-1 flex items-center justify-center">
          <i className="ti ti-loader-2 animate-spin text-4xl text-[#FF6B35]" />
        </div>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title={`Laporan #${String(report.id).padStart(4, '0')}`}
        subtitle={report.title}
        actions={
          <Link href="/dashboard/reports" className="btn-ghost">
            <i className="ti ti-arrow-left text-sm" /> Kembali
          </Link>
        }
      />

      <div className="p-6 flex-1">
        <div className="grid grid-cols-[1fr_320px] gap-5">

          {/* ══ LEFT ═══════════════════════════════════════════════════ */}
          <div className="space-y-4">

            {/* ── Status progress tracker ── */}
            {!isRejected ? (
              <div className="card p-5">
                <p className="text-[13px] font-semibold text-[#2D2D2D] mb-5 flex items-center gap-2">
                  <i className="ti ti-radar text-[#FF6B35]" />
                  Status Laporan
                </p>
                <div className="relative flex items-start justify-between">
                  {/* Progress line */}
                  <div className="absolute top-4 left-4 right-4 h-0.5 bg-[#F0F0F0]" />
                  <div
                    className="absolute top-4 left-4 h-0.5 bg-[#FF6B35] transition-all duration-500"
                    style={{ width: currentStep <= 0 ? '0%' : `${(currentStep / (STATUS_STEPS.length - 1)) * 100}%` }}
                  />

                  {STATUS_STEPS.map((step, i) => {
                    const isDone    = i < currentStep;
                    const isCurrent = i === currentStep;
                    const isPending = i > currentStep;
                    return (
                      <div key={step.key} className="flex flex-col items-center flex-1 relative z-10">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 border-2 transition-all
                          ${isDone    ? 'bg-[#FF6B35] border-[#FF6B35]' : ''}
                          ${isCurrent ? 'bg-[#FF6B35] border-[#FF6B35] ring-4 ring-[#FFF0E8]' : ''}
                          ${isPending ? 'bg-white border-[#E0E0E0]' : ''}`}>
                          <i className={`ti ${step.icon} text-sm
                            ${isDone || isCurrent ? 'text-white' : 'text-[#ABABAB]'}`} />
                        </div>
                        <p className={`text-[11px] font-semibold text-center
                          ${isDone || isCurrent ? 'text-[#FF6B35]' : 'text-[#ABABAB]'}`}>
                          {step.label}
                        </p>
                        <p className="text-[10px] text-[#ABABAB] text-center mt-0.5">{step.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Rejected state */
              <div className="card p-5 border-[#F5BBBB]">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#FEECEC] flex items-center justify-center flex-shrink-0">
                    <i className="ti ti-circle-x text-[#B71C1C] text-2xl" />
                  </div>
                  <div>
                    <p className="text-[14px] font-bold text-[#B71C1C]">Laporan Ditolak</p>
                    <p className="text-[12px] text-[#7A7A7A] mt-0.5">
                      Laporan Anda tidak dapat diproses. Lihat catatan dari petugas di bawah.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ── Main info ── */}
            <div className="card p-6">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[11px] font-semibold text-[#ABABAB]">
                      #{String(report.id).padStart(4, '0')}
                    </span>
                    <span className="text-[#ABABAB]">·</span>
                    <span className="text-xs bg-[#F5F5F5] text-[#7A7A7A] px-2 py-0.5 rounded-full">
                      {report.category}
                    </span>
                  </div>
                  <h2 className="text-[18px] font-bold text-[#2D2D2D] mb-1">{report.title}</h2>
                  <p className="text-xs text-[#ABABAB]">
                    Dilaporkan {new Date(report.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric', month: 'long', year: 'numeric'
                    })}
                  </p>
                </div>
                <StatusBadge status={report.status} />
              </div>

              {/* Description */}
              <div className="mb-5">
                <p className="text-[11px] font-semibold text-[#ABABAB] uppercase tracking-wide mb-2">
                  Deskripsi Laporan
                </p>
                <p className="text-[13px] text-[#555] leading-relaxed whitespace-pre-wrap">
                  {report.description}
                </p>
              </div>

              {/* Location */}
              {report.location && (
                <div className="flex items-start gap-2.5 bg-[#FFF7F3] border border-[#F0E0D8] rounded-xl px-4 py-3">
                  <i className="ti ti-map-pin text-[#FF6B35] text-base mt-0.5 flex-shrink-0" />
                  <p className="text-[13px] text-[#555]">{report.location}</p>
                </div>
              )}  
              {Url ? (
                <div className="w-full h-64 rounded-xl overflow-hidden border border-[#E5E7EB] shadow-inner relative group">
                  <iframe
                    title="Peta Lokasi Kejadian"
                    src={Url}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                  <a
                    href={externalMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-3 right-3 bg-white text-xs font-semibold px-3 py-2 rounded-lg shadow-md border border-[#E5E7EB] hover:bg-[#F9FAFB] transition-colors flex items-center gap-1 text-[#2D2D2D]"
                  >
                    Buka di Google Maps ↗
                  </a>
                </div>
              ) : (
                // kalau gagal url? 
                <div className="h-24 w-full bg-[#F3F4F6] rounded-xl flex items-center justify-center border border-dashed border-[#D1D5DB]">
                  <p className="text-xs text-[#9CA3AF]">Koordinat peta tidak tersedia untuk laporan ini</p>
                </div>
              )}

            </div>

            {/* ── Photos ── */}
            {report.images?.length > 0 && (
              <div className="card p-5">
                <p className="text-[13px] font-semibold text-[#2D2D2D] mb-3 flex items-center gap-2">
                  <i className="ti ti-photo text-[#FF6B35]" />
                  Foto Bukti
                  <span className="text-[11px] font-normal text-[#ABABAB]">
                    ({report.images.length} foto)
                  </span>
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {report.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(`${API_URL}${img.image_url}`)}
                      className="aspect-square rounded-xl overflow-hidden border border-[#E0E0E0] hover:border-[#FF6B35] transition-colors group relative"
                    >
                      <img
                        src={`${API_URL}${img.image_url}`}
                        alt={`Bukti ${i + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                        <i className="ti ti-zoom-in text-white text-xl opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── Status history ── */}
            {report.logs?.length > 0 && (
              <div className="card p-5">
                <p className="text-[13px] font-semibold text-[#2D2D2D] mb-5 flex items-center gap-2">
                  <i className="ti ti-history text-[#FF6B35]" />
                  Riwayat Penanganan
                </p>
                <div className="relative">
                  <div className="absolute left-3.5 top-3 bottom-3 w-px bg-[#F0F0F0]" />
                  <div className="space-y-5">
                    {report.logs.map((log, i) => {
                      const dotColor =
                        log.new_status === 'resolved'    ? 'bg-green-500' :
                        log.new_status === 'rejected'    ? 'bg-red-400' :
                        log.new_status === 'in_progress' ? 'bg-[#FF9A6C]' :
                        log.new_status === 'received'    ? 'bg-blue-400' : 'bg-[#ABABAB]';
                      return (
                        <div key={i} className="flex gap-4 relative">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 z-10 border-2 border-white shadow-sm ${dotColor}`}>
                            <i className="ti ti-check text-white text-xs" />
                          </div>
                          <div className="flex-1 pb-1">
                            <div className="flex items-center gap-2 mb-1">
                              <StatusBadge status={log.new_status} />
                            </div>
                            {log.note && (
                              <div className="bg-[#FFF7F3] border border-[#F0E0D8] rounded-xl px-3 py-2.5 mt-1.5">
                                <p className="text-[11px] font-semibold text-[#ABABAB] mb-1">
                                  Catatan petugas:
                                </p>
                                <p className="text-[12px] text-[#555] leading-relaxed">{log.note}</p>
                              </div>
                            )}
                            <p className="text-[10px] text-[#ABABAB] mt-1.5">
                              {new Date(log.created_at).toLocaleDateString('id-ID', {
                                day: 'numeric', month: 'long', year: 'numeric',
                                hour: '2-digit', minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ══ RIGHT ══════════════════════════════════════════════════ */}
          <div className="space-y-4">

            {/* ── Report info card ── */}
            <div className="card p-5">
              <p className="text-[13px] font-semibold text-[#2D2D2D] mb-4 flex items-center gap-2">
                <i className="ti ti-info-circle text-[#FF6B35]" />
                Info Laporan
              </p>
              <div className="space-y-0">
                {[
                  { label: 'ID Laporan',      value: `#${String(report.id).padStart(4, '0')}` },
                  { label: 'Kategori',        value: report.category },
                  { label: 'Status',          value: <StatusBadge status={report.status} /> },
                  { label: 'Tanggal Dibuat',  value: new Date(report.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) },
                  { label: 'Terakhir Diubah', value: new Date(report.updated_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) },
                  { label: 'Jumlah Foto',     value: `${report.images?.length || 0} foto` },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center py-2.5 border-b border-[#F5F5F5] last:border-0">
                    <span className="text-[11px] text-[#ABABAB]">{item.label}</span>
                    <span className="text-[11px] font-semibold text-[#2D2D2D]">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── What's next card ── */}
            <div className="card p-5">
              <p className="text-[13px] font-semibold text-[#2D2D2D] mb-3 flex items-center gap-2">
                <i className="ti ti-bulb text-[#FF6B35]" />
                Selanjutnya
              </p>
              {report.status === 'pending' && (
                <div className="bg-[#FFF7F3] rounded-xl p-4">
                  <p className="text-[12px] text-[#555] leading-relaxed">
                    Laporan Anda sedang menunggu konfirmasi dari petugas. Biasanya membutuhkan waktu
                    <span className="font-semibold text-[#FF6B35]"> 1-2 hari kerja</span>.
                  </p>
                </div>
              )}
              {report.status === 'received' && (
                <div className="bg-[#E3F2FD] rounded-xl p-4">
                  <p className="text-[12px] text-[#1565C0] leading-relaxed">
                    Laporan Anda telah diterima dan akan segera ditindaklanjuti oleh petugas terkait.
                  </p>
                </div>
              )}
              {report.status === 'in_progress' && (
                <div className="bg-[#FFF0E8] rounded-xl p-4">
                  <p className="text-[12px] text-[#BF5000] leading-relaxed">
                    Petugas sedang menangani laporan Anda. Anda akan mendapat notifikasi saat selesai.
                  </p>
                </div>
              )}
              {report.status === 'resolved' && (
                <div className="bg-[#E8F5E9] rounded-xl p-4">
                  <p className="text-[12px] text-[#2E7D32] leading-relaxed">
                    Laporan Anda telah selesai ditangani. Terima kasih telah melaporkan masalah ini! 🎉
                  </p>
                </div>
              )}
              {report.status === 'rejected' && (
                <div className="bg-[#FEECEC] rounded-xl p-4">
                  <p className="text-[12px] text-[#B71C1C] leading-relaxed">
                    Laporan ditolak. Jika Anda merasa ini keliru, silakan buat laporan baru dengan
                    informasi yang lebih lengkap.
                  </p>
                </div>
              )}
            </div>

            {/* ── Help card ── */}
            <div className="bg-[#FFF7F3] border border-[#F0E0D8] rounded-xl p-5">
              <p className="text-[12px] font-semibold text-[#2D2D2D] mb-2 flex items-center gap-2">
                <i className="ti ti-help-circle text-[#FF6B35]" />
                Butuh Bantuan?
              </p>
              <p className="text-[11px] text-[#7A7A7A] leading-relaxed mb-3">
                Jika laporan Anda belum ditindaklanjuti lebih dari 5 hari kerja, silakan hubungi
                instansi terkait secara langsung.
              </p>
              <Link
                href="/dashboard/reports/new"
                className="flex items-center gap-2 text-[11px] font-semibold text-[#FF6B35] hover:underline"
              >
                <i className="ti ti-plus text-sm" />
                Buat laporan baru
              </Link>
            </div>

          </div>
        </div>
      </div>

      {/* ── Image lightbox ── */}
      {activeImg && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setActiveImg(null)}
        >
          <div className="relative max-w-4xl w-full" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setActiveImg(null)}
              className="absolute -top-11 right-0 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <i className="ti ti-x text-white text-lg" />
            </button>
            <img
              src={activeImg}
              alt="Preview"
              className="w-full rounded-2xl object-contain max-h-[85vh] shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
