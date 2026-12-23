import type { Property } from './firestore';

type Listing = Pick<Property, 'id' | 'title' | 'bedrooms' | 'bathrooms' | 'area'> & { displayId?: string; propertyId?: string };

/** จุดต่างที่ใช้แยกประกาศชื่อซ้ำ เรียงตามที่คนค้นหา ไม่ใช้ชื่อโครงการ เพราะหน้าเว็บไม่ได้แสดงไว้ */
const FACTS: ((listing: Listing) => string)[] = [
  ({ bedrooms }) => (Number(bedrooms) > 0 ? `${bedrooms} ห้องนอน` : ''),
  ({ area }) => (Number(area) > 0 ? `พื้นที่ ${Math.round(Number(area) / 4)} ตร.ว.` : ''),
  ({ bathrooms }) => (Number(bathrooms) > 0 ? `${bathrooms} ห้องน้ำ` : ''),
];

export const listingCode = ({ displayId, propertyId }: Pick<Listing, 'displayId' | 'propertyId'>) => displayId || propertyId || '';

/** ข้อความต่อท้ายชื่อของประกาศที่ชื่อซ้ำกัน { id: '3 ห้องนอน 50 ตร.ว.' } ประกาศที่ชื่อไม่ซ้ำไม่มีในผลลัพธ์ */
export function titleDetails(listings: Listing[]): Record<string, string> {
  const sameTitle = new Map<string, Listing[]>();
  for (const listing of listings) {
    const title = listing.title?.replace(/\s+/g, ' ').trim();
    if (title) sameTitle.set(title, [...(sameTitle.get(title) ?? []), listing]);
  }

  const details: Record<string, string> = {};
  for (const [title, group] of sameTitle) {
    if (group.length < 2) continue;
    for (const listing of group) {
      let others = group.filter(({ id }) => id !== listing.id);
      const parts: string[] = [];
      for (const fact of FACTS) {
        const value = fact(listing);
        // ข้ามข้อมูลที่ทุกหลังเหมือนกัน หรือมีในชื่ออยู่แล้ว
        if (!value || title.includes(value) || others.every((other) => fact(other) === value)) continue;
        parts.push(value);
        others = others.filter((other) => fact(other) === value);
        if (others.length === 0) break;
      }
      if (others.length > 0) parts.push(`รหัส ${listingCode(listing) || listing.id.slice(0, 6)}`);
      const detail = parts.join(' ');
      // ชื่อที่ลงท้ายด้วยเลขซอย คั่นคำไว้ไม่ให้ตัวเลขชนกัน
      details[listing.id] = /\d$/.test(title) && /^\d/.test(detail) ? `ขนาด ${detail}` : detail;
    }
  }
  return details;
}
