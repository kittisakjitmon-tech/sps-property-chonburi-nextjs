import { Suspense } from "react";
import type { Metadata } from "next";

export const dynamic = 'force-dynamic';
import Link from "next/link";
import { getPopularLocationsOnce } from "@/lib/firestore";
import { getBlogCards } from "@/lib/blogData";
import { getListingCards } from "@/lib/listingData";
import type { PropertyCardPayload } from "@/lib/propertyCardPayload";
import { getAreaByName } from "@/lib/areas";
import { areaListings, areaPath } from "@/lib/areaPages";
import { isPosterTop, wholePoster } from "@/lib/cloudinary";
import { toFacets, type Facet } from "@/lib/listingFacets";
import { AREA_LINKS } from "@/constants/navigation";
import { getPropertyPath } from "@/lib/propertySlug";
import { formatPriceShort } from "@/lib/priceFormat";
import { getPropertyLabel } from "@/constants/propertyTypes";
import { getHomeBanners } from "@/lib/homeBanners";
import HomeSearch from "@/components/HomeSearch";
import BannerPanels from "@/components/home/BannerPanels";
import BudgetPicker, { type BudgetHome } from "@/components/home/BudgetPicker";
import EstateStage from "@/components/home/EstateStage";
import BlogCard from "@/components/BlogCard";
import PropertyCard from "@/components/PropertyCard";
import OptimizedImage from "@/components/OptimizedImage";
import PropertyTabsSection from "@/components/PropertyTabsSection";
import { PRIMARY_CHAT_LABEL, PRIMARY_CHAT_URL } from "@/constants/contact";
import { SITE_DESCRIPTION } from "@/lib/site";
import { shareImages } from "@/lib/shareImage";

export const metadata: Metadata = {
  title: { absolute: "ขายบ้าน คอนโด ใกล้อมตะซิตี้ ชลบุรี | SPS Property Solution" },
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: "SPS Property Solution | บ้าน คอนโด อมตะซิตี้ ชลบุรี",
    description: SITE_DESCRIPTION,
    url: '/',
    type: 'website',
    images: shareImages('home'),
  },
  twitter: {
    title: "SPS Property Solution | บ้าน คอนโด อมตะซิตี้ ชลบุรี",
    description: SITE_DESCRIPTION,
    images: shareImages('home'),
  },
};

const SERVICES = [
  "รับปิดหนี้ รวมหนี้ ผ่อนทางเดียว",
  "บริการสินเชื่อครบวงจร ดูแลทุกขั้นตอน",
  "รับปรึกษาภาระหนี้สินเกินรายได้",
];

const SHELL = "mx-auto max-w-[1360px] px-5 sm:px-8";
const H2 = "m-0 text-[clamp(28px,3.4vw,46px)] font-semibold leading-[1.25] tracking-[-0.02em] text-ink";
const TEXT_LINK = "inline-flex min-h-11 items-center rounded-full border border-edge bg-white px-5 text-[15px] font-medium text-ink no-underline hover:border-ink hover:bg-ink hover:text-white";

/** ช่องของทำเลยอดฮิต: ใบแรกและใบสุดท้ายกว้างสองช่อง */
const AREA_SPAN = ["lg:col-span-2", "", "", "", "", "lg:col-span-2"];

/** ป้ายบนโมเดลหมู่บ้าน: ประเภท + อำเภอ และราคาแบบปิดตัวเลข ของทรัพย์ล่าสุด */
function toPin(property: PropertyCardPayload) {
  const loc = typeof property.location === 'object' ? property.location : null;
  const district = loc?.district || property.district || loc?.province || property.province || '';
  const typeLabel = getPropertyLabel(property.type || property.propertyType || '') || 'อสังหาริมทรัพย์';
  const listingType = property.listingType || (property.isRental ? 'rent' : 'sale');
  return {
    href: getPropertyPath(property),
    label: [typeLabel, district].filter(Boolean).join(' '),
    price: formatPriceShort(property.price, listingType === 'rent', property.showPrice !== false),
  };
}

/** ตัวอย่างบ้านในแต่ละช่วงงบ ช่วงละ 3 หลังล่าสุดที่มีรูป */
function budgetHomes(cards: PropertyCardPayload[]): BudgetHome[] {
  const perBand = new Map<number, number>();
  return cards.flatMap((card) => {
    const amount = Number(card.price) || 0;
    const band = Math.floor(amount / 1_000_000);
    const used = perBand.get(band) ?? 0;
    const photo = card.images?.[0];
    if (!photo || !amount || band > 8 || used >= 3 || card.listingType === 'rent' || card.isRental) return [];
    perBand.set(band, used + 1);
    return [{
      href: getPropertyPath(card),
      title: card.title ?? '',
      price: formatPriceShort(card.price, false, card.showPrice !== false),
      photo: wholePoster(photo),
      poster: isPosterTop(photo),
      amount,
    }];
  });
}

