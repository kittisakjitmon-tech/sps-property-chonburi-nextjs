import { SITE_URL } from './site';

/**
 * แปลงรูปทรัพย์เป็น JPG ผ่าน Cloudinary พร้อม transform ที่กำหนด
 * ใช้กับรูปที่ส่งให้ระบบภายนอก (og:image, LINE Flex) ซึ่งไม่รองรับ WebP
 * - รูปบน Cloudinary: แทน transform เดิมด้วยชุดใหม่
 * - รูปที่อื่น (เช่น Firebase Storage): ใช้ Cloudinary fetch
 */
export function cloudinaryJpg(url: string, transform: string): string {
  const absolute = url.startsWith('http') ? url : new URL(url, SITE_URL).toString();
  const match = absolute.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
  if (match) return `${match[1]}${transform}/${match[2].replace(/^[^/]*[a-z]_[^/]*\//, '')}`;
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloudName) return absolute;
  return `https://res.cloudinary.com/${cloudName}/image/fetch/${transform}/${encodeURIComponent(absolute)}`;
}
