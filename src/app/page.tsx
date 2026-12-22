import { Suspense } from "react";
import type { Metadata } from "next";

export const dynamic = 'force-dynamic';
import Link from "next/link";
import {
  getFeaturedBlogs,
  getFeaturedProperties,
  getPopularLocationsOnce,
  getPropertiesCount,
  getRecentProperties,
  type Property,
} from "@/lib/firestore";
import { generateBlogSlug } from "@/lib/blogSlug";
import { propertyCreatedTime } from "@/lib/propertySearch";
import { generatePropertySlug } from "@/lib/propertySlug";
import { formatPriceShort } from "@/lib/priceFormat";
import { getPropertyLabel } from "@/constants/propertyTypes";
import { getHomeBanners } from "@/lib/homeBanners";
import HomeSearch from "@/components/HomeSearch";
import EstateStage from "@/components/home/EstateStage";
import HomeListingCard from "@/components/home/HomeListingCard";
import PromoBanners from "@/components/home/PromoBanners";
import OptimizedImage from "@/components/OptimizedImage";
import Reveal from "@/components/home/Reveal";
import PropertyTabsSection from "@/components/PropertyTabsSection";
import { PRIMARY_CHAT_LABEL, PRIMARY_CHAT_URL } from "@/constants/contact";
import { SITE_DESCRIPTION } from "@/lib/site";

export const metadata: Metadata = {
  title: "บ้าน คอนโด อมตะซิตี้ ชลบุรี",
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: "SPS Property Solution | บ้าน คอนโด อมตะซิตี้ ชลบุรี",
    description: SITE_DESCRIPTION,
    url: '/',
    type: 'website',
  },
  twitter: {
    title: "SPS Property Solution | บ้าน คอนโด อมตะซิตี้ ชลบุรี",
    description: SITE_DESCRIPTION,
  },
};

const SERVICES = [
  "รับปิดหนี้ รวมหนี้ ผ่อนทางเดียว",
  "บริการสินเชื่อครบวงจร ดูแลทุกขั้นตอน",
  "รับปรึกษาภาระหนี้สินเกินรายได้",
  "บริการครบวงจรทุกขั้นตอน",
];

const WHY_SPS = [
  { title: "ทรัพย์ครบ", desc: "ทุกประเภท" },
  { title: "ปิดหนี้", desc: "รวมหนี้ได้" },
  { title: "ครบวงจร", desc: "ดูแลจบ" },
  { title: "รู้ทำเล", desc: "ชลบุรี" },
  { title: "ตอบเร็ว", desc: "24/7" },
  { title: "12 ปี", desc: "ประสบการณ์" },
];

const NEW_LISTING_MS = 7 * 24 * 60 * 60 * 1000;
const SHELL = "mx-auto max-w-[1240px] px-5 sm:px-8";
const H2 = "m-0 text-[clamp(26px,3.1vw,38px)] font-medium leading-[1.3] tracking-[-0.015em] text-ink";
const TEXT_LINK = "inline-flex min-h-[44px] items-center text-[15px] font-medium text-blue-900 underline decoration-[#B5C1DA] underline-offset-[6px] hover:decoration-blue-900";

/** ทรัพย์ที่ลงไม่เกิน 7 วัน แสดงป้าย "ใหม่" */
function isNewListing(property: Parameters<typeof propertyCreatedTime>[0]) {
  return Date.now() - propertyCreatedTime(property) < NEW_LISTING_MS;
}

/** ป้ายบนโมเดลหมู่บ้าน: ประเภท + อำเภอ และราคาแบบปิดตัวเลข ของทรัพย์ล่าสุด */
function toPin(property: Property) {
  const loc = typeof property.location === 'object' ? property.location : null;
  const district = loc?.district || property.district || loc?.province || property.province || '';
  const typeLabel = getPropertyLabel(property.type || property.propertyType || '') || 'อสังหาริมทรัพย์';
  const listingType = property.listingType || (property.isRental ? 'rent' : 'sale');
  return {
    href: `/properties/${generatePropertySlug(property) || property.id}`,
    label: [typeLabel, district].filter(Boolean).join(' '),
    price: formatPriceShort(property.price, listingType === 'rent', property.showPrice !== false),
  };
}

/** หัวข้อ section + ลิงก์ "ดูทั้งหมด" */
function SectionHeading({ title, count, href }: { title: string; count?: string; href?: string }) {
  return (
    <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 sm:mb-9">
      <div className="flex items-baseline gap-4">
        <h2 className={H2}>{title}</h2>
        {count && <span className="text-[15px] text-slate-ink tabular-nums">{count}</span>}
      </div>
      {href && <Link href={href} className={TEXT_LINK}>ดูทั้งหมด</Link>}
    </div>
  );
}

