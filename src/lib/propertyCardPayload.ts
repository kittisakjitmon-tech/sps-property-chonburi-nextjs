import type { Property } from './firestore';
import { DIRECT_INSTALLMENT_PER_BAHT, bandedPrice, formatMonthlyRange } from './priceFormat';
import { propertyCreatedTime } from './propertySearch';

const NEW_LISTING_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * ข้อมูลทรัพย์แบบย่อสำหรับหน้า listing/home — ตัด field หนัก (description, images ทั้งชุด,
 * nearbyPlaces, agentContact, ...) ออก เพื่อลดขนาด payload ที่ส่งไป client
 *
 * ยังเป็น type ที่ assignable ให้ Property ได้ (ฟิลด์ที่จำเป็นครบ) จึงใช้กับการ์ดเดิมได้เลย
 */
export type PropertyCardPayload = Pick<
  Property,
  | 'id'
  | 'title'
  | 'price'
  | 'type'
  | 'propertyType'
  | 'bedrooms'
  | 'bathrooms'
  | 'area'
  | 'areaSqWa'
  | 'location'
  | 'district'
  | 'province'
  | 'coverImageUrl'
  | 'status'
  | 'lat'
  | 'lng'
  | 'listingType'
  | 'isRental'
  | 'subListingType'
  | 'directInstallment'
  | 'propertyCondition'
  | 'availability'
  | 'hotDeal'
  | 'showPrice'
  | 'featured'
  | 'createdAt'
  | 'priceMax'
  | 'types'
> & {
  /** รูปบ้านจริงไม่เกิน 3 รูป รูปแรกคือรูปหลักของการ์ด */
  images: string[];
  project?: string;
  displayId?: string;
  propertyId?: string;
  locationDisplay?: string;
  locationText?: string;
  address?: string;
  tags?: string[];
  /** ทำเล/แบบแบบย่อ ใช้กับป้ายบนการ์ดและการค้นหา (ไม่มีลิงก์แผนที่) */
  locations?: Property['locations'];
  variants?: Property['variants'];
  /** ลงไม่เกิน 7 วัน */
  isNew?: boolean;
  /** ค่างวดผ่อนตรงเป็นช่วง */
  installment?: string;
  /** ลำดับราคาจากต่ำไปสูงตามช่วงราคา */
  priceRank?: number;
};

type PropertyWithExtras = Property & {
  project?: string;
  displayId?: string;
  propertyId?: string;
  locationDisplay?: string;
  tags?: string[];
};

export function toPropertyCardPayload(property: Property, photos?: string[]): PropertyCardPayload {
  const source = property as PropertyWithExtras;
  const firstImage = source.coverImageUrl || source.images?.[0] || '';
  const isInstallment = source.subListingType === 'installment_only' || source.directInstallment;

  const card: PropertyCardPayload = {
    id: source.id,
    title: source.title,
    price: bandedPrice(source.price) ?? 0,
    type: source.type,
    propertyType: source.propertyType,
    bedrooms: source.bedrooms,
    bathrooms: source.bathrooms,
    area: source.area,
    areaSqWa: source.areaSqWa,
    location: source.location,
    district: source.district,
    province: source.province,
    images: photos?.length ? photos.slice(0, 3) : firstImage ? [firstImage] : [],
    status: source.status,
    lat: source.lat,
    lng: source.lng,
    listingType: source.listingType,
    isRental: source.isRental,
    subListingType: source.subListingType,
    directInstallment: source.directInstallment,
    propertyCondition: source.propertyCondition,
    availability: source.availability,
    hotDeal: source.hotDeal,
    showPrice: source.showPrice,
    featured: source.featured,
    createdAt: source.createdAt,
    project: source.project,
    displayId: source.displayId,
    propertyId: source.propertyId,
    locationDisplay: source.locationDisplay,
    locationText: source.locationText,
    address: source.address,
    tags: source.tags,
    priceMax: bandedPrice(source.priceMax),
    types: source.types ?? null,
    isNew: Date.now() - propertyCreatedTime(source) < NEW_LISTING_MS || undefined,
    installment: isInstallment ? formatMonthlyRange(source.price, DIRECT_INSTALLMENT_PER_BAHT) ?? undefined : undefined,
    locations: Array.isArray(source.locations) && source.locations.length > 1
      ? source.locations.map(({ label, locationDisplay, subDistrict, district, province }) => ({ label, locationDisplay, subDistrict, district, province }))
      : null,
    variants: Array.isArray(source.variants) && source.variants.length > 1
      ? source.variants.map(({ label, type, price, priceMax, bedrooms }) => ({ label, type, price: bandedPrice(price), priceMax: bandedPrice(priceMax), bedrooms }))
      : null,
  };
  // ตัดช่องว่างทิ้ง ให้ข้อมูลที่ส่งไปเบราว์เซอร์เล็กที่สุด
  return Object.fromEntries(
    Object.entries(card).filter(([, value]) => value != null && value !== '' && value !== false && !(Array.isArray(value) && value.length === 0 ))
  ) as unknown as PropertyCardPayload;
}

/** การ์ดทั้งชุด พร้อมลำดับราคาตามช่วง */
export function toListingCards(properties: Property[], photos?: Map<string, string[]>): PropertyCardPayload[] {
  const order = [...properties].sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  const rank = new Map(order.map((property, index) => [property.id, index]));
  return properties.map((property) => ({ ...toPropertyCardPayload(property, photos?.get(property.id)), priceRank: rank.get(property.id) }));
}
