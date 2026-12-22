import { unstable_cache } from 'next/cache';
import { getBlogsOnce } from '@/lib/firestore';
import { AREAS } from '@/lib/areas';

export interface BlogCardData {
  id: string;
  title: string;
  excerpt: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
  featured?: boolean;
  /** slug ของทำเลที่บทความพูดถึง ใช้เชื่อมกับหน้าทำเล */
  areas: string[];
}

export const plainText = (content?: string) => (content ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

/** ทำเลที่บทความพูดถึง เรียงตามจำนวนครั้ง (ชื่อเรื่องมีน้ำหนักกว่าเนื้อหา) */
export function areasMentioned(title: string, content?: string) {
  const text = `${title} ${title} ${title} ${content ?? ''}`;
  return AREAS
    .map((area) => ({
      slug: area.slug,
      count: Math.max(...[area.name, ...(area.aliases ?? [])].map((name) => text.split(name).length - 1)),
    }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count)
    .map(({ slug }) => slug);
}

const cachedBlogs = unstable_cache(
  async (): Promise<BlogCardData[]> => {
    const blogs = await getBlogsOnce();
    // getBlogsOnce คืน [] เมื่ออ่านไม่สำเร็จ จึงไม่เก็บผลว่างลงแคช
    if (blogs.length === 0) throw new Error('No blogs returned');
    return blogs.map((blog) => ({
      id: blog.id,
      title: blog.title,
      excerpt: plainText(blog.content).slice(0, 150),
      image: blog.images?.[0],
      createdAt: blog.createdAt as unknown as string | undefined,
      updatedAt: blog.updatedAt as unknown as string | undefined,
      featured: blog.isFeatured === true,
      areas: areasMentioned(blog.title, blog.content),
    }));
  },
  ['blog-cards'],
  { revalidate: 300, tags: ['blogs'] },
);

/** บทความที่เผยแพร่แล้วทั้งหมด ใหม่ก่อน (ข้อมูลย่อสำหรับการ์ดและลิงก์) */
export async function getBlogCards(): Promise<BlogCardData[]> {
  try {
    return await cachedBlogs();
  } catch (error) {
    console.error('Error loading blog cards:', error);
    return [];
  }
}

export function thaiDate(value?: string) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime())
    ? date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Bangkok' })
    : '';
}
