'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * iframe ที่โหลดเมื่อเลื่อนมาใกล้ถึง
 * loading="lazy" ของเบราว์เซอร์เริ่มโหลดล่วงหน้าไกลมากบนเน็ตมือถือ แผนที่จึงแย่งเน็ตกับรูปหลักของหน้า
 */
export default function NearFrame({ src, title }: { src: string; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (near || !box.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNear(true);
    }, { rootMargin: '300px 0px' });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [near]);

  return (
    <div ref={box} className="h-full w-full">
      {near && <iframe title={title} src={src} className="h-full w-full border-0" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />}
    </div>
  );
}
