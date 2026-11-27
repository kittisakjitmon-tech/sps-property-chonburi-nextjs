import { getPropertyLabel } from '@/constants/propertyTypes';
import { formatPriceShort } from '@/lib/priceFormat';
import type { PropertyVariantItem } from '@/lib/propertyGroups';

interface PropertyVariantsTableProps {
  variants: PropertyVariantItem[];
  isRental: boolean;
}

const dash = (v: number | null | undefined, unit = '') => (v == null ? '—' : `${v.toLocaleString('th-TH')}${unit}`);

/** ตารางแบบบ้านของทรัพย์ที่มีหลายแบบ (ราคาแสดงแบบปิดตัวเลขเหมือนส่วนอื่นของเว็บ) */
export default function PropertyVariantsTable({ variants, isRental }: PropertyVariantsTableProps) {
  if (variants.length < 2) return null;
  return (
    <section aria-labelledby="property-variants-heading" className="border-t border-slate-100 pt-4 mb-4">
      <h2 id="property-variants-heading" className="font-bold text-slate-900 mb-3">แบบบ้านในประกาศนี้ ({variants.length} แบบ)</h2>
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">แบบ</th>
              <th scope="col" className="px-3 py-2 font-medium">ราคา</th>
              <th scope="col" className="px-3 py-2 font-medium">ห้องนอน</th>
              <th scope="col" className="px-3 py-2 font-medium">ห้องน้ำ</th>
              <th scope="col" className="px-3 py-2 font-medium">ที่ดิน</th>
              <th scope="col" className="px-3 py-2 font-medium">พื้นที่ใช้สอย</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {variants.map((v, i) => (
              <tr key={i}>
                <th scope="row" className="px-3 py-2 text-left font-medium text-slate-900">
                  {v.label || `แบบที่ ${i + 1}`}
                  {v.type && <span className="block text-xs font-normal text-slate-500">{getPropertyLabel(v.type)}</span>}
                </th>
                <td className="px-3 py-2 whitespace-nowrap font-semibold text-orange-700">
                  {v.price != null ? formatPriceShort(v.price, isRental) : '—'}
                  {v.priceMax != null && v.price != null && v.priceMax > v.price && ` – ${formatPriceShort(v.priceMax, isRental)}`}
                </td>
                <td className="px-3 py-2">{dash(v.bedrooms)}</td>
                <td className="px-3 py-2">{dash(v.bathrooms)}</td>
                <td className="px-3 py-2 whitespace-nowrap">{dash(v.landAreaSqw, ' ตร.ว.')}</td>
                <td className="px-3 py-2 whitespace-nowrap">{dash(v.usableAreaSqm, ' ตร.ม.')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