/** หัวข้อ section + ลิงก์ "ดูทั้งหมด" */
function SectionHeading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 sm:mb-10">
      <h2 className={H2}>{title}</h2>
      {href && <Link href={href} className={TEXT_LINK}>ดูทั้งหมด</Link>}
    </div>
  );
}

/** โครงระหว่างรอรายการทรัพย์ ขนาดใกล้เคียงชุด "บ้านล่าสุด" */
function ListingsPlaceholder() {
  return (
    <div className={`${SHELL} py-16 sm:py-24`} aria-hidden="true">
      <div className="mb-10 h-12 w-56 rounded-full bg-mist" />
      <div className="grid gap-6 lg:grid-cols-4">
        <div className="min-h-[440px] rounded-[28px] bg-mist sm:min-h-[520px] lg:col-span-2 lg:row-span-2" />
        {[0, 1, 2, 3].map((i) => <div key={i} className="hidden aspect-[4/3] rounded-[20px] bg-mist lg:block" />)}
      </div>
    </div>
  );
}

/** แบนเนอร์และกล่องค้นหาส่งถึงเบราว์เซอร์ก่อน รายการทรัพย์ (ข้อมูลสดทุกครั้ง) ตามมาเมื่อพร้อม */
export default async function HomePage() {
  const facets = getListingCards().then(toFacets).catch(() => []);
  const banners = await getHomeBanners();

  return (
    <div className="min-h-screen bg-white text-ink">
      {banners.length > 0 && <BannerPanels banners={banners} />}
      <div className={`${SHELL} relative z-[4] max-w-[1160px] ${banners.length ? 'pt-4 lg:pt-0' : 'pt-10'}`}>
        <HomeSearch facets={facets} places={AREA_LINKS} />
      </div>

      <Suspense fallback={<ListingsPlaceholder />}>
        <HomeListings facets={facets} />
      </Suspense>
    </div>
  );
}

