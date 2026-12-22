'use client';

import { useEffect, useState } from 'react';
import { fetchAndCacheNearbyPlaces, getCoordsFromProperty } from '@/lib/nearbyPlacesService';

type Place = { name: string; type: string; distanceText?: string; durationText?: string };

const GROUPS = [
  { title: 'นิคมอุตสาหกรรม', types: ['industrial'] },
  { title: 'ห้างสรรพสินค้า', types: ['mall', 'shopping'] },
  { title: 'โรงพยาบาล', types: ['hospital'] },
  { title: 'โรงเรียนและมหาวิทยาลัย', types: ['education', 'school'] },
];

/** สถานที่ใกล้เคียง แสดงเฉพาะเมื่อมีข้อมูลจริง ไม่มีกล่องว่าง */
export default function NeighborhoodData({ property }: { property: Parameters<typeof fetchAndCacheNearbyPlaces>[0] & { nearbyPlaces?: unknown[] } }) {
  const saved = (property.nearbyPlaces ?? []) as Place[];
  const [found, setFound] = useState<Place[]>([]);
  const places = saved.length > 0 ? saved : found;

  useEffect(() => {
    if (property.nearbyPlaces?.length) return;
    const coords = getCoordsFromProperty(property);
    if (!coords) return;
    let cancelled = false;
    fetchAndCacheNearbyPlaces({ ...property, lat: coords.lat, lng: coords.lng })
      .then((result) => { if (!cancelled) setFound(result as Place[]); })
      .catch((error) => console.error('Nearby places failed:', error));
    return () => { cancelled = true; };
  }, [property]);

  const groups = GROUPS
    .map((group) => ({ ...group, places: places.filter(({ type }) => group.types.includes(type)) }))
    .filter((group) => group.places.length > 0);
  if (groups.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="m-0 text-xl font-medium text-ink">สถานที่ใกล้เคียง</h2>
      <div className="mt-4 grid gap-x-12 gap-y-7 sm:grid-cols-2">
        {groups.map((group) => (
          <div key={group.title}>
            <h3 className="m-0 border-b border-hairline pb-2 text-sm font-medium text-slate-ink">{group.title}</h3>
            <ul className="m-0 list-none p-0">
              {group.places.map((place, index) => (
                <li key={`${place.name}-${index}`} className="flex items-baseline justify-between gap-4 border-b border-hairline py-2.5 text-[15px]">
                  <span>{place.name}</span>
                  <span className="shrink-0 text-slate-ink tabular-nums">{[place.distanceText, place.durationText].filter(Boolean).join(' ขับรถ ')}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
