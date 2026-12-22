import { getListingCards } from '@/lib/listingData';

/** การ์ดทรัพย์ทั้งหมดสำหรับกรองและดูแผนที่ในหน้ารวมทรัพย์ (หน้าเว็บโหลดหลังแสดงผลแล้ว) */
export async function GET() {
  try {
    return Response.json(await getListingCards(), {
      headers: { 'Cache-Control': 'public, max-age=30, s-maxage=60, stale-while-revalidate=600' },
    });
  } catch (error) {
    console.error('Error loading listings:', error);
    return Response.json({ error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
