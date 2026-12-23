'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { List, Map as MapIcon, Search, SlidersHorizontal, X } from 'lucide-react';
import Pagination from '@/components/Pagination';
import ThaiText from '@/components/ThaiText';
import PropertyCard from '@/components/PropertyCard';
import { PROPERTY_TYPE_OPTIONS, getPropertyLabel } from '@/constants/propertyTypes';
import { AREAS } from '@/lib/areas';
import type { PropertyCardPayload } from '@/lib/propertyCardPayload';
import {
  LISTINGS_PER_PAGE, filterListings, mergePropertySearchParams, propertyPriceOptions, readListingFilters,
  type ListingFilterKey, type ListingFilters,
} from '@/lib/propertySearch';
import { getPropertySearchIntent } from '@/lib/searchIntent';
import { track } from '@/lib/track';

const PropertiesMap = dynamic(() => import('@/components/PropertiesMap'), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center bg-mist text-slate-ink">กำลังโหลดแผนที่…</div>,
});

type Option = { value: string; label: string };
type Field = { key: ListingFilterKey; label: string; any: string; options: (filters: ListingFilters) => Option[] };

const withCurrent = (options: Option[], value: string) =>
  value && !options.some((option) => option.value === value) ? [...options, { value, label: value }] : options;

const QUICK_FIELDS: Field[] = [
  { key: 'propertyType', label: 'ประเภท', any: 'ทุกประเภท', options: () => PROPERTY_TYPE_OPTIONS },
  { key: 'location', label: 'ทำเล', any: 'ทุกทำเล', options: ({ location }) => withCurrent(AREAS.map(({ name }) => ({ value: name, label: name })), location) },
  { key: 'priceRange', label: 'ราคา', any: 'ทุกราคา', options: ({ priceRange }) => propertyPriceOptions(priceRange) },
  { key: 'bedrooms', label: 'ห้องนอน', any: 'กี่ห้องนอนก็ได้', options: () => ['1', '2', '3', '4'].map((n) => ({ value: n, label: `${n} ห้องนอนขึ้นไป` })) },
];
const MORE_FIELDS: Field[] = [
  { key: 'listingType', label: 'ซื้อหรือเช่า', any: 'ทั้งซื้อและเช่า', options: () => [{ value: 'sale', label: 'ซื้อ' }, { value: 'rent', label: 'เช่า' }] },
  { key: 'propertyCondition', label: 'สภาพ', any: 'มือหนึ่งและมือสอง', options: () => [{ value: 'มือ 1', label: 'มือหนึ่ง' }, { value: 'มือ 2', label: 'มือสอง' }] },
  { key: 'subListingType', label: 'การผ่อน', any: 'ทุกแบบ', options: () => [{ value: 'installment_only', label: 'ผ่อนตรงกับเจ้าของ' }] },
  { key: 'project', label: 'โครงการ', any: 'ทุกโครงการ', options: ({ project }) => withCurrent([{ value: 'NPA', label: 'ทรัพย์ NPA' }], project) },
];
const FIELDS = [...QUICK_FIELDS, ...MORE_FIELDS];

const SORT_OPTIONS: Option[] = [
  { value: 'latest', label: 'ใหม่ล่าสุด' },
  { value: 'price-low', label: 'ราคาต่ำไปสูง' },
  { value: 'price-high', label: 'ราคาสูงไปต่ำ' },
];

const selectClass = 'select-chevron [--chevron:16px] min-h-12 w-full cursor-pointer appearance-none rounded-full border border-hairline bg-white px-5 text-[15px] text-ink focus:border-blue-900 focus:outline-none';

/** ตัดค่าที่ไม่มีผลต่อรายการ เพื่อเทียบว่าผลจากเซิร์ฟเวอร์ยังตรงกับ URL ตอนนี้ */
function resultKey(query: string) {
  const params = new URLSearchParams(query);
  params.delete('view');
  params.sort();
  return params.toString();
}

function FilterSelect({ field, filters, onChange, showLabel }: {
  field: Field;
  filters: ListingFilters;
  onChange: (key: ListingFilterKey, value: string) => void;
  showLabel?: boolean;
}) {
  const value = filters[field.key];
  return (
    <label className="block min-w-0">
      <span className={showLabel ? 'mb-1.5 block text-sm font-medium text-ink' : 'sr-only'}>{field.label}</span>
      <select value={value} onChange={(event) => onChange(field.key, event.target.value)} className={`${selectClass} ${value ? 'border-blue-900 font-medium' : ''}`}>
        <option value="">{field.any}</option>
        {field.options(filters).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function CardsPlaceholder({ className }: { className: string }) {
  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index}>
          <div className="aspect-[4/3] animate-pulse rounded-[20px] bg-mist" />
          <div className="mt-4 h-5 w-1/2 animate-pulse rounded bg-mist" />
          <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-mist" />
        </div>
      ))}
    </div>
  );
}

