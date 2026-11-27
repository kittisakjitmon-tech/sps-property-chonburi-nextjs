/**
 * ทรัพย์หนึ่งรายการอาจมีหลายทำเล (locations) และหลายแบบบ้าน (variants)
 * หลังบ้านเก็บช่องหลัก (price, type, location) เป็นทำเล/แบบแรก และสรุปช่วงราคาไว้แล้ว
 * ฟังก์ชันในไฟล์นี้คืนรายการทำเล/แบบเสมอ แม้ทรัพย์เก่าจะมีเพียงชุดเดียว
 */
import type { Property } from './firestore';

export interface PropertyLocationItem {
  label?: string;
  locationDisplay?: string;
  province?: string;
  district?: string;
  subDistrict?: string;
  mapUrl?: string;
  lat?: number | null;
  lng?: number | null;
}

export interface PropertyVariantItem {
  label?: string;
  type?: string;
  price?: number | null;
  priceMax?: number | null;
  bankPrice?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  landAreaSqw?: number | null;
  usableAreaSqm?: number | null;
}

type GroupedProperty = Pick<Property, 'location' | 'lat' | 'lng' | 'mapUrl' | 'price' | 'type' | 'propertyType' | 'bedrooms' | 'bathrooms' | 'area' | 'district' | 'province'> & {
  locations?: PropertyLocationItem[] | null;
  variants?: PropertyVariantItem[] | null;
  types?: string[] | null;
  priceMax?: number | null;
  locationDisplay?: string;
  usableAreaSqm?: number | null;
};

export function getPropertyLocations(property: GroupedProperty): PropertyLocationItem[] {
  if (Array.isArray(property.locations) && property.locations.length) return property.locations;
  const loc = typeof property.location === 'object' && property.location ? property.location : {};
  return [{
    locationDisplay: property.locationDisplay || (typeof property.location === 'string' ? property.location : ''),
    province: loc.province || property.province,
    district: loc.district || property.district,
    subDistrict: loc.subDistrict,
    mapUrl: property.mapUrl,
    lat: property.lat ?? null,
    lng: property.lng ?? null,
  }];
}

export function getPropertyVariants(property: GroupedProperty): PropertyVariantItem[] {
  if (Array.isArray(property.variants) && property.variants.length) return property.variants;
  return [{
    type: property.type || property.propertyType,
    price: property.price ?? null,
    priceMax: property.priceMax ?? null,
    bedrooms: property.bedrooms ?? null,
    bathrooms: property.bathrooms ?? null,
    landAreaSqw: property.area ? Number(property.area) / 4 : null,
    usableAreaSqm: property.usableAreaSqm ?? null,
  }];
}

/** ประเภททรัพย์ทั้งหมดของประกาศ (ใช้กรองตามประเภท) */
export function getPropertyTypes(property: GroupedProperty): string[] {
  const list = [property.type, property.propertyType, ...(property.types || []), ...getPropertyVariants(property).map((v) => v.type)];
  return [...new Set(list.filter((t): t is string => Boolean(t)))];
}

/** ช่วงราคาของทุกแบบ: [ต่ำสุด, สูงสุด] */
export function getPropertyPriceRange(property: GroupedProperty): [number, number] {
  const low = Number(property.price) || 0;
  const high = Number(property.priceMax) > low ? Number(property.priceMax) : low;
  return [low, high];
}

/** ข้อความสั้นสำหรับป้ายการ์ด เช่น "2 ทำเล · 3 แบบ" (ว่างเมื่อมีชุดเดียว) */
export function propertyGroupBadge(property: GroupedProperty): string {
  const locations = Array.isArray(property.locations) ? property.locations.length : 0;
  const variants = Array.isArray(property.variants) ? property.variants.length : 0;
  return [locations > 1 ? `${locations} ทำเล` : '', variants > 1 ? `${variants} แบบ` : ''].filter(Boolean).join(' · ');
}

/** ข้อความของทุกทำเลรวมกัน สำหรับค้นหาด้วยชื่อพื้นที่ */
export function propertyLocationsText(property: GroupedProperty): string {
  if (!Array.isArray(property.locations)) return '';
  return property.locations.flatMap((l) => [l.label, l.locationDisplay, l.subDistrict, l.district, l.province]).filter(Boolean).join(' ');
}
