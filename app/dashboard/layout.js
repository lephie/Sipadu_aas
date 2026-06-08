'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import Sidebar from '../../components/layout/Sidebar';

export default function DashboardLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return
    if(!user) {router.push("/login"); return}

    if(pathname === '/dashboard'){
      if (user.role === 'superadmin') router.push('/dashboard/superadmin')
        else if (user.role === 'admin') router.push('/dashboard/admin')
    }

    if (pathname.startsWith('/dashboard/admin') && user.role === 'user'){
      router.push('/dashboard')
    }
    
    if (pathname.startsWith('/dashboard/superadmin') && user.role !== 'superadmin'){
      router.push('/dashboard')
    }

  }, [user, loading, pathname]);


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF0E8]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 bg-[#FF6B35] rounded-lg flex items-center justify-center animate-pulse">
            <i className="ti ti-speakerphone text-white text-lg" />
          </div>
          <p className="text-sm text-[#7A7A7A]">Memuat...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-auto">
        {children}
      </main>
    </div>
  );
}
