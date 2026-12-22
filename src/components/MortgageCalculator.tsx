'use client';

import { useId, useState } from 'react';
import { maskDigits } from '@/lib/priceFormat';

const FIELD = 'min-h-12 w-full rounded border border-hairline bg-white px-3 text-base text-ink focus:border-blue-900 focus:outline-none';

/** ค่างวดโดยประมาณ ราคาบ้านเป็นตัวเลขปิด ผลลัพธ์จึงแสดงแบบปิดตัวเลขเหมือนกัน */
export default function MortgageCalculator({ price }: { price: number }) {
  const id = useId();
  const [downPercent, setDownPercent] = useState(10);
  const [years, setYears] = useState(30);
  const [interest, setInterest] = useState('3.5');

  const loan = price * (1 - downPercent / 100);
  const rate = Math.max(0, Number(interest) || 0) / 100 / 12;
  const months = years * 12;
  const growth = (1 + rate) ** months;
  const monthly = rate === 0 ? loan / months : (loan * rate * growth) / (growth - 1);

  return (
    <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end sm:gap-10">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm text-slate-ink" htmlFor={`${id}-down`}>เงินดาวน์
          <select id={`${id}-down`} value={downPercent} onChange={(event) => setDownPercent(Number(event.target.value))} className={`${FIELD} mt-1.5`}>
            {[0, 5, 10, 15, 20, 30, 40, 50].map((value) => <option key={value} value={value}>{value}%</option>)}
          </select>
        </label>
        <label className="block text-sm text-slate-ink" htmlFor={`${id}-years`}>ผ่อนนาน
          <select id={`${id}-years`} value={years} onChange={(event) => setYears(Number(event.target.value))} className={`${FIELD} mt-1.5`}>
            {[5, 10, 15, 20, 25, 30, 35, 40].map((value) => <option key={value} value={value}>{value} ปี</option>)}
          </select>
        </label>
        <label className="block text-sm text-slate-ink" htmlFor={`${id}-rate`}>ดอกเบี้ยต่อปี (%)
          <input id={`${id}-rate`} type="number" inputMode="decimal" min="0" max="20" step="0.1" value={interest} onChange={(event) => setInterest(event.target.value)} className={`${FIELD} mt-1.5`} />
        </label>
      </div>
      <p className="m-0" aria-live="polite">
        <span className="block text-sm text-slate-ink">ผ่อนประมาณ</span>
        <span className="whitespace-nowrap text-2xl font-semibold tabular-nums text-ink">{maskDigits(monthly)} บาท/เดือน</span>
      </p>
    </div>
  );
}
