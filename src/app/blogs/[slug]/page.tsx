import { cache } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import BlogCard from '@/components/BlogCard';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import OptimizedImage from '@/components/OptimizedImage';
import ThaiText from '@/components/ThaiText';
import PhotoImage from '@/components/PhotoImage';
import PropertyCard from '@/components/PropertyCard';
import { PRIMARY_CHAT_LABEL, PRIMARY_CHAT_URL } from '@/constants/contact';
import { getArea, type Area } from '@/lib/areas';
import { areaListings, areaPath } from '@/lib/areaPages';
import { parseBlogContent, type BlogBlock } from '@/lib/blogContent';
import { areasMentioned, getBlogCards, plainText, thaiDate } from '@/lib/blogData';
import { extractIdFromSlug, getBlogPath } from '@/lib/blogSlug';
import { getCloudinaryMediumUrl, isValidImageUrl } from '@/lib/cloudinary';
import { getBlogById } from '@/lib/firestore';
import { getListingCards } from '@/lib/listingData';
import { SITE_URL, absoluteUrl } from '@/lib/site';

// บทความเปิดเร็วจากแคช แก้ไขในหลังบ้านแล้วหน้าเว็บอัปเดตภายใน 5 นาที
export const revalidate = 300;
export const generateStaticParams = () => [];

interface BlogDetailPageProps {
  params: Promise<{ slug: string }>;
}

const getBlog = cache(async (slug: string) => {
  const id = extractIdFromSlug(slug);
  return id ? getBlogById(id) : null;
});

