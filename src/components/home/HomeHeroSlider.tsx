'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getHeroSlidesOnce } from '@/lib/firestore';
import { getOptimizedImageUrl, isValidImageUrl } from '@/lib/cloudinary';
import OptimizedImage from '@/components/OptimizedImage';

/**
 * Hero แบบสไลด์ (ดีไซน์ "แบบผสม")
 * - ภาพจาก hero_slides ใน Firestore เป็นแบนเนอร์ที่มีข้อความในรูปอยู่แล้ว จึงไม่วางหัวข้อทับ
 *   แสดงเต็มความกว้างจอ สัดส่วนกรอบตามรูปจริง (แนะนำแบนเนอร์เว็บ 1920×640)
 * - ปุ่มเลื่อน/จุดซ้อนบนแบนเนอร์ และเว้นที่ด้านล่างให้กล่องค้นหา (page.tsx) วางคร่อมโดยไม่บังแบนเนอร์
 * - ถ้ายังไม่มีแบนเนอร์ แสดงหัวข้อ 3 ชุดบนพื้นกรมท่าแทน
 */

const MESSAGES = [
  { eyebrow: 'ซื้อ · เช่า · ผ่อนตรง', title: 'ค้นหาบ้านและคอนโด\nอมตะซิตี้ ชลบุรี', sub: 'ซื้อ เช่า ผ่อนตรง พร้อมบริการปรึกษาสินเชื่อ' },
  { eyebrow: 'ผ่อนตรง', title: 'บ้านผ่อนตรง\nพร้อมบริการปรึกษาสินเชื่อ', sub: 'บริการสินเชื่อครบวงจร ดูแลทุกขั้นตอน' },
  { eyebrow: 'ปรึกษาหนี้ฟรี', title: 'รับปิดหนี้ รวมหนี้\nผ่อนทางเดียว', sub: 'รับปรึกษาภาระหนี้สินเกินรายได้ ในชลบุรี ฉะเชิงเทรา ระยอง ปทุมธานี และกรุงเทพฯ' },
];

const INTERVAL_MS = 6000;

type SlideImage = { imageUrl?: string; image?: string; url?: string };

function slideImageUrl(slide: SlideImage) {
  const raw = slide.imageUrl || slide.image || slide.url || '';
  if (raw && isValidImageUrl(raw)) return getOptimizedImageUrl(raw, { width: 1920 }) || raw;
  return raw;
}

