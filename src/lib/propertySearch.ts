import type { Property } from './firestore';
import { getPropertyLabel, getTypeGroup } from '../constants/propertyTypes';
import { getAreaByName, propertyInArea } from './areas';
import { getPropertyPriceRange, getPropertyTypes, getPropertyVariants, propertyLocationsText } from './propertyGroups';

export const PROPERTY_PRICE_RANGES = [
  { label: 'ไม่เกิน 1 ล้าน', value: '0-1000000' },
  { label: '1 - 2 ล้าน', value: '1000000-2000000' },
  { label: '2 - 3 ล้าน', value: '2000000-3000000' },
  { label: '1 - 3 ล้าน', value: '1000000-3000000' },
  { label: 'ต่ำกว่า 2 ล้าน', value: '0-2000000' },
  { label: '3 - 5 ล้าน', value: '3000000-5000000' },
  { label: '5 - 10 ล้าน', value: '5000000-10000000' },
  { label: '10 ล้านขึ้นไป', value: '10000000-' },
];

type SearchableProperty = Property & {
  project?: string;
  displayId?: string;
  propertyId?: string;
  propertySubStatus?: string;
  locationDisplay?: string;
  tags?: string[];
};

export function readPropertyPriceRange(params: { get: (name: string) => string | null }) {
  const range = params.get('priceRange');
  const min = params.get('priceMin') || '';
  const max = params.get('priceMax') || '';
  const value = range || (min || max ? `${min}-${max}` : '');
  return value.startsWith('-') ? `0${value}` : value;
}

export function propertyPriceOptions(value: string) {
  if (!value || PROPERTY_PRICE_RANGES.some((range) => range.value === value)) return PROPERTY_PRICE_RANGES;
  const [min, max] = value.split('-');
  const money = (amount: string) => Number(amount).toLocaleString('th-TH');
  const label = !min || min === '0' ? `ไม่เกิน ${money(max)} บาท`
    : !max ? `${money(min)} บาทขึ้นไป` : `${money(min)} - ${money(max)} บาท`;
  return [...PROPERTY_PRICE_RANGES, { value, label }];
}

export function mergePropertySearchParams(search: string, updates: Record<string, string>) {
  const params = new URLSearchParams(search);
  // Migrate old price links before removing their legacy keys.
  const priceRange = readPropertyPriceRange(params);
  if (priceRange) params.set('priceRange', priceRange);
  params.delete('priceMin');
  params.delete('priceMax');
  Object.entries(updates).forEach(([key, value]) => {
    if (value) params.set(key, value);
    else params.delete(key);
  });
  return params;
}

export function propertyListingType(property: Property) {
  return property.listingType || (property.isRental ? 'rent' : 'sale');
}

export function propertySubListingType(property: Property) {
  return property.subListingType || (property.directInstallment ? 'installment_only' : 'rent_only');
}

function locationText(property: SearchableProperty) {
  const location = typeof property.location === 'object' ? property.location : null;
  return [typeof property.location === 'string' ? property.location : '', location?.subDistrict,
    location?.district, location?.province, property.district, property.province,
    property.locationDisplay, property.locationText, property.address, propertyLocationsText(property)].filter(Boolean).join(' ');
}

/** ทรัพย์ที่มีหลายแบบ: ตรงประเภทถ้าแบบใดแบบหนึ่งตรง (รับได้ทั้งรหัสประเภทและหมวด เช่น "townhome") */
export function matchesPropertyType(property: Property, type: string) {
  const types = getPropertyTypes(property);
  return (getTypeGroup(type)?.types ?? [type]).some((id) => types.includes(id));
}

/** ทรัพย์ที่มีช่วงราคา: ตรงเงื่อนไขถ้าช่วงราคาของทรัพย์ทับกับช่วงที่ค้นหา */
export function matchesPropertyPrice(property: Property, range: string) {
  const [min, max] = range.split('-').map(Number);
  const [low, high] = getPropertyPriceRange(property);
  if (min && high < min) return false;
  if (max && low > max) return false;
  return true;
}

/** ห้องนอนขั้นต่ำ: ตรงถ้าแบบใดแบบหนึ่งมีห้องนอนถึง */
export function matchesPropertyBedrooms(property: Property, minBeds: number) {
  return getPropertyVariants(property).some((v) => v.bedrooms != null && v.bedrooms >= minBeds)
    || (property.bedrooms != null && property.bedrooms >= minBeds);
}

