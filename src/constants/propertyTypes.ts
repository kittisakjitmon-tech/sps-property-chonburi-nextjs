export const PROPERTY_TYPES = [
  { id: 'SPS-S-1CLASS-ID', label: 'บ้านเดี่ยว 1 ชั้น' },
  { id: 'SPS-S-2CLASS-ID', label: 'บ้านเดี่ยว 2 ชั้น' },
  { id: 'SPS-TW-1CLASS-ID', label: 'บ้านแฝด 1 ชั้น' },
  { id: 'SPS-TW-2CLASS-ID', label: 'บ้านแฝด 2 ชั้น' },
  { id: 'SPS-TH-1CLASS-ID', label: 'ทาวน์โฮม 1 ชั้น' },
  { id: 'SPS-TH-2CLASS-ID', label: 'ทาวน์โฮม 2 ชั้น' },
  { id: 'SPS-PV-ID', label: 'บ้านพูลวิลล่า' },
  { id: 'SPS-CD-ID', label: 'คอนโด' },
  { id: 'SPS-LD-ID', label: 'ที่ดินเปล่า' },
  { id: 'SPS-RP-ID', label: 'บ้านเช่า/ผ่อนตรง' },
];

export function getPropertyLabel(idOrLabel: string) {
  if (!idOrLabel) return '';
  const match = PROPERTY_TYPES.find(pt => pt.id === idOrLabel) ?? PROPERTY_TYPE_GROUPS.find(group => group.id === idOrLabel);
  return match ? match.label : idOrLabel;
}


/** หมวดที่คนค้นหาจริง (รวมทุกชั้นของบ้านแบบเดียวกัน) ใช้ทั้งในตัวกรองและ URL ของหน้าทำเล */
export const PROPERTY_TYPE_GROUPS = [
  { id: 'detached-house', label: 'บ้านเดี่ยว', types: ['SPS-S-1CLASS-ID', 'SPS-S-2CLASS-ID'] },
  { id: 'townhome', label: 'ทาวน์โฮม', types: ['SPS-TH-1CLASS-ID', 'SPS-TH-2CLASS-ID'] },
  { id: 'twin-house', label: 'บ้านแฝด', types: ['SPS-TW-1CLASS-ID', 'SPS-TW-2CLASS-ID'] },
  { id: 'condo', label: 'คอนโด', types: ['SPS-CD-ID'] },
  { id: 'pool-villa', label: 'บ้านพูลวิลล่า', types: ['SPS-PV-ID'] },
  { id: 'land', label: 'ที่ดินเปล่า', types: ['SPS-LD-ID'] },
  { id: 'single-storey', label: 'บ้านชั้นเดียว', types: ['SPS-S-1CLASS-ID', 'SPS-TW-1CLASS-ID', 'SPS-TH-1CLASS-ID'] },
];

/** ตัวเลือกในช่อง "ประเภท": หมวดก่อน แล้วตามด้วยแบบที่แยกจำนวนชั้น */
export const PROPERTY_TYPE_OPTIONS = PROPERTY_TYPE_GROUPS.flatMap((group) => [
  { value: group.id, label: group.label },
  ...(group.types.length === 2
    ? group.types.map((id) => ({ value: id, label: getPropertyLabel(id) }))
    : []),
]);

export const getTypeGroup = (id: string) => PROPERTY_TYPE_GROUPS.find((group) => group.id === id);
/** หมวดของประเภททรัพย์ เช่น "บ้านเดี่ยว 2 ชั้น" → บ้านเดี่ยว */
export const groupOfType = (typeId: string) => PROPERTY_TYPE_GROUPS.find((group) => group.types.includes(typeId));
