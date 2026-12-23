import type { Metadata } from 'next';
import { shareImages } from '@/lib/shareImage';

const title = 'ฝากขาย ให้เช่าบ้านและคอนโด ชลบุรี';
const description = 'ลงประกาศฝากขายหรือให้เช่าบ้าน คอนโด ที่ดิน ในอมตะซิตี้ ชลบุรี และภาคตะวันออกกับ SPS Property Solution';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/post' },
  openGraph: { title, description, url: '/post', type: 'website', images: shareImages('post') },
  twitter: { title, description, images: shareImages('post') },
};

export default function PostLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
