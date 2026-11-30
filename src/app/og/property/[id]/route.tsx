import { ImageResponse } from 'next/og';
import { getLocationString, getPropertyById } from '@/lib/firestore';
import { extractIdFromSlug } from '@/lib/propertySlug';
import { getPropertyLabel } from '@/constants/propertyTypes';
import { formatMaskedPriceShort } from '@/lib/priceFormat';
import { SITE_URL } from '@/lib/site';
import { loadOgFont, ogTextImage, type OgFont, type OgTextImage } from '@/lib/ogText';

/**
 * รูปการ์ดพรีวิว (og:image) ของทรัพย์ 1200×630 สำหรับ LINE / Facebook
 * ซ้าย: รูปบ้าน, ขวา: ป้ายขาย/เช่า ชื่อ ราคา ห้อง ทำเล รหัส + แบรนด์ SPS
 * ข้อความทั้งหมดวาดผ่าน ogTextImage (fontkit) เพื่อให้สระ/วรรณยุกต์ไทยซ้อนกันถูกต้อง
 */

const WIDTH = 1200;
const HEIGHT = 630;
const PHOTO_WIDTH = 640;
const PANEL_PADDING = 44;
const TEXT_WIDTH = WIDTH - PHOTO_WIDTH - 8 - PANEL_PADDING * 2;
const NAVY = '#172e69';
const YELLOW = '#facc15';
const MUTED = '#cbd5e1';
const FONT_FAMILY = 'Noto Sans Thai';

/** Google Fonts ส่งไฟล์ ttf เมื่อไม่ได้ขอด้วย User-Agent เบราว์เซอร์ — แคชไว้ในหน่วยความจำ */
const fontCache = new Map<number, Promise<OgFont>>();

