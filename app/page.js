import Link from 'next/link';

export const metadata = {
  title: 'SIPADU - Laporkan Masalah, Kami Tangani Segera',
  description: 'Platform pengaduan masyarakat yang mudah digunakan.',
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FFF0E8] font-jakarta">

      {/* ── NAVBAR ─────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#F0E0D8]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#FF6B35] rounded-lg flex items-center justify-center">
              <i className="ti ti-speakerphone text-white text-base" />
            </div>
            <span className="font-bold text-[15px] text-[#2D2D2D]">SIPADU</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {[
              { label: 'Beranda',    href: '#hero' },
              { label: 'Cara Kerja', href: '#cara-kerja' },
              { label: 'Fitur',      href: '#fitur' },
            ].map(item => (
              <a key={item.label} href={item.href}
                className="text-[13px] font-medium text-[#7A7A7A] hover:text-[#FF6B35] transition-colors">
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link href="/login"
              className="h-9 px-4 border-[1.5px] border-[#FF6B35] text-[#FF6B35] text-[13px] font-semibold rounded-lg hover:bg-[#FFF0E8] transition-colors flex items-center">
              Masuk
            </Link>
            <Link href="/register"
              className="h-9 px-4 bg-[#FF6B35] text-white text-[13px] font-semibold rounded-lg hover:bg-[#e85a28] transition-colors flex items-center">
              Daftar
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ───────────────────────────────────────── */}
      <section id="hero" className="max-w-6xl mx-auto px-6 pt-20 pb-24">
        <div className="flex items-center gap-12">
          {/* Left */}
          <div className="flex-1">
            <div className="inline-flex items-center gap-1.5 bg-[#FFE8DC] px-3 py-1.5 rounded-full mb-5">
              <div className="w-1.5 h-1.5 rounded-full bg-[#FF6B35] animate-pulse" />
              <span className="text-[11px] font-semibold text-[#BF5000]">Aman · Transparan · Cepat</span>
            </div>

            <h1 className="text-[46px] font-extrabold text-[#2D2D2D] leading-[1.1] mb-4">
              Laporkan Masalah,<br />
              <span className="text-[#FF6B35]">Kami Tangani Segera</span>
            </h1>

            <p className="text-[15px] text-[#7A7A7A] leading-relaxed mb-8 max-w-md">
              Platform pengaduan masyarakat yang mudah digunakan.
              Sampaikan laporan Anda kapan saja dan pantau progresnya secara real-time.
            </p>

            <div className="flex items-center gap-3">
              <Link href="/register"
                className="h-11 px-6 bg-[#FF6B35] text-white text-[14px] font-bold rounded-xl hover:bg-[#e85a28] transition-all hover:shadow-lg hover:shadow-orange-200 flex items-center gap-2">
                <i className="ti ti-edit text-base" />
                Buat Laporan
              </Link>
              <Link href="/login"
                className="h-11 px-6 border border-[#E0E0E0] bg-white text-[#2D2D2D] text-[14px] font-semibold rounded-xl hover:border-[#FF6B35] transition-colors flex items-center gap-2">
                <i className="ti ti-search text-base" />
                Cek Status
              </Link>
            </div>
          </div>

          {/* Right — Live card */}
          <div className="flex-shrink-0 w-[300px]">
            <div className="bg-white rounded-2xl border border-[#F0E0D8] shadow-xl shadow-orange-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <p className="text-[11px] font-semibold text-[#ABABAB] uppercase tracking-wide">Laporan Terbaru</p>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[10px] text-[#7A7A7A]">Live</span>
                </div>
              </div>

              {[
                { dot: 'bg-green-500',  title: 'Jalan Rusak depan SD',  cat: 'Infrastruktur',   badge: 'Selesai',  bc: 'bg-[#E8F5E9] text-[#2E7D32]' },
                { dot: 'bg-[#FF9A6C]', title: 'Lampu Jalan Mati',      cat: 'Fasilitas Umum',  badge: 'Diproses', bc: 'bg-[#FFF0E8] text-[#BF5000]' },
                { dot: 'bg-blue-400',  title: 'Sampah Menumpuk',        cat: 'Lingkungan',      badge: 'Diterima', bc: 'bg-[#E3F2FD] text-[#1565C0]' },
              ].map((r, i) => (
                <div key={i} className="flex items-center gap-3 py-2.5 border-b border-[#F5F5F5] last:border-0">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${r.dot}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-semibold text-[#2D2D2D] truncate">{r.title}</p>
                    <p className="text-[10px] text-[#ABABAB]">{r.cat}</p>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${r.bc}`}>
                    {r.badge}
                  </span>
                </div>
              ))}

              <div className="mt-3 pt-3 border-t border-[#F5F5F5] flex items-center justify-between">
                <p className="text-[11px] text-[#ABABAB]">248 laporan bulan ini</p>
                <div className="flex -space-x-1">
                  {['#FF6B35','#2D2D2D','#FF9A6C'].map((c, i) => (
                    <div key={i} style={{ background: c }}
                      className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[8px] font-bold text-white">
                      {['B','R','S'][i]}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating badge */}
            <div className="mt-3 ml-4 bg-white border border-[#E8F5E9] rounded-xl px-4 py-2.5 flex items-center gap-2.5 shadow-sm w-fit">
              <div className="w-7 h-7 bg-[#E8F5E9] rounded-lg flex items-center justify-center">
                <i className="ti ti-circle-check text-green-600 text-sm" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#2D2D2D]">96% Terselesaikan</p>
                <p className="text-[10px] text-[#ABABAB]">Rata-rata 3 hari kerja</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS ──────────────────────────────────────── */}
      <section className="bg-white border-y border-[#F0E0D8]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-4 divide-x divide-[#F0E0D8]">
            {[
              { value: '1.240',  label: 'Laporan Masuk' },
              { value: '96%',    label: 'Terselesaikan' },
              { value: '3 Hari', label: 'Rata-rata Penyelesaian' },
              { value: '500+',   label: 'Pengguna Aktif' },
            ].map((s, i) => (
              <div key={i} className="py-10 px-8 text-center">
                <p className="text-[36px] font-extrabold text-[#FF6B35] leading-none mb-1">{s.value}</p>
                <p className="text-[13px] text-[#7A7A7A]">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ───────────────────────────────── */}
      <section id="cara-kerja" className="py-24 max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-[12px] font-semibold text-[#FF6B35] uppercase tracking-widest mb-3">Cara Kerja</p>
          <h2 className="text-[34px] font-extrabold text-[#2D2D2D] mb-3">Mudah Digunakan Dalam 3 Langkah</h2>
          <p className="text-[14px] text-[#7A7A7A]">Tidak Perlu Antri, Tidak Perlu Datang Offline</p>
        </div>

        <div className="grid grid-cols-3 gap-6 relative">
          <div className="absolute top-10 left-[calc(16.67%+20px)] right-[calc(16.67%+20px)] h-px bg-gradient-to-r from-[#FF6B35] via-[#FF9A6C] to-[#FF6B35] opacity-20" />

          {[
            { num: '01', icon: 'ti-user-plus',       title: 'Daftar & Masuk',   desc: 'Buat akun gratis dalam hitungan menit. Tidak perlu dokumen apapun.' },
            { num: '02', icon: 'ti-file-description', title: 'Isi Form Laporan', desc: 'Lengkapi detail masalah dan lampirkan foto bukti sebagai pendukung.' },
            { num: '03', icon: 'ti-radar',            title: 'Pantau Progress',  desc: 'Lacak status laporan secara real-time dan terima notifikasi update.' },
          ].map((step, i) => (
            <div key={i} className="relative bg-[#FFF7F3] rounded-2xl p-7 border border-[#F0E0D8] group hover:border-[#FF6B35] hover:shadow-lg hover:shadow-orange-100 transition-all duration-300">
              <div className="absolute -top-3 left-6 bg-[#FF6B35] text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                {step.num}
              </div>
              <div className="w-12 h-12 bg-[#FF6B35] rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                <i className={`ti ${step.icon} text-white text-xl`} />
              </div>
              <h3 className="text-[15px] font-bold text-[#2D2D2D] mb-2">{step.title}</h3>
              <p className="text-[13px] text-[#7A7A7A] leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────── */}
      <section id="fitur" className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <p className="text-[12px] font-semibold text-[#FF6B35] uppercase tracking-widest mb-3">Fitur Unggulan</p>
            <h2 className="text-[34px] font-extrabold text-[#2D2D2D]">Semua Yang Kamu Butuhkan</h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: 'ti-photo-up', title: 'Upload Bukti Foto',   desc: 'Lampirkan hingga 5 foto dari perangkat Anda sebagai bukti laporan.',    color: '#FF6B35', bg: '#FFF0E8' },
              { icon: 'ti-activity', title: 'Pelacakan Real-time', desc: 'Status laporan diperbarui secara langsung tanpa perlu menghubungi petugas.', color: '#3B82F6', bg: '#E3F2FD' },
              { icon: 'ti-bell',     title: 'Notifikasi Otomatis', desc: 'Dapatkan pemberitahuan setiap kali status laporan Anda diperbarui.',     color: '#FF9A6C', bg: '#FFF7ED' },
              { icon: 'ti-lock',     title: 'Aman & Terjamin',     desc: 'Data laporan Anda terlindungi dan dijaga kerahasiaannya sepenuhnya.',    color: '#22C55E', bg: '#E8F5E9' },
            ].map((f, i) => (
              <div key={i} className="group flex items-start gap-5 p-6 rounded-2xl border border-[#E0E0E0] hover:border-[#FF6B35] hover:shadow-md transition-all duration-200 cursor-default">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200"
                  style={{ background: f.bg }}>
                  <i className={`ti ${f.icon} text-xl`} style={{ color: f.color }} />
                </div>
                <div>
                  <h3 className="text-[14px] font-bold text-[#2D2D2D] mb-1.5">{f.title}</h3>
                  <p className="text-[13px] text-[#7A7A7A] leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ───────────────────────────────── */}
      <section className="py-20 max-w-6xl mx-auto px-6">
        <div className="bg-[#FFF7F3] rounded-3xl border border-[#F0E0D8] p-10">
          <div className="text-center mb-10">
            <p className="text-[12px] font-semibold text-[#FF6B35] uppercase tracking-widest mb-3">Testimoni</p>
            <h2 className="text-[28px] font-extrabold text-[#2D2D2D]">Apa Kata Mereka?</h2>
          </div>
          <div className="grid grid-cols-3 gap-5">
            {[
              { name: 'Budi Wibowo', loc: 'Jakarta Selatan', text: 'Laporan saya tentang jalan rusak langsung diproses dalam 2 hari. Sangat membantu!', init: 'BW', color: '#FF6B35' },
              { name: 'Siti Rahayu', loc: 'Bandung',         text: 'Akhirnya ada platform yang mudah digunakan untuk melapor masalah di lingkungan sekitar.', init: 'SR', color: '#2D2D2D' },
              { name: 'Ahmad Fauzi', loc: 'Surabaya',        text: 'Notifikasi real-time sangat membantu. Saya bisa pantau laporan kapan saja dan di mana saja.', init: 'AF', color: '#FF9A6C' },
            ].map((t, i) => (
              <div key={i} className="bg-white rounded-2xl p-5 border border-[#E0E0E0] shadow-sm">
                <div className="flex gap-0.5 mb-3">
                  {[...Array(5)].map((_, j) => (
                    <i key={j} className="ti ti-star-filled text-[#FF6B35] text-xs" />
                  ))}
                </div>
                <p className="text-[13px] text-[#555] leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                    style={{ background: t.color }}>
                    {t.init}
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-[#2D2D2D]">{t.name}</p>
                    <p className="text-[11px] text-[#ABABAB]">{t.loc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BOTTOM ─────────────────────────────────── */}
      <section className="bg-[#FF6B35] py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-[34px] font-extrabold text-white mb-3">
            Siap melaporkan masalah di sekitarmu?
          </h2>
          <p className="text-[14px] text-[#FFD5BE] mb-8">
            Bergabung bersama ribuan warga yang sudah mempercayai SIPADU
          </p>
          <Link href="/register"
            className="inline-flex items-center gap-2 bg-white text-[#FF6B35] font-bold text-[14px] px-8 py-3.5 rounded-xl hover:bg-orange-50 transition-colors shadow-lg">
            <i className="ti ti-user-plus text-base" />
            Daftar Sekarang — Gratis
          </Link>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────── */}
      <footer className="bg-[#2D2D2D] py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-start justify-between gap-12 mb-10">
            <div className="max-w-[220px]">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 bg-[#FF6B35] rounded-lg flex items-center justify-center">
                  <i className="ti ti-speakerphone text-white text-sm" />
                </div>
                <span className="font-bold text-white text-[14px]">SIPADU</span>
              </div>
              <p className="text-[12px] text-[#777] leading-relaxed">
                Sistem Pelaporan Pengaduan Masyarakat digital yang transparan.
              </p>
            </div>

            <div className="flex gap-16">
              <div>
                <p className="text-[10px] font-semibold text-[#555] uppercase tracking-widest mb-3">Navigasi</p>
                {['Beranda', 'Cara Kerja', 'Fitur'].map(l => (
                  <p key={l} className="text-[12px] text-[#888] mb-2 hover:text-[#FF6B35] cursor-pointer transition-colors">{l}</p>
                ))}
              </div>
              <div>
                <p className="text-[10px] font-semibold text-[#555] uppercase tracking-widest mb-3">Akun</p>
                {['Masuk', 'Daftar'].map(l => (
                  <p key={l} className="text-[12px] text-[#888] mb-2 hover:text-[#FF6B35] cursor-pointer transition-colors">{l}</p>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-[#3D3D3D] pt-6 flex items-center justify-between">
            <p className="text-[11px] text-[#555]">© 2025 SIPADU · Proyek RPL</p>
            <div className="flex gap-4">
              <p className="text-[11px] text-[#555] hover:text-[#FF6B35] cursor-pointer transition-colors">Kebijakan Privasi</p>
              <p className="text-[11px] text-[#555] hover:text-[#FF6B35] cursor-pointer transition-colors">Syarat & Ketentuan</p>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
