import type { Metadata } from 'next';
import { shareImages } from '@/lib/shareImage';
import { notFound } from 'next/navigation';
import BlogCard from '@/components/BlogCard';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import Pagination from '@/components/Pagination';
import ThaiText from '@/components/ThaiText';
import { getBlogCards } from '@/lib/blogData';
import { getBlogPath } from '@/lib/blogSlug';
import { absoluteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 12;
const TITLE = 'บทความซื้อบ้าน สินเชื่อ และทำเลชลบุรี';
const DESCRIPTION = 'คู่มือซื้อบ้าน คอนโด สินเชื่อ และข้อมูลทำเลอมตะซิตี้ ชลบุรี จากประสบการณ์ทีม SPS Property Solution';

type Props = { searchParams: Promise<{ page?: string | string[] }> };

const pagePath = (page: number) => (page > 1 ? `/blogs?page=${page}` : '/blogs');
async function readPage(searchParams: Props['searchParams']) {
  const { page } = await searchParams;
  return Math.max(1, Math.floor(Number(Array.isArray(page) ? page[0] : page)) || 1);
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = await readPage(searchParams);
  const title = page > 1 ? `${TITLE} หน้า ${page}` : TITLE;
  return {
    title,
    description: DESCRIPTION,
    alternates: { canonical: pagePath(page) },
    openGraph: { title, description: DESCRIPTION, url: pagePath(page), type: 'website', images: shareImages('blogs') },
    twitter: { title, description: DESCRIPTION, images: shareImages('blogs') },
  };
}

export default async function BlogsPage({ searchParams }: Props) {
  const [page, blogs] = await Promise.all([readPage(searchParams), getBlogCards()]);
  const totalPages = Math.max(1, Math.ceil(blogs.length / PAGE_SIZE));
  if (blogs.length > 0 && page > totalPages) notFound();
  const start = (page - 1) * PAGE_SIZE;
  const shown = blogs.slice(start, start + PAGE_SIZE);

  return (
    <div className="mx-auto max-w-[1360px] bg-white px-5 pb-16 pt-5 text-ink sm:px-8 sm:pb-24 sm:pt-7">
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: TITLE,
        url: absoluteUrl(pagePath(page)),
        inLanguage: 'th',
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: blogs.length,
          itemListElement: shown.map((blog, index) => ({
            '@type': 'ListItem',
            position: start + index + 1,
            url: absoluteUrl(getBlogPath(blog)),
            name: blog.title,
          })),
        },
      }} />
      <Breadcrumbs items={[{ name: 'บทความ', href: '/blogs' }]} />
      <h1 className="m-0 mt-5 text-[clamp(28px,4vw,48px)] font-semibold leading-[1.25] tracking-[-0.02em] text-balance"><ThaiText>{TITLE}</ThaiText></h1>
      {shown.length > 0 ? (
        <div className="mt-9 grid gap-x-7 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((blog, index) => <BlogCard key={blog.id} blog={blog} heading="h2" excerpt eager={index === 0} />)}
        </div>
      ) : (
        <p className="mt-9 rounded bg-mist px-6 py-14 text-center text-slate-ink">โหลดบทความไม่สำเร็จ ลองเปิดหน้านี้ใหม่อีกครั้ง</p>
      )}
      <Pagination page={page} totalPages={totalPages} hrefFor={pagePath} />
    </div>
  );
}
