'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronDown, Heart, Menu, X } from 'lucide-react';
import OptimizedImage from '@/components/OptimizedImage';
import { AREA_LINKS, MORE_BUY_LINKS, PAGE_LINKS, TYPE_LINKS } from '@/constants/navigation';

const BUY_GROUPS = [
  { title: 'ประเภท', links: TYPE_LINKS },
  { title: 'ทำเล', links: AREA_LINKS },
  { title: 'ดูแบบอื่น', links: MORE_BUY_LINKS },
];

const DESKTOP_LINK = 'min-h-11 items-center whitespace-nowrap text-[15px] font-medium text-ink no-underline hover:text-blue-700';

function BuyGroups({ onNavigate, className }: { onNavigate: () => void; className: string }) {
  return (
    <div className={className}>
      {BUY_GROUPS.map(({ title, links }) => (
        <div key={title}>
          <p className="m-0 mb-1 text-sm text-slate-ink">{title}</p>
          <ul className="m-0 list-none p-0">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} onClick={onNavigate} className="flex min-h-11 items-center text-ink no-underline hover:text-blue-700 hover:underline lg:min-h-9 lg:text-[15px]">{label}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [buyOpen, setBuyOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const buyButtonRef = useRef<HTMLButtonElement>(null);
  const closeAll = useCallback(() => { setMobileOpen(false); setBuyOpen(false); }, []);

  useEffect(() => {
    if (!mobileOpen && !buyOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) closeAll();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (buyOpen) buyButtonRef.current?.focus();
      closeAll();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen, buyOpen, closeAll]);

  if (pathname?.startsWith('/share')) return null;

  return (
    <header ref={headerRef} className="sticky top-0 z-[100] w-full border-b border-hairline bg-white">
      <nav aria-label="เมนูหลัก" className="relative mx-auto flex h-[60px] max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" onClick={closeAll} className="flex min-w-0 items-center gap-2.5 no-underline">
          <OptimizedImage src="/logo.png" alt="" width={40} height={40} loading="eager" className="h-10 w-10 rounded object-contain" />
          <span className="truncate text-base font-semibold text-ink">SPS Property Solution</span>
        </Link>

        <div className="hidden items-center gap-6 lg:flex xl:gap-7">
          <button ref={buyButtonRef} type="button" aria-expanded={buyOpen} aria-controls="buy-menu" onClick={() => setBuyOpen((open) => !open)} className={`${DESKTOP_LINK} inline-flex cursor-pointer gap-1 border-0 bg-transparent`}>
            ซื้อบ้าน<ChevronDown className={`h-4 w-4 transition-transform ${buyOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
          {PAGE_LINKS.map(({ href, label }) => <Link key={href} href={href} onClick={closeAll} className={`${DESKTOP_LINK} inline-flex`}>{label}</Link>)}
        </div>

        <div className="flex shrink-0 items-center gap-1 lg:gap-3">
          <Link href="/favorites" onClick={closeAll} aria-label="รายการโปรด" title="รายการโปรด" className="flex h-11 w-11 items-center justify-center rounded text-ink hover:bg-mist"><Heart className="h-5 w-5" aria-hidden="true" /></Link>
          <Link href="/login" className={`${DESKTOP_LINK} hidden lg:inline-flex`}>เข้าสู่ระบบ</Link>
          <Link href="/post" className="hidden min-h-11 items-center whitespace-nowrap rounded bg-lamp px-4 text-[15px] font-semibold text-ink no-underline hover:bg-[#f0bd06] lg:inline-flex">ลงประกาศฟรี</Link>
          <button type="button" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? 'ปิดเมนู' : 'เปิดเมนู'} aria-expanded={mobileOpen} aria-controls="mobile-menu" className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded text-ink hover:bg-mist lg:hidden">
            {mobileOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>

        <div id="buy-menu" hidden={!buyOpen} className="absolute left-1/2 top-full w-[620px] -translate-x-1/2 rounded-b border border-t-0 border-hairline bg-white p-7 shadow-[0_16px_32px_rgb(10_27_69/0.12)] max-lg:hidden">
          <BuyGroups onNavigate={closeAll} className="grid grid-cols-3 gap-8" />
        </div>
      </nav>

      <div id="mobile-menu" hidden={!mobileOpen} className="max-h-[calc(100dvh-60px)] overflow-y-auto overscroll-contain border-t border-hairline px-5 pb-8 pt-5 sm:px-8 lg:hidden">
        <BuyGroups onNavigate={closeAll} className="grid grid-cols-2 gap-x-6 gap-y-6" />
        <ul className="m-0 mt-5 grid list-none grid-cols-2 gap-x-6 border-t border-hairline p-0 pt-4">
          {[...PAGE_LINKS, { href: '/login', label: 'เข้าสู่ระบบ' }].map(({ href, label }) => (
            <li key={href}><Link href={href} onClick={closeAll} className="flex min-h-12 items-center font-medium text-ink no-underline">{label}</Link></li>
          ))}
        </ul>
        <Link href="/post" onClick={closeAll} className="mt-4 flex min-h-[52px] items-center justify-center rounded bg-lamp font-semibold text-ink no-underline">ลงประกาศฟรี</Link>
      </div>
    </header>
  );
}
