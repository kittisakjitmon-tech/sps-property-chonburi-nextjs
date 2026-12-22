'use client';

import { useState, useMemo } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { Home as HomeIcon, TrendingDown, Sparkles } from 'lucide-react';
import PropertyCardCompact from './PropertyCardCompact';
import { runSortTransition } from '@/lib/sortTransition';
import type { Property } from '@/lib/firestore';

interface PropertyTabsSectionProps {
  initialProperties: Property[];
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
    let filtered = [...initialProperties];

    switch (activeTab) {
      case 'price':
        // Sort by price (lowest first), filter out undefined prices
        filtered = filtered
          .filter(p => p.price != null)
          .sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case 'new':
        // Sort by createdAt (newest first), no time limit
        filtered = filtered
          .filter(p => p.createdAt)
          .sort((a, b) => {
            const aTime = typeof a.createdAt === 'number'
              ? a.createdAt
              : (a.createdAt as any)?.toMillis?.() || 0;
            const bTime = typeof b.createdAt === 'number'
              ? b.createdAt
              : (b.createdAt as any)?.toMillis?.() || 0;
            return bTime - aTime;
          });
        break;
      default:
        // 'all' - keep original order
        break;
    }

    return filtered;
  }, [initialProperties, activeTab]);

  // Get count for each tab
  const tabCounts = useMemo(() => ({
    all: initialProperties.length,
    price: initialProperties.filter(p => p.price != null).length,
    new: initialProperties.filter(p => p.createdAt).length,
  }), [initialProperties]);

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
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.id
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200 text-slate-600'
                  }`}>
                  {tabCounts[tab.id]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Property Grid - Consistent Sizing */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {filteredProperties.length > 0 ? (
            filteredProperties.slice(0, 12).map((property) => (
              <div key={property.id} style={sorting ? { viewTransitionName: `home-card-${property.id}` } : undefined}>
                <PropertyCardCompact property={property} isNew={activeTab === 'new'} />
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
            ดูทรัพย์ทั้งหมด ({totalCount}+)
          </Link>
        </div>
      </div>
    </section>
  );
}
