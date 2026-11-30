import type { Metadata } from "next";

export const dynamic = 'force-dynamic';
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  Handshake,
  Home as HomeIcon,
  Lightbulb,
  MapPin,
  Trophy,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import {
  getFeaturedBlogs,
  getFeaturedProperties,
  getPopularLocationsOnce,
  getPropertiesCount,
  getRecentProperties,
} from "@/lib/firestore";
import { generateBlogSlug } from "@/lib/blogSlug";
import { propertyCreatedTime } from "@/lib/propertySearch";
import HomeHeroSlider from "@/components/home/HomeHeroSlider";
import HomeListingCard from "@/components/home/HomeListingCard";
import HomeSearch from "@/components/HomeSearch";
import OptimizedImage from "@/components/OptimizedImage";
import CountUp from "@/components/home/CountUp";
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
  { Icon: CheckCircle2, title: "รับปิดหนี้ รวมหนี้ ผ่อนทางเดียว" },
  { Icon: Building2, title: "บริการสินเชื่อครบวงจร ดูแลทุกขั้นตอน" },
  { Icon: Lightbulb, title: "รับปรึกษาภาระหนี้สินเกินรายได้" },
  { Icon: Handshake, title: "บริการครบวงจรทุกขั้นตอน" },
];

const WHY_SPS = [
  { Icon: HomeIcon, title: "ทรัพย์ครบ", desc: "ทุกประเภท", color: "bg-blue-100 text-blue-700" },
  { Icon: Wallet, title: "ปิดหนี้", desc: "รวมหนี้ได้", color: "bg-emerald-100 text-emerald-700" },
  { Icon: BadgeCheck, title: "ครบวงจร", desc: "ดูแลจบ", color: "bg-purple-100 text-purple-700" },
  { Icon: MapPin, title: "รู้ทำเล", desc: "ชลบุรี", color: "bg-amber-100 text-amber-700" },
  { Icon: Zap, title: "ตอบเร็ว", desc: "24/7", color: "bg-cyan-100 text-cyan-700" },
  { Icon: Trophy, title: "12 ปี", desc: "ประสบการณ์", color: "bg-rose-100 text-rose-700" },
];

const NEW_LISTING_MS = 7 * 24 * 60 * 60 * 1000;

/** ทรัพย์ที่ลงไม่เกิน 7 วัน แสดงป้าย "ใหม่" */
function isNewListing(property: Parameters<typeof propertyCreatedTime>[0]) {
  return Date.now() - propertyCreatedTime(property) < NEW_LISTING_MS;
}

