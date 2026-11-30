import * as fontkit from 'fontkit';

/**
 * วาดข้อความเป็น SVG ด้วย fontkit (จัดตำแหน่งสระ/วรรณยุกต์ไทยแบบ OpenType ถูกต้อง)
 *
 * ใช้กับรูปการ์ด og:image เพราะ Satori (ตัวเรนเดอร์ของ next/og) ไม่รองรับการซ้อนเครื่องหมาย
 * ทำให้ "ชั้น" กลายเป็นวรรณยุกต์ทับสระบน — จึงจัดข้อความเองแล้วส่งเป็นรูป SVG แทน
 */

export type OgFont = fontkit.Font;

export function loadOgFont(data: ArrayBuffer): OgFont {
  const font = fontkit.create(Buffer.from(data));
  return 'fonts' in font ? font.fonts[0] : font;
}

const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('th', { granularity: 'word' }) : null;

function words(text: string) {
  return segmenter ? [...segmenter.segment(text)].map((s) => s.segment) : text.split(/(\s+)/);
}

function measure(font: OgFont, text: string, size: number) {
  return (font.layout(text).advanceWidth * size) / font.unitsPerEm;
}

/** ตัดบรรทัดตามคำ (Intl.Segmenter ภาษาไทย) ไม่เกิน maxLines บรรทัด บรรทัดสุดท้ายที่ล้นจะลงท้าย … */
export function wrapOgText(font: OgFont, text: string, size: number, maxWidth: number, maxLines: number) {
  const lines: string[] = [];
  let line = '';
  for (const word of words(text.replace(/\s+/g, ' ').trim())) {
    const next = line + word;
    if (line && measure(font, next.trimEnd(), size) > maxWidth) {
      lines.push(line.trim());
      line = word.trimStart();
    } else {
      line = next;
    }
  }
  if (line.trim()) lines.push(line.trim());
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last && measure(font, `${last}…`, size) > maxWidth) last = Array.from(last).slice(0, -1).join('');
  kept[maxLines - 1] = `${last.trimEnd()}…`;
  return kept;
}

export interface OgTextImage {
  src: string;
  width: number;
  height: number;
}

/** ข้อความหลายบรรทัด → data URI ของ SVG พร้อมขนาด สำหรับใส่ <img> ใน ImageResponse */
export function ogTextImage(
  font: OgFont,
  text: string,
  { size, color, maxWidth, maxLines = 1, lineHeight = 1.3 }: { size: number; color: string; maxWidth: number; maxLines?: number; lineHeight?: number },
): OgTextImage {
  const scale = size / font.unitsPerEm;
  const lines = wrapOgText(font, text, size, maxWidth, maxLines);
  const lineBox = size * lineHeight;
  // วางเส้นฐานให้มีที่ว่างพอสำหรับสระ/วรรณยุกต์ที่ซ้อนอยู่ด้านบน
  const baseline = (lineBox - (font.ascent - font.descent) * scale) / 2 + font.ascent * scale;
  let width = 0;
  const paths: string[] = [];
  lines.forEach((line, row) => {
    const run = font.layout(line);
    let x = 0;
    const y = row * lineBox + baseline;
    run.glyphs.forEach((glyph, i) => {
      const pos = run.positions[i];
      const d = glyph.path.toSVG();
      if (d) {
        const gx = (x + pos.xOffset * scale).toFixed(2);
        const gy = (y - pos.yOffset * scale).toFixed(2);
        paths.push(`<path transform="translate(${gx} ${gy}) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})" d="${d}"/>`);
      }
      x += pos.xAdvance * scale;
    });
    width = Math.max(width, x);
  });
  const w = Math.max(1, Math.ceil(width));
  const h = Math.ceil(lines.length * lineBox);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g fill="${color}">${paths.join('')}</g></svg>`;
  return { src: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`, width: w, height: h };
}
