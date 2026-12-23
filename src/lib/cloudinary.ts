/**
 * Cloudinary CDN helpers — สร้าง URL สำหรับแสดงรูปด้วย resize/format ฝั่ง CDN
 * ใช้กับรูปที่อัปโหลดผ่าน Cloudinary (res.cloudinary.com)
 * 
 * SSR-safe: All functions work on both server and client
 */

interface CloudinaryParsedPath {
  transform: string;
  publicId: string;
  /** ส่วนที่ตัดขอบเบลอไว้แล้ว ต้องทำก่อนย่อรูป */
  crop: string;
}

interface CloudinaryOptions {
  width?: number;
  height?: number;
  crop?: 'fill' | 'fit' | 'limit' | 'scale' | 'thumb';
  quality?: 'auto' | 'auto:eco' | number;
  format?: 'auto' | 'webp' | 'avif';
}

// Get cloud name from environment variables
function getCloudName(): string {
  return process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '';
}

function getCdnBase(): string {
  const name = getCloudName();
  return name ? `https://res.cloudinary.com/${name}/image/upload` : '';
}

function getFetchBase(): string {
  const name = getCloudName();
  return name ? `https://res.cloudinary.com/${name}/image/fetch/` : '';
}

/**
 * ตรวจว่าเป็น URL ของ Cloudinary หรือไม่
 */
export function isCloudinaryUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  return url.includes('res.cloudinary.com') && url.includes('/image/upload');
}

/**
 * ตรวจว่าเป็น URL ของ Firebase Storage หรือไม่
 */
export function isFirebaseStorageUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  return url.includes('firebasestorage.googleapis.com') || 
         url.includes('firebasestorage.app') ||
         url.includes('appspot.com');
}

/**
 * ตรวจว่าเป็น URL รูปที่ใช้ได้ (ไม่พัง/ไม่มีช่องว่าง)
 */
export function isValidImageUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.length < 20 || trimmed.includes(' ')) return false;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    const isFirebaseStorage = trimmed.includes('firebasestorage.googleapis.com');
    const validFirebaseBucket = trimmed.includes('appspot.com') || trimmed.includes('firebasestorage.app');
    if (isFirebaseStorage && !validFirebaseBucket) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * แยก path หลัง /image/upload/ เป็น [transforms, publicId]
 */
function parseCloudinaryPath(fullUrl: string): CloudinaryParsedPath | null {
  if (!isCloudinaryUrl(fullUrl)) return null;
  try {
    const u = new URL(fullUrl);
    const match = u.pathname.match(/\/image\/upload\/(.+)/);
    if (!match) return null;
    const afterUpload = match[1];
    const parts = afterUpload.split('/');
    let crop = '';
    while (parts[0].startsWith('c_crop,')) crop += `${parts.shift()}/`;
    if (parts.length >= 2) {
      const publicId = parts.slice(1).join('/');
      return { transform: parts[0], publicId, crop };
    }
    return { transform: '', publicId: parts.join('/'), crop };
  } catch {
    return null;
  }
}

/**
 * สร้าง Cloudinary URL สำหรับแสดงรูป พร้อม resize/format ฝ่าน CDN
 */
export function getCloudinaryImageUrl(url: string, options: CloudinaryOptions = {}): string {
  if (!url || typeof url !== 'string') return url;
  if (!isCloudinaryUrl(url)) return url;

  const CDN_BASE = getCdnBase();
  if (!CDN_BASE) return url;

  const parsed = parseCloudinaryPath(url);
  if (!parsed) return url;

  const { width, height, crop = 'fill', quality = 'auto', format = 'auto' } = options;
  const transforms: string[] = [];
  if (width) transforms.push(`w_${width}`);
  if (height) transforms.push(`h_${height}`);
  if ((width || height) && crop) transforms.push(`c_${crop}`);
  transforms.push(`q_${quality}`);
  transforms.push(`f_${format}`);

  const transformStr = transforms.join(',');
  const newPath = parsed.crop + (transformStr ? `${transformStr}/${parsed.publicId}` : `${parsed.transform}/${parsed.publicId}`);

  return `${CDN_BASE}/${newPath}`;
}