/** โครงระหว่างรอรายการทรัพย์ ขนาดใกล้เคียงชุด "บ้านล่าสุด" */
function ListingsPlaceholder() {
  return (
    <div className={`${SHELL} py-14 sm:py-20`} aria-hidden="true">
      <div className="mb-9 h-10 w-48 rounded bg-mist" />
      <div className="grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-4 lg:gap-x-7">
        <div className="col-span-2 min-h-[420px] rounded bg-mist sm:min-h-[480px] lg:row-span-2" />
        {[0, 1, 2, 3].map((i) => <div key={i} className="aspect-[4/3] rounded bg-mist" />)}
      </div>
    </div>
  );
}

/** แบนเนอร์และกล่องค้นหาส่งถึงเบราว์เซอร์ก่อน รายการทรัพย์ (ข้อมูลสดทุกครั้ง) ตามมาเมื่อพร้อม */
export default async function HomePage() {
  const banners = await getHomeBanners();

  return (
    <main className="min-h-screen bg-white text-ink">
      <section className="bg-ink pb-24 text-white sm:pb-20">
        <PromoBanners banners={banners} />
        <h1 className={`${SHELL} m-0 pt-3 text-center text-[clamp(24px,2.9vw,38px)] font-light leading-[1.35] tracking-[-0.015em] ${banners.length ? 'pb-6' : 'py-14 sm:py-20'}`}>
          บ้านและคอนโดรอบอมตะซิตี้ ชลบุรี
        </h1>
      </section>
      <div className={`${SHELL} relative z-[4] -mt-24 sm:-mt-20`}>
        <HomeSearch />
      </div>

      <Suspense fallback={<ListingsPlaceholder />}>
        <HomeListings />
      </Suspense>
    </main>
  );
}