interface PropertiesClientProps {
  /** ทรัพย์ของหน้านี้ที่เซิร์ฟเวอร์กรองมาแล้ว แสดงได้ทันที */
  initialItems: PropertyCardPayload[];
  /** null = เซิร์ฟเวอร์อ่านข้อมูลไม่สำเร็จ */
  initialTotal: number | null;
  initialQuery: string;
}

/**
 * URL เป็นที่เก็บตัวกรองที่เดียว: เปลี่ยนตัวกรอง = เปลี่ยน URL แล้วรายการตามเอง
 * หน้าแรกแสดงจากเซิร์ฟเวอร์ทันที ส่วนทรัพย์ทั้งชุดโหลดตามหลังเพื่อให้กรองได้โดยไม่ต้องรอ
 */
export default function PropertiesClient({ initialItems, initialTotal, initialQuery }: PropertiesClientProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const query = searchParams.toString();
  const filters = useMemo(() => readListingFilters(new URLSearchParams(query)), [query]);
  const heading = useMemo(() => getPropertySearchIntent(new URLSearchParams(query)).heading, [query]);
  const showMap = searchParams.get('view') === 'map';

  const [listings, setListings] = useState<PropertyCardPayload[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const loadingRef = useRef(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const filterDialogRef = useRef<HTMLDialogElement>(null);

  const [searchText, setSearchText] = useState(filters.q);
  const [seenQuery, setSeenQuery] = useState(filters.q);
  if (filters.q !== seenQuery) {
    // URL เปลี่ยนจากที่อื่น (ปุ่มย้อนกลับ, ล้างตัวกรอง) ให้ช่องค้นหาตามไปด้วย
    setSeenQuery(filters.q);
    if (filters.q !== searchText.trim()) setSearchText(filters.q);
  }

  const loadListings = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    try {
      const response = await fetch('/api/listings');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setListings(await response.json());
      setLoadError(false);
    } catch (error) {
      console.error('Error loading listings:', error);
      setLoadError(true);
    } finally {
      loadingRef.current = false;
    }
  }, []);

  const serverMatches = initialTotal !== null && resultKey(query) === resultKey(initialQuery);
  const needsListings = !serverMatches || showMap;

  useEffect(() => {
    if (listings) return;
    // ถ้ายังไม่ต้องใช้ทันที รอให้หน้าแสดงผลเสร็จก่อนค่อยโหลด
    const timer = window.setTimeout(() => void loadListings(), needsListings ? 0 : 2500);
    return () => window.clearTimeout(timer);
  }, [listings, needsListings, loadListings]);

  const setParams = useCallback((updates: Record<string, string>, history: 'push' | 'replace' = 'replace') => {
    // เปลี่ยนตัวกรองเมื่อไร กลับไปหน้า 1 เสมอ เว้นแต่ระบุหน้ามาเอง
    const params = mergePropertySearchParams(window.location.search, { page: '', ...updates });
    const next = params.toString();
    window.history[history === 'push' ? 'pushState' : 'replaceState'](null, '', `${pathname}${next ? `?${next}` : ''}`);
  }, [pathname]);

  const changeFilter = useCallback((key: ListingFilterKey, value: string) => {
    const updates: Record<string, string> = { [key]: value };
    if (key === 'subListingType' && value) updates.listingType = 'rent';
    if (key === 'listingType' && value !== 'rent') updates.subListingType = '';
    setParams(updates);
    if (value) track('filter_listings', { filter_name: key, filter_value: value });
  }, [setParams]);

  useEffect(() => {
    const text = searchText.trim();
    if (text === filters.q) return;
    const timer = window.setTimeout(() => {
      setParams({ q: text });
      if (text) track('search', { search_term: text });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [searchText, filters.q, setParams]);

  const clearAll = () => {
    setSearchText('');
    setParams({ q: '', ...Object.fromEntries(FIELDS.map(({ key }) => [key, ''])) });
  };

  const matched = useMemo(() => (listings ? filterListings(listings, filters) : null), [listings, filters]);
  const total = matched ? matched.length : serverMatches ? initialTotal : null;
  const start = (filters.page - 1) * LISTINGS_PER_PAGE;
  const items = matched ? matched.slice(start, start + LISTINGS_PER_PAGE) : serverMatches ? initialItems : null;
  const totalPages = total ? Math.ceil(total / LISTINGS_PER_PAGE) : 1;

  const activeFields = FIELDS.filter(({ key }) => filters[key]);
  const labelOf = ({ key, options }: Field) =>
    key === 'propertyType' ? getPropertyLabel(filters[key]) : options(filters).find(({ value }) => value === filters[key])?.label ?? filters[key];

  const hrefForPage = (page: number) => {
    const params = mergePropertySearchParams(query, { page: page > 1 ? String(page) : '' }).toString();
    return `${pathname}${params ? `?${params}` : ''}`;
  };
  const goToPage = (event: MouseEvent<HTMLAnchorElement>, page: number) => {
    if (!listings || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    setParams({ page: page > 1 ? String(page) : '' }, 'push');
    resultsRef.current?.scrollIntoView();
    resultsRef.current?.focus({ preventScroll: true });
  };

  const resultLabel = total === null ? 'กำลังค้นหา…' : `${total.toLocaleString('th-TH')} รายการ`;
  const gridClass = `grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 lg:gap-x-7 ${showMap ? '' : 'md:grid-cols-3 lg:grid-cols-4'}`;

  return (
    <div className="bg-white text-ink">
      <div className="mx-auto max-w-[1360px] px-5 pb-5 pt-8 sm:px-8 sm:pt-12">
        <h1 className="m-0 text-[clamp(26px,3.4vw,42px)] font-semibold leading-[1.3] tracking-[-0.015em]"><ThaiText>{heading}</ThaiText></h1>
      </div>

      <div className="sticky top-[60px] z-30 border-b border-hairline bg-white">
        <div className="mx-auto flex max-w-[1360px] gap-3 px-5 py-3 sm:px-8">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="properties-search" className="sr-only">ค้นหาทำเล โครงการ หรือรหัสทรัพย์</label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-ink" aria-hidden="true" />
            <input
              id="properties-search"
              type="search"
              enterKeyHint="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="ทำเล โครงการ หรือรหัสทรัพย์"
              className="min-h-12 w-full rounded-full border border-hairline bg-mist pl-12 pr-11 text-base text-ink placeholder:text-slate-ink focus:border-blue-900 focus:bg-white focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
            />
            {searchText && (
              <button type="button" onClick={() => { setSearchText(''); setParams({ q: '' }); }} aria-label="ล้างคำค้นหา" className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded text-slate-ink hover:text-ink">
                <X className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="hidden flex-[2.2] grid-cols-4 gap-3 lg:grid">
            {QUICK_FIELDS.map((field) => <FilterSelect key={field.key} field={field} filters={filters} onChange={changeFilter} />)}
          </div>
          <button type="button" onClick={() => filterDialogRef.current?.showModal()} className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full border border-hairline px-5 text-[15px] font-medium text-ink hover:border-blue-900">
            <SlidersHorizontal className="h-[18px] w-[18px]" aria-hidden="true" />
            ตัวกรอง
            {activeFields.length > 0 && <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-blue-900 px-1.5 text-[13px] text-white tabular-nums">{activeFields.length}</span>}
          </button>
        </div>
      </div>

      <div ref={resultsRef} tabIndex={-1} className="mx-auto max-w-[1360px] scroll-mt-[136px] px-5 pb-16 pt-6 outline-none sm:px-8 sm:pb-20">
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="m-0 text-[15px] text-slate-ink tabular-nums" role="status">{resultLabel}</p>
          <div className="flex items-center gap-2">
            <label className="block">
              <span className="sr-only">จัดเรียง</span>
              <select value={filters.sort} onChange={(event) => setParams({ sort: event.target.value === 'latest' ? '' : event.target.value })} className="select-chevron [--chevron:12px] min-h-11 cursor-pointer appearance-none rounded-full border border-transparent bg-transparent pl-3 text-[15px] font-medium text-ink hover:border-hairline">
                {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <button
              type="button"
              aria-pressed={showMap}
              onClick={() => setParams({ view: showMap ? '' : 'map', page: filters.page > 1 ? String(filters.page) : '' })}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-hairline px-5 text-[15px] font-medium text-ink hover:border-blue-900"
            >
              {showMap ? <List className="h-[18px] w-[18px]" aria-hidden="true" /> : <MapIcon className="h-[18px] w-[18px]" aria-hidden="true" />}
              {showMap ? 'รายการ' : 'แผนที่'}
            </button>
          </div>
        </div>

        {activeFields.length > 0 && (
          <div className="mb-7 flex flex-wrap items-center gap-2">
            {activeFields.map((field) => (
              <button key={field.key} type="button" onClick={() => changeFilter(field.key, '')} aria-label={`เอาตัวกรอง ${labelOf(field)} ออก`} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-mist pl-4 pr-3 text-[15px] text-ink hover:bg-hairline">
                {labelOf(field)}<X className="h-4 w-4" aria-hidden="true" />
              </button>
            ))}
            <button type="button" onClick={clearAll} className="min-h-10 px-2 text-[15px] font-medium text-blue-900 underline underline-offset-4">ล้างทั้งหมด</button>
          </div>
        )}

        {loadError && needsListings && !listings && (
          <div role="alert" className="mb-6 rounded border border-red-200 bg-red-50 p-4 text-red-800">
            โหลดรายการทรัพย์ไม่สำเร็จ
            <button type="button" onClick={() => void loadListings()} className="ml-3 min-h-11 font-medium underline">ลองใหม่</button>
          </div>
        )}

        <h2 className="sr-only">รายการทรัพย์</h2>
        <div className={showMap ? 'lg:grid lg:grid-cols-2 lg:gap-7' : undefined}>
          <div className={showMap ? 'hidden lg:block' : undefined}>
            {items === null ? (!loadError && <CardsPlaceholder className={gridClass} />) : items.length > 0 ? (
              <div className={gridClass}>
                {items.map((property, index) => (
                  <PropertyCard key={property.id} property={property} eager={index < 4} />
                ))}
              </div>
            ) : (
              <div className="rounded-[28px] bg-mist px-6 py-14 text-center">
                <h2 className="m-0 text-xl font-medium">ยังไม่มีทรัพย์ที่ตรงทุกเงื่อนไข</h2>
                <p className="mt-2 text-slate-ink">ลองเอาตัวกรองออกบางข้อ หรือค้นด้วยชื่ออำเภอ</p>
                <button type="button" onClick={clearAll} className="mt-6 inline-flex min-h-12 items-center rounded-full bg-blue-900 px-7 font-semibold text-white hover:bg-ink">ดูทรัพย์ทั้งหมด</button>
              </div>
            )}
            <Pagination page={filters.page} totalPages={totalPages} hrefFor={hrefForPage} onNavigate={goToPage} />
          </div>
          {showMap && (
            <div className="h-[calc(100dvh-240px)] min-h-[420px] overflow-hidden rounded-[24px] border border-hairline lg:sticky lg:top-[150px]">
              <PropertiesMap properties={matched ?? []} />
            </div>
          )}
        </div>
      </div>

      <dialog
        ref={filterDialogRef}
        aria-labelledby="filter-title"
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        className="filter-sheet w-full max-w-none rounded-t-[28px] bg-white p-0 text-ink sm:max-w-[560px] sm:rounded-[28px]"
      >
        <div className="flex max-h-[88dvh] flex-col">
          <div className="flex items-center justify-between border-b border-hairline py-2 pl-5 pr-2">
            <h2 id="filter-title" className="m-0 text-lg font-medium">ตัวกรอง</h2>
            <button type="button" onClick={() => filterDialogRef.current?.close()} aria-label="ปิดตัวกรอง" className="flex h-11 w-11 items-center justify-center rounded hover:bg-mist">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="grid gap-4 overflow-y-auto overscroll-contain p-5 sm:grid-cols-2">
            {FIELDS.map((field) => <FilterSelect key={field.key} field={field} filters={filters} onChange={changeFilter} showLabel />)}
          </div>
          <div className="flex gap-3 border-t border-hairline p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button type="button" onClick={clearAll} className="min-h-12 px-3 font-medium text-blue-900 underline underline-offset-4">ล้างทั้งหมด</button>
            <button type="button" onClick={() => filterDialogRef.current?.close()} className="min-h-12 flex-1 rounded-full bg-blue-900 px-6 font-semibold text-white hover:bg-ink">
              {total === null ? 'ดูผลการค้นหา' : `ดู ${resultLabel}`}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
