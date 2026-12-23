import type { Metadata } from 'next';
import Link from 'next/link';
import BlogCard from '@/components/BlogCard';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import ThaiText from '@/components/ThaiText';
import PropertyCard from '@/components/PropertyCard';
import { PRIMARY_CHAT_LABEL, PRIMARY_CHAT_URL } from '@/constants/contact';
import { getArea, type Area } from '@/lib/areas';
import {
  MIN_INDEXED_LISTINGS, areaFullName, areaHeading, areaListings, areaPath, areaSearchPath, areaSummary, categoryCounts, relatedAreas, startingPrice,
  type AreaCategory,
} from '@/lib/areaPages';
import { getBlogCards } from '@/lib/blogData';
import { getListingCards } from '@/lib/listingData';
import { getPropertyPath } from '@/lib/propertySlug';
import { absoluteUrl } from '@/lib/site';

const PAGE_SIZE = 24;
const SHELL = 'mx-auto max-w-[1360px] px-5 sm:px-8';
const H2 = 'm-0 text-[clamp(22px,2.4vw,30px)] font-medium leading-[1.3] text-ink';

export async function areaMetadata(area: Area, category?: AreaCategory): Promise<Metadata> {
  const listings = areaListings(await getListingCards(), area, category);
  const price = startingPrice(listings);
  const title = [areaHeading(area, category), price ? `เริ่มต้น ${price}` : ''].filter(Boolean).join(' ');
  const description = `${areaSummary(area, listings, category)} ดูรูปและรายละเอียด นัดชมและปรึกษาสินเชื่อกับ SPS Property Solution`;
  const path = areaPath(area, category);
  const image = listings.find((listing) => listing.images[0])?.id;
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: { index: listings.length >= MIN_INDEXED_LISTINGS, follow: true },
    openGraph: {
      title, description, url: path, type: 'website',
      ...(image ? { images: [{ url: `/og/property/${image}`, width: 1200, height: 630, alt: title }] } : {}),
    },
    twitter: { card: 'summary_large_image', title, description, ...(image ? { images: [`/og/property/${image}`] } : {}) },
  };
}

