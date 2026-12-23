'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import CountUp from '@/components/home/CountUp';
import type { EstatePin } from '@/components/home/EstateScene';

// three.js อยู่คนละก้อนกับหน้าแรก และดาวน์โหลดเมื่อเลื่อนใกล้ถึงฉากนี้เท่านั้น
const EstateScene = dynamic(() => import('@/components/home/EstateScene'), { ssr: false });

export type StageStat = { value: string; label: string };

type DeviceHints = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string };
  deviceMemory?: number;
};

/** เครื่องหรือเน็ตที่ไม่ควรโหลดฉาก 3 มิติ: ใช้ภาพนิ่งของฉากเดียวกันแทน */
function shouldUseStill() {
  const { connection, deviceMemory, hardwareConcurrency } = navigator as DeviceHints;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || connection?.saveData === true
    || /2g|3g/.test(connection?.effectiveType ?? '')
    || (deviceMemory ?? 8) < 4
    || (hardwareConcurrency ?? 8) < 4;
}

/**
 * ฉากหมู่บ้าน 3 มิติแบบตรึงจอ: เลื่อนลงแล้วบ้านผุด ฟ้ามืด ไฟหน้าต่างติดทีละบาน
 * พื้นที่ของฉากคงที่ตั้งแต่ HTML แรก จึงไม่มีอะไรขยับตอนโมเดลโหลดเสร็จ
 */
export default function EstateStage({ pins, stats }: { pins: EstatePin[]; stats: StageStat[] }) {
  const trackRef = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<'waiting' | 'model' | 'still'>('waiting');

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let timer: number | undefined;
    let lastScroll = 0;
    const onScroll = () => { lastScroll = performance.now(); };
    // สร้างโมเดลตอนที่ผู้ใช้หยุดเลื่อน การเลื่อนจึงไม่สะดุด แต่ไม่รอถ้าฉากเข้าจอแล้ว
    const mountWhenCalm = () => {
      const scrolling = performance.now() - lastScroll < 140;
      if (scrolling && track.getBoundingClientRect().top > window.innerHeight * 0.85) {
        timer = window.setTimeout(mountWhenCalm, 80);
        return;
      }
      setMode('model');
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (shouldUseStill()) { setMode('still'); return; }
      void import('@/components/home/EstateScene');
      window.addEventListener('scroll', onScroll, { passive: true });
      timer = window.setTimeout(mountWhenCalm, 80);
    }, { rootMargin: '90% 0px' });
    observer.observe(track);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <section ref={trackRef} data-estate-track data-mode={mode} aria-labelledby="estate-title" className="estate-track bg-night text-white">
      <div className="estate-stage isolate overflow-hidden">
        {mode === 'model' && <EstateScene pins={pins} onUnavailable={() => setMode('still')} />}
        {mode === 'still' && (
          <picture>
            <source media="(min-width: 1024px)" srcSet="/home/estate-wide.webp" />
            <img src="/home/estate-tall.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
          </picture>
        )}
        <div className="estate-veil pointer-events-none absolute inset-0 z-[1]" aria-hidden="true" />

        {/* ข้อความอยู่เหนือโมเดล แต่ปล่อยให้คลิกทะลุช่องว่างไปถึงป้ายราคาบนโมเดลได้ */}
        <div className="pointer-events-none relative z-[3] mx-auto flex h-full max-w-[1360px] flex-col px-5 sm:px-8">
          <div className="pt-10 sm:pt-14 lg:my-auto lg:pt-0">
            <h2 id="estate-title" className="m-0 w-fit text-[clamp(36px,5.4vw,76px)] font-semibold leading-[1.2] tracking-[-0.02em]">
              เลือกบ้าน<br />ที่อยากกลับไปทุกเย็น
            </h2>
            {pins.length > 0 && (
              <p className="mt-4 hidden w-fit text-[17px] leading-relaxed text-[#C9D5F2] lg:block">ป้ายราคาบนโมเดลคือทรัพย์ลงใหม่ กดดูรายละเอียดได้</p>
            )}
            <Link
              href="/properties"
              className="pointer-events-auto mt-6 inline-flex min-h-14 items-center rounded-full bg-white px-8 text-[17px] font-semibold text-ink no-underline hover:bg-lamp"
            >
              ดูทรัพย์ทั้งหมด
            </Link>
          </div>
          <dl className="m-0 mt-auto grid grid-cols-2 border-t border-white/20 md:grid-cols-4 lg:mt-0">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1 py-4 sm:py-6">
                <dt className="text-[15px] text-[#C9D5F2]">{stat.label}</dt>
                <dd className="m-0 text-[clamp(28px,3.4vw,46px)] font-semibold leading-none tracking-[-0.02em] tabular-nums">
                  <CountUp value={stat.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
