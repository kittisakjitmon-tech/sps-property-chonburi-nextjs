/**
 * ทำเลที่มีหน้าของตัวเอง (/area/...) และใช้กรองทรัพย์จากช่องทำเลที่บันทึกไว้จริง
 * ลำดับในรายการคือลำดับที่แสดงบนเว็บ
 */
import type { Property } from './firestore';
import { getPropertyLocations } from './propertyGroups';

export interface Area {
  slug: string;
  name: string;
  kind: 'zone' | 'province' | 'district' | 'subDistrict';
  /** คำที่ใช้เรียกทำเลเดียวกันในช่องค้นหาและลิงก์เดิม */
  aliases?: string[];
  subDistricts?: string[];
  district?: string;
  province?: string;
  /** slug ของพื้นที่ที่ใหญ่กว่า ใช้ทำ breadcrumb */
  parent?: string;
  about: string;
}

export const AREAS: Area[] = [
  {
    slug: 'amata-city-chonburi', name: 'อมตะซิตี้ ชลบุรี', kind: 'zone', aliases: ['อมตะ', 'อมตะซิตี้', 'อมตะนคร'], parent: 'chonburi',
    subDistricts: ['คลองตำหรุ', 'ดอนหัวฬ่อ', 'หนองไม้แดง', 'นาป่า', 'พานทอง', 'บ้านเก่า', 'หนองตำลึง'],
    about: 'นิคมอุตสาหกรรมอมตะซิตี้ ชลบุรี ตั้งอยู่ริมถนนบางนา-ตราด ในเขตอำเภอเมืองชลบุรีและอำเภอพานทอง หน้านี้รวมทรัพย์ในตำบลรอบนิคม ได้แก่ คลองตำหรุ ดอนหัวฬ่อ หนองไม้แดง นาป่า พานทอง บ้านเก่า และหนองตำลึง',
  },
  {
    slug: 'chonburi', name: 'ชลบุรี', kind: 'province', province: 'ชลบุรี',
    about: 'รวมทรัพย์ทั้งจังหวัดชลบุรี ตั้งแต่โซนนิคมอมตะซิตี้และพานทอง ตัวเมืองและบางแสน ไปจนถึงศรีราชาและพัทยา',
  },
  {
    slug: 'mueang-chonburi', name: 'เมืองชลบุรี', kind: 'district', district: 'เมืองชลบุรี', province: 'ชลบุรี', parent: 'chonburi',
    about: 'อำเภอเมืองชลบุรีครอบคลุมตัวเมือง บ้านสวน บางแสน และอ่างศิลา ไปจนถึงดอนหัวฬ่อและนาป่าซึ่งอยู่ติดนิคมอมตะซิตี้ เดินทางได้ทั้งถนนสุขุมวิท ทางเลี่ยงเมือง และมอเตอร์เวย์',
  },
  {
    slug: 'phan-thong', name: 'พานทอง', kind: 'district', district: 'พานทอง', province: 'ชลบุรี', parent: 'chonburi',
    about: 'อำเภอพานทองอยู่ติดนิคมอมตะซิตี้ ชลบุรี มีหมู่บ้านจัดสรรทั้งบ้านเดี่ยวและทาวน์โฮมกระจายอยู่หลายตำบล บรรยากาศเป็นชานเมือง มีตลาด โรงเรียน และหน่วยงานของอำเภอรองรับ',
  },
  {
    slug: 'si-racha', name: 'ศรีราชา', kind: 'district', district: 'ศรีราชา', province: 'ชลบุรี', parent: 'chonburi',
    about: 'อำเภอศรีราชามีทั้งย่านเมืองริมทะเล โซนบ่อวินที่อยู่ใกล้แหล่งโรงงาน และเข้าถึงท่าเรือแหลมฉบังได้สะดวก',
  },
  {
    slug: 'phanat-nikhom', name: 'พนัสนิคม', kind: 'district', district: 'พนัสนิคม', province: 'ชลบุรี', parent: 'chonburi',
    about: 'อำเภอพนัสนิคมเป็นชุมชนเก่าทางตะวันออกของชลบุรี อยู่ถัดจากพานทอง เหมาะกับคนที่อยากได้บ้านในบรรยากาศเงียบกว่าและยังขับรถไปทำงานฝั่งอมตะซิตี้ได้',
  },
  {
    slug: 'ban-bueng', name: 'บ้านบึง', kind: 'district', district: 'บ้านบึง', province: 'ชลบุรี', parent: 'chonburi',
    about: 'อำเภอบ้านบึงอยู่ทางตะวันออกของตัวเมืองชลบุรี บนเส้นทางหลวงหมายเลข 344 ที่เชื่อมชลบุรีกับแกลง จังหวัดระยอง',
  },
  {
    slug: 'don-hua-lo', name: 'ดอนหัวฬ่อ', kind: 'subDistrict', subDistricts: ['ดอนหัวฬ่อ'], province: 'ชลบุรี', parent: 'mueang-chonburi',
    about: 'ตำบลดอนหัวฬ่ออยู่ในอำเภอเมืองชลบุรี ติดนิคมอมตะซิตี้ เหมาะกับคนที่ต้องการลดเวลาเดินทางไปทำงานในนิคม',
  },
  {
    slug: 'na-pa', name: 'นาป่า', kind: 'subDistrict', subDistricts: ['นาป่า'], province: 'ชลบุรี', parent: 'mueang-chonburi',
    about: 'ตำบลนาป่าอยู่ในอำเภอเมืองชลบุรี ระหว่างตัวเมืองกับนิคมอมตะซิตี้ จึงไปได้ทั้งสองฝั่ง',
  },
  {
    slug: 'ban-kao', name: 'บ้านเก่า', kind: 'subDistrict', subDistricts: ['บ้านเก่า'], province: 'ชลบุรี', parent: 'phan-thong',
    about: 'ตำบลบ้านเก่าอยู่ในอำเภอพานทอง ใกล้นิคมอมตะซิตี้ ชลบุรี',
  },
  {
    slug: 'nong-tamlueng', name: 'หนองตำลึง', kind: 'subDistrict', subDistricts: ['หนองตำลึง'], province: 'ชลบุรี', parent: 'phan-thong',
    about: 'ตำบลหนองตำลึงอยู่ในอำเภอพานทอง ห่างจากนิคมอมตะซิตี้ออกมาเล็กน้อย บรรยากาศเป็นชานเมืองมากขึ้น',
  },
  {
    slug: 'bo-win', name: 'บ่อวิน', kind: 'subDistrict', subDistricts: ['บ่อวิน'], province: 'ชลบุรี', parent: 'si-racha',
    about: 'ตำบลบ่อวินอยู่ในอำเภอศรีราชา รอยต่อกับอำเภอปลวกแดง จังหวัดระยอง เป็นย่านที่คนทำงานโรงงานอาศัยอยู่มาก',
  },
  {
    slug: 'rayong', name: 'ระยอง', kind: 'province', province: 'ระยอง',
    about: 'รวมทรัพย์ในจังหวัดระยอง ทั้งบ้านฉาง ปลวกแดง และอำเภอเมืองระยอง',
  },
  {
    slug: 'ban-chang', name: 'บ้านฉาง', kind: 'district', district: 'บ้านฉาง', province: 'ระยอง', parent: 'rayong',
    about: 'อำเภอบ้านฉาง จังหวัดระยอง เป็นที่ตั้งของสนามบินอู่ตะเภา และอยู่ติดเขตมาบตาพุด',
  },
  {
    slug: 'pluak-daeng', name: 'ปลวกแดง', kind: 'district', district: 'ปลวกแดง', province: 'ระยอง', parent: 'rayong',
    about: 'อำเภอปลวกแดง จังหวัดระยอง เป็นแหล่งนิคมอุตสาหกรรมขนาดใหญ่ และต่อเนื่องกับโซนบ่อวินของศรีราชา',
  },
  {
    slug: 'chachoengsao', name: 'ฉะเชิงเทรา', kind: 'province', province: 'ฉะเชิงเทรา',
    about: 'รวมทรัพย์ในจังหวัดฉะเชิงเทรา ซึ่งอยู่ติดชลบุรีและเดินทางเข้ากรุงเทพฯ ได้สะดวก',
  },
];