/** หน้าทำเล (/area/พื้นที่) และทำเล × ประเภท (/area/พื้นที่/ประเภท) สร้างจากทรัพย์จริงในระบบ */
export default async function AreaPage({ area, category }: { area: Area; category?: AreaCategory }) {
  const [cards, blogs] = await Promise.all([getListingCards(), getBlogCards()]);
  const listings = areaListings(cards, area, category);
  const shown = listings.slice(0, PAGE_SIZE);
  const heading = areaHeading(area, category);
  const parent = area.parent ? getArea(area.parent) : undefined;
  const counts = categoryCounts(cards, area);
  const nearby = relatedAreas(area)
    .map((other) => ({ other, count: areaListings(cards, other, category).length }))
    .filter(({ count }) => count > 0);
  const articles = blogs.filter((blog) => blog.areas.includes(area.slug))
    .sort((a, b) => a.areas.indexOf(area.slug) - b.areas.indexOf(area.slug))
    .slice(0, 3);
  const url = absoluteUrl(areaPath(area, category));

  return (
    <div className="bg-white text-ink">
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${url}#page`,
        url,
        name: heading,
        description: areaSummary(area, listings, category),
        inLanguage: 'th',
        about: { '@type': 'Place', name: areaFullName(area) },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: listings.length,
          itemListElement: shown.map((property, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: absoluteUrl(getPropertyPath(property)),
            name: property.title,
          })),
        },
      }} />

      <header className={`${SHELL} pb-8 pt-5 sm:pt-7`}>
        <Breadcrumbs items={[
          { name: 'ทรัพย์ทั้งหมด', href: '/properties' },
          ...(parent ? [{ name: parent.name, href: areaPath(parent) }] : []),
          { name: area.name, href: areaPath(area) },
          ...(category ? [{ name: category.label, href: areaPath(area, category) }] : []),
        ]} />
        <h1 className="m-0 mt-5 text-[clamp(28px,4vw,48px)] font-semibold leading-[1.25] tracking-[-0.02em] text-balance"><ThaiText>{heading}</ThaiText></h1>
        <p className="m-0 mt-3 max-w-[68ch] text-[17px] leading-relaxed text-slate-ink">{areaSummary(area, listings, category)}</p>

        {counts.length > 1 && (
          <nav aria-label={`ประเภททรัพย์ใน${area.name}`} className="mt-6 flex flex-wrap gap-2">
            {[{ category: undefined, count: 0 }, ...counts].map(({ category: item, count }) => {
              const current = item?.id === category?.id;
              return (
                <Link
                  key={item?.id ?? 'all'}
                  href={areaPath(area, item)}
                  prefetch={false}
                  aria-current={current ? 'page' : undefined}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[15px] no-underline ${current ? 'border-blue-900 bg-blue-900 text-white' : 'border-hairline text-ink hover:border-blue-900'}`}
                >
                  {item?.label ?? 'ทั้งหมด'}
                  {count > 0 && <span className={`text-sm tabular-nums ${current ? 'text-white/80' : 'text-slate-ink'}`}>{count}</span>}
                </Link>
              );
            })}
          </nav>
        )}
      </header>

      <section aria-labelledby="area-listings" className={`${SHELL} pb-14 sm:pb-20`}>
        <h2 id="area-listings" className="sr-only">รายการทรัพย์</h2>
        {shown.length > 0 && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
            {shown.map((property, index) => <PropertyCard key={property.id} property={property} eager={index < 4} />)}
          </div>
        )}
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link href={areaSearchPath(area, category)} prefetch={false} className="inline-flex min-h-[52px] items-center rounded-full border border-blue-900 px-7 font-semibold text-blue-900 no-underline hover:bg-mist">
            {listings.length > shown.length ? `ดูทั้งหมด ${listings.length} รายการ พร้อมตัวกรอง` : 'กรองราคาและห้องนอน'}
          </Link>
          <a href={PRIMARY_CHAT_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[52px] items-center rounded-full bg-blue-900 px-7 font-semibold text-white no-underline hover:bg-ink">
            ให้ทีมงานช่วยหาผ่าน {PRIMARY_CHAT_LABEL}
          </a>
        </div>
      </section>

      <section className="mx-3 mb-5 rounded-[36px] bg-mist sm:mx-5">
        <div className={`${SHELL} grid gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-20`}>
          <div>
            <h2 className={H2}>ทำเล{area.name}</h2>
            <p className="m-0 mt-4 max-w-[62ch] leading-[1.85] text-slate-ink">{area.about}</p>
            {counts.length > 1 && (
              <table className="mt-7 w-full max-w-[520px] border-collapse text-left text-[15px]">
                <caption className="sr-only">จำนวนทรัพย์และราคาเริ่มต้นใน{area.name}แยกตามประเภท</caption>
                <thead>
                  <tr className="border-b border-[#C5D0E6] text-sm text-slate-ink">
                    <th scope="col" className="py-2 pr-4 font-medium">ประเภท</th>
                    <th scope="col" className="py-2 pr-4 text-right font-medium">จำนวน</th>
                    <th scope="col" className="py-2 text-right font-medium">ราคาเริ่มต้น</th>
                  </tr>
                </thead>
                <tbody>
                  {counts.map(({ category: item, count, from }) => (
                    <tr key={item.id} className="border-b border-[#C5D0E6] tabular-nums">
                      <th scope="row" className="py-2.5 pr-4 font-normal">{item.label}</th>
                      <td className="py-2.5 pr-4 text-right">{count}</td>
                      <td className="py-2.5 text-right">{from || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {nearby.length > 0 && (
            <nav aria-labelledby="nearby-areas">
              <h2 id="nearby-areas" className={H2}>{category ? `${category.label}ในทำเลใกล้เคียง` : 'ทำเลใกล้เคียง'}</h2>
              <ul className="m-0 mt-4 grid list-none grid-cols-2 gap-x-8 p-0">
                {nearby.map(({ other, count }) => (
                  <li key={other.slug} className="border-b border-[#C5D0E6]">
                    <Link href={areaPath(other, category)} prefetch={false} className="flex min-h-12 items-center justify-between gap-3 text-ink no-underline hover:underline">
                      {other.name}<span className="text-sm text-slate-ink tabular-nums">{count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </section>

      {articles.length > 0 && (
        <section className={`${SHELL} py-12 sm:py-16`}>
          <h2 className={H2}>บทความเกี่ยวกับ{area.name}</h2>
          <div className="mt-7 grid gap-x-7 gap-y-9 sm:grid-cols-3">
            {articles.map((blog) => <BlogCard key={blog.id} blog={blog} />)}
          </div>
        </section>
      )}
    </div>
  );
}
