import { MetadataRoute } from 'next';
import { getPropertiesOnce, getBlogsOnce } from '@/lib/firestore';
import { areaListings, areaPath, indexedAreaPages } from '@/lib/areaPages';
import { toListingCards } from '@/lib/propertyCardPayload';
import { propertyCreatedTime } from '@/lib/propertySearch';
import { getPropertyPath } from '@/lib/propertySlug';
import { getBlogPath } from '@/lib/blogSlug';
import { SITE_URL, absoluteUrl } from '@/lib/site';

// ทรัพย์และบทความใหม่เข้า sitemap เองภายใน 1 ชั่วโมง ไม่ต้องรอ deploy
export const revalidate = 3600;

function toDate(value: unknown): Date | undefined {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof value.toDate === 'function') {
    const date = value.toDate();
    if (date instanceof Date && !Number.isNaN(date.getTime())) return date;
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date;
  }
  return undefined;
}

// Next.js currently writes image URLs without escaping XML entities.
function sitemapImages(images: (string | undefined)[]): string[] {
  return [...new Set(images.filter((image): image is string => Boolean(image)))]
    .map((image) => image.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [allProperties, blogs] = await Promise.all([getPropertiesOnce(true, true), getBlogsOnce()]);
  // โยน error ให้ Next.js ใช้ sitemap ชุดล่าสุดต่อไป ดีกว่าส่งชุดที่ไม่มีทรัพย์ให้ Google
  if (allProperties.length === 0 || blogs.length === 0) throw new Error('Sitemap data is unavailable');

  const properties = allProperties.filter((property) => property.id && property.status === 'available');
  const cards = toListingCards(properties);
  const newest = (items: Parameters<typeof propertyCreatedTime>[0][]) =>
    toDate(Math.max(0, ...items.map(propertyCreatedTime)) || undefined);
  const latestListing = newest(properties);

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: latestListing },
    { url: absoluteUrl('/properties'), lastModified: latestListing },
    { url: absoluteUrl('/blogs'), lastModified: toDate(blogs[0].createdAt) },
    ...['/loan-services', '/post', '/portfolio', '/contact', '/privacy', '/data-deletion'].map((path) => ({ url: absoluteUrl(path) })),
  ];

  const areaPages = indexedAreaPages(cards).map(({ area, category }) => ({
    url: absoluteUrl(areaPath(area, category)),
    lastModified: newest(areaListings(cards, area, category)),
  }));

  const propertyPages = properties.map((property) => ({
    url: absoluteUrl(getPropertyPath(property)),
    lastModified: toDate(property.updatedAt || property.createdAt),
    images: sitemapImages([property.coverImageUrl, ...(property.images || [])]),
  }));

  const blogPages = blogs.filter((blog) => blog.id).map((blog) => ({
    url: absoluteUrl(getBlogPath(blog)),
    lastModified: toDate(blog.updatedAt || blog.createdAt),
    images: sitemapImages(blog.images || []),
  }));

  return [...staticPages, ...areaPages, ...propertyPages, ...blogPages];
}
