/** ลิงก์หลักของเว็บ ใช้ร่วมกันทั้งเมนูและฟุตเตอร์ ชี้ไปหน้าทำเลโดยตรงเพื่อให้ Google รู้ว่าหน้าไหนสำคัญ */
export const TYPE_LINKS = [
  { href: '/area/chonburi/detached-house', label: 'บ้านเดี่ยว' },
  { href: '/area/chonburi/townhome', label: 'ทาวน์โฮม' },
  { href: '/area/chonburi/twin-house', label: 'บ้านแฝด' },
  { href: '/area/chonburi/condo', label: 'คอนโด' },
  { href: '/area/chonburi/second-hand', label: 'บ้านมือสอง' },
];

export const AREA_LINKS = [
  { href: '/area/amata-city-chonburi', label: 'อมตะซิตี้ ชลบุรี' },
  { href: '/area/phan-thong', label: 'พานทอง' },
  { href: '/area/mueang-chonburi', label: 'เมืองชลบุรี' },
  { href: '/area/si-racha', label: 'ศรีราชา' },
  { href: '/area/phanat-nikhom', label: 'พนัสนิคม' },
  { href: '/area/ban-bueng', label: 'บ้านบึง' },
  { href: '/area/rayong', label: 'ระยอง' },
];

export const MORE_BUY_LINKS = [
  { href: '/properties', label: 'ทรัพย์ทั้งหมด' },
  { href: `/properties?propertyCondition=${encodeURIComponent('มือ 1')}`, label: 'บ้านมือหนึ่ง' },
  { href: '/properties?listingType=rent&subListingType=installment_only', label: 'บ้านผ่อนตรง' },
  { href: '/properties?project=NPA', label: 'บ้าน NPA' },
];

export const PAGE_LINKS = [
  { href: '/properties?listingType=rent', label: 'เช่า' },
  { href: '/loan-services', label: 'สินเชื่อ' },
  { href: '/blogs', label: 'บทความ' },
  { href: '/portfolio', label: 'ผลงาน' },
  { href: '/contact', label: 'ติดต่อเรา' },
];
