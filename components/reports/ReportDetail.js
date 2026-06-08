'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { reportApi } from '../../lib/api';
import Topbar from '../ui/Topbar';
import StatusBadge from '../ui/StatusBadge';

// ── Status transition rules ───────────────────────────────────────────
const VALID_TRANSITIONS = {
  pending:     ['received', 'rejected'],
  received:    ['in_progress', 'rejected'],
  in_progress: ['resolved', 'rejected'],
  resolved:    [],
  rejected:    [],
};

const STATUS_OPTIONS = {
  received:    { label: 'Terima Laporan',          icon: 'ti-circle-check', color: 'bg-[#E3F2FD] text-[#1565C0] border-[#BDDCF8]' },
  in_progress: { label: 'Tandai Sedang Diproses',  icon: 'ti-loader',       color: 'bg-[#FFF0E8] text-[#BF5000] border-[#F0C8A8]' },
  resolved:    { label: 'Tandai Selesai',           icon: 'ti-check',        color: 'bg-[#E8F5E9] text-[#2E7D32] border-[#B8DDB8]' },
  rejected:    { label: 'Tolak Laporan',            icon: 'ti-x',            color: 'bg-[#FEECEC] text-[#B71C1C] border-[#F5BBBB]' },
};

// ── Props:
// id         — report id from params
// backUrl    — where the back button goes
// canDelete  — boolean, superadmin only
// ─────────────────────────────────────────────────────────────────────
export default function ReportDetail({ id, backUrl, canDelete = false }) {
  const router = useRouter();

  const [report,     setReport]     = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [updating,   setUpdating]   = useState(false);
  const [deleting,   setDeleting]   = useState(false);
  const [error,      setError]      = useState('');
  const [success,    setSuccess]    = useState('');
  const [newStatus,  setNewStatus]  = useState('');
  const [note,       setNote]       = useState('');
  const [showForm,   setShowForm]   = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [activeImg,  setActiveImg]  = useState(null);

  const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace('/api', '');

  // ── Fetch report ────────────────────────────────────────────────────
  const fetchReport = () => {
    setLoading(true);
    reportApi.getById(id)
      .then(res => setReport(res.data))
      .catch(() => router.push(backUrl))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (id) fetchReport(); }, [id]);

  const allowedTransitions = report ? VALID_TRANSITIONS[report.status] || [] : [];
  const isLocked = allowedTransitions.length === 0;

  // ── Update status ────────────────────────────────────────────────────
  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!newStatus) { setError('Pilih status baru.'); return; }
    setUpdating(true);
    setError('');
    setSuccess('');
    try {
      await reportApi.updateStatus(id, { new_status: newStatus, note });
      setSuccess(`Status berhasil diubah menjadi "${newStatus}".`);
      setShowForm(false);
      setNote('');
      setNewStatus('');
      fetchReport();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  // ── Delete ───────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await reportApi.delete(id);
      router.push(backUrl);
    } catch (err) {
      setError(err.message);
      setShowDelete(false);
    } finally {
      setDeleting(false);
    }
  };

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


  // ── Loading ──────────────────────────────────────────────────────────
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
      {/* ── Topbar ── */}
      <Topbar
        title={`Laporan #${String(report.id).padStart(4, '0')}`}
        subtitle={report.title}
        actions={
          <div className="flex items-center gap-2">
            {canDelete && (
              <button
                onClick={() => setShowDelete(true)}
                className="h-9 px-4 bg-[#FEECEC] text-[#B71C1C] font-semibold text-sm rounded-lg hover:bg-red-100 transition-colors flex items-center gap-2"
              >
                <i className="ti ti-trash text-sm" /> Hapus Permanen
              </button>
            )}
            <Link href={backUrl} className="btn-ghost">
              <i className="ti ti-arrow-left text-sm" /> Kembali
            </Link>
          </div>
        }
      />

      <div className="p-6 flex-1">
        <div className="grid grid-cols-[1fr_340px] gap-5">

          {/* ══ LEFT COLUMN ════════════════════════════════════════════ */}
          <div className="space-y-4">

            {/* Alerts */}
            {success && (
              <div className="bg-[#E8F5E9] border border-green-200 text-[#2E7D32] text-sm px-4 py-3 rounded-xl flex items-center gap-2">
                <i className="ti ti-circle-check text-base" /> {success}
              </div>
            )}
            {error && (
              <div className="bg-[#FEECEC] border border-red-200 text-[#B71C1C] text-sm px-4 py-3 rounded-xl flex items-center gap-2">
                <i className="ti ti-alert-circle text-base" /> {error}
              </div>
            )}

            {/* ── Main info card ── */}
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
                    {report.updated_at !== report.created_at && (
                      <span> · Diperbarui {new Date(report.updated_at).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      })}</span>
                    )}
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
                  <span className="text-[11px] font-normal text-[#ABABAB]">({report.images.length} foto)</span>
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
                  Riwayat Status
                </p>
                <div className="relative">
                  {/* vertical line */}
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
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <StatusBadge status={log.new_status} />
                              {log.old_status && (
                                <span className="text-[10px] text-[#ABABAB]">dari {log.old_status}</span>
                              )}
                            </div>
                            {log.note && (
                              <p className="text-[12px] text-[#555] bg-[#F5F5F5] rounded-lg px-3 py-2 mt-1.5 leading-relaxed">
                                {log.note}
                              </p>
                            )}
                            <p className="text-[10px] text-[#ABABAB] mt-1.5">
                              oleh <span className="font-semibold">{log.changed_by}</span>
                              {' · '}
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

          {/* ══ RIGHT COLUMN ═══════════════════════════════════════════ */}
          <div className="space-y-4">

            {/* ── Reporter info ── */}
            <div className="card p-5">
              <p className="text-[13px] font-semibold text-[#2D2D2D] mb-4 flex items-center gap-2">
                <i className="ti ti-user text-[#FF6B35]" />
                Informasi Pelapor
              </p>
              {[
                { icon: 'ti-user',  label: 'Nama',    value: report.reporter_name },
                { icon: 'ti-mail',  label: 'Email',   value: report.reporter_email },
                { icon: 'ti-phone', label: 'Telepon', value: report.reporter_phone || '-' },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3 py-2.5 border-b border-[#F5F5F5] last:border-0">
                  <div className="w-7 h-7 bg-[#FFF0E8] rounded-lg flex items-center justify-center flex-shrink-0">
                    <i className={`ti ${item.icon} text-[#FF6B35] text-xs`} />
                  </div>
                  <div>
                    <p className="text-[10px] text-[#ABABAB] mb-0.5">{item.label}</p>
                    <p className="text-[12px] font-medium text-[#2D2D2D]">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* ── Action panel ── */}
            <div className="card p-5">
              <p className="text-[13px] font-semibold text-[#2D2D2D] mb-4 flex items-center gap-2">
                <i className="ti ti-adjustments text-[#FF6B35]" />
                Tindakan Admin
              </p>

              {isLocked ? (
                <div className="bg-[#F5F5F5] rounded-xl p-4 text-center">
                  <i className="ti ti-lock text-2xl text-[#ABABAB] block mb-2" />
                  <p className="text-xs text-[#7A7A7A] font-medium">
                    {report.status === 'resolved'
                      ? 'Laporan sudah selesai ditangani.'
                      : 'Laporan sudah ditolak.'}
                  </p>
                  <p className="text-[11px] text-[#ABABAB] mt-1">Status tidak dapat diubah lagi.</p>
                </div>
              ) : (
                <>
                  {/* Quick action buttons */}
                  {!showForm && (
                    <div className="space-y-2">
                      {allowedTransitions.map(s => {
                        const opt = STATUS_OPTIONS[s];
                        return (
                          <button
                            key={s}
                            onClick={() => { setNewStatus(s); setShowForm(true); setError(''); setSuccess(''); }}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-semibold transition-all hover:shadow-sm ${opt.color}`}
                          >
                            <i className={`ti ${opt.icon} text-base`} />
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Status update form */}
                  {showForm && (
                    <form onSubmit={handleStatusUpdate} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[12px] font-semibold text-[#2D2D2D]">Ubah Status</p>
                        <button
                          type="button"
                          onClick={() => { setShowForm(false); setNewStatus(''); setNote(''); setError(''); }}
                          className="w-6 h-6 rounded-lg hover:bg-[#F5F5F5] flex items-center justify-center"
                        >
                          <i className="ti ti-x text-sm text-[#7A7A7A]" />
                        </button>
                      </div>

                      <select
                        value={newStatus}
                        onChange={e => setNewStatus(e.target.value)}
                        className="input text-sm"
                        required
                      >
                        <option value="">-- Pilih status baru --</option>
                        {allowedTransitions.map(s => (
                          <option key={s} value={s}>{STATUS_OPTIONS[s]?.label || s}</option>
                        ))}
                      </select>

                      <div>
                        <label className="block text-xs font-semibold text-[#2D2D2D] mb-1.5">
                          Catatan Tindak Lanjut{' '}
                          <span className="text-[#ABABAB] font-normal">(opsional)</span>
                        </label>
                        <textarea
                          value={note}
                          onChange={e => setNote(e.target.value)}
                          placeholder="Tambahkan keterangan atau tindakan yang diambil..."
                          rows={3}
                          className="input resize-none text-sm"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={updating || !newStatus}
                        className="w-full btn-primary justify-center py-2.5 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {updating
                          ? <><i className="ti ti-loader-2 animate-spin" /> Menyimpan...</>
                          : <><i className="ti ti-check" /> Simpan Perubahan</>}
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>

            {/* ── Report meta ── */}
            <div className="card p-5">
              <p className="text-[13px] font-semibold text-[#2D2D2D] mb-3 flex items-center gap-2">
                <i className="ti ti-info-circle text-[#FF6B35]" />
                Info Laporan
              </p>
              <div className="space-y-0">
                {[
                  { label: 'ID Laporan',      value: `#${String(report.id).padStart(4, '0')}` },
                  { label: 'Kategori',        value: report.category },
                  { label: 'Status Saat Ini', value: report.status },
                  { label: 'Tanggal Masuk',   value: new Date(report.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) },
                  { label: 'Terakhir Diubah', value: new Date(report.updated_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) },
                  { label: 'Jumlah Foto',     value: `${report.images?.length || 0} foto` },
                  { label: 'Riwayat Status',  value: `${report.logs?.length || 0} perubahan` },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b border-[#F5F5F5] last:border-0">
                    <span className="text-[11px] text-[#ABABAB]">{item.label}</span>
                    <span className="text-[11px] font-semibold text-[#2D2D2D]">{item.value}</span>
                  </div>
                ))}
              </div>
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

      {/* ── Delete confirmation modal ── */}
      {showDelete && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <div className="w-14 h-14 bg-[#FEECEC] rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ti ti-trash text-[#B71C1C] text-2xl" />
            </div>
            <h3 className="text-[15px] font-bold text-[#2D2D2D] text-center mb-2">
              Hapus Laporan Permanen?
            </h3>
            <p className="text-sm text-[#7A7A7A] text-center mb-2">
              Laporan <span className="font-semibold text-[#2D2D2D]">
                #{String(report.id).padStart(4, '0')} — {report.title}
              </span>
            </p>
            <p className="text-xs text-[#ABABAB] text-center mb-6">
              Beserta semua foto dan riwayat statusnya akan dihapus dan <span className="font-semibold text-[#B71C1C]">tidak dapat dikembalikan.</span>
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowDelete(false)} className="flex-1 btn-ghost justify-center">
                Batal
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 h-10 bg-[#B71C1C] text-white font-semibold text-sm rounded-lg hover:bg-red-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {deleting
                  ? <><i className="ti ti-loader-2 animate-spin" /> Menghapus...</>
                  : <><i className="ti ti-trash" /> Hapus Permanen</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