/** หัวข้อ section + ลิงก์ "ดูทั้งหมด" */
function SectionHeading({ title, count, href }: { title: string; count?: string; href?: string }) {
  return (
    <div data-reveal className="mb-5 flex flex-wrap items-baseline justify-between gap-4">
      <div className="flex items-baseline gap-3">
        <h2 className="m-0 text-[28px] font-bold tracking-[-0.01em] text-[#0F1B3D]">{title}</h2>
        {count && <span className="text-sm text-[#4A5878] tabular-nums">{count}</span>}
      </div>
      {href && (
        <Link href={href} className="inline-flex min-h-[44px] items-center gap-1 text-[15px] font-semibold text-blue-900 hover:underline">
          ดูทั้งหมด <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  // ดึงเท่าที่ใช้จริง: ล่าสุด 30 รายการ (ใช้ทั้ง section "บ้านล่าสุด" และ fallback ของ "ทรัพย์แนะนำ")
  const [recentProperties, featuredProperties, propertyCount, blogs, locations] = await Promise.all([
    getRecentProperties(30),
    getFeaturedProperties(6),
    getPropertiesCount(),
    getFeaturedBlogs(3),
    getPopularLocationsOnce(),
  ]);

  const newProperties = recentProperties.slice(0, 6);
  const latestIds = new Set(newProperties.map((property) => property.id));
  // ถ้ามีทรัพย์ที่ตั้ง featured ไว้ให้ใช้ชุดนั้น ถ้าไม่มีให้ใช้รายการถัดไปที่ไม่ซ้ำกับ "บ้านล่าสุด"
  const recommendedProperties = featuredProperties.length > 0
    ? featuredProperties
    : recentProperties.filter((property) => !latestIds.has(property.id)).slice(0, 18);

  const stats = [
    { Icon: Building2, value: propertyCount.toLocaleString('th-TH'), label: "ทรัพย์ในระบบ" },
    { Icon: Award, value: "12+", label: "ปีประสบการณ์" },
    { Icon: Users, value: "1,200+", label: "ลูกค้า" },
    { Icon: Clock, value: "24/7", label: "บริการ" },
  ];

  return (
    <main className="min-h-screen bg-white text-[#0F1B3D]">
      {/* ── Hero: สไลด์ + กล่องค้นหาคร่อมขอบล่าง ── */}
      <HomeHeroSlider />
      <Reveal className="relative z-[4] mx-auto -mt-12 max-w-[1200px] px-4 sm:px-6" delayMs={200} y={24}>
        <HomeSearch />
      </Reveal>

      {/* ── ตัวเลขสำคัญ ── */}
      <section aria-label="ตัวเลขสำคัญ" className="mx-auto max-w-[1200px] px-4 pb-10 pt-8 sm:px-6 sm:pb-14">
        <Reveal className="grid grid-cols-2 gap-px overflow-hidden rounded border border-blue-900 bg-[#3B5BA9] md:grid-cols-4">
          {stats.map(({ Icon, value, label }) => (
            <div key={label} data-reveal className="flex items-center gap-4 bg-blue-900 p-5 sm:p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/10">
                <Icon className="h-6 w-6 text-yellow-400" aria-hidden="true" />
              </span>
              <div>
                <div className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-yellow-400 tabular-nums sm:text-[32px]"><CountUp value={value} /></div>
                <div className="mt-0.5 text-sm text-[#DBE6FF]">{label}</div>
              </div>
            </div>
          ))}
        </Reveal>
      </section>

      {/* ── บ้านล่าสุด ── */}
      {newProperties.length > 0 && (
        <Reveal as="section" id="latest" className="mx-auto max-w-[1200px] px-4 pb-10 sm:px-6 sm:pb-14">
          <SectionHeading title="บ้านล่าสุด" count={`${newProperties.length} ทรัพย์`} href="/properties" />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {newProperties.map((property) => (
              <div key={property.id} data-reveal className="flex">
                <HomeListingCard property={property} isNew={isNewListing(property)} />
              </div>
            ))}
          </div>
        </Reveal>
      )}

      {/* ── ทรัพย์แนะนำ (แท็บตามประเภท) ── */}
      <div className="border-t border-[#DCE4F2]">
        <PropertyTabsSection initialProperties={recommendedProperties} totalCount={propertyCount} />
      </div>

      {/* ── บริการ ── */}
      <section className="border-y border-[#DCE4F2] bg-[#F2F6FF]">
        <Reveal className="mx-auto grid max-w-[1200px] items-start gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2 lg:gap-12">
          <div data-reveal>
            <h2 className="m-0 text-balance text-[28px] font-bold tracking-[-0.01em]">ซื้อบ้านไม่ใช่แค่หาทรัพย์ แต่ต้องผ่อนไหวด้วย</h2>
            <p className="mt-4 max-w-[460px] text-pretty text-base text-[#4A5878]">
              ให้บริการในชลบุรี ฉะเชิงเทรา ระยอง ปทุมธานี และกรุงเทพมหานคร
            </p>
            <a
              href={PRIMARY_CHAT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-[48px] items-center rounded bg-blue-900 px-6 text-base font-semibold text-white hover:bg-blue-800"
            >
              ปรึกษาฟรี
            </a>
          </div>
          <ul className="m-0 grid list-none gap-px overflow-hidden rounded border border-[#DCE4F2] bg-[#DCE4F2] p-0">
            {SERVICES.map(({ Icon, title }) => (
              <li key={title} data-reveal className="flex items-center gap-4 bg-white px-5 py-4 text-base font-medium">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                  <Icon className="h-5 w-5 text-blue-900" aria-hidden="true" />
                </span>
                {title}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* ── ทำไมต้อง SPS ── */}
      <Reveal as="section" className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14">
        <h2 data-reveal className="mb-5 mt-0 text-[28px] font-bold tracking-[-0.01em]">ทำไมต้อง SPS</h2>
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded border border-[#DCE4F2] bg-[#DCE4F2] sm:grid-cols-2 lg:grid-cols-3">
          {WHY_SPS.map(({ Icon, title, desc, color }) => (
            <div key={title} data-reveal className="flex items-center gap-4 bg-white p-5 sm:p-6">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color}`}>
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <div className="text-lg font-semibold text-blue-900">{title}</div>
                <div className="mt-0.5 text-[15px] text-[#4A5878]">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      {/* ── ทำเลยอดฮิต ── */}
      {locations.length > 0 && (
        <Reveal as="section" className="mx-auto max-w-[1200px] px-4 pb-10 sm:px-6 sm:pb-14">
          <h2 data-reveal className="mb-5 mt-0 text-[28px] font-bold tracking-[-0.01em]">ทำเลยอดฮิต</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {locations.slice(0, 6).map((loc) => (
              <Link
                key={loc.id}
                href={`/properties?location=${encodeURIComponent(loc.district || loc.province)}`}
                data-reveal
                className="group relative aspect-[4/3] overflow-hidden rounded border border-[#DCE4F2] sm:aspect-video"
              >
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-900 to-blue-600">
                  <MapPin className="h-12 w-12 text-white/30" aria-hidden="true" />
                </div>
                {loc.imageUrl && (
                  <OptimizedImage
                    src={loc.imageUrl}
                    alt={loc.displayName}
                    fill
                    sizes="(max-width: 1024px) 50vw, 400px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2 text-white">
                  <span className="flex items-center gap-1.5 text-sm font-semibold drop-shadow sm:text-base">
                    <MapPin className="h-4 w-4 shrink-0 text-yellow-400" aria-hidden="true" />
                    {loc.displayName}
                  </span>
                  <ArrowRight className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </Reveal>
      )}

      {/* ── บทความน่าสนใจ ── */}
      {blogs.length > 0 && (
        <section className="border-t border-[#DCE4F2]">
          <Reveal className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14">
            <SectionHeading title="บทความน่าสนใจ" href="/blogs" />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {blogs.slice(0, 3).map((blog) => (
                <Link
                  key={blog.id}
                  href={`/blogs/${generateBlogSlug(blog)}`}
                  data-reveal
                  className="group overflow-hidden rounded border border-[#DCE4F2] bg-white"
                >
                  <div className="relative aspect-video bg-[#DCE4F2]">
                    {blog.images?.[0] && (
                      <OptimizedImage
                        src={blog.images[0]}
                        alt={blog.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 400px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <h3 className="m-0 p-4 text-base font-semibold leading-snug text-pretty line-clamp-2 group-hover:underline">
                    {blog.title}
                  </h3>
                </Link>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {/* ── CTA ── */}
      <section className="mx-auto max-w-[1200px] px-4 pb-12 sm:px-6 sm:pb-16">
        <Reveal className="flex flex-wrap items-center justify-between gap-6 rounded bg-blue-900 p-8 text-white sm:p-10">
          <div className="max-w-[560px]">
            <h2 className="m-0 text-balance text-[28px] font-bold tracking-[-0.01em]">ต้องการความช่วยเหลือในการหาบ้าน?</h2>
            <p className="mt-2 text-base text-[#DBE6FF]">ทีมงานพร้อมตอบตลอด 24 ชั่วโมง</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={PRIMARY_CHAT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center rounded bg-white px-6 text-base font-semibold text-blue-900 hover:opacity-90"
            >
              ปรึกษาผ่าน {PRIMARY_CHAT_LABEL}
            </a>
            <Link
              href="/properties"
              className="inline-flex min-h-[48px] items-center rounded border border-white px-6 text-base font-semibold text-white hover:bg-white/10"
            >
              ดูทรัพย์ทั้งหมด (<span className="tabular-nums">{propertyCount.toLocaleString('th-TH')}+</span>)
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