async function HomeListings({ facets }: { facets: Promise<Facet[]> }) {
  const [cards, allBlogs, locations] = await Promise.all([
    getListingCards().catch(() => [] as PropertyCardPayload[]),
    getBlogCards(),
    getPopularLocationsOnce(),
  ]);
  const blogs = [...allBlogs].sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false)).slice(0, 3);
  const available = cards.filter((card) => card.status === 'available');
  const propertyCount = available.length;

  // ชุด "บ้านล่าสุด": ช่องใหญ่ 1 + ช่องเล็ก 4
  const [lead, ...latest] = available.slice(0, 5);
  const latestIds = new Set(available.slice(0, 5).map((property) => property.id));
  // ถ้ามีทรัพย์ที่ตั้ง featured ไว้ให้ใช้ชุดนั้น ถ้าไม่มีให้ใช้รายการถัดไป (ไม่ซ้ำกับ "บ้านล่าสุด" ทั้งสองแบบ)
  const rest = available.filter((property) => !latestIds.has(property.id));
  const featured = rest.filter((card) => card.featured).slice(0, 8);
  const recommendedProperties = featured.length > 0 ? featured : rest.slice(0, 18);

  const stats = [
    { value: propertyCount.toLocaleString('th-TH'), label: "ทรัพย์ในระบบ" },
    { value: "12+", label: "ปีประสบการณ์" },
    { value: "1,200+", label: "ลูกค้า" },
    { value: "24/7", label: "พร้อมตอบทุกวัน" },
  ];

  return (
    <>
      {/* ── บ้านล่าสุด: มือถือเลื่อนข้าง จอใหญ่เป็นชุดเดียวกับช่องใหญ่ ── */}
      {lead && (
        <section id="latest" className={`${SHELL} py-16 sm:py-24`}>
          <SectionHeading title="บ้านล่าสุด" href="/properties" />
          <div className="grid gap-y-6 lg:grid-cols-2 lg:gap-x-6">
            <div className="flex"><PropertyCard property={lead} featured /></div>
            <div className="scrollbar-hide -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-2 lg:gap-x-6 lg:gap-y-8 lg:overflow-visible lg:px-0">
              {latest.map((property) => (
                <div key={property.id} className="flex w-[72vw] max-w-[320px] shrink-0 snap-start lg:w-auto lg:max-w-none">
                  <PropertyCard property={property} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── งบบ้านจากค่างวด ── */}
      <BudgetPicker facets={facets} homes={budgetHomes(available)} />

      {/* ── ทรัพย์แนะนำ (แท็บตามประเภท) ── */}
      {recommendedProperties.length > 0 && <PropertyTabsSection initialProperties={recommendedProperties} totalCount={propertyCount} />}

      {/* ── หมู่บ้าน 3 มิติ + ตัวเลขสำคัญ ── */}
      <EstateStage pins={available.slice(0, 3).map(toPin)} stats={stats} />

      {/* ── ทำเลยอดฮิต ── */}
      {locations.length > 0 && (
        <section className={`${SHELL} py-16 sm:py-24`}>
          <SectionHeading title="ทำเลยอดฮิต" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {locations.slice(0, 6).map((loc, i) => {
              // ทำเลที่มีหน้าของตัวเองบอกจำนวนได้ ทำเลที่ต้องพาไปหน้าอำเภอไม่บอก เพราะจะเป็นจำนวนของทั้งอำเภอ
              const own = getAreaByName(loc.displayName) ?? getAreaByName(loc.displayName.split(' ')[0]);
              const area = own ?? getAreaByName(loc.district || loc.province);
              const count = own ? areaListings(cards, own).length : 0;
              return (
                <Link
                  key={loc.id}
                  href={area ? areaPath(area) : `/properties?location=${encodeURIComponent(loc.district || loc.province)}`}
                  className={`photo-open group relative flex aspect-square items-end overflow-hidden rounded-[24px] bg-ink text-white no-underline sm:aspect-[4/3] lg:aspect-auto lg:h-[300px] ${AREA_SPAN[i]}`}
                >
                  {loc.imageUrl && (
                    <OptimizedImage src={loc.imageUrl} alt="" fill sizes={`(max-width: 1024px) 50vw, ${AREA_SPAN[i] ? 660 : 330}px`} className="tile-zoom object-cover" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 via-55% to-transparent" aria-hidden="true" />
                  <span className="relative p-4 sm:p-6">
                    <span className="block text-xl font-semibold leading-tight sm:text-[28px]">{loc.displayName}</span>
                    {count > 0 && <span className="mt-1 block text-[15px] tabular-nums text-white/85">{count.toLocaleString('th-TH')} รายการ</span>}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ── บทความน่าสนใจ ── */}
      {blogs.length > 0 && (
        <section className={`${SHELL} pb-16 sm:pb-24`}>
          <SectionHeading title="บทความน่าสนใจ" href="/blogs" />
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-3">
            {blogs.map((blog) => <BlogCard key={blog.id} blog={blog} />)}
          </div>
        </section>
      )}

      {/* ── บริการสินเชื่อ และช่องทางคุยกับทีมงาน ── */}
      <section aria-labelledby="help-title" className="mx-auto max-w-[1360px] px-3 pb-5 sm:px-5">
        <div className="grid gap-12 rounded-[36px] bg-blue-900 px-6 py-14 text-white sm:px-12 sm:py-20 lg:grid-cols-[1.25fr_1fr] lg:gap-20 lg:px-16">
          <div>
            <h2 id="help-title" className="m-0 max-w-[15ch] text-balance text-[clamp(32px,4.4vw,60px)] font-semibold leading-[1.22] tracking-[-0.02em]">ซื้อบ้านไม่ใช่แค่หาทรัพย์ แต่ต้องผ่อนไหวด้วย</h2>
            <p className="mt-5 max-w-[42ch] text-pretty text-[17px] leading-relaxed text-white/85">
              ทีมงานพร้อมตอบตลอด 24 ชั่วโมง ให้บริการในชลบุรี ฉะเชิงเทรา ระยอง ปทุมธานี และกรุงเทพมหานคร
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href={PRIMARY_CHAT_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-14 items-center rounded-full bg-white px-8 text-[17px] font-semibold text-ink no-underline hover:bg-lamp">
                ปรึกษาฟรีผ่าน {PRIMARY_CHAT_LABEL}
              </a>
              <Link href="/loan-services" className="inline-flex min-h-14 items-center rounded-full bg-white/15 px-8 text-[17px] font-semibold text-white no-underline hover:bg-white/25">
                ดูบริการสินเชื่อ
              </Link>
            </div>
          </div>
          <ul className="m-0 grid list-none content-end gap-3 p-0">
            {SERVICES.map((title) => (
              <li key={title} className="rounded-[20px] bg-white/10 px-6 py-5 text-lg font-medium leading-snug sm:text-xl">{title}</li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
