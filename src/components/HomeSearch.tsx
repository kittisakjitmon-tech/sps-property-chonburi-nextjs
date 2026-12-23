'use client';

import { Suspense, use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { PROPERTY_TYPE_OPTIONS } from '@/constants/propertyTypes';
import { countFacets, type Facet, type SearchTab } from '@/lib/listingFacets';
import { track } from '@/lib/track';
import ThaiText from '@/components/ThaiText';

const PRICE_RANGES = [
  { label: 'ทุกราคา', min: '', max: '' },
  { label: 'ไม่เกิน 1 ล้าน', min: '', max: '1000000' },
  { label: '1 - 2 ล้าน', min: '1000000', max: '2000000' },
  { label: '2 - 3 ล้าน', min: '2000000', max: '3000000' },
  { label: '3 - 5 ล้าน', min: '3000000', max: '5000000' },
  { label: '5 - 10 ล้าน', min: '5000000', max: '10000000' },
  { label: '10 ล้านขึ้นไป', min: '10000000', max: '' },
];

const TABS: { id: SearchTab; label: string }[] = [
  { id: 'buy', label: 'ซื้อ' },
  { id: 'rent', label: 'เช่า' },
  { id: 'installment', label: 'ผ่อนตรง' },
];

const FIELD = 'flex min-w-0 flex-col justify-center rounded-[18px] px-5 py-2.5 transition-colors hover:bg-white focus-within:bg-white focus-within:shadow-[inset_0_0_0_2px_var(--color-blue-900)] lg:rounded-full';
const LABEL = 'text-[13px] text-slate-ink';
const INPUT = 'w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-base font-medium text-ink outline-none placeholder:font-normal placeholder:text-slate-ink';

function ResultCount({ facets, tab, type, min, max }: { facets: Promise<Facet[]>; tab: SearchTab; type: string; min: string; max: string }) {
  const count = countFacets(use(facets), { tab, type, min: Number(min), max: Number(max) });
  return count > 0 ? <>ดู <span className="tabular-nums">{count.toLocaleString('th-TH')}</span> รายการ</> : <>ค้นหา</>;
}

/** กล่องค้นหาหน้าแรก ปุ่มบอกจำนวนทรัพย์ที่ตรงเงื่อนไขทันทีที่เปลี่ยนตัวเลือก */
export default function HomeSearch({ facets, places }: { facets: Promise<Facet[]>; places: { href: string; label: string }[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<SearchTab>('buy');
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [price, setPrice] = useState(PRICE_RANGES[0]);

  const search = () => {
    const params = new URLSearchParams({ listingType: tab === 'buy' ? 'sale' : 'rent' });
    if (tab === 'installment') params.set('subListingType', 'installment_only');
    const text = query.trim();
    track('search', { search_term: text || '(ตัวกรอง)', property_type: type || undefined });
    if (text) params.set('q', text);
    if (type) params.set('propertyType', type);
    if (price.min || price.max) params.set('priceRange', `${price.min || '0'}-${price.max}`);
    router.push(`/properties?${params}`);
  };

  return (
    <div>
      <div className="rounded-[28px] bg-white p-4 shadow-[0_24px_60px_-20px_rgb(11_19_48/0.28)] sm:p-6">
        <div className="flex flex-col gap-4 px-1 md:flex-row md:items-center md:justify-between">
          <h1 className="m-0 text-[clamp(20px,2.3vw,30px)] font-semibold leading-snug tracking-[-0.015em] text-ink">
            <ThaiText>บ้านและคอนโดรอบอมตะซิตี้ ชลบุรี</ThaiText>
          </h1>
          <div role="group" aria-label="ประเภทการค้นหา" className="flex rounded-full bg-mist p-1">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
                className={`min-h-11 flex-1 whitespace-nowrap rounded-full px-5 text-[15px] font-medium ${tab === id ? 'bg-ink text-white' : 'text-slate-ink hover:text-ink'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(event) => { event.preventDefault(); search(); }}
          className="mt-4 grid grid-cols-2 gap-1 rounded-[24px] bg-mist p-1.5 lg:grid-cols-[1.7fr_1fr_1fr_auto] lg:rounded-full"
        >
          <div className={`${FIELD} col-span-2 lg:col-span-1`}>
            <label htmlFor="home-search-location" className={LABEL}>ทำเล โครงการ หรือรหัสทรัพย์</label>
            <input id="home-search-location" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="เช่น พานทอง ดอนหัวฬ่อ" className={INPUT} />
          </div>
          <div className={FIELD}>
            <label htmlFor="home-property-type" className={LABEL}>ประเภท</label>
            <select id="home-property-type" value={type} onChange={(event) => setType(event.target.value)} className={`${INPUT} select-chevron`}>
              <option value="">ทุกประเภท</option>
              {PROPERTY_TYPE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </div>
          <div className={FIELD}>
            <label htmlFor="home-price-range" className={LABEL}>งบประมาณ</label>
            <select
              id="home-price-range"
              value={`${price.min}-${price.max}`}
              onChange={(event) => setPrice(PRICE_RANGES.find(({ min, max }) => `${min}-${max}` === event.target.value) ?? PRICE_RANGES[0])}
              className={`${INPUT} select-chevron`}
            >
              {PRICE_RANGES.map(({ label, min, max }) => <option key={label} value={`${min}-${max}`}>{label}</option>)}
            </select>
          </div>
          <button type="submit" className="col-span-2 flex min-h-[60px] min-w-[190px] items-center justify-center gap-2.5 rounded-[18px] bg-blue-900 px-7 text-[17px] font-semibold text-white hover:bg-blue-800 lg:col-span-1 lg:rounded-full">
            <Search className="h-5 w-5" aria-hidden="true" />
            <span aria-live="polite">
              {query.trim() ? 'ค้นหา' : (
                <Suspense fallback="ค้นหา"><ResultCount facets={facets} tab={tab} type={type} min={price.min} max={price.max} /></Suspense>
              )}
            </span>
          </button>
        </form>
      </div>

      <nav aria-label="ทำเลที่คนค้นหาบ่อย" className="scrollbar-hide -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
        {places.map(({ href, label }) => (
          <Link key={href} href={href} className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-mist px-5 text-[15px] font-medium text-ink no-underline hover:bg-blue-900 hover:text-white">{label}</Link>
        ))}
      </nav>
    </div>
  );
}
