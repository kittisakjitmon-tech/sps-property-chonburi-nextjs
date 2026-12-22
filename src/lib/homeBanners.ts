import { unstable_cache } from 'next/cache';
import { getHeroSlidesOnce } from '@/lib/firestore';
import { getOptimizedImageUrl, isValidImageUrl } from '@/lib/cloudinary';

type SlideImage = { imageUrl?: string; image?: string; url?: string };

function slideImageUrl(slide: SlideImage) {
  const raw = slide.imageUrl || slide.image || slide.url || '';
  if (raw && isValidImageUrl(raw)) return getOptimizedImageUrl(raw, { width: 1920 }) || raw;
  return raw;
}

// เก็บรายการแบนเนอร์ไว้ 5 นาที หน้าแรกจึงส่งแบนเนอร์ได้ทันทีโดยไม่รอ Firestore
const loadBanners = unstable_cache(
  async () => {
    const slides = await getHeroSlidesOnce();
    const urls = slides.map((slide) => slideImageUrl(slide as SlideImage)).filter(Boolean);
    // getHeroSlidesOnce คืน [] เมื่ออ่านไม่สำเร็จ จึงไม่เก็บผลว่างลงแคช
    if (urls.length === 0) throw new Error('hero_slides is empty or unavailable');
    return urls;
  },
  ['home-banners'],
  { revalidate: 300, tags: ['hero_slides'] },
);

/** URL รูปแบนเนอร์หน้าแรกตามลำดับที่แอดมินตั้งไว้ ([] = ยังไม่มีแบนเนอร์) */
export async function getHomeBanners(): Promise<string[]> {
  try {
    return await loadBanners();
  } catch {
    return [];
  }
}
