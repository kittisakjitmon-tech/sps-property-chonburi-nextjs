import type { MouseEvent } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
  /** ให้หน้าเว็บสลับหน้าเองโดยไม่โหลดใหม่ (เรียก preventDefault ในนี้) */
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>, page: number) => void;
}

const base = 'inline-flex h-11 min-w-11 items-center justify-center rounded px-3 text-[15px] tabular-nums no-underline';

/** เลขหน้าเป็นลิงก์จริง ผู้ใช้เปิดแท็บใหม่ได้ และ Google ตามไปถึงทุกรายการ */
export default function Pagination({ page, totalPages, hrefFor, onNavigate }: PaginationProps) {
  if (totalPages <= 1) return null;
  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  const link = (n: number, label: React.ReactNode, className: string, ariaLabel?: string, rel?: string) => (
    <Link href={hrefFor(n)} prefetch={false} rel={rel} aria-label={ariaLabel} className={`${base} ${className}`} onClick={onNavigate && ((event) => onNavigate(event, n))}>
      {label}
    </Link>
  );

  return (
    <nav aria-label="เลือกหน้า" className="mt-12 flex items-center justify-center gap-1 sm:gap-2">
      {page > 1 && link(page - 1, <ChevronLeft className="h-5 w-5" aria-hidden="true" />, 'text-ink hover:bg-mist', 'หน้าก่อนหน้า', 'prev')}
      {pages.map((n, index) => (
        <span key={n} className="contents">
          {index > 0 && n - pages[index - 1] > 1 && <span className="px-1 text-slate-ink" aria-hidden="true">…</span>}
          {n === page
            ? <span aria-current="page" className={`${base} bg-blue-900 font-semibold text-white`}>{n}</span>
            : link(n, n, 'text-ink hover:bg-mist', `หน้า ${n}`)}
        </span>
      ))}
      {page < totalPages && link(page + 1, <ChevronRight className="h-5 w-5" aria-hidden="true" />, 'text-ink hover:bg-mist', 'หน้าถัดไป', 'next')}
    </nav>
  );
}
