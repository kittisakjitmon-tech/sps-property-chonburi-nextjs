'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { Pause, Play } from 'lucide-react';
import OptimizedImage from '@/components/OptimizedImage';
import type { HomeBanner } from '@/lib/homeBanners';

/**
 * แบนเนอร์บนสุดของหน้าแรก ใช้รูปที่แอดมินอัปโหลด แสดงเต็มใบ 16:9 ไม่ตัดขอบและไม่มีอะไรทับ
 * - จอใหญ่: เรียงเป็นแผงเหมือนแถวบ้าน ใบที่เลือกกางเต็ม ใบอื่นหุบเป็นแถบรูปบ้านพร้อมชื่อ เปลี่ยนเองทุก 7 วินาที
 *   (หยุดเมื่อชี้ โฟกัส หรือเลื่อนพ้นจอ)
 * - มือถือและแท็บเล็ต: ปัดซ้ายขวาด้วยการเลื่อนของเบราว์เซอร์เอง
 * - รูปแรกมากับ HTML รูปอื่นโหลดหลังหน้าโหลดเสร็จ บนมือถือโหลดรอไว้แค่ใบถัดไป ที่เหลือโหลดเมื่อเริ่มปัด
 */
export default function BannerPanels({ banners }: { banners: HomeBanner[] }) {
  const count = banners.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const [open, setOpen] = useState(0);
  const [loaded, setLoaded] = useState(1);
  const [stopped, setStopped] = useState(false);
  const [away, setAway] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    const start = () => { timer = window.setTimeout(() => setLoaded((n) => Math.max(n, window.matchMedia('(max-width: 1023px)').matches ? 2 : count)), 200); };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => { window.clearTimeout(timer); window.clearTimeout(hoverTimer.current); window.removeEventListener('load', start); };
  }, [count]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting), { threshold: 0.3 });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  if (count === 0) return null;

  return (
    <div
      ref={rootRef}
      role="group"
      aria-roledescription="carousel"
      aria-label="โปรโมชันและบริการ"
      className="banners"
      style={{ '--others': count - 1 } as CSSProperties}
      data-paused={stopped || away || undefined}
    >
      <div className="panels" onTouchStart={() => setLoaded(count)} onScroll={() => setLoaded(count)} onFocus={() => setLoaded(count)}>
        {banners.map(({ image, copy }, i) => {
          const isOpen = i === open;
          const banner = i < loaded && (
            <OptimizedImage
              src={image}
              alt={copy?.alt ?? `โปรโมชัน ${i + 1}`}
              fill
              sizes="(max-width: 1023px) 92vw, (max-width: 1720px) 70vw, 1240px"
              {...(i === 0 ? { loading: 'eager' as const, fetchPriority: 'high' as const, decoding: 'sync' as const } : { fetchPriority: 'low' as const })}
              className="object-contain"
            />
          );
          return (
            <div
              key={image}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} จาก ${count}`}
              className="panel"
              data-open={isOpen || undefined}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'mouse' || isOpen) return;
                hoverTimer.current = window.setTimeout(() => setOpen(i), 140);
              }}
              onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
            >
              {copy ? <Link href={copy.href} aria-label={copy.alt} className="panel-banner">{banner}</Link> : <div className="panel-banner">{banner}</div>}
              <button type="button" className="panel-tab" aria-label={`เปิดแบนเนอร์ ${copy?.label ?? i + 1}`} onClick={() => setOpen(i)}>
                {loaded === count && <OptimizedImage src={copy?.photo ?? image} alt="" fill loading="lazy" fetchPriority="low" sizes="560px" className="object-cover" />}
                <span aria-hidden="true">{copy?.label ?? `โปรโมชัน ${i + 1}`}</span>
              </button>
            </div>
          );
        })}
      </div>
      {count > 1 && (
        <div className="panels-timer">
          {banners.map(({ image }, i) => (
            <span key={image} aria-hidden="true">{i === open && <i onAnimationEnd={() => setOpen((open + 1) % count)} />}</span>
          ))}
          <button type="button" onClick={() => setStopped(!stopped)} aria-label={stopped ? 'เล่นแบนเนอร์อัตโนมัติ' : 'หยุดเล่นอัตโนมัติ'}>
            {stopped ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      )}
    </div>
  );
}
