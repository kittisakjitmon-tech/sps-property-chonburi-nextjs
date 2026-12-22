export type BlogBlock =
  | { type: 'h2' | 'h3' | 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[]; start: number };

const BULLET = /^\s*(?:[-–•*]\s+|[✅✔📌👉🔹]️?\s*)(?=\S)/u;
const NUMBER = /^\s*(\d{1,2})[.)]\s+(?=\S)/;
/** ประโยคที่เปิดรายการต่อไป หรือเป็นใจความต่อเนื่อง ไม่ใช่หัวข้อ */
const LEAD_IN = /(เช่น|ประมาณ|ได้แก่|ดังนี้|ต่อไปนี้|เหล่านี้|คือ|ว่า|ใน|:|,|\.|…)$/;
const SENTENCE_START = /^(เหมาะกับ|ข้อควรคิด |ล้วน|ทำให้|และ|หรือ|แต่|เพราะ|ดังนั้น|ซึ่ง|โดย|ติดต่อ|โทร|สนใจ|#|http)/;
/** ประโยคบอกเล่าหรือสูตรคำนวณที่บังเอิญสั้น */
const STATEMENT = /=|→|^["“‘]|^(คุณ|ถ้าเจอ|หาก|จะมี|ข้อ(สอง|สาม|สี่|ห้า|หก|เจ็ด)|กลยุทธ์นี้|รอยแบบนี้|มีค่า|เงื่อนไขต่างกัน)|(ได้|บาท|%|เท่านั้น|เสมอ|แล้ว|ครับ|ค่ะ)$/;
const HEADING_MAX = 64;

const isShort = (lines: string[]) =>
  lines.length === 1 && lines[0].length <= HEADING_MAX && !BULLET.test(lines[0]) && !LEAD_IN.test(lines[0]) && !SENTENCE_START.test(lines[0]) && !STATEMENT.test(lines[0]);

/** แยกบรรทัดในย่อหน้าเดียวเป็นหัวข้อย่อย รายการ และข้อความ */
function parseLines(lines: string[]): BlogBlock[] {
  const blocks: BlogBlock[] = [];
  lines.forEach((line, index) => {
    const type = BULLET.test(line) ? 'ul' : NUMBER.test(line) ? 'ol' : 'p';
    const last = blocks[blocks.length - 1];
    if (type === 'p') {
      const opensList = lines[index + 1] && (BULLET.test(lines[index + 1]) || NUMBER.test(lines[index + 1]));
      if (opensList && line.length <= HEADING_MAX && !LEAD_IN.test(line)) blocks.push({ type: 'h3', text: line });
      else if (last?.type === 'p') last.text += `\n${line}`;
      else blocks.push({ type: 'p', text: line });
      return;
    }
    if (type === 'ul') {
      const item = line.replace(BULLET, '').trim();
      if (last?.type === 'ul') last.items.push(item);
      else blocks.push({ type, items: [item] });
      return;
    }
    const item = line.replace(NUMBER, '').trim();
    if (last?.type === 'ol') last.items.push(item);
    else blocks.push({ type, items: [item], start: Number(line.match(NUMBER)?.[1]) || 1 });
  });
  return blocks;
}

/**
 * บทความในระบบเป็นข้อความล้วน ไม่มีแท็กหัวข้อ
 * แปลงบรรทัดสั้นที่ยืนเดี่ยวเป็นหัวข้อ และบรรทัดที่ขึ้นด้วยขีดหรือตัวเลขเป็นรายการ
 */
export function parseBlogContent(content: string): BlogBlock[] {
  const paragraphs = content.replace(/\r/g, '').split(/\n\s*\n/)
    .map((block) => block.split('\n').map((line) => line.trim()).filter(Boolean))
    .filter((lines) => lines.length > 0);
  const blocks: BlogBlock[] = [];

  for (let i = 0; i < paragraphs.length; i += 1) {
    let end = i;
    while (end < paragraphs.length && isShort(paragraphs[end])) end += 1;
    const run = end - i;
    if (run >= 3) {
      // บรรทัดสั้นเรียงกันหลายบรรทัด = รายการที่พิมพ์เว้นบรรทัด
      const items = paragraphs.slice(i, end).map(([line]) => line);
      const numbered = items.every((line) => NUMBER.test(line));
      blocks.push(numbered ? { type: 'ol', items: items.map((line) => line.replace(NUMBER, '')), start: 1 } : { type: 'ul', items });
      i = end - 1;
    } else if (run > 0 && end < paragraphs.length) {
      blocks.push({ type: 'h2', text: paragraphs[i][0] });
      if (run === 2) blocks.push({ type: 'p', text: paragraphs[i + 1][0] });
      i = end - 1;
    } else {
      blocks.push(...parseLines(paragraphs[i]));
    }
  }

  // ข้อที่คั่นด้วยบรรทัดว่าง (1. … 2. …) ให้เป็นรายการเดียวกัน เลขจะได้ต่อกัน
  const merged = blocks.reduce<BlogBlock[]>((all, block) => {
    const last = all[all.length - 1];
    if ('items' in block && last && 'items' in last && last.type === block.type) last.items.push(...block.items);
    else all.push(block);
    return all;
  }, []);

  // ข้อเดียวที่มีคำอธิบายตามหลัง (1. ค่าโอน / คำอธิบาย) คือหัวข้อ ไม่ใช่รายการ
  const numbered = merged.map<BlogBlock>((block, index) => {
    if (block.type !== 'ol' || block.items.length > 1) return block;
    const text = `${block.start}. ${block.items[0]}`;
    return { type: text.length <= 90 && merged[index + 1] ? 'h3' : 'p', text };
  });

  // บทความที่มีแต่หัวข้อย่อย ให้เลื่อนขึ้นเป็นหัวข้อหลัก ลำดับหัวข้อจะได้ไม่ข้ามขั้น
  const hasMain = numbered.some((block) => block.type === 'h2');
  return hasMain ? numbered : numbered.map((block) => (block.type === 'h3' ? { ...block, type: 'h2' } : block));
}
