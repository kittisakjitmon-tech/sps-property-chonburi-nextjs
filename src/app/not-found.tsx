import type { Metadata } from 'next';
import Link from 'next/link';
import { AREA_LINKS } from '@/constants/navigation';

export const metadata: Metadata = { title: 'ไม่พบหน้านี้', robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-5 py-16 text-center text-ink">
      <h1 className="m-0 text-3xl font-medium">ไม่พบหน้านี้</h1>
      <p className="mt-3 max-w-[46ch] text-slate-ink">ทรัพย์อาจขายไปแล้วหรือลิงก์เปลี่ยน ลองดูบ้านที่ยังว่างในทำเลเดียวกัน</p>
      <ul className="m-0 mt-7 flex max-w-xl list-none flex-wrap justify-center gap-2 p-0">
        {AREA_LINKS.map(({ href, label }) => (
          <li key={href}><Link href={href} className="inline-flex min-h-11 items-center rounded-full border border-hairline px-4 text-[15px] text-ink no-underline hover:border-blue-900">{label}</Link></li>
        ))}
      </ul>
      <Link href="/properties" className="mt-7 inline-flex min-h-[52px] items-center rounded bg-blue-900 px-7 font-semibold text-white no-underline hover:bg-ink">ค้นหาบ้านทั้งหมด</Link>
    </div>
  );
}
