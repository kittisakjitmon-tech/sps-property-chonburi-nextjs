import { AREAS, propertyInArea, type Area } from './areas';
import { PROPERTY_TYPE_GROUPS } from '@/constants/propertyTypes';
import { matchesPropertyType } from './propertySearch';
import { getPropertyLocations } from './propertyGroups';
import { formatMaskedPrice } from './priceFormat';
import type { PropertyCardPayload } from './propertyCardPayload';

/** หน้าที่มีทรัพย์น้อยกว่านี้ยังเปิดได้ แต่ไม่ให้ Google เก็บ เพราะเนื้อหาบางเกินไป */
export const MIN_INDEXED_LISTINGS = 5;

export interface AreaCategory {
  id: string;
  label: string;
  /** ตัวกรองเดียวกันในหน้า /properties */
  params: Record<string, string>;
  match: (property: PropertyCardPayload) => boolean;
}

export const AREA_CATEGORIES: AreaCategory[] = [
  ...PROPERTY_TYPE_GROUPS.map((group) => ({
    id: group.id,
    label: group.label,
    params: { propertyType: group.id } as Record<string, string>,
    match: (property: PropertyCardPayload) => matchesPropertyType(property, group.id),
  })),
  {
    id: 'second-hand',
    label: 'บ้านมือสอง',
    params: { propertyCondition: 'มือ 2' },
    match: (property) => property.propertyCondition === 'มือ 2',
  },
];

export const getAreaCategory = (id: string) => AREA_CATEGORIES.find((category) => category.id === id);
export const areaPath = (area: Area, category?: AreaCategory) => `/area/${area.slug}${category ? `/${category.id}` : ''}`;

/** ชื่อเต็มที่คนพิมพ์ค้น เช่น "พานทอง ชลบุรี" */
export const areaFullName = (area: Area) =>
  area.province && area.province !== area.name && !area.name.includes(area.province) ? `${area.name} ${area.province}` : area.name;

export const areaHeading = (area: Area, category?: AreaCategory) =>
  category ? `ขาย${category.label} ${areaFullName(area)}` : `บ้านและคอนโด ${areaFullName(area)}`;

/** ลิงก์ไปหน้ารวมทรัพย์พร้อมตัวกรองเดียวกัน */
export function areaSearchPath(area: Area, category?: AreaCategory) {
  return `/properties?${new URLSearchParams({ location: area.name, ...category?.params })}`;
}

export function areaListings(cards: PropertyCardPayload[], area: Area, category?: AreaCategory) {
  return cards.filter((card) => card.status === 'available' && propertyInArea(card, area) && (!category || category.match(card)));
}

export function categoryCounts(cards: PropertyCardPayload[], area: Area) {
  const listings = areaListings(cards, area);
  return AREA_CATEGORIES
    .map((category) => {
      const matched = listings.filter(category.match);
      return { category, count: matched.length, from: startingPrice(matched) };
    })
    .filter(({ count }) => count > 0);
}

/** ราคาขายต่ำสุดแบบปิดตัวเลข เช่น "1.xx ล้านบาท" */
export function startingPrice(listings: PropertyCardPayload[]) {
  const prices = listings.filter((card) => card.listingType !== 'rent' && !card.isRental && card.price > 0).map((card) => card.price);
  return prices.length ? formatMaskedPrice(Math.min(...prices)) : '';
}

function topPlaces(listings: PropertyCardPayload[], key: 'subDistrict' | 'district', skip: string) {
  const counts = new Map<string, number>();
  for (const card of listings) {
    const names = new Set(getPropertyLocations(card).map((place) => place[key]?.trim()).filter((name): name is string => Boolean(name) && name !== skip));
    names.forEach((name) => counts.set(name, (counts.get(name) ?? 0) + 1));
  }
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 3);
}

/** สรุปจากทรัพย์จริงในหน้านั้น จึงไม่ซ้ำกันระหว่างหน้า และอัปเดตเองเมื่อมีทรัพย์เข้าออก */
export function areaSummary(area: Area, listings: PropertyCardPayload[], category?: AreaCategory) {
  const what = category?.label ?? 'บ้านและคอนโด';
  if (listings.length === 0) return `ตอนนี้ยังไม่มี${what}ใน${area.name} ดูทำเลใกล้เคียงหรือแจ้งความต้องการไว้กับทีมงานได้`;
  const price = startingPrice(listings);
  const places = topPlaces(listings, area.kind === 'province' ? 'district' : 'subDistrict', area.name);
  const unit = area.kind === 'province' ? 'อำเภอ' : 'ตำบล';
  return [
    `${what}ใน${area.name} ${listings.length} รายการ`,
    price ? `ราคาเริ่มต้น ${price}` : '',
    places.length > 1 ? `ส่วนใหญ่อยู่ใน${unit}${places.map(([name, count]) => `${name} (${count})`).join(' ')}` : '',
  ].filter(Boolean).join(' ');
}

/** ทุกหน้าทำเลที่มีทรัพย์มากพอให้ Google เก็บ */
export function indexedAreaPages(cards: PropertyCardPayload[]) {
  return AREAS.flatMap((area) => {
    const total = areaListings(cards, area).length;
    if (total < MIN_INDEXED_LISTINGS) return [];
    return [
      { area, category: undefined as AreaCategory | undefined, count: total },
      ...categoryCounts(cards, area)
        // หมวดที่ครอบคลุมทรัพย์ทั้งหมดของทำเลจะซ้ำกับหน้าทำเลเอง
        .filter(({ count }) => count >= MIN_INDEXED_LISTINGS && count < total)
        .map(({ category, count }) => ({ area, category: category as AreaCategory | undefined, count })),
    ];
  });
}

/** พื้นที่ย่อย และพื้นที่ข้างเคียงในระดับเดียวกัน */
export function relatedAreas(area: Area) {
  const children = AREAS.filter((other) => other.parent === area.slug);
  const siblings = AREAS.filter((other) => other.slug !== area.slug && other.parent && other.parent === area.parent);
  const parents = AREAS.filter((other) => other.slug === area.parent);
  return [...new Set([...parents, ...children, ...siblings])];
}

/** ทรัพย์ที่ใกล้เคียงที่สุด: หมวดเดียวกันและอำเภอเดียวกันก่อน แล้วดูราคาที่ใกล้กัน */
export function relatedListings(cards: PropertyCardPayload[], id: string, limit = 4) {
  const current = cards.find((card) => card.id === id);
  if (!current) return [];
  const group = PROPERTY_TYPE_GROUPS.find((item) => matchesPropertyType(current, item.id));
  const place = getPropertyLocations(current)[0];
  const isRent = current.listingType === 'rent';
  const score = (card: PropertyCardPayload) => {
    const other = getPropertyLocations(card)[0];
    return (group && matchesPropertyType(card, group.id) ? 0 : 3)
      + (other.district === place.district ? 0 : other.province === place.province ? 2 : 5)
      + (other.subDistrict === place.subDistrict ? 0 : 0.5)
      + ((card.listingType === 'rent') === isRent ? 0 : 4)
      + Math.abs((card.priceRank ?? 0) - (current.priceRank ?? 0)) / cards.length * 3;
  };
  return cards
    .filter((card) => card.id !== id && card.status === 'available')
    .map((card) => ({ card, score: score(card) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map(({ card }) => card);
}
