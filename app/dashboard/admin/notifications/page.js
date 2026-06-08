'use client';
import { useEffect, useState } from 'react';
import { notifApi } from '../../../../lib/api.js';
import Topbar from '../../../../components/ui/Topbar.js';

export default function NotificationsPage() {
  const [notifs,  setNotifs]  = useState([]);
  const [unread,  setUnread]  = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = () => {
    notifApi.getAll()
      .then(res => { setNotifs(res.data || []); setUnread(res.unread || 0); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchNotifs(); }, []);

  const markRead = async (id) => {
    await notifApi.markRead(id);
    fetchNotifs();
  };

  const markAllRead = async () => {
    await notifApi.markAllRead();
    fetchNotifs();
  };

  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Notifikasi"
        subtitle={unread > 0 ? `${unread} belum dibaca` : 'Semua sudah dibaca'}
        actions={
          unread > 0 && (
            <button onClick={markAllRead} className="btn-ghost text-xs">
              <i className="ti ti-checks text-sm" /> Tandai Semua Dibaca
            </button>
          )
        }
      />

      <div className="p-6 max-w-2xl">
        <div className="card">
          {loading ? (
            <div className="p-12 flex justify-center">
              <i className="ti ti-loader-2 animate-spin text-3xl text-[#FF6B35]" />
            </div>
          ) : notifs.length === 0 ? (
            <div className="p-12 text-center">
              <i className="ti ti-bell-off text-5xl text-[#ABABAB] block mb-3" />
              <p className="text-sm text-[#7A7A7A]">Tidak ada notifikasi</p>
            </div>
          ) : (
            notifs.map(n => (
              <div
                key={n.id}
                className={`px-5 py-4 flex items-start gap-3 border-b border-[#F5F5F5] last:border-0 transition-colors
                  ${!n.is_read ? 'bg-[#FFFAF8]' : ''}`}
              >
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${!n.is_read ? 'bg-[#FF6B35]' : 'bg-[#E0E0E0]'}`} />
                <div className="flex-1">
                  <p className="text-[13px] text-[#2D2D2D] leading-relaxed">{n.message}</p>
                  {n.report_title && (
                    <p className="text-[11px] text-[#7A7A7A] mt-0.5">
                      Laporan: {n.report_title}
                    </p>
                  )}
                  <p className="text-[10px] text-[#ABABAB] mt-1">
                    {new Date(n.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {!n.is_read && (
                  <button onClick={() => markRead(n.id)}
                    className="text-[11px] text-[#FF6B35] font-semibold hover:underline flex-shrink-0">
                    Tandai dibaca
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
