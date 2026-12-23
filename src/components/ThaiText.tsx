/** คำที่เบราว์เซอร์ชอบตัดกลางคำเมื่อขึ้นบรรทัดใหม่ เช่น "คอน/โด" */
const KEEP = /(คอนโด|ทาวน์โฮม|พูลวิลล่า|อมตะซิตี้|บ้านแฝด|ศรีราชา|ภาคตะวันออก|สินเชื่อ|บทความ)/;

/** ข้อความหัวเรื่องภาษาไทยที่ไม่ตัดกลางคำสำคัญ */
export default function ThaiText({ children }: { children: string }) {
  return children.split(KEEP).map((part, index) => (index % 2 ? <span key={index} className="whitespace-nowrap">{part}</span> : part));
}

/**
 * หัวเรื่องใหญ่ที่ขึ้นบรรทัดใหม่เฉพาะระหว่างวลี (ตรงช่องว่าง หรือตรงเครื่องหมาย | ที่ไม่แสดงออกมา)
 * เบราว์เซอร์ตัดคำไทยเองได้ แต่ชอบตัดกลางวลี เช่น "แผน/เดียว"
 */
export function Phrases({ children }: { children: string }) {
  return children.split(/(?<= )|\|/).map((phrase, index) => <span key={index} className="inline-block whitespace-pre-wrap">{phrase}</span>);
}
