import { loadOgFont, type OgFont } from './ogText';

const cache = new Map<string, Promise<OgFont>>();

/** ฟอนต์สำหรับวาดรูปแชร์ Google Fonts ส่งไฟล์ ttf เมื่อไม่ได้ขอด้วย User-Agent เบราว์เซอร์ — แคชไว้ในหน่วยความจำ */
export function googleOgFont(family: string, weight: number): Promise<OgFont> {
  const key = `${family}-${weight}`;
  let font = cache.get(key);
  if (!font) {
    font = (async () => {
      const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@${weight}`)).text();
      const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
      if (!src) throw new Error('font url not found');
      return loadOgFont(await (await fetch(src)).arrayBuffer());
    })();
    font.catch(() => cache.delete(key));
    cache.set(key, font);
  }
  return font;
}
