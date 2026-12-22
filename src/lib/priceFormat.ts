/**
 * Price formatting แบบปิดตัวเลข (privacy-first)
 *
 * ข้อกำหนดธุรกิจ: ราคาที่แสดงบนหน้าเว็บต้องไม่โชว์ตัวเลขเต็มและไม่ใช้คำว่า "สอบถามราคา"
 * แต่ให้แสดงเป็นค่าประมาณ เช่น 2,200,000 → "2.xx ล้านบาท", 850,000 → "8.xx แสนบาท",
 * 15,000/เดือน → "1.xx หมื่นบาท/เดือน" ทุกหน้าเหมือนกัน
 */
export const PRICE_ON_REQUEST = 'สอบถามราคา';

function isRentalListing(isRentalOrListingType?: boolean | string): boolean {
  return isRentalOrListingType === true ||
    (typeof isRentalOrListingType === 'string' && isRentalOrListingType.toLowerCase() === 'rent');
}

/** เหลือเฉพาะเลขหน้าจุด แล้วปิดหลักที่เหลือ ไม่ปัดขึ้น (2,200,000 → 2.xx, 1,999,999 → 1.xx) */
function maskWhole(value: number): string {
  return `${Math.floor(value)}.xx`;
}

interface MaskedMagnitude {
  value: string;
  unit: 'ล้าน' | 'แสน' | 'หมื่น' | 'พัน' | 'บาท';
}

/**
 * ปิดหลักท้ายของจำนวนเงินโดยคงหลักนำไว้
 * 2,200,000 → { value: "2.xx", unit: "ล้าน" }
 * 1,999,999 → { value: "1.xx", unit: "ล้าน" }
 * 1,050,000 → { value: "1.xx", unit: "ล้าน" }
 * 12,500,000 → { value: "12.xx", unit: "ล้าน" }
 * 850,000 → { value: "8.xx", unit: "แสน" }
 * 15,000 → { value: "1.xx", unit: "หมื่น" }
 * 9,500 → { value: "9.xx", unit: "พัน" }
 */
function maskedMagnitude(amount: number): MaskedMagnitude {
  if (amount >= 1_000_000) return { value: maskWhole(amount / 1_000_000), unit: 'ล้าน' };
  if (amount >= 100_000) return { value: maskWhole(amount / 100_000), unit: 'แสน' };
  if (amount >= 10_000) return { value: maskWhole(amount / 10_000), unit: 'หมื่น' };
  if (amount >= 1_000) return { value: maskWhole(amount / 1_000), unit: 'พัน' };
  if (amount >= 100) return { value: `${Math.floor(amount / 100)}xx`, unit: 'บาท' };
  return { value: 'xxx', unit: 'บาท' };
}

function toAmount(price: number | string | null | undefined): number | null {
  if (price == null || price === '') return null;
  const amount = Number(price);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return amount;
}

/**
 * ราคากลางของช่วงที่ปิดไว้ (2,250,000 → 2,500,000) สำหรับข้อมูลการ์ดที่ส่งไปเบราว์เซอร์
 * แสดงผลและกรองตามช่วงล้านได้เหมือนเดิม โดยราคาจริงไม่ออกไปกับหน้าเว็บ
 */
export function bandedPrice(price: number | string | null | undefined): number | null {
  const amount = toAmount(price);
  if (amount == null) return null;
  const unit = [1_000_000, 100_000, 10_000, 1_000, 100].find((size) => amount >= size);
  return unit ? (Math.floor(amount / unit) + 0.5) * unit : 50;
}

/** แสดงช่วงราคาเฉพาะเมื่อปิดตัวเลขแล้วยังต่างกัน (กัน "1.xx – 1.xx ล้าน") */
export function hasMaskedPriceRange(
  min: number | string | null | undefined,
  max: number | string | null | undefined
): boolean {
  const low = toAmount(min);
  const high = toAmount(max);
  return low != null && high != null && high > low && formatMaskedPrice(low) !== formatMaskedPrice(high);
}

/** ราคาแบบเต็มพร้อมหน่วย เช่น "2.xx ล้านบาท", "1.xx หมื่นบาท/เดือน" */
export function formatMaskedPrice(
  price: number | string | null | undefined,
  isRentalOrListingType?: boolean | string
): string {
  const amount = toAmount(price);
  if (amount == null) return '-';
  const { value, unit } = maskedMagnitude(amount);
  const base = unit === 'บาท' ? `${value} บาท` : `${value} ${unit}บาท`;
  return isRentalListing(isRentalOrListingType) ? `${base}/เดือน` : base;
}

/** ราคาแบบสั้นสำหรับการ์ด/ป้าย เช่น "฿2.xx ล้าน", "฿1.xx หมื่น/เดือน" */
export function formatMaskedPriceShort(
  price: number | string | null | undefined,
  isRentalOrListingType?: boolean | string
): string {
  const amount = toAmount(price);
  if (amount == null) return '-';
  const { value, unit } = maskedMagnitude(amount);
  const base = unit === 'บาท' ? `฿${value}` : `฿${value} ${unit}`;
  return isRentalListing(isRentalOrListingType) ? `${base}/เดือน` : base;
}

