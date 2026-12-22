import { sendGAEvent } from '@next/third-parties/google';

/** ส่งเหตุการณ์ไป GA4 (ห้ามส่งชื่อ เบอร์โทร หรือข้อมูลส่วนตัวของลูกค้า) */
export function track(event: string, params: Record<string, string | number | undefined> = {}) {
  if (typeof window === 'undefined') return;
  sendGAEvent('event', event, params);
}