const BY_SLUG = new Map(AREAS.map((area) => [area.slug, area]));
const BY_NAME = new Map(AREAS.flatMap((area) => [area.name, ...(area.aliases ?? [])].map((name) => [name, area] as const)));

export const getArea = (slug: string) => BY_SLUG.get(slug);
/** หาทำเลจากชื่อไทยหรือชื่อเรียกอื่น เช่น "อมตะ" */
export const getAreaByName = (name: string) => BY_NAME.get(name.trim());

type LocatedProperty = Pick<Property, 'location' | 'district' | 'province' | 'locations'>;

/** ตัดคำนำหน้าที่พิมพ์ไม่เหมือนกัน เช่น "ต.บ้านเก่า", "อำเภอพานทอง" */
const bare = (value?: string) => (value ?? '').trim().replace(/^(จังหวัด|อำเภอ|ตำบล|จ\.|อ\.|ต\.)\s*/, '');

export function propertyInArea(property: LocatedProperty, area: Area) {
  return getPropertyLocations(property as Parameters<typeof getPropertyLocations>[0]).some((place) => {
    if (area.province && bare(place.province) !== area.province) return false;
    if (area.district && bare(place.district) !== area.district) return false;
    if (area.subDistricts && !area.subDistricts.includes(bare(place.subDistrict))) return false;
    return true;
  });
}

/** ทำเลที่เล็กที่สุดซึ่งครอบคลุมทรัพย์นี้ (อำเภอ ก่อนจังหวัด) ใช้ทำ breadcrumb */
export function mainAreaOf(property: LocatedProperty) {
  return AREAS.find((area) => area.kind === 'district' && propertyInArea(property, area))
    ?? AREAS.find((area) => area.kind === 'province' && propertyInArea(property, area));
}