async function HomeListings() {
  // ดึงเท่าที่ใช้จริง: ล่าสุด 30 รายการ (ใช้ทั้ง section "บ้านล่าสุด" และ fallback ของ "ทรัพย์แนะนำ")
  const [recentProperties, featuredProperties, propertyCount, blogs, locations] = await Promise.all([
    getRecentProperties(30),
    getFeaturedProperties(6),
    getPropertiesCount(),
    getFeaturedBlogs(3),
    getPopularLocationsOnce(),
  ]);

  // ชุด "บ้านล่าสุด": ช่องใหญ่ 1 + ช่องเล็ก 4 (ถ้ามีไม่ถึง 5 แสดงเป็นแถวเท่ากัน)
  const mosaic = recentProperties.length >= 5;
  const newProperties = recentProperties.slice(0, mosaic ? 5 : 4);
  const latestIds = new Set(newProperties.map((property) => property.id));
  // ถ้ามีทรัพย์ที่ตั้ง featured ไว้ให้ใช้ชุดนั้น ถ้าไม่มีให้ใช้รายการถัดไปที่ไม่ซ้ำกับ "บ้านล่าสุด"
  const recommendedProperties = featuredProperties.length > 0
    ? featuredProperties
    : recentProperties.filter((property) => !latestIds.has(property.id)).slice(0, 18);

  const stats = [
    { value: propertyCount.toLocaleString('th-TH'), label: "ทรัพย์ในระบบ" },
    { value: "12+", label: "ปีประสบการณ์" },
    { value: "1,200+", label: "ลูกค้า" },
    { value: "24/7", label: "พร้อมตอบทุกวัน" },
  ];

  return (
    <>
      {/* ── บ้านล่าสุด ── */}
      {newProperties.length > 0 && (
        <section id="latest" className={`${SHELL} py-14 sm:py-20`}>
          <SectionHeading title="บ้านล่าสุด" href="/properties" />
          {mosaic ? (
            <Reveal className="grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-4 lg:gap-x-7">
              <div data-reveal className="col-span-2 flex lg:row-span-2">
                <HomeListingCard property={newProperties[0]} isNew={isNewListing(newProperties[0])} featured />
              </div>
              {newProperties.slice(1).map((property) => (
                <div key={property.id} data-reveal className="flex">
                  <HomeListingCard property={property} isNew={isNewListing(property)} />
                </div>
              ))}
            </Reveal>
          ) : (
            <Reveal className="grid grid-cols-2 gap-x-5 gap-y-9 lg:grid-cols-4 lg:gap-x-7">
              {newProperties.map((property) => (
                <div key={property.id} data-reveal className="flex">
                  <HomeListingCard property={property} isNew={isNewListing(property)} />
                </div>
              ))}
            </Reveal>
          )}
        </section>
      )}

      {/* ── หมู่บ้าน 3 มิติ + ตัวเลขสำคัญ ── */}
      <EstateStage pins={newProperties.slice(0, 3).map(toPin)} stats={stats} />

      {/* ── ทรัพย์แนะนำ (แท็บตามประเภท) ── */}
      <PropertyTabsSection initialProperties={recommendedProperties} totalCount={propertyCount} />

      {/* ── บริการสินเชื่อ ── */}
      <section className="bg-mist py-14 sm:py-20">
        <div className={`${SHELL} grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-20`}>
          <div>
            <h2 className={`${H2} max-w-[16ch] text-balance`}>ซื้อบ้านไม่ใช่แค่หาทรัพย์ แต่ต้องผ่อนไหวด้วย</h2>
            <p className="mt-5 max-w-[44ch] text-pretty text-[17px] leading-relaxed text-slate-ink">
              ให้บริการในชลบุรี ฉะเชิงเทรา ระยอง ปทุมธานี และกรุงเทพมหานคร
            </p>
            <a
              href={PRIMARY_CHAT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex min-h-[52px] items-center rounded bg-blue-900 px-7 text-base font-semibold text-white hover:bg-ink"
            >
              ปรึกษาฟรีผ่าน {PRIMARY_CHAT_LABEL}
            </a>
          </div>
          <ul className="m-0 list-none border-t border-[#C5D0E6] p-0">
            {SERVICES.map((title) => (
              <li key={title} className="border-b border-[#C5D0E6] py-5 text-[19px] font-medium leading-snug text-ink sm:py-6 sm:text-[21px]">
                {title}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── ทำไมต้อง SPS ── */}
      <section className={`${SHELL} py-14 sm:py-20`}>
        <SectionHeading title="ทำไมต้อง SPS" />
        <dl className="m-0 grid grid-cols-2 gap-x-6 border-t border-hairline lg:grid-cols-3 lg:gap-x-12">
          {WHY_SPS.map(({ title, desc }) => (
            <div key={title} className="flex flex-col gap-1 border-b border-hairline py-6 sm:py-7">
              <dt className="text-[22px] font-medium leading-tight tracking-[-0.01em] text-blue-900 sm:text-[26px]">{title}</dt>
              <dd className="m-0 text-base text-slate-ink">{desc}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── ทำเลยอดฮิต ── */}
      {locations.length > 0 && (
        <section className={`${SHELL} pb-14 sm:pb-20`}>
          <SectionHeading title="ทำเลยอดฮิต" />
          <Reveal className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {locations.slice(0, 6).map((loc) => (
              <Link
                key={loc.id}
                href={`/properties?location=${encodeURIComponent(loc.district || loc.province)}`}
                data-reveal
                className="group relative flex aspect-[4/3] items-end overflow-hidden rounded bg-ink text-white no-underline sm:aspect-[16/10]"
              >
                {loc.imageUrl && (
                  <OptimizedImage
                    src={loc.imageUrl}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 50vw, 400px"
                    className="tile-zoom object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" aria-hidden="true" />
                <span className="relative p-4 text-[18px] font-medium leading-tight sm:p-5 sm:text-[22px]">{loc.displayName}</span>
              </Link>
            ))}
          </Reveal>
        </section>
      )}

      {/* ── บทความน่าสนใจ ── */}
      {blogs.length > 0 && (
        <section className="border-t border-hairline">
          <div className={`${SHELL} py-14 sm:py-20`}>
            <SectionHeading title="บทความน่าสนใจ" href="/blogs" />
            <div className="grid grid-cols-1 gap-x-7 gap-y-9 sm:grid-cols-3">
              {blogs.slice(0, 3).map((blog) => (
                <Link key={blog.id} href={`/blogs/${generateBlogSlug(blog)}`} className="group text-ink no-underline">
                  <div className="relative aspect-[3/2] overflow-hidden rounded bg-mist">
                    {blog.images?.[0] && (
                      <OptimizedImage
                        src={blog.images[0]}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 100vw, 400px"
                        className="tile-zoom object-cover"
                      />
                    )}
                  </div>
                  <h3 className="m-0 pt-4 text-[17px] font-medium leading-snug text-pretty line-clamp-2 group-hover:underline">
                    {blog.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ── */}
      <section className="bg-mist">
        <div className={`${SHELL} flex flex-col items-start gap-8 py-16 sm:py-24 lg:flex-row lg:items-end lg:justify-between`}>
          <div>
            <h2 className="m-0 max-w-[18ch] text-balance text-[clamp(30px,4.2vw,54px)] font-light leading-[1.25] tracking-[-0.02em] text-ink">
              ต้องการความช่วยเหลือในการหาบ้าน?
            </h2>
            <p className="mt-4 text-[17px] text-slate-ink">ทีมงานพร้อมตอบตลอด 24 ชั่วโมง</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={PRIMARY_CHAT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[52px] items-center rounded bg-blue-900 px-7 text-base font-semibold text-white hover:bg-ink"
            >
              ปรึกษาผ่าน {PRIMARY_CHAT_LABEL}
            </a>
            <Link
              href="/properties"
              className="inline-flex min-h-[52px] items-center rounded border border-blue-900 px-7 text-base font-semibold text-blue-900 no-underline hover:bg-white"
            >
              ดูทรัพย์ทั้งหมด (<span className="tabular-nums">{propertyCount.toLocaleString('th-TH')}+</span>)
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
