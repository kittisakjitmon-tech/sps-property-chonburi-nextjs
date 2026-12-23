'use client';

import { use, useMemo, useState } from 'react';
import Link from 'next/link';
import CloudinaryImage from '@/components/CloudinaryImage';
import { countFacets, type Facet } from '@/lib/listingFacets';

export type BudgetHome = { href: string; title: string; price: string; photo: string; poster: boolean; amount: number };

const YEARS = 30;
const RATE = 3.5;
const MIN = 4_000;
const MAX = 40_000;

/** วงเงินกู้จากค่างวด (ผ่อนเท่ากันทุกเดือน) ปัดลงหลักแสน */
function homeBudget(monthly: number) {
  const rate = RATE / 100 / 12;
  const loan = (monthly * (1 - (1 + rate) ** (-YEARS * 12))) / rate;
  return Math.floor(loan / 100_000) * 100_000;
}

/** เลื่อนค่างวดที่ผ่อนไหว แล้วเห็นงบบ้าน จำนวนทรัพย์ และตัวอย่างบ้านในงบนั้นทันที */
export default function BudgetPicker({ facets: facetsPromise, homes }: { facets: Promise<Facet[]>; homes: BudgetHome[] }) {
  const facets = use(facetsPromise);
  const [monthly, setMonthly] = useState(10_000);
  const budget = homeBudget(monthly);
  const count = useMemo(() => countFacets(facets, { tab: 'buy', max: budget }), [facets, budget]);
  const samples = useMemo(
    () => homes.filter(({ amount }) => amount <= budget).sort((a, b) => b.amount - a.amount).slice(0, 3),
    [homes, budget],
  );

  return (
    <section aria-labelledby="budget-title" className="mx-auto max-w-[1360px] px-3 sm:px-5">
      <div className="grid gap-10 rounded-[36px] bg-mist px-5 py-12 sm:px-12 sm:py-16 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-16 lg:px-16">
        <div>
          <h2 id="budget-title" className="m-0 max-w-[14ch] text-balance text-[clamp(30px,3.8vw,52px)] font-semibold leading-[1.22] tracking-[-0.02em] text-ink">ผ่อนเดือนละเท่าไหร่ถึงไหว</h2>
          <label htmlFor="budget-monthly" className="mt-8 flex items-baseline justify-between gap-4 text-slate-ink">
            ค่างวดต่อเดือน
            <output htmlFor="budget-monthly" className="text-2xl font-semibold tabular-nums text-ink">{monthly.toLocaleString('th-TH')} บาท</output>
          </label>
          <input
            id="budget-monthly"
            type="range"
            min={MIN}
            max={MAX}
            step={500}
            value={monthly}
            onChange={(event) => setMonthly(Number(event.target.value))}
            aria-valuetext={`${monthly.toLocaleString('th-TH')} บาทต่อเดือน งบบ้านประมาณ ${(budget / 1_000_000).toFixed(1)} ล้านบาท`}
            className="budget-range mt-4"
            style={{ '--filled': `${((monthly - MIN) / (MAX - MIN)) * 100}%` } as React.CSSProperties}
          />
          <p className="m-0 mt-8 text-slate-ink">งบบ้านประมาณ</p>
          <p className="m-0 text-[clamp(44px,6vw,80px)] font-semibold leading-[1.15] tracking-[-0.03em] tabular-nums text-blue-900">
            {(budget / 1_000_000).toFixed(1)} <span className="text-[0.45em] tracking-normal">ล้านบาท</span>
          </p>
          <Link
            href={`/properties?listingType=sale&priceRange=0-${budget}`}
            className="mt-6 inline-flex min-h-14 items-center rounded-full bg-blue-900 px-8 text-[17px] font-semibold text-white no-underline hover:bg-blue-800"
          >
            {count > 0 ? <>ดูบ้านในงบนี้&nbsp;<span className="tabular-nums">{count.toLocaleString('th-TH')}</span>&nbsp;รายการ</> : 'ดูบ้านทั้งหมดในงบใกล้เคียง'}
          </Link>
          <p className="m-0 mt-5 max-w-[46ch] text-sm leading-relaxed text-slate-ink">
            ค่าประมาณจากการกู้เต็มจำนวน {YEARS} ปี ดอกเบี้ย {RATE}% ต่อปี วงเงินจริงขึ้นกับรายได้ ภาระหนี้ และธนาคาร
          </p>
        </div>
        <div className="budget-stack" aria-live="off">
          {samples.map((home) => (
            <Link key={home.href} href={home.href} className="budget-home group">
              <CloudinaryImage shape="tall" src={home.photo} alt={home.title} sizes="(max-width: 1024px) 60vw, 420px" className={home.poster ? 'object-cover object-top' : 'object-cover'} />
              <span className="budget-price tabular-nums">{home.price}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
