'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import PropertyCard from '@/components/PropertyCard';
import { getFavorites, removeFavorite } from '@/lib/favorites';
import type { PropertyCardPayload } from '@/lib/propertyCardPayload';

export default function FavoritesPage() {
  const [properties, setProperties] = useState<PropertyCardPayload[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const ids = getFavorites();
      try {
        const response = ids.length ? await fetch('/api/listings') : null;
        if (response && !response.ok) throw new Error(`HTTP ${response.status}`);
        const listings: PropertyCardPayload[] = response ? await response.json() : [];
        // เรียงตามที่บันทึกล่าสุดก่อน
        const saved = ids.reverse().flatMap((id) => listings.find((listing) => listing.id === id) ?? []);
        if (!cancelled) setProperties(saved);
      } catch (error) {
        console.error('Error loading favorites:', error);
        if (!cancelled) { setProperties([]); setFailed(true); }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const remove = (id: string) => {
    removeFavorite(id);
    setProperties((current) => current?.filter((property) => property.id !== id) ?? null);
  };

  return (
    <div className="mx-auto min-h-[60vh] max-w-[1360px] bg-white px-5 pb-20 pt-8 text-ink sm:px-8 sm:pt-12">
      <h1 className="m-0 text-[clamp(26px,3.4vw,42px)] font-semibold leading-[1.3]">รายการโปรด</h1>
      {properties === null ? (
        <p className="mt-4 text-slate-ink" role="status">กำลังโหลด…</p>
      ) : properties.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
          {properties.map((property) => (
            <div key={property.id} className="flex flex-col items-start">
              <PropertyCard property={property} />
              <button type="button" onClick={() => remove(property.id)} className="mt-1 min-h-11 text-[15px] font-medium text-slate-ink underline underline-offset-4 hover:text-ink">เอาออก</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded bg-mist px-6 py-14 text-center">
          <h2 className="m-0 text-xl font-medium">{failed ? 'โหลดรายการโปรดไม่สำเร็จ' : 'ยังไม่ได้บันทึกบ้านไว้'}</h2>
          <p className="mt-2 text-slate-ink">{failed ? 'ลองเปิดหน้านี้ใหม่อีกครั้ง รายการที่บันทึกไว้ยังอยู่ครบ' : 'กดปุ่มบันทึกในหน้าทรัพย์ แล้วกลับมาเทียบกันได้ที่นี่'}</p>
          <Link href="/properties" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-blue-900 px-7 font-semibold text-white no-underline hover:bg-ink">ค้นหาบ้าน</Link>
        </div>
      )}
    </div>
  );
}
