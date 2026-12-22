import { getPropertyLabel } from '@/constants/propertyTypes';
import { formatPriceShort, hasMaskedPriceRange } from '@/lib/priceFormat';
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
    <section aria-labelledby="property-variants-heading" className="mt-6">
      <h3 id="property-variants-heading" className="m-0 mb-3 text-lg font-medium text-ink">แบบบ้านในประกาศนี้ ({variants.length} แบบ)</h3>
      <div className="overflow-x-auto rounded border border-hairline">
        <table className="w-full min-w-[560px] text-[15px]">
          <thead className="bg-mist text-left text-slate-ink">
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
                <td className="px-3 py-2 whitespace-nowrap font-semibold text-ink">
                  {v.price != null ? formatPriceShort(v.price, isRental) : '—'}
                  {hasMaskedPriceRange(v.price, v.priceMax) && ` – ${formatPriceShort(v.priceMax, isRental)}`}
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
