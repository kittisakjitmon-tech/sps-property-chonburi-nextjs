import type { Property } from './firestore';
import { getLocationString } from './firestore';
import { getPropertyLabel } from '@/constants/propertyTypes';
import { CONTACT, PRIMARY_CHAT_LABEL, PRIMARY_CHAT_URL } from '@/constants/contact';
import { formatMaskedPriceShort } from './priceFormat';
import { cloudinaryJpg } from './cloudinaryJpg';
import { absoluteUrl } from './site';

/**
 * การ์ด LINE Flex Message ของทรัพย์ — ใช้กับปุ่ม "แชร์ไป LINE" (LIFF shareTargetPicker)
 * โครงสร้างตาม https://developers.line.biz/en/reference/messaging-api/#flex-message
 */

const NAVY = '#172e69';
const YELLOW = '#facc15';

type FlexProperty = Property & { displayId?: string; propertyId?: string; locationDisplay?: string };

export function buildPropertyFlexMessage(property: FlexProperty) {
  const isRental = property.isRental || property.listingType === 'rent';
  const typeLabel = getPropertyLabel(property.type || property.propertyType || '') || 'อสังหาริมทรัพย์';
  const title = property.title || typeLabel;
  const price = Number(property.price) > 0 ? formatMaskedPriceShort(property.price, isRental) : 'สอบถามราคา';
  const location = property.locationDisplay || getLocationString(property.location) || property.province || 'ชลบุรี';
  const facts = [
    property.bedrooms != null && `${property.bedrooms} ห้องนอน`,
    property.bathrooms != null && `${property.bathrooms} ห้องน้ำ`,
    property.area > 0 && `${Math.round(property.area / 4)} ตร.ว.`,
  ].filter(Boolean).join(' • ');
  const code = property.displayId || property.propertyId || '';
  const detailUrl = absoluteUrl(`/properties/${property.id}`);
  const photo = property.coverImageUrl || property.images?.[0];
  const chatUrl = PRIMARY_CHAT_URL || detailUrl;

  const text = (value: string, extra: Record<string, unknown> = {}) => ({ type: 'text', text: value, wrap: true, ...extra });

  const bubble = {
    type: 'bubble',
    size: 'mega',
    // รูปทั้งภาพ (fit) เพื่อไม่ให้โปสเตอร์ A4 โดนตัด, พื้นหลังเข้มเติมขอบ
    ...(photo && {
      hero: {
        type: 'image',
        url: cloudinaryJpg(photo, 'w_1040,h_1040,c_limit,f_jpg,q_80'),
        size: 'full',
        aspectRatio: '4:3',
        aspectMode: 'fit',
        backgroundColor: '#0f172a',
        action: { type: 'uri', uri: detailUrl },
      },
    }),
    body: {
      type: 'box',
      layout: 'vertical',
      spacing: 'sm',
      contents: [
        {
          type: 'box',
          layout: 'horizontal',
          spacing: 'sm',
          contents: [
            {
              type: 'box', layout: 'vertical', flex: 0, backgroundColor: YELLOW, cornerRadius: '12px', paddingStart: '10px', paddingEnd: '10px', paddingTop: '2px', paddingBottom: '2px',
              contents: [text(isRental ? 'ให้เช่า' : 'ขาย', { size: 'xs', weight: 'bold', color: NAVY })],
            },
            text(typeLabel, { size: 'xs', color: '#64748b', gravity: 'center', wrap: false }),
          ],
        },
        text(title, { weight: 'bold', size: 'lg', color: NAVY, maxLines: 3 }),
        text(price, { weight: 'bold', size: 'xl', color: '#b45309' }),
        ...(facts ? [text(facts, { size: 'sm', color: '#334155' })] : []),
        text(`📍 ${location}`, { size: 'sm', color: '#64748b' }),
        ...(code ? [text(`รหัส ${code}`, { size: 'xxs', color: '#94a3b8' })] : []),
      ],
    },
    footer: {
      type: 'box',
      layout: 'vertical',
      spacing: 'sm',
      contents: [
        { type: 'button', style: 'primary', color: NAVY, height: 'sm', action: { type: 'uri', label: 'ดูรายละเอียด', uri: detailUrl } },
        {
          type: 'button', style: 'secondary', height: 'sm',
          action: { type: 'uri', label: PRIMARY_CHAT_URL ? `ทัก ${PRIMARY_CHAT_LABEL} นัดชมบ้าน` : 'นัดชมบ้าน', uri: chatUrl },
        },
        ...(CONTACT.phone ? [{ type: 'button', style: 'link', height: 'sm', action: { type: 'uri', label: `โทร ${CONTACT.phone}`, uri: `tel:${CONTACT.phone.replace(/[^\d+]/g, '')}` } }] : []),
      ],
    },
  };

  return {
    type: 'flex',
    // ข้อความที่เห็นในรายการแชท/การแจ้งเตือน (สูงสุด 400 ตัวอักษร)
    altText: `${title} ${price}`.slice(0, 400),
    contents: bubble,
  };
}
