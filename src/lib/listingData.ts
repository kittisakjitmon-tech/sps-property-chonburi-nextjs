import { unstable_cache } from 'next/cache';
import { getPropertiesOnce } from '@/lib/firestore';
import { listingPhotos } from '@/lib/listingPhotos';
import { titleDetails } from '@/lib/listingTitle';
import { toListingCards, type PropertyCardPayload } from '@/lib/propertyCardPayload';

const MAX_AGE_MS = 5 * 60 * 1000;

async function readCards() {
  const properties = await getPropertiesOnce(true, true);
  // ไม่เก็บผลว่างลงแคช เพื่อให้หน้าเว็บใช้ชุดล่าสุดที่อ่านสำเร็จต่อไป
  if (properties.length === 0) throw new Error('No properties returned');
  const photos = await listingPhotos(properties);
  return { cards: toListingCards(properties, photos), titles: titleDetails(properties), readAt: Date.now() };
}

const cachedCards = unstable_cache(readCards, ['listing-cards-v4'], { revalidate: 60, tags: ['properties'] });
let fresh: ReturnType<typeof readCards> | null = null;

/**
 * การ์ดทรัพย์ทั้งหมด (ใช้ฝั่งเซิร์ฟเวอร์เท่านั้น) — ใช้ร่วมกันทุกหน้า ไม่ต้องอ่าน Firestore ทั้งชุดทุกครั้ง
 * แคชรีเฟรชเบื้องหลังทุก 60 วินาทีเมื่อมีคนเข้า และถ้าเก่ากว่า 5 นาทีจะรออ่านใหม่ก่อนแสดง ทรัพย์ใหม่จึงไม่ค้าง
 */
export async function getListingCards(): Promise<PropertyCardPayload[]> {
  const cached = await cachedCards();
  if (Date.now() - cached.readAt < MAX_AGE_MS) return cached.cards;
  try {
    fresh ??= readCards().finally(() => { fresh = null; });
    return (await fresh).cards;
  } catch {
    return cached.cards;
  }
}

/** ชื่อประกาศสำหรับ Google และตอนแชร์ ประกาศที่ชื่อซ้ำกันต่อท้ายด้วยจุดต่าง เช่น จำนวนห้องนอน */
export async function getListingTitle(id: string, title: string): Promise<string> {
  const detail = await cachedCards().then(({ titles }) => titles[id], () => undefined);
  return detail ? `${title} ${detail}` : title;
}
