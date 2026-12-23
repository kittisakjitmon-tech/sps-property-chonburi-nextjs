import Link from 'next/link';
import { AREAS } from '@/lib/areas';
import { MIN_INDEXED_LISTINGS, areaListings, areaPath, categoryCounts } from '@/lib/areaPages';
import type { PropertyCardPayload } from '@/lib/propertyCardPayload';

/** ทางลัดไปหน้าทำเลทั้งหมด เรียงตามพื้นที่ใหญ่ไปเล็ก ไม่แสดงบนมือถือ (ยาวเกินไป) */
export default function AreaLinks({ cards }: { cards: PropertyCardPayload[] }) {
  const areas = AREAS
    .map((area) => ({ area, count: areaListings(cards, area).length }))
    .filter(({ count }) => count >= MIN_INDEXED_LISTINGS);
  if (areas.length === 0) return null;

  return (
    <nav aria-labelledby="area-links" className="hidden border-t border-hairline bg-mist sm:block">
      <div className="mx-auto max-w-[1360px] px-5 py-12 sm:px-8 sm:py-16">
        <h2 id="area-links" className="m-0 text-2xl font-medium text-ink">เลือกตามทำเล</h2>
        <ul className="m-0 mt-6 grid list-none gap-x-10 gap-y-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map(({ area, count }) => (
            <li key={area.slug}>
              <Link href={areaPath(area)} prefetch={false} className="inline-flex min-h-8 items-center gap-2 font-medium text-ink no-underline hover:underline">
                {area.name}<span className="text-sm font-normal text-slate-ink tabular-nums">{count}</span>
              </Link>
              <div className="flex flex-wrap gap-x-4 text-[15px]">
                {categoryCounts(cards, area).filter((item) => item.count >= MIN_INDEXED_LISTINGS && item.count < count).slice(0, 4).map(({ category }) => (
                  <Link key={category.id} href={areaPath(area, category)} prefetch={false} className="inline-flex min-h-8 items-center text-slate-ink no-underline hover:text-ink hover:underline">
                    {category.label}
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
