'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-5 py-16 text-center text-ink">
      <h1 className="m-0 text-3xl font-medium">โหลดหน้านี้ไม่สำเร็จ</h1>
      <p className="mt-3 text-slate-ink">การเชื่อมต่อข้อมูลขัดข้องชั่วคราว ลองใหม่อีกครั้งได้เลย</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="min-h-[52px] rounded bg-blue-900 px-7 font-semibold text-white hover:bg-ink">ลองใหม่</button>
        <Link href="/properties" className="inline-flex min-h-[52px] items-center rounded border border-blue-900 px-7 font-semibold text-blue-900 no-underline hover:bg-mist">ดูทรัพย์ทั้งหมด</Link>
      </div>
    </div>
  );
}
