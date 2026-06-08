'use client';
import Link from 'next/link';

export default function Topbar({ title, subtitle, actions }) {
  return (
    <div className="h-14 bg-white border-b border-[#E0E0E0] flex items-center px-6 justify-between flex-shrink-0">
      <div>
        <h1 className="text-[15px] font-bold text-[#2D2D2D] leading-none">{title}</h1>
        {subtitle && <p className="text-[11px] text-[#ABABAB] mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
