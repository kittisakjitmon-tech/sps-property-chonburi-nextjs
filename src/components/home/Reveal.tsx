'use client';

import { useEffect, useRef, type ElementType, type ReactNode } from 'react';

/**
 * เอฟเฟกต์ landing page ด้วย anime.js: ค่อย ๆ เลื่อนขึ้นเมื่อเลื่อนหน้ามาถึง
 * - ถ้าข้างในมี [data-reveal] จะเล่นทีละชิ้นต่อกัน (stagger) ไม่มีก็เล่นทั้งก้อน
 * - ผู้ใช้ที่ตั้ง "ลดการเคลื่อนไหว" ในเครื่อง จะไม่มีแอนิเมชัน
 * - ซ่อนด้วย JS ตอน mount เท่านั้น ถ้า JS ไม่ทำงานเนื้อหายังแสดงปกติ
 */
export default function Reveal({
  children,
  as: Tag = 'div',
  id,
  className,
  y = 28,
  staggerMs = 90,
  delayMs = 0,
}: {
  children: ReactNode;
  as?: ElementType;
  id?: string;
  className?: string;
  y?: number;
  staggerMs?: number;
  delayMs?: number;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    const targets = items.length ? items : [root];
    // ชิ้นที่อยู่บนจอแล้วตอนโหลด ไม่ต้องซ่อน (กันกระพริบ)
    if (root.getBoundingClientRect().top < window.innerHeight * 0.9) {
      if (delayMs === 0) return;
    }
    targets.forEach((el) => { el.style.opacity = '0'; el.style.transform = `translateY(${y}px)`; });

    let cancelled = false;
    let fallback: number | undefined;
    let animation: { cancel: () => void } | undefined;
    let done = false;
    // กันเนื้อหาค้างโปร่งใส: ถ้าแอนิเมชันไม่จบตามเวลา (แท็บถูกพัก, โหลด anime.js ไม่ได้) ให้หยุดแอนิเมชันแล้วแสดงทันที
    const showAll = () => {
      if (done) return;
      done = true;
      window.clearTimeout(fallback);
      animation?.cancel();
      targets.forEach((el) => { el.style.opacity = ''; el.style.transform = ''; });
    };
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const duration = 750;
      fallback = window.setTimeout(showAll, delayMs + staggerMs * targets.length + duration + 800);
      import('animejs')
        .then(({ animate, stagger }) => {
          if (cancelled) return;
          animation = animate(targets, {
            opacity: [0, 1],
            translateY: [y, 0],
            duration,
            delay: stagger(staggerMs, { start: delayMs }),
            ease: 'outCubic',
            onComplete: showAll,
          });
        })
        .catch(showAll);
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    observer.observe(root);
    return () => { cancelled = true; observer.disconnect(); showAll(); };
  }, [y, staggerMs, delayMs]);

  return <Tag ref={ref} id={id} className={className}>{children}</Tag>;
}
