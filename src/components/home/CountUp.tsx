'use client';

import { useEffect, useRef } from 'react';

/**
 * ตัวเลขนับขึ้นจาก 0 เมื่อเลื่อนมาถึง (anime.js) เช่น "1,200+" → 0…1,200+
 * ค่าที่ไม่ใช่ตัวเลขล้วน (เช่น "24/7") แสดงตามเดิม และแสดงค่าจริงเสมอถ้า JS ไม่ทำงาน
 */
export default function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const match = value.match(/^([\d,]+)(\D*)$/);
    if (!el || !match || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = Number(match[1].replace(/,/g, ''));
    const suffix = match[2];
    if (!Number.isFinite(target) || target <= 0) return;

    let cancelled = false;
    let fallback: number | undefined;
    let animation: { cancel: () => void } | undefined;
    // กันตัวเลขค้างระหว่างนับ (แท็บถูกพัก, โหลด anime.js ไม่ได้): หยุดนับแล้วตั้งค่าจริงเมื่อเกินเวลา
    const showFinal = () => {
      window.clearTimeout(fallback);
      animation?.cancel();
      el.textContent = value;
    };
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      fallback = window.setTimeout(showFinal, 2600);
      import('animejs')
        .then(({ animate }) => {
          if (cancelled) return;
          const counter = { n: 0 };
          el.textContent = `0${suffix}`;
          animation = animate(counter, {
            n: target,
            duration: 1600,
            ease: 'outExpo',
            onUpdate: () => { el.textContent = `${Math.round(counter.n).toLocaleString('th-TH')}${suffix}`; },
            onComplete: showFinal,
          });
        })
        .catch(showFinal);
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => { cancelled = true; observer.disconnect(); showFinal(); };
  }, [value]);

  return <span ref={ref} className={className}>{value}</span>;
}
