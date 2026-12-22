import { PROPERTY_TYPES, PROPERTY_TYPE_GROUPS, getPropertyLabel } from '@/constants/propertyTypes';
import { getAreaByName } from './areas';
import { AREA_CATEGORIES, areaPath } from './areaPages';
import { readListingFilters } from './propertySearch';

/** พารามิเตอร์ที่ยังถือเป็นหน้าเดียวกันสำหรับ Google (คำค้นอิสระ ราคา การเรียง ฯลฯ ไม่ให้เก็บ) */
const INDEXABLE_PARAMS = new Set(['listingType', 'subListingType', 'location', 'propertyType', 'propertyCondition', 'page']);

/** หัวเรื่อง คำอธิบาย และ canonical ของหน้ารวมทรัพย์ตามตัวกรองใน URL */
export function getPropertySearchIntent(params: URLSearchParams) {
  const filters = readListingFilters(params);
  const area = getAreaByName(filters.location);
  const typeKnown = [...PROPERTY_TYPES, ...PROPERTY_TYPE_GROUPS].some((type) => type.id === filters.propertyType);
  const isInstallment = filters.subListingType === 'installment_only';
  const typeLabel = (typeKnown && getPropertyLabel(filters.propertyType)) || (isInstallment ? 'บ้าน' : 'บ้านและคอนโด');
  const subject = isInstallment
    ? `${typeLabel}ผ่อนตรง`
    : filters.listingType === 'rent' ? `${typeLabel}ให้เช่า` : filters.listingType === 'sale' ? `ขาย${typeLabel}` : typeLabel;
  const condition = filters.propertyCondition === 'มือ 2' ? 'มือสอง' : filters.propertyCondition === 'มือ 1' ? 'มือหนึ่ง' : '';
  const place = filters.location || 'ชลบุรีและภาคตะวันออก';
  const heading = [subject + condition, place].join(' ');
  const title = filters.page > 1 ? `${heading} หน้า ${filters.page}` : heading;
  const description = `รวมประกาศ${title} ดูรูป ราคาโดยประมาณ พื้นที่ และรายละเอียด พร้อมนัดชมและปรึกษาสินเชื่อกับ SPS Property Solution`;

  const active = [...params.keys()].filter((key) => params.get(key) && key !== 'page');
  const plain = active.length === 0;
  const recognised = [...params.keys()].every((key) => INDEXABLE_PARAMS.has(key))
    && (!filters.location || Boolean(area))
    && (!filters.propertyType || typeKnown);

  // ตัวกรองที่ตรงกับหน้าทำเลพอดี ให้หน้าทำเลเป็นหน้าหลักของ Google
  const category = AREA_CATEGORIES.find(({ params: wanted }) =>
    (wanted.propertyType ?? '') === filters.propertyType && (wanted.propertyCondition ?? '') === filters.propertyCondition);
  const matchesAreaPage = recognised && area && filters.listingType !== 'rent' && !isInstallment
    && (category || (!filters.propertyType && !filters.propertyCondition));

  const canonicalParams = new URLSearchParams();
  if (recognised) {
    (['listingType', 'subListingType', 'location', 'propertyType', 'propertyCondition'] as const)
      .forEach((key) => { if (filters[key]) canonicalParams.set(key, filters[key]); });
  }
  if (plain && filters.page > 1) canonicalParams.set('page', String(filters.page));
  const query = canonicalParams.toString();

  return {
    heading,
    title,
    description,
    filters,
    /** หน้าหลักและหน้าถัดไปของรายการทั้งหมดเก็บได้ทุกหน้า ส่วนชุดที่กรองแล้วเก็บเฉพาะหน้าแรก */
    indexable: recognised && (plain || filters.page === 1),
    canonicalPath: matchesAreaPage ? areaPath(area, category) : `/properties${query ? `?${query}` : ''}`,
    isAreaCanonical: Boolean(matchesAreaPage),
  };
}
