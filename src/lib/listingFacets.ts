import type { PropertyCardPayload } from './propertyCardPayload';
import { getPropertyPriceRange, getPropertyTypes } from './propertyGroups';
import { getTypeGroup } from '../constants/propertyTypes';
import { propertyListingType, propertySubListingType } from './propertySearch';

/** s = ขาย, r = เช่า, i = ผ่อนตรง (ระบบเก็บผ่อนตรงเป็นเช่าชนิดหนึ่ง) */
type Kind = 's' | 'r' | 'i';
/** [ชนิดประกาศ, ประเภททรัพย์, ราคาต่ำสุด, ราคาสูงสุด] ราคาเป็นค่ากลางของช่วงที่ปิดตัวเลขแล้ว */
export type Facet = [Kind, string[], number, number];
export type SearchTab = 'buy' | 'rent' | 'installment';

/** ข้อมูลย่อพอสำหรับนับจำนวนในหน้าแรก ไม่ต้องส่งการ์ดทั้งหมดไปเบราว์เซอร์ */
export function toFacets(cards: PropertyCardPayload[]): Facet[] {
  return cards.map((card) => {
    const kind: Kind = propertyListingType(card) !== 'rent' ? 's' : propertySubListingType(card) === 'installment_only' ? 'i' : 'r';
    const [low, high] = getPropertyPriceRange(card);
    return [kind, getPropertyTypes(card), low, high];
  });
}

/** นับด้วยเงื่อนไขเดียวกับหน้ารวมทรัพย์ (matchesPropertyType, matchesPropertyPrice) */
export function countFacets(facets: Facet[], { tab, type, min, max }: { tab: SearchTab; type?: string; min?: number; max?: number }) {
  const types = type ? getTypeGroup(type)?.types ?? [type] : null;
  return facets.filter(([kind, own, low, high]) => {
    if (tab === 'buy' ? kind !== 's' : tab === 'rent' ? kind === 's' : kind !== 'i') return false;
    if (types && !types.some((id) => own.includes(id))) return false;
    if (min && high < min) return false;
    return !(max && low > max);
  }).length;
}
