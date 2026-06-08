'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';

// Nav items per role
const navItems = {
  user: [
    { href: '/dashboard',              icon: 'ti-home',           label: 'Beranda' },
    { href: '/dashboard/reports/new',  icon: 'ti-file-plus',      label: 'Buat Laporan' },
    { href: '/dashboard/reports',      icon: 'ti-clipboard-list', label: 'Laporan Saya' },
    { href: '/dashboard/profile',      icon: 'ti-user',           label: 'Profil' },
    { href: '/dashboard/notifications',icon: 'ti-bell',           label: 'Notifikasi', badge: true },
  ],
  admin: [
    { href: '/dashboard',              icon: 'ti-layout-dashboard',label: 'Dashboard' },
    { href: '/dashboard/admin/reports',      icon: 'ti-clipboard-list', label: 'Semua Laporan' },
    { href: '/dashboard/admin/analytics',    icon: 'ti-chart-bar',      label: 'Analitik & Tren' },
    { href: '/dashboard/admin/users',        icon: 'ti-users',          label: 'Daftar Pengguna' },
    { href: '/dashboard/admin/notifications',icon: 'ti-bell',           label: 'Notifikasi', badge: true },
    { href: '/dashboard/profile',      icon: 'ti-user',           label: 'Profil' },
  ],
  superadmin: [
    { href: '/dashboard',              icon: 'ti-layout-dashboard',label: 'Dashboard' },
    { href: '/dashboard/superadmin/reports',      icon: 'ti-clipboard-list', label: 'Semua Laporan' },
    { href: '/dashboard/superadmin/analytics',    icon: 'ti-chart-bar',      label: 'Analitik & Tren' },
    { href: '/dashboard/superadmin/users',        icon: 'ti-users',          label: 'Pengguna' },
    { href: '/dashboard/profile',      icon: 'ti-user',           label: 'Profil' },
    // { href: '/dashboard/admins',       icon: 'ti-shield',         label: 'Kelola Admin' },
    // { href: '/dashboard/categories',   icon: 'ti-tag',            label: 'Kategori' },
    // { href: '/dashboard/export',       icon: 'ti-file-export',    label: 'Export Data' },
    // { href: '/dashboard/audit',        icon: 'ti-history',        label: 'Audit Log' },
    // { href: '/dashboard/settings',     icon: 'ti-settings',       label: 'Konfigurasi' },
  ],
};

export default function Sidebar({ unreadCount = 0 }) {
  const pathname = usePathname();
  const router   = useRouter();
  const { user, logout } = useAuth();

  if (!user) return null;

  const items = navItems[user.role] || navItems.user;
  const initials = user.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <aside className="w-[215px] bg-[#2D2D2D] flex flex-col flex-shrink-0 min-h-screen">
      {/* Logo */}
      <div className="px-4 py-[18px] flex items-center gap-2 border-b border-[#3D3D3D]">
        <div className="w-8 h-8 bg-[#FF6B35] rounded-lg flex items-center justify-center flex-shrink-0">
          <i className="ti ti-speakerphone text-white text-lg" />
        </div>
        <span className="text-white font-bold text-[15px]">SIPADU</span>
        {user.role === 'superadmin' && (
          <span className="text-[9px] font-bold bg-[#FF6B35] text-white px-1.5 py-0.5 rounded ml-auto">SA</span>
        )}
      </div>

      {/* Nav */}
      <nav className="px-2 pt-3 flex-1 overflow-y-auto">
        <p className="text-[10px] font-semibold text-[#555] uppercase tracking-widest px-2 mb-1.5">Menu</p>
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg mb-0.5 text-[13px] font-medium transition-colors
                ${isActive
                  ? 'bg-[#FF6B35] text-white'
                  : 'text-[#ABABAB] hover:bg-[#3A3A3A] hover:text-white'
                }`}
            >
              <i className={`ti ${item.icon} text-[17px] ${isActive ? 'text-white' : 'text-[#555]'}`} />
              <span className="flex-1">{item.label}</span>
              {item.badge && unreadCount > 0 && (
                <span className="bg-[#FF6B35] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                  {unreadCount}
                </span>
              )}
            </Link>
          );
        })}

        <div className="mt-4 pt-4 border-t border-[#3D3D3D]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium text-[#ABABAB] hover:bg-[#3A3A3A] hover:text-red-400 transition-colors"
          >
            <i className="ti ti-logout text-[17px] text-[#555]" />
            Keluar
          </button>
        </div>
      </nav>

      {/* User info */}
      <div className="p-3 border-t border-[#3D3D3D] flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-[#FF6B35] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="text-white text-[13px] font-semibold truncate">{user.name}</p>
          <p className="text-[#777] text-[11px] capitalize">{user.role}</p>
        </div>
      </div>
    </aside>
  );
}
