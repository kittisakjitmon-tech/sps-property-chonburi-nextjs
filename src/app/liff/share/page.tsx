'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Liff } from '@line/liff';

/**
 * หน้า LIFF สำหรับส่งการ์ดทรัพย์ (Flex Message) เข้าแชท LINE ที่เลือก
 * เปิดผ่าน https://liff.line.me/{LIFF_ID}?id={propertyId}
 *
 * ตั้งค่าใน LINE Developers: LIFF endpoint = https://spspropertysolution.com/liff/share,
 * เปิด shareTargetPicker และใส่ LIFF ID ใน NEXT_PUBLIC_LIFF_ID
 */

const LIFF_ID = process.env.NEXT_PUBLIC_LIFF_ID?.trim() || '';

type Status =
  | { kind: 'loading'; message: string }
  | { kind: 'ready' }
  | { kind: 'sent' }
  | { kind: 'error'; message: string };

/** รหัส/ข้อความจาก LIFF (เช่น FORBIDDEN, INVALID_ARGUMENT) แสดงต่อท้าย เพื่อให้รู้สาเหตุ */
function describeLiffError(error: unknown) {
  if (!error || typeof error !== 'object') return '';
  const { code, message } = error as { code?: string; message?: string };
  const detail = [code, message].filter(Boolean).join(': ');
  return detail ? `\n(${detail})` : '';
}

function propertyIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const direct = params.get('id');
  if (direct) return direct;
  // ก่อน liff.init เสร็จ query จะอยู่ใน liff.state (เช่น "?id=abc")
  const state = params.get('liff.state');
  return state ? new URLSearchParams(state.replace(/^[^?]*\?/, '')).get('id') : null;
}

export default function LiffSharePage() {
  const [status, setStatus] = useState<Status>({ kind: 'loading', message: 'กำลังเชื่อมต่อ LINE…' });
  const liffRef = useRef<Liff | null>(null);
  const messageRef = useRef<unknown>(null);
  const autoOpenedRef = useRef(false);

  const share = useCallback(async () => {
    const liff = liffRef.current;
    if (!liff || !messageRef.current) return;
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await liff.shareTargetPicker([messageRef.current as any], { isMultiple: true });
      if (result) {
        setStatus({ kind: 'sent' });
        if (liff.isInClient()) setTimeout(() => liff.closeWindow(), 1200);
      } else {
        setStatus({ kind: 'ready' }); // ผู้ใช้กดปิดหน้าเลือกแชท
      }
    } catch (error) {
      console.error('shareTargetPicker error', error);
      setStatus({ kind: 'error', message: `ส่งการ์ดไม่สำเร็จ กรุณาลองใหม่อีกครั้ง${describeLiffError(error)}` });
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!LIFF_ID) {
        setStatus({ kind: 'error', message: 'ยังไม่ได้ตั้งค่า LIFF ID (NEXT_PUBLIC_LIFF_ID)' });
        return;
      }
      const id = propertyIdFromUrl();
      if (!id) {
        setStatus({ kind: 'error', message: 'ไม่พบรหัสทรัพย์ในลิงก์' });
        return;
      }
      try {
        const liff = (await import('@line/liff')).default;
        await liff.init({ liffId: LIFF_ID });
        liffRef.current = liff;
        if (!liff.isLoggedIn()) {
          setStatus({ kind: 'loading', message: 'กำลังเข้าสู่ระบบ LINE…' });
          liff.login({ redirectUri: window.location.href });
          return;
        }
        if (!liff.isApiAvailable('shareTargetPicker')) {
          setStatus({ kind: 'error', message: 'LINE เวอร์ชันนี้ยังส่งการ์ดไม่ได้ กรุณาอัปเดตแอป LINE หรือเปิดจากมือถือ' });
          return;
        }
        setStatus({ kind: 'loading', message: 'กำลังเตรียมการ์ด…' });
        const res = await fetch(`/api/property-flex/${encodeURIComponent(id)}`);
        if (!res.ok) throw new Error(`flex ${res.status}`);
        messageRef.current = await res.json();
        if (cancelled) return;
        setStatus({ kind: 'ready' });
        // เปิดหน้าเลือกแชทให้อัตโนมัติครั้งแรก (บางเบราว์เซอร์ต้องกดปุ่มเอง)
        if (!autoOpenedRef.current) {
          autoOpenedRef.current = true;
          void share();
        }
      } catch (error) {
        console.error('LIFF error', error);
        if (!cancelled) setStatus({ kind: 'error', message: `เปิดการแชร์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง${describeLiffError(error)}` });
      }
    })();
    return () => { cancelled = true; };
  }, [share]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 px-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-sm">
        <h1 className="text-lg font-bold text-blue-900">แชร์บ้านไป LINE</h1>
        {status.kind === 'loading' && <p className="mt-3 text-slate-600">{status.message}</p>}
        {status.kind === 'ready' && (
          <>
            <p className="mt-3 text-slate-600">เลือกแชทหรือกลุ่มที่ต้องการส่งการ์ดบ้าน</p>
            <button
              type="button"
              onClick={() => void share()}
              className="mt-5 w-full min-h-[48px] rounded-xl bg-[#06C755] font-bold text-white hover:brightness-95"
            >
              เลือกแชทที่จะส่ง
            </button>
          </>
        )}
        {status.kind === 'sent' && (
          <>
            <p className="mt-3 font-medium text-green-700">ส่งการ์ดเรียบร้อยแล้ว</p>
            <button type="button" onClick={() => void share()} className="mt-5 w-full min-h-[44px] rounded-xl border border-slate-300 font-medium text-slate-700">
              ส่งให้แชทอื่นเพิ่ม
            </button>
          </>
        )}
        {status.kind === 'error' && <p className="mt-3 whitespace-pre-line break-words text-red-600">{status.message}</p>}
      </div>
    </main>
  );
}