export default function HomeHeroSlider() {
  // null = กำลังโหลด (แสดงกรอบเปล่า), [] = ไม่มีแบนเนอร์ (ใช้หัวข้อสำรอง)
  const [banners, setBanners] = useState<string[] | null>(null);
  const [current, setCurrent] = useState(0);
  // สัดส่วนกรอบ = สัดส่วนแบนเนอร์จริง (อ่านจากรูปแรกที่โหลด) จึงเต็มจอโดยไม่ตัดภาพ
  // แบนเนอร์เว็บที่แนะนำ: 1920×640 (3:1) ตอนนี้แบนเนอร์เดิมเป็น 16:9
  const [ratio, setRatio] = useState(16 / 9);
  const [paused, setPaused] = useState(false);
  const timer = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const count = banners === null ? 1 : banners.length || MESSAGES.length;

  useEffect(() => {
    let active = true;
    getHeroSlidesOnce()
      .then((list) => {
        const urls = list.map((slide) => slideImageUrl(slide as SlideImage)).filter(Boolean);
        if (!active) return;
        setBanners(urls);
        setCurrent(0);
      })
      .catch(() => { if (active) setBanners([]); });
    return () => { active = false; };
  }, []);

  const restart = useCallback(() => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    if (paused || count < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer.current = window.setInterval(() => setCurrent((i) => (i + 1) % count), INTERVAL_MS);
  }, [count, paused]);

  useEffect(() => {
    restart();
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, [restart]);

  const goTo = (index: number) => {
    setCurrent((index + count) % count);
    restart();
  };


  return (
    <section
      aria-roledescription="carousel"
      aria-label="ภาพไฮไลต์"
      className="relative overflow-hidden bg-[#0B1F4D]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      // มือถือ: ปัดซ้าย/ขวาเพื่อเปลี่ยนสไลด์ (ซ่อนปุ่มลูกศรบนจอเล็ก)
      onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX; }}
      onTouchEnd={(event) => {
        if (touchStartX.current == null) return;
        const dx = event.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 40) goTo(current + (dx < 0 ? 1 : -1));
      }}
    >
      <h1 className="sr-only">ค้นหาบ้านและคอนโด อมตะซิตี้ ชลบุรี</h1>

      <div className="relative">
        {/* แบนเนอร์เต็มความกว้างจอ ไม่ตัดภาพ */}
        <div className="relative w-full overflow-hidden bg-[#0B1F4D]" style={{ aspectRatio: ratio }}>
          {Array.from({ length: count }, (_, i) => {
            const on = i === current;
            const banner = banners?.[i];
            const message = MESSAGES[i % MESSAGES.length];
            return (
              <div
                key={banner || `message-${i}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} จาก ${count}`}
                aria-hidden={!on}
                className={`absolute inset-0 transition-opacity duration-700 ease-out ${on ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
              >
                {banner ? (
                  <OptimizedImage
                    src={banner}
                    alt={`แบนเนอร์ ${i + 1}`}
                    fill
                    sizes="100vw"
                    priority={i === 0}
                    className="object-cover"
                    onLoad={i === 0 ? (event) => {
                      const img = event.currentTarget;
                      if (img.naturalWidth && img.naturalHeight) setRatio(img.naturalWidth / img.naturalHeight);
                    } : undefined}
                  />
                ) : banners === null ? null : (
                  <div className="flex h-full flex-col justify-center px-6 text-white sm:px-12">
                    <p className="mb-3 text-sm font-semibold text-[#BFD3FF]">{message.eyebrow}</p>
                    <h2 className="m-0 whitespace-pre-line text-balance text-[clamp(26px,4.6vw,48px)] font-bold leading-[1.2] tracking-[-0.02em]">
                      {message.title}
                    </h2>
                    <p className="mt-3 max-w-[520px] text-pretty text-[15px] text-[#E3EBFF] sm:text-[17px]">{message.sub}</p>
                  </div>
                )}
              </div>
            );
          })}

          {count > 1 && (
            <>
              {/* ลูกศรซ้าย/ขวา ซ้อนบนแบนเนอร์ (จอใหญ่เท่านั้น มือถือใช้ปัด) */}
              <button
                type="button"
                aria-label="สไลด์ก่อนหน้า"
                onClick={() => goTo(current - 1)}
                className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm hover:bg-black/55 sm:flex"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="สไลด์ถัดไป"
                onClick={() => goTo(current + 1)}
                className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm hover:bg-black/55 sm:flex"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>

            </>
          )}
        </div>

        {/* จุดบอกสไลด์: มือถืออยู่ใต้แบนเนอร์ (ไม่ทับข้อความในภาพ), จอใหญ่ซ้อนกลางขอบล่างของแบนเนอร์ */}
        {count > 1 && (
          <div className="mx-auto mt-1 flex w-fit items-center rounded-full px-1 sm:absolute sm:bottom-14 sm:left-1/2 sm:mt-0 sm:-translate-x-1/2 sm:bg-black/35 sm:backdrop-blur-sm">
            {Array.from({ length: count }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`ไปสไลด์ที่ ${i + 1}`}
                aria-current={i === current}
                onClick={() => goTo(i)}
                className="flex h-8 w-7 items-center justify-center sm:w-8"
              >
                <span className={`block h-1 rounded-sm transition-all duration-300 ${i === current ? 'w-5 bg-white' : 'w-2 bg-white/60'}`} />
              </button>
            ))}
          </div>
        )}

        {/* ที่ว่างให้กล่องค้นหาวางคร่อม (page.tsx ใช้ -mt-12) */}
        <div className="h-12" aria-hidden="true" />
      </div>
    </section>
  );
}
