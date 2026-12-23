'use client';

import { useState, useMemo } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { Home as HomeIcon, TrendingDown, Sparkles } from 'lucide-react';
import PropertyCard from './PropertyCard';
import { runSortTransition } from '@/lib/sortTransition';
import { propertyCreatedTime } from '@/lib/propertySearch';
import type { PropertyCardPayload } from '@/lib/propertyCardPayload';

interface PropertyTabsSectionProps {
  initialProperties: PropertyCardPayload[];
  totalCount: number;
}

type TabId = 'all' | 'price' | 'new';

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'all', label: 'ทั้งหมด', icon: HomeIcon },
  { id: 'price', label: 'ราคาดี', icon: TrendingDown },
  { id: 'new', label: 'ใหม่', icon: Sparkles },
];


export default function PropertyTabsSection({ initialProperties, totalCount }: PropertyTabsSectionProps) {
  const [activeTab, setActiveTab] = useState<TabId>('all');
  // ตั้งชื่อการ์ดให้เบราว์เซอร์จับคู่เฉพาะตอนกำลังเรียงใหม่
  const [sorting, setSorting] = useState(false);

  const selectTab = (tab: TabId) => {
    if (tab === activeTab) return;
    flushSync(() => setSorting(true));
    const animated = runSortTransition(
      () => flushSync(() => setActiveTab(tab)),
      () => setSorting(false),
    );
    if (!animated) {
      setActiveTab(tab);
      setSorting(false);
    }
  };

  const filteredProperties = useMemo(() => {
    if (activeTab === 'price') return [...initialProperties].sort((a, b) => (a.priceRank ?? a.price) - (b.priceRank ?? b.price));
    if (activeTab === 'new') return [...initialProperties].sort((a, b) => propertyCreatedTime(b) - propertyCreatedTime(a));
    return initialProperties;
  }, [initialProperties, activeTab]);

  return (
    <section aria-labelledby="picks-title" className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-center sm:justify-between">
        <h2 id="picks-title" className="m-0 text-[clamp(28px,3.4vw,46px)] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">ทรัพย์แนะนำ</h2>
        <div role="group" aria-label="เรียงทรัพย์แนะนำ" className="flex rounded-full bg-mist p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              aria-pressed={activeTab === tab.id}
              className={`flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[15px] font-medium ${activeTab === tab.id ? 'bg-ink text-white' : 'text-slate-ink hover:text-ink'}`}
            >
              <tab.icon className="h-4 w-4 shrink-0" aria-hidden="true" />{tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-y-12">
        {filteredProperties.slice(0, 8).map((property) => (
          <div key={property.id} className="flex min-w-0" style={sorting ? { viewTransitionName: `home-card-${property.id}` } : undefined}>
            <PropertyCard property={property} />
          </div>
        ))}
      </div>

      <div className="mt-12 text-center">
        <Link href="/properties" className="inline-flex min-h-14 items-center rounded-full bg-ink px-9 text-[17px] font-semibold text-white no-underline hover:bg-blue-900">
          ดูทรัพย์ทั้งหมด&nbsp;<span className="tabular-nums">{totalCount.toLocaleString('th-TH')}</span>&nbsp;รายการ
        </Link>
      </div>
    </section>
  );
}