/** รหัสทรัพย์แบบไม่สนตัวพิมพ์/ขีด/ช่องว่าง เช่น "sps cd 485" = "SPS-CD-485" */
function normalizePropertyCode(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** คำค้นที่เป็นรหัสทรัพย์ (ขึ้นต้นด้วย SPS) */
export function isPropertyCodeQuery(query: string) {
  return /^SPS[A-Z0-9]*\d/.test(normalizePropertyCode(query));
}

export function matchesPropertyCode(property: SearchableProperty, query: string) {
  const code = normalizePropertyCode(query);
  if (!code) return false;
  return [property.displayId, property.propertyId].some((id) => id && normalizePropertyCode(id).includes(code));
}

export function matchesPropertyText(property: SearchableProperty, query: string) {
  if (isPropertyCodeQuery(query)) return matchesPropertyCode(property, query);
  const words = query.trim().toLocaleLowerCase('th').split(/\s+/).filter(Boolean);
  const text = [property.title, property.project, property.displayId, property.propertyId,
    locationText(property), ...getPropertyTypes(property).flatMap((t) => [t, getPropertyLabel(t)]),
    ...(Array.isArray(property.tags) ? property.tags : [])].filter(Boolean).join(' ').toLocaleLowerCase('th');
  return words.every((word) => text.includes(word));
}

/** ทำเลที่รู้จักเทียบจากช่องจังหวัด/อำเภอ/ตำบลจริง คำอื่นค้นจากข้อความ */
export function matchesPropertyLocation(property: SearchableProperty, location: string) {
  const area = getAreaByName(location);
  if (area) return propertyInArea(property, area);
  return [locationText(property), property.title, property.project].filter(Boolean).join(' ')
    .toLocaleLowerCase('th').includes(location.trim().toLocaleLowerCase('th'));
}

export function propertyCreatedTime(property: Property) {
  const value: unknown = property.createdAt;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Date.parse(value) || 0;
  if (value && typeof value === 'object') {
    if ('toMillis' in value && typeof value.toMillis === 'function') return value.toMillis();
    if ('seconds' in value && typeof value.seconds === 'number') return value.seconds * 1000;
  }
  return 0;
}

export const LISTINGS_PER_PAGE = 24;

const FILTER_KEYS = ['q', 'propertyType', 'location', 'bedrooms', 'listingType', 'propertyCondition', 'subListingType', 'project'] as const;
export type ListingFilterKey = (typeof FILTER_KEYS)[number] | 'priceRange';
export type ListingFilters = Record<ListingFilterKey, string> & { sort: string; page: number };

/** อ่านตัวกรองจาก URL — ใช้ชุดเดียวกันทั้งเซิร์ฟเวอร์และเบราว์เซอร์ ผลลัพธ์จึงตรงกันเสมอ */
export function readListingFilters(params: { get: (name: string) => string | null }): ListingFilters {
  const values = Object.fromEntries(FILTER_KEYS.map((key) => [key, (params.get(key) || '').trim()])) as Record<(typeof FILTER_KEYS)[number], string>;
  const page = Number(params.get('page'));
  return {
    ...values,
    priceRange: readPropertyPriceRange(params),
    sort: params.get('sort') || 'latest',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

type Listing = SearchableProperty & { priceRank?: number };

export function filterListings<T extends Listing>(listings: T[], filters: ListingFilters): T[] {
  // ค้นด้วยรหัสทรัพย์: แสดงทรัพย์ที่ตรงรหัสเสมอ ไม่ติดตัวกรองอื่น (เช่น แท็บ "ซื้อ" จากหน้าแรก)
  const matched = isPropertyCodeQuery(filters.q)
    ? listings.filter((p) => matchesPropertyCode(p, filters.q))
    : listings.filter((p) =>
        matchesPropertyText(p, filters.q)
        && (!filters.propertyType || matchesPropertyType(p, filters.propertyType))
        && (!filters.location || matchesPropertyLocation(p, filters.location))
        && (!filters.priceRange || matchesPropertyPrice(p, filters.priceRange))
        && (!filters.bedrooms || matchesPropertyBedrooms(p, parseInt(filters.bedrooms, 10)))
        && (!filters.listingType || (propertyListingType(p) === 'rent' ? 'rent' : 'sale') === filters.listingType)
        && (!filters.propertyCondition || (p.propertyCondition || p.propertySubStatus) === filters.propertyCondition)
        && (!filters.subListingType || propertySubListingType(p) === filters.subListingType)
        && (!filters.project || p.project === filters.project));

  const rank = (p: T) => p.priceRank ?? (Number(p.price) || 0);
  if (filters.sort === 'price-low') return matched.sort((a, b) => rank(a) - rank(b));
  if (filters.sort === 'price-high') return matched.sort((a, b) => rank(b) - rank(a));
  return matched.sort((a, b) => propertyCreatedTime(b) - propertyCreatedTime(a));
}
