import PropertyCard from '@/components/PropertyCard';
import type { PropertyCardPayload } from '@/lib/propertyCardPayload';

/** ทรัพย์ใกล้เคียง เลือกมาแล้วจากฝั่งเซิร์ฟเวอร์ ลิงก์จึงอยู่ใน HTML ให้ Google ตามต่อได้ */
export default function RelatedProperties({ listings }: { listings: PropertyCardPayload[] }) {
  if (listings.length === 0) return null;
  return (
    <section aria-labelledby="related-heading" className="border-t border-hairline">
      <div className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 sm:py-16">
        <h2 id="related-heading" className="m-0 text-[clamp(22px,2.4vw,30px)] font-medium text-ink">ทรัพย์ใกล้เคียง</h2>
        <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-7">
          {listings.map((property) => <PropertyCard key={property.id} property={property} />)}
        </div>
      </div>
    </section>
  );
}
