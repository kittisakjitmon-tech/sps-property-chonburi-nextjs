import type { ComponentProps } from 'react';
import OptimizedImage from '@/components/OptimizedImage';
import { getOptimizedImageUrl, isFirebaseStorageUrl } from '@/lib/cloudinary';

/** รูปบนการ์ดใช้คุณภาพ eco ไฟล์เล็กลงโดยตาแทบไม่เห็นต่าง · ช่องรูปแต่ละแบบมีสองขนาดพอ (ยิ่งหลายขนาด Cloudinary ยิ่งคิดโควตาแปลงรูปเพิ่ม) */
const SHAPES = {
  /** การ์ด 4:3 */
  card: { crop: 'fill', sizes: [[384, 288], [640, 480]] },
  /** บทความ 3:2 */
  article: { crop: 'fill', sizes: [[480, 320], [840, 560]] },
  /** ช่องใหญ่หน้าแรก */
  feature: { crop: 'fill', sizes: [[760, 622], [1100, 900]] },
  /** ใบปลิวในช่องใหญ่หน้าแรก */
  poster: { crop: 'limit', sizes: [[760, 1080], [1200, 1700]] },
  /** ช่องแนวตั้ง เห็นใบปลิวเต็มใบ */
  tall: { crop: 'limit', sizes: [[480, 720], [720, 1080]] },
  /** แถบรูปย่อใต้รูปใหญ่ */
  mini: { crop: 'fill', sizes: [[192, 144]] },
  /** พื้นหลังเบลอ */
  blur: { crop: 'fill', sizes: [[48, 36]] },
} as const;

type Props = Omit<ComponentProps<'img'>, 'src' | 'srcSet' | 'alt' | 'width' | 'height'> & {
  src: string;
  alt: string;
  shape: keyof typeof SHAPES;
  /** รูปที่เห็นทันทีเมื่อเปิดหน้า */
  eager?: boolean;
};

/** รูปเต็มกรอบของกล่องที่ครอบอยู่ เบราว์เซอร์เลือกขนาดตามจอ มือถือจึงไม่ต้องโหลดรูปของจอใหญ่ */
export default function CloudinaryImage({ src, alt, shape, eager = false, sizes, className = '', ...props }: Props) {
  const loading = eager ? { loading: 'eager' as const, fetchPriority: 'high' as const } : { loading: 'lazy' as const };
  if (src.startsWith('/') || isFirebaseStorageUrl(src)) {
    return <OptimizedImage src={src} alt={alt} fill sizes={sizes} className={className} {...loading} aria-hidden={props['aria-hidden']} draggable={props.draggable} />;
  }
  const { crop, sizes: files } = SHAPES[shape];
  const urls = files.map(([width, height]) => getOptimizedImageUrl(src, { width, height, crop, quality: 'auto:eco' }));
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Cloudinary ย่อรูปให้แล้ว ใช้ srcset สองขนาดของเราเอง
    <img
      {...props}
      {...loading}
      decoding="async"
      alt={alt}
      sizes={sizes}
      srcSet={urls.length > 1 ? urls.map((url, i) => `${url} ${files[i][0]}w`).join(', ') : undefined}
      src={urls[urls.length - 1]}
      className={`absolute inset-0 h-full w-full ${className}`}
    />
  );
}