/** คงค่าเดิมของ API เดิมไว้ แต่แสดงผลแบบปิดราคาเสมอ (ไม่สนใจ showPrice) */
export function formatPrice(
  price: number | string | null | undefined,
  isRentalOrListingType?: boolean | string,
  showPrice = true
): string {
  // คงพารามิเตอร์เดิมไว้ให้ผู้เรียกใช้รายเดิมไม่พัง แต่การแสดงผลปิดราคาเสมอแล้ว
  void showPrice;
  return formatMaskedPrice(price, isRentalOrListingType);
}

export function formatPriceShort(
  price: number | string | null | undefined,
  isRentalOrListingType?: boolean | string,
  showPrice = true
): string {
  void showPrice;
  return formatMaskedPriceShort(price, isRentalOrListingType);
}

function groupMaskedDigits(masked: string): string {
  let grouped = '';
  for (let end = masked.length; end > 0; end -= 3) {
    const start = Math.max(0, end - 3);
    const chunk = masked.slice(start, end);
    grouped = grouped ? `${chunk},${grouped}` : chunk;
  }
  return grouped;
}

/**
 * ปิดตัวเลขในตาราง/ค่างวด โดยคง 2 หลักแรก เช่น
 * 9,279 → "9,2xx", 1,595,386 → "1,5xx,xxx", 400,000 → "40x,xxx"
 */
export function maskDigits(value: number | string | null | undefined): string {
  if (value == null || value === '') return '-';
  const amount = Math.round(Number(value));
  if (!Number.isFinite(amount)) return '-';
  const digits = Math.abs(amount).toString();
  if (digits.length <= 2) return amount.toLocaleString('th-TH');
  const masked = digits.slice(0, 2) + 'x'.repeat(digits.length - 2);
  const sign = amount < 0 ? '-' : '';
  return `${sign}${groupMaskedDigits(masked)}`;
}

// ตัวเลขทศนิยมแบบ 2.2, 2.25, 2.2x, 2.x ("2 .49" ที่พิมพ์เว้นวรรคก็นับ)
const DECIMAL = String.raw`(\d{1,3})[ \t]?\.(?:\d{1,3}[xX]*|[xX]+)`;
// ใช้กลุ่มนำหน้าแทน lookbehind เพราะ iOS ก่อน 16.4 ไม่รองรับ
const MILLION_PRICE = new RegExp(
  String.raw`(^|[^\d.,])${DECIMAL}(?:([ \t]*[-–~][ \t]*)${DECIMAL})?(?=[ \t]*\.?[ \t]*(?:ล้าน|ลบ(?![ก-๙])))`,
  'g'
);
const PARTLY_MASKED_DECIMAL = /(^|[^\d.,])(\d{1,3})\.\d*[xX]+(?![\da-zA-Z]|[ \t]*\d)/g;
const FULL_MILLIONS = /(^|[^\d.,])(\d{1,3})((?:,\d{3}){2,})\d?(?![\d,])/g;

/**
 * ปิดราคาที่พิมพ์ไว้ในข้อความประกาศให้เป็นแบบเดียวกับป้ายราคา
 * "2.25 ลบ" → "2.xx ลบ", "1.6x–1.9x ล้าน" → "1.xx ล้าน", "2,262,000 บาท" → "2,xxx,xxx บาท"
 * ไม่แตะส่วนลด ค่าธรรมเนียม หรือขนาดพื้นที่ ยกเว้นจำนวนที่ตรงกับราคาทรัพย์ใน knownPrices
 */
export function maskPricesInText(text: string, knownPrices: Array<number | null | undefined> = []): string {
  let masked = text
    .replace(MILLION_PRICE, (_match, before: string, low: string, dash?: string, high?: string) =>
      high == null || high === low ? `${before}${low}.xx` : `${before}${low}.xx${dash}${high}.xx`)
    .replace(PARTLY_MASKED_DECIMAL, '$1$2.xx')
    .replace(FULL_MILLIONS, (_match, before: string, head: string, rest: string) => before + head + rest.replace(/\d/g, 'x'));
  for (const price of knownPrices) {
    if (price == null || !(price >= 1_000)) continue;
    const [head, ...rest] = Math.round(price).toLocaleString('en-US').split(',');
    const exact = new RegExp(`(^|[^\\d.,])(?:${[head, ...rest].join(',')}|${head}${rest.join('')})(?![\\d,])`, 'g');
    // ต่ำกว่าล้านเหลือแค่หลักแรก (730,000 → 7xx,xxx) ให้ตรงกับป้าย 7.xx แสน
    const maskedHead = rest.length === 1 ? head[0] + 'x'.repeat(head.length - 1) : head;
    masked = masked.replace(exact, `$1${[maskedHead, ...rest.map(() => 'xxx')].join(',')}`);
  }
  return masked;
}
