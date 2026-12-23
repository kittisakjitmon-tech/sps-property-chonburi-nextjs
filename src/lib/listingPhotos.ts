import { createHash } from 'node:crypto';
import { cropCloudinaryUrl, cropPosterTop, getCloudinaryImageUrl, isCloudinaryUrl } from './cloudinary';
import { checkPhoto, type PhotoCheck } from './photoAnalysis';
import seed from '../data/listing-photos.json';

type Source = { id: string; coverImageUrl?: string | null; images?: string[] | null };
/** k = ลายเซ็นของชุดรูป, p = [ลำดับรูป, กว้างที่เก็บ, สูงที่เก็บ], top = หน้าปกเป็นใบปลิวแนวตั้ง การ์ดใช้ส่วนบนตามสัดส่วนนี้ ซึ่งมีหัวข้อและรูปบ้าน */
type Picked = { k: string; p: [number, number, number][]; top?: number };

const LOOK_AT = 5;
const KEEP = 4;
const remembered = new Map<string, Picked>(Object.entries(seed as unknown as Record<string, Picked>));

const allPhotos = ({ coverImageUrl, images }: Source) =>
  [...new Set([coverImageUrl, ...(images ?? [])].filter((url): url is string => Boolean(url)))];

export const candidates = (source: Source) => allPhotos(source).slice(0, LOOK_AT);

const signature = (urls: string[]) => createHash('sha1').update(urls.join('\n')).digest('base64url').slice(0, 10);

async function check(url: string): Promise<PhotoCheck | null> {
  if (!isCloudinaryUrl(url)) return null;
  const small = getCloudinaryImageUrl(url, { width: 400, height: 400, crop: 'limit', format: 'webp' });
  const response = await fetch(small, { cache: 'no-store', signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error(`photo ${response.status}`);
  return checkPhoto(Buffer.from(await response.arrayBuffer()));
}

/**
 * รูปที่ติดดาวเป็นภาพหน้าปกในหลังบ้านมาก่อนเสมอ แม้เป็นใบปลิว ห้ามระบบเลือกรูปอื่นแทน
 * รูปถัดไปบนการ์ดใช้รูปบ้านจริง ข้ามใบปลิวใบอื่น ลำดับที่เจ้าของประกาศเรียงไว้คงเดิม
 */
export async function pickPhotos(source: Source): Promise<Picked> {
  const urls = candidates(source);
  const checks = await Promise.all(urls.map(check));
  const order = urls.map((_, index) => index)
    .filter((index) => index === 0 || !checks[index]?.flyer)
    .slice(0, KEEP);
  return {
    k: signature(urls),
    p: order.map((index) => [index, checks[index]?.keep.w ?? 1, checks[index]?.keep.h ?? 1]),
    ...(checks[0]?.flyer && checks[0].ratio < 0.9 ? { top: Number((checks[0].ratio * 0.75).toFixed(2)) } : {}),
  };
}

function toUrls(source: Source, picked: Picked | undefined, forCard: boolean) {
  const urls = candidates(source);
  if (!picked || picked.k !== signature(urls)) return urls.slice(0, 1);
  return picked.p.map(([index, w, h]) => {
    const url = cropCloudinaryUrl(urls[index], w, h);
    return forCard && index === 0 && picked.top ? cropPosterTop(url, picked.top) : url;
  });
}

/**
 * รูปบนการ์ดของแต่ละประกาศ (รูปแรกคือรูปหลัก)
 * ประกาศเดิมอ่านจากไฟล์ที่เตรียมไว้ ประกาศใหม่ตรวจรูปครั้งแรกที่พบ ถ้าตรวจไม่ทันใช้หน้าปกเดิมไปก่อน
 */
export async function listingPhotos(sources: Source[], forCard = true): Promise<Map<string, string[]>> {
  const unknown = sources.filter((source) => remembered.get(source.id)?.k !== signature(candidates(source))).slice(0, 12);
  await Promise.all(unknown.map(async (source) => {
    try {
      remembered.set(source.id, await pickPhotos(source));
    } catch (error) {
      console.error('Unable to check listing photos:', source.id, error instanceof Error ? error.message : error);
    }
  }));
  return new Map(sources.map((source) => [source.id, toUrls(source, remembered.get(source.id), forCard)]));
}

/** ทุกรูปของประกาศสำหรับหน้ารายละเอียด: ภาพหน้าปก (เต็มใบ) รูปบ้านจริง แล้วตามด้วยรูปที่เหลือ */
export async function galleryPhotos(source: Source): Promise<string[]> {
  const photos = (await listingPhotos([source], false)).get(source.id) ?? [];
  const picked = remembered.get(source.id);
  const used = new Set(picked?.k === signature(candidates(source)) ? picked.p.map(([index]) => index) : [0]);
  return [...photos, ...allPhotos(source).filter((_, index) => !used.has(index))];
}
