import { getPropertyById } from '@/lib/firestore';
import { extractIdFromSlug } from '@/lib/propertySlug';
import { buildPropertyFlexMessage } from '@/lib/propertyFlex';

/** การ์ด LINE Flex ของทรัพย์ (JSON) สำหรับหน้า /liff/share */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = await getPropertyById(extractIdFromSlug(id) || id).catch(() => null);
  if (!property) return Response.json({ error: 'ไม่พบทรัพย์นี้' }, { status: 404 });
  return Response.json(buildPropertyFlexMessage(property), {
    headers: { 'Cache-Control': 'public, max-age=300, s-maxage=3600' },
  });
}
