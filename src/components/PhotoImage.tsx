'use client';

import Image, { type ImageLoaderProps } from 'next/image';
import type { ComponentProps } from 'react';
import OptimizedImage from '@/components/OptimizedImage';
import { getOptimizedImageUrl, isCloudinaryUrl } from '@/lib/cloudinary';

/** มือถือ 720 หรือ 1000px ตามความละเอียดจอ จอใหญ่ 1600px (ยิ่งหลายขนาด Cloudinary ยิ่งคิดโควตาแปลงรูปเพิ่ม) */
function loader({ src, width }: ImageLoaderProps) {
  const size = width <= 750 ? 720 : width <= 1080 ? 1000 : 1600;
  return getOptimizedImageUrl(src, { width: size, height: size, crop: 'limit' });
}

/** รูปใหญ่แบบเห็นครบทั้งภาพ เบราว์เซอร์เลือกขนาดตามจอ */
export default function PhotoImage({ src, alt, ...props }: ComponentProps<typeof OptimizedImage> & { src: string }) {
  return isCloudinaryUrl(src)
    ? <Image src={src} alt={alt} loader={loader} {...props} />
    : <OptimizedImage src={src} alt={alt} {...props} />;
}
