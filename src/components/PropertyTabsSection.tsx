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
    <section className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">

        {/* Section Header with Tabs */}
        <div className="mb-7 flex flex-col gap-4 sm:mb-9 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="m-0 text-[clamp(26px,3.1vw,38px)] font-medium leading-[1.3] tracking-[-0.015em] text-ink">ทรัพย์แนะนำ</h2>

          {/* Tab Navigation */}
          <div className="flex items-center gap-1 rounded bg-mist p-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => selectTab(tab.id)}
                aria-pressed={activeTab === tab.id}
                className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap px-2 py-2 text-sm sm:px-4 font-medium rounded-[3px] transition-all duration-200 min-h-[44px] ${activeTab === tab.id
                  ? 'bg-blue-900 text-white font-semibold'
                  : 'text-slate-600 hover:text-blue-900 hover:bg-white/70'
                  }`}
              >
                <tab.icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Property Grid - Consistent Sizing */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
          {filteredProperties.length > 0 ? (
            filteredProperties.slice(0, 8).map((property) => (
              <div key={property.id} className="flex" style={sorting ? { viewTransitionName: `home-card-${property.id}` } : undefined}>
                <PropertyCard property={property} />
              </div>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-slate-500">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                <Sparkles className="h-8 w-8 text-slate-300" />
              </div>
              <p className="text-base font-medium">ไม่พบทรัพย์ในหมวดนี้</p>
              <p className="text-sm text-slate-400 mt-1">ลองเลือกหมวดอื่นดูนะ</p>
            </div>
          )}
        </div>

        {/* Load More */}
        <div className="mt-10 text-center">
          <Link
            href="/properties"
            className="inline-flex min-h-[52px] items-center rounded border border-blue-900 px-7 text-base font-semibold text-blue-900 no-underline transition-colors duration-200 hover:bg-mist"
          >
            ดูทรัพย์ทั้งหมด {totalCount.toLocaleString('th-TH')} รายการ
          </Link>
        </div>
      </div>
    </section>
  );
}