function loadFont(weight: 400 | 700): Promise<OgFont> {
  let font = fontCache.get(weight);
  if (!font) {
    font = (async () => {
      const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${FONT_FAMILY.replace(/ /g, '+')}:wght@${weight}`)).text();
      const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
      if (!src) throw new Error('font url not found');
      return loadOgFont(await (await fetch(src)).arrayBuffer());
    })();
    font.catch(() => fontCache.delete(weight));
    fontCache.set(weight, font);
  }
  return font;
}

/**
 * รูปผ่าน Cloudinary เป็น JPG (Satori ไม่รองรับ WebP)
 * - fit: ย่อให้เห็นทั้งภาพ (รวมโปสเตอร์ A4) ไม่ครอป
 * - backdrop: รูปเดียวกันแบบเต็มช่อง + เบลอ ใช้เติมขอบข้างหลังรูป fit
 * รูปที่อยู่ที่อื่น (เช่น Firebase Storage) ใช้ Cloudinary fetch แปลงแบบเดียวกัน
 */
function photoUrl(url: string, variant: 'fit' | 'backdrop') {
  const transform = variant === 'fit'
    ? `w_${PHOTO_WIDTH},h_${HEIGHT},c_fit,f_jpg,q_80`
    : `w_${PHOTO_WIDTH},h_${HEIGHT},c_fill/e_blur:2000/f_jpg,q_60`;
  const match = url.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
  if (match) return `${match[1]}${transform}/${match[2].replace(/^[^/]*[a-z]_[^/]*\//, '')}`;
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloudName) return absolute(url);
  return `https://res.cloudinary.com/${cloudName}/image/fetch/${transform}/${encodeURIComponent(absolute(url))}`;
}

function absolute(url: string) {
  return url.startsWith('http') ? url : new URL(url, SITE_URL).toString();
}

function Text({ image, style }: { image: OgTextImage; style?: React.CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={image.src} width={image.width} height={image.height} style={style} alt="" />;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = await getPropertyById(extractIdFromSlug(id) || id).catch(() => null);
  if (!property) return new Response('Not found', { status: 404 });

  const extra = property as typeof property & { displayId?: string; propertyId?: string; locationDisplay?: string };
  const isRental = property.isRental || property.listingType === 'rent';
  const typeLabel = getPropertyLabel(property.type || property.propertyType || '') || 'อสังหาริมทรัพย์';
  const title = property.title || typeLabel;
  const price = Number(property.price) > 0 ? formatMaskedPriceShort(property.price, isRental) : 'สอบถามราคา';
  const location = extra.locationDisplay || getLocationString(property.location) || property.province || 'ชลบุรี';
  const facts = [
    property.bedrooms != null && `${property.bedrooms} ห้องนอน`,
    property.bathrooms != null && `${property.bathrooms} ห้องน้ำ`,
    property.area > 0 && `${Math.round(property.area / 4)} ตร.ว.`,
  ].filter(Boolean).join('  •  ');
  const code = extra.displayId || extra.propertyId || '';
  const photo = property.coverImageUrl || property.images?.[0];

  const [regular, bold] = await Promise.all([loadFont(400), loadFont(700)]);
  const text = {
    badge: ogTextImage(bold, isRental ? 'ให้เช่า' : 'ขาย', { size: 26, color: NAVY, maxWidth: 200, lineHeight: 1.5 }),
    type: ogTextImage(regular, typeLabel, { size: 24, color: 'white', maxWidth: TEXT_WIDTH - 160, lineHeight: 1.5 }),
    title: ogTextImage(bold, title, { size: 42, color: 'white', maxWidth: TEXT_WIDTH, maxLines: 3, lineHeight: 1.35 }),
    price: ogTextImage(bold, price, { size: 56, color: YELLOW, maxWidth: TEXT_WIDTH, lineHeight: 1.3 }),
    facts: facts ? ogTextImage(regular, facts, { size: 28, color: '#e2e8f0', maxWidth: TEXT_WIDTH }) : null,
    location: ogTextImage(regular, location, { size: 24, color: MUTED, maxWidth: TEXT_WIDTH }),
    brand: ogTextImage(bold, 'SPS Property Solution', { size: 26, color: 'white', maxWidth: TEXT_WIDTH }),
    site: ogTextImage(regular, 'spspropertysolution.com', { size: 20, color: MUTED, maxWidth: TEXT_WIDTH }),
    code: code ? ogTextImage(regular, code, { size: 20, color: MUTED, maxWidth: 220 }) : null,
  };

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', backgroundColor: NAVY }}>
        {photo ? (
          <div style={{ width: PHOTO_WIDTH, height: HEIGHT, display: 'flex', position: 'relative', alignItems: 'center', justifyContent: 'center', backgroundColor: '#0f172a' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoUrl(photo, 'backdrop')} width={PHOTO_WIDTH} height={HEIGHT} style={{ position: 'absolute', top: 0, left: 0, objectFit: 'cover', opacity: 0.7 }} alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoUrl(photo, 'fit')} width={PHOTO_WIDTH} height={HEIGHT} style={{ objectFit: 'contain' }} alt="" />
          </div>
        ) : (
          <div style={{ width: PHOTO_WIDTH, height: HEIGHT, display: 'flex', backgroundColor: '#e2e8f0' }} />
        )}
        <div style={{ width: 8, height: HEIGHT, backgroundColor: YELLOW, display: 'flex' }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: `${PANEL_PADDING}px ${PANEL_PADDING}px 36px` }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', backgroundColor: YELLOW, padding: '0 20px', borderRadius: 999 }}>
              <Text image={text.badge} />
            </div>
            <div style={{ display: 'flex', marginLeft: 12, border: '2px solid rgba(255,255,255,0.5)', padding: '0 18px', borderRadius: 999 }}>
              <Text image={text.type} />
            </div>
          </div>
          <Text image={text.title} style={{ marginTop: 22 }} />
          <Text image={text.price} style={{ marginTop: 12 }} />
          {text.facts && <Text image={text.facts} style={{ marginTop: 4 }} />}
          <Text image={text.location} style={{ marginTop: 4 }} />
          <div style={{ flex: 1, display: 'flex' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.25)', paddingTop: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <Text image={text.brand} />
              <Text image={text.site} />
            </div>
            {text.code && <Text image={text.code} />}
          </div>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' },
    },
  );
}