/** เก็บเฉพาะส่วนกลางของรูป (w, h เป็นสัดส่วน 0–1) ใช้ตัดแถบเบลอที่เติมรอบรูป */
export function cropCloudinaryUrl(url: string, w: number, h: number): string {
  if (!isCloudinaryUrl(url) || (w >= 1 && h >= 1)) return url;
  const share = (value: number) => (value >= 1 ? '1.0' : String(value));
  return url.replace('/image/upload/', `/image/upload/c_crop,g_center,w_${share(w)},h_${share(h)}/`);
}

const POSTER_TOP = /c_crop,g_north,w_1\.0,h_[\d.]+\//;

/** เก็บเฉพาะส่วนบนของใบปลิว ใช้กับการ์ดแนวนอน (ทำต่อจากการตัดขอบเบลอ) */
export function cropPosterTop(url: string, share: number): string {
  if (!isCloudinaryUrl(url)) return url;
  return url.replace(/(\/image\/upload\/(?:c_crop,[^/]+\/)*)/, `$1c_crop,g_north,w_1.0,h_${share}/`);
}

export const isPosterTop = (url: string) => POSTER_TOP.test(url);

/** ใบปลิวเต็มใบสำหรับช่องแนวตั้ง ไม่ใช้ส่วนที่ตัดไว้ให้การ์ดแนวนอน */
export const wholePoster = (url: string) => url.replace(POSTER_TOP, '');

/**
 * รูปที่เก็บใน Cloudinary จะได้ resize + WebP
 * รูปที่เก็บใน Firebase Storage จะใช้ URL เดิม
 * รูปที่เก็บที่อื่น จะถูกดึงผ่าน Cloudinary fetch → WebP + resize
 */
export function getOptimizedImageUrl(url: string, options: CloudinaryOptions = {}): string {
  if (!url || typeof url !== 'string') return url;
  
  // Cloudinary: ใช้ transformations
  if (isCloudinaryUrl(url)) {
    return getCloudinaryImageUrl(url, { ...options, format: 'webp', quality: options.quality ?? 'auto' });
  }

  // Firebase Storage: คืน URL เดิม
  if (isFirebaseStorageUrl(url)) {
    return url;
  }

  // URL อื่นๆ: พยายามใช้ Cloudinary fetch
  const FETCH_BASE = getFetchBase();
  if (!FETCH_BASE) return url;

  const { width, height, crop = 'fill', quality = 'auto' } = options;
  const parts: string[] = ['f_webp', `q_${quality}`];
  if (width) parts.push(`w_${width}`);
  if (height) parts.push(`h_${height}`);
  if ((width || height) && crop) parts.push(`c_${crop}`);
  const transformStr = parts.join(',');
  return `${FETCH_BASE}${transformStr}/${encodeURIComponent(url)}`;
}

/**
 * URL รูป thumbnail สำหรับ card/list — WebP, ขนาดพอดีช่อง 4:3
 */
export function getCloudinaryThumbUrl(url: string): string {
  return getOptimizedImageUrl(url, { width: 560, height: 420, crop: 'fill' });
}

/**
 * URL รูปขนาดกลาง สำหรับ slider/detail — WebP
 */
export function getCloudinaryMediumUrl(url: string): string {
  return getOptimizedImageUrl(url, { width: 800, height: 450, crop: 'fill' });
}

/**
 * URL รูปขนาดใหญ่ สำหรับหน้า detail gallery — WebP
 * ใช้ c_limit (ย่อเฉพาะเมื่อใหญ่เกิน ไม่ crop) เพื่อให้รูปแนวตั้ง เช่น โปสเตอร์ A4 แสดงครบทั้งภาพ
 */
export function getCloudinaryLargeUrl(url: string): string {
  return getOptimizedImageUrl(url, { width: 1600, height: 1600, crop: 'limit' });
}
