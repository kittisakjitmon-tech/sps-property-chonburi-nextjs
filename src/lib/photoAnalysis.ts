import sharp from 'sharp';

/**
 * แยก "รูปบ้านจริง" ออกจาก "ใบปลิว" และหาแถบเบลอที่ถูกเติมรอบรูป
 * หน้าปกใช้รูปที่เจ้าของติดดาวไว้เสมอ ผลตรวจใช้กับรูปถัดไปบนการ์ด และการครอปใบปลิวแนวตั้งให้เห็นหัวข้อ
 * ใช้ฝั่งเซิร์ฟเวอร์และใน scripts/listing-photos.ts เท่านั้น
 */

export type PhotoCheck = {
  flyer: boolean;
  /** กว้าง ÷ สูง หลังตัดขอบเบลอ */
  ratio: number;
  /** ส่วนที่คมจริงหลังตัดแถบเบลอ เช่น { h: 0.62 } = ตัดบนล่างเหลือ 62% ของความสูง */
  keep: { w?: number; h?: number };
};

const MIN_BAR = 0.05;

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;

/** นับแถวที่เบลอจากขอบเข้ามาจนเจอเนื้อรูป */
function bar(energy: number[], limit: number) {
  let count = 0;
  while (count < energy.length / 2 && energy[count] < limit) count += 1;
  return count / energy.length;
}

/** แถบเติมมีสองข้างเท่ากันเสมอ ถ้าไม่เท่ากันคือท้องฟ้าหรือผนังเรียบ ไม่ต้องตัด */
function sharpPart(energy: number[]) {
  const middle = median(energy.slice(Math.floor(energy.length * 0.35), Math.ceil(energy.length * 0.65)));
  const limit = Math.max(0.9, middle * 0.22);
  const start = bar(energy, limit);
  const end = bar([...energy].reverse(), limit);
  if (Math.min(start, end) < MIN_BAR || Math.abs(start - end) > 0.05) return 1;
  return Math.max(0.3, 1 - 2 * Math.max(start, end) - 0.02);
}

/**
 * ใบปลิวที่มีแถบเบลอด้านข้างมักมีขอบเบลอบาง ๆ (2.5%) บนและล่างด้วย
 * ดูจากแถวบนสุดตรงกลางรูป ขอบเบลอได้ไม่เกิน 1.9 รูปที่ไม่มีขอบได้ 3.6 ขึ้นไป
 */
function hasThinTopBar(light: Float32Array, width: number, height: number, keepWidth: number) {
  const from = Math.ceil((width * (1 - keepWidth)) / 2) + 3;
  const depth = Math.max(2, Math.floor(height * 0.018));
  let total = 0;
  let counted = 0;
  for (let y = 1; y <= depth; y += 1) {
    for (let x = from; x < width - from; x += 1) {
      const i = y * width + x;
      total += Math.abs(2 * light[i] - light[i - 1] - light[i + 1]);
      counted += 1;
    }
  }
  return counted > 0 && total / counted < 2.7;
}

export async function checkPhoto(file: Buffer): Promise<PhotoCheck> {
  const { data, info } = await sharp(file)
    .rotate()
    .resize(320, 320, { fit: 'inside', withoutEnlargement: true })
    .removeAlpha()
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const light = new Float32Array(width * height);
  for (let i = 0; i < light.length; i += 1) {
    const at = i * channels;
    light[i] = 0.3 * data[at] + 0.59 * data[at + 1] + 0.11 * data[at + 2];
  }

  const rows = new Array<number>(height).fill(0);
  const columns = new Array<number>(width).fill(0);
  let sharpDots = 0;
  let flatDots = 0;
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x;
      const detail = Math.abs(4 * light[i] - light[i - 1] - light[i + 1] - light[i - width] - light[i + width]);
      rows[y] += detail / width;
      columns[x] += detail / height;
      if (detail > 90) sharpDots += 1;
      if (detail < 2) flatDots += 1;
    }
  }
  const h = sharpPart(rows.slice(2, -2));
  const w = sharpPart(columns.slice(2, -2));
  const sharpShare = sharpDots / light.length;
  const flatShare = flatDots / light.length;

  // แถบกรมท่าเรียบด้านล่าง = หน้าปกที่ระบบหลังบ้านประกอบไว้
  let navy = 0;
  let counted = 0;
  for (let y = Math.floor(height * 0.84); y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const at = (y * width + x) * channels;
      counted += 1;
      if (data[at + 2] > data[at] + 35 && data[at + 2] > data[at + 1] + 25 && data[at] < 60 && data[at + 1] < 80) navy += 1;
    }
  }

  const ratio = (width * w) / (height * h);
  // ใบปลิวเป็นแนวตั้งสัดส่วน A4 (0.71) ส่วนรูปถ่ายแนวตั้งจากมือถือเป็น 0.75 หรือ 0.56
  const flyer = (ratio > 0.62 && ratio < 0.73)
    || sharpShare > 0.17
    || (flatShare > 0.55 && sharpShare > 0.045)
    || navy / counted > 0.6;
  // ตัด 2% พอ หัวข้อบนใบปลิวมักชิดขอบ
  const keepHeight = h === 1 && flyer && w < 1 && hasThinTopBar(light, width, height, w) ? 0.96 : h;
  return {
    flyer,
    ratio: ratio * (h / keepHeight),
    keep: {
      ...(w < 1 ? { w: Number(w.toFixed(2)) } : {}),
      ...(keepHeight < 1 ? { h: Number(keepHeight.toFixed(2)) } : {}),
    },
  };
}
