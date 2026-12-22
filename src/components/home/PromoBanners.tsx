'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import OptimizedImage from '@/components/OptimizedImage';

/**
 * แบนเนอร์บนสุดของหน้าแรก (hero_slides ใน Firestore มีข้อความอยู่ในรูปแล้ว จึงไม่ตัดขอบและไม่วางข้อความทับ)
 * - เรียงเป็นวง ใบกลางเต็มใบ ใบข้างเอียงโผล่สองฝั่ง (CSS 3D ล้วน ไม่ใช้ three.js)
 * - ใบแรกมากับ HTML จากเซิร์ฟเวอร์ ใบอื่นโหลดหลังหน้าโหลดเสร็จ
 * - เวลาเล่นอัตโนมัติคือแอนิเมชันของแถบบอกตำแหน่ง: แถบเต็มแล้วไปใบถัดไป หยุดแถบ = หยุดเล่น
 */

const mod = (value: number, count: number) => ((value % count) + count) % count;

/** ระยะจากใบกลางแบบวน เช่น 6 ใบ: -2 -1 0 1 2 3 */
function ringOffset(index: number, current: number, count: number) {
  const forward = mod(index - current, count);
  return forward > count / 2 ? forward - count : forward;
}

export default function PromoBanners({ banners }: { banners: string[] }) {
  const count = banners.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ id: -1, x: 0, time: 0, moved: false });
  const [current, setCurrent] = useState(0);
  // ใบที่เริ่มโหลดรูปแล้ว
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [stopped, setStopped] = useState(false);
  const [away, setAway] = useState(false);
  // สัดส่วนกรอบตามรูปจริง แบนเนอร์ปัจจุบันเป็น 16:9 ทั้งหมด
  const [ratio, setRatio] = useState(16 / 9);

  const loadAround = (index: number) => setLoaded((previous) => {
    const next = new Set(previous);
    [index - 1, index, index + 1].forEach((i) => next.add(mod(i, count)));
    return next.size === previous.size ? previous : next;
  });

  const goTo = (index: number) => {
    const next = mod(index, count);
    setCurrent(next);
    loadAround(next);
  };

  // ใบข้าง ๆ เริ่มโหลดเมื่อหน้าโหลดครบและเบราว์เซอร์ว่าง จึงไม่แย่งเน็ตกับแบนเนอร์ใบแรก
  useEffect(() => {
    if (count < 2) return;
    let timer: number | undefined;
    const start = () => {
      timer = window.setTimeout(() => setLoaded((previous) => new Set([...previous, 1, count - 1])), 300);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => { window.clearTimeout(timer); window.removeEventListener('load', start); };
  }, [count]);

  // เลื่อนพ้นจอแล้วหยุดเล่น
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting), { threshold: 0.2 });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const onPointerDown = (event: ReactPointerEvent) => {
    if (count < 2 || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, time: event.timeStamp, moved: false };
  };
  const onPointerMove = (event: ReactPointerEvent) => {
    const stage = stageRef.current;
    if (!stage || drag.current.id !== event.pointerId) return;
    const dx = event.clientX - drag.current.x;
    if (!drag.current.moved) {
      if (Math.abs(dx) < 8) return;
      drag.current.moved = true;
      stage.setPointerCapture(event.pointerId);
      stage.dataset.dragging = '';
    }
    stage.style.setProperty('--drag', String(Math.max(-1, Math.min(1, dx / stage.clientWidth))));
  };
  const endDrag = (event: ReactPointerEvent) => {
    const stage = stageRef.current;
    if (!stage || drag.current.id !== event.pointerId) return;
    const dx = event.clientX - drag.current.x;
    const speed = Math.abs(dx) / Math.max(1, event.timeStamp - drag.current.time);
    drag.current.id = -1;
    delete stage.dataset.dragging;
    stage.style.removeProperty('--drag');
    if (event.type === 'pointerup' && drag.current.moved && (Math.abs(dx) > stage.clientWidth * 0.18 || (speed > 0.45 && Math.abs(dx) > 24))) {
      goTo(current + (dx < 0 ? 1 : -1));
    }
  };

  if (count === 0) return null;

  return (
    <div
      ref={rootRef}
      role="group"
      aria-roledescription="carousel"
      aria-label="โปรโมชันและบริการ"
      className="banner"
      data-paused={stopped || away || undefined}
      style={{ '--ratio': ratio } as CSSProperties}
    >
      <div
        ref={stageRef}
        className="banner-stage"
        aria-live={stopped ? 'polite' : 'off'}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {banners.map((banner, i) => {
          const offset = ringOffset(i, current, count);
          const side = Math.abs(offset) === 1;
          return (
            <div
              key={banner}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} จาก ${count}`}
              aria-hidden={offset !== 0}
              className="banner-slide"
              data-far={Math.abs(offset) > 1 || undefined}
              style={{ '--o': offset, zIndex: 10 - Math.abs(offset) } as CSSProperties}
              onClick={side ? () => { if (!drag.current.moved) goTo(i); } : undefined}
            >
              {loaded.has(i) && (
                <OptimizedImage
                  src={banner}
                  alt={`โปรโมชัน ${i + 1}`}
                  fill
                  sizes="(max-width: 767px) 100vw, (max-width: 1500px) 75vw, 1180px"
                  loading="eager"
                  fetchPriority={i === 0 ? 'high' : 'low'}
                  className="object-cover"
                  onLoad={i === 0 ? (event) => {
                    const { naturalWidth, naturalHeight } = event.currentTarget;
                    const actual = naturalWidth / naturalHeight;
                    if (naturalHeight && Math.abs(actual - ratio) > 0.03) setRatio(actual);
                  } : undefined}
                />
              )}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="banner-controls">
          <button type="button" aria-label="แบนเนอร์ก่อนหน้า" onClick={() => goTo(current - 1)} className="banner-button">
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="flex items-center">
            {banners.map((banner, i) => (
              <button
                key={banner}
                type="button"
                aria-label={`ไปแบนเนอร์ที่ ${i + 1}`}
                aria-current={i === current || undefined}
                onClick={() => goTo(i)}
                className="banner-dot"
              >
                <span>{i === current && <i onAnimationEnd={() => goTo(current + 1)} />}</span>
              </button>
            ))}
          </div>
          <button type="button" aria-label="แบนเนอร์ถัดไป" onClick={() => goTo(current + 1)} className="banner-button">
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={stopped ? 'เล่นแบนเนอร์อัตโนมัติ' : 'หยุดเล่นอัตโนมัติ'}
            onClick={() => setStopped(!stopped)}
            className="banner-button banner-toggle"
          >
            {stopped ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      )}
    </div>
  );
}