function toIsoDate(value: unknown): string | undefined {
  if (typeof value !== 'string' && typeof value !== 'number') return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function youTubeEmbedUrl(url?: string | null) {
  const id = url?.match(/(?:youtu\.be\/|v\/|embed\/|shorts\/|[?&]v=)([\w-]{11})/)?.[1];
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

export async function generateMetadata({ params }: BlogDetailPageProps): Promise<Metadata> {
  const blog = await getBlog((await params).slug);
  if (!blog) return { title: 'ไม่พบบทความ', robots: { index: false, follow: true } };

  const title = blog.title || 'บทความ';
  const description = plainText(blog.content).slice(0, 155) || title;
  const canonicalPath = getBlogPath(blog);
  const ogImage = blog.images?.[0] || '/logo.png';

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    robots: { index: blog.published === true, follow: true },
    openGraph: {
      title,
      description,
      url: canonicalPath,
      type: 'article',
      publishedTime: toIsoDate(blog.createdAt),
      modifiedTime: toIsoDate(blog.updatedAt),
      images: [{ url: ogImage, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [ogImage] },
  };
}

function ArticleBlock({ block }: { block: BlogBlock }) {
  switch (block.type) {
    case 'h2': return <h2 className="m-0 mt-11 text-[clamp(21px,2.4vw,27px)] font-medium leading-[1.4] text-pretty text-ink">{block.text}</h2>;
    case 'h3': return <h3 className="m-0 mt-7 text-lg font-medium leading-[1.5] text-ink">{block.text}</h3>;
    case 'ul': return <ul className="m-0 mt-4 list-disc space-y-1.5 pl-6 marker:text-[#8FA0C2]">{block.items.map((item, i) => <li key={i} className="pl-1">{item}</li>)}</ul>;
    case 'ol': return <ol start={block.start} className="m-0 mt-4 list-decimal space-y-1.5 pl-7 marker:font-medium marker:text-ink">{block.items.map((item, i) => <li key={i} className="pl-1">{item}</li>)}</ol>;
    default: return <p className="m-0 mt-5 whitespace-pre-line">{block.text}</p>;
  }
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const blog = await getBlog(slug);
  if (!blog) notFound();

  const canonicalPath = getBlogPath(blog);
  if (decodeURIComponent(slug) !== canonicalPath.split('/').pop()) permanentRedirect(encodeURI(canonicalPath));

  const [blogs, cards] = await Promise.all([getBlogCards(), getListingCards().catch(() => [])]);
  const areas = areasMentioned(blog.title, blog.content).map(getArea).filter((area): area is Area => Boolean(area));
  // ทำเลที่บทความพูดถึงมากที่สุดและมีทรัพย์ขายจริง
  const mainArea = areas.find((area) => areaListings(cards, area).length >= 4);
  const listings = mainArea ? areaListings(cards, mainArea).slice(0, 4) : cards.filter((card) => card.status === 'available').slice(0, 4);
  const related = blogs
    .filter((item) => item.id !== blog.id)
    .map((item, index) => ({ item, score: item.areas.filter((name) => areas.some((area) => area.slug === name)).length * 100 - index }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ item }) => item);

  const images = (blog.images || []).filter(isValidImageUrl);
  const [cover, ...extraImages] = images;
  const video = youTubeEmbedUrl(blog.youtubeUrl);
  const publishedTime = toIsoDate(blog.createdAt);
  const modifiedTime = toIsoDate(blog.updatedAt);

  return (
    <div className="bg-white text-ink">
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: blog.title,
        description: plainText(blog.content).slice(0, 300) || blog.title,
        image: images,
        mainEntityOfPage: absoluteUrl(canonicalPath),
        ...(publishedTime ? { datePublished: publishedTime } : {}),
        ...(modifiedTime ? { dateModified: modifiedTime } : {}),
        author: blog.authorName ? { '@type': 'Person', name: blog.authorName } : { '@id': `${SITE_URL}/#business` },
        publisher: { '@id': `${SITE_URL}/#business` },
        inLanguage: 'th',
      }} />

      <article className="mx-auto max-w-[760px] px-5 pb-14 pt-5 sm:px-8 sm:pb-20 sm:pt-7">
        <Breadcrumbs items={[{ name: 'บทความ', href: '/blogs' }, { name: blog.title, href: canonicalPath }]} />
        <h1 className="m-0 mt-6 text-[clamp(27px,4vw,44px)] font-semibold leading-[1.35] tracking-[-0.015em] text-pretty"><ThaiText>{blog.title}</ThaiText></h1>
        {(publishedTime || blog.authorName) && (
          <p className="m-0 mt-4 text-[15px] text-slate-ink">
            {publishedTime && <time dateTime={publishedTime}>{thaiDate(publishedTime)}</time>}
            {blog.authorName && <span> โดย {blog.authorName}</span>}
          </p>
        )}
        {cover && (
          <div className="relative -mx-5 mt-7 aspect-[3/2] overflow-hidden bg-mist sm:mx-0 sm:rounded">
            <PhotoImage src={cover} alt={blog.title} fill loading="eager" fetchPriority="high" sizes="(max-width: 760px) 80vw, 700px" className="object-contain" />
          </div>
        )}
        {video && (
          <div className="mt-7 aspect-video overflow-hidden rounded bg-ink">
            <iframe src={video} title={blog.title} className="h-full w-full border-0" loading="lazy" allow="encrypted-media; picture-in-picture; web-share" allowFullScreen />
          </div>
        )}

        <div className="mt-8 text-[17px] leading-[1.9] text-[#2b3a5e] sm:text-lg sm:leading-[1.9]">
          {parseBlogContent(blog.content || '').map((block, index) => <ArticleBlock key={index} block={block} />)}
        </div>

        {extraImages.length > 0 && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {extraImages.map((image, index) => (
              <div key={image} className="relative aspect-[4/3] overflow-hidden rounded bg-mist">
                <OptimizedImage src={getCloudinaryMediumUrl(image) || image} alt={`${blog.title} ภาพที่ ${index + 2}`} fill sizes="(max-width: 640px) 100vw, 340px" className="object-contain" />
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 rounded bg-mist p-6 sm:p-8">
          <p className="m-0 text-xl font-medium">มีคำถามเรื่องบ้านหรือสินเชื่อ?</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={PRIMARY_CHAT_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[52px] items-center rounded-full bg-blue-900 px-7 font-semibold text-white no-underline hover:bg-ink">ถามทีมงานผ่าน {PRIMARY_CHAT_LABEL}</a>
            <Link href="/loan-services" className="inline-flex min-h-[52px] items-center rounded border border-blue-900 px-6 font-semibold text-blue-900 no-underline hover:bg-white">ดูบริการสินเชื่อ</Link>
          </div>
        </div>
      </article>

      {listings.length > 0 && (
        <section className="border-t border-hairline">
          <div className="mx-auto max-w-[1360px] px-5 py-12 sm:px-8 sm:py-16">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6">
              <h2 className="m-0 text-[clamp(22px,2.4vw,30px)] font-medium">{mainArea ? `บ้านใน${mainArea.name}` : 'บ้านล่าสุด'}</h2>
              <Link href={mainArea ? areaPath(mainArea) : '/properties'} className="inline-flex min-h-11 items-center font-medium text-blue-900 underline underline-offset-4">ดูทั้งหมด</Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-7">
              {listings.map((property) => <PropertyCard key={property.id} property={property} />)}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="border-t border-hairline">
          <div className="mx-auto max-w-[1360px] px-5 py-12 sm:px-8 sm:py-16">
            <h2 className="m-0 text-[clamp(22px,2.4vw,30px)] font-medium">อ่านต่อ</h2>
            <div className="mt-6 grid gap-x-7 gap-y-9 sm:grid-cols-3">
              {related.map((item) => <BlogCard key={item.id} blog={item} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
