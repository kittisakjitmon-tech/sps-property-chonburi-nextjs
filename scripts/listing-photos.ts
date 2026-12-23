/**
 * สร้าง src/data/listing-photos.json: รูปบ้านจริงที่จะใช้บนการ์ดของแต่ละประกาศ
 * รัน: node scripts/listing-photos.ts   (อ่านเฉพาะข้อมูลสาธารณะ ไม่แก้ข้อมูลใด ๆ)
 * ประกาศที่ลงใหม่หลังจากนี้เว็บตรวจเอง ไม่จำเป็นต้องรันซ้ำ
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

// ให้ Node อ่านไฟล์ของเว็บที่ import แบบไม่ใส่นามสกุลได้โดยตรง
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.endsWith('.json')) return { ...next(specifier, { ...context, importAttributes: { type: 'json' } }), importAttributes: { type: 'json' } };
    if (specifier.startsWith('.') && context.parentURL) {
      const file = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(fileURLToPath(file))) return next(file.href, context);
    }
    return next(specifier, context);
  },
});

for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
  const match = line.match(/^(NEXT_PUBLIC_[A-Z_0-9]+)="?([^"]*)/);
  if (match) process.env[match[1]] ??= match[2];
}

type Value = { stringValue?: string; arrayValue?: { values?: Value[] } };
type Doc = { name: string; fields?: Record<string, Value> };

async function main() {
  const { pickPhotos } = await import('../src/lib/listingPhotos');
  const base = `https://firestore.googleapis.com/v1/projects/${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}/databases/(default)/documents/public_properties`;
  const docs: Doc[] = [];
  let page = '';
  do {
    const query = new URLSearchParams([['pageSize', '300'], ['key', process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? ''], ['mask.fieldPaths', 'coverImageUrl'], ['mask.fieldPaths', 'images'], ...(page ? [['pageToken', page]] : [])]);
    const body = await (await fetch(`${base}?${query}`)).json() as { documents?: Doc[]; nextPageToken?: string };
    docs.push(...(body.documents ?? []));
    page = body.nextPageToken ?? '';
  } while (page);

  const result: Record<string, unknown> = {};
  const failed: string[] = [];
  const queue = [...docs];
  await Promise.all(Array.from({ length: 24 }, async () => {
    for (let doc = queue.pop(); doc; doc = queue.pop()) {
      const id = doc.name.split('/').pop() as string;
      try {
        result[id] = await pickPhotos({
          id,
          coverImageUrl: doc.fields?.coverImageUrl?.stringValue,
          images: doc.fields?.images?.arrayValue?.values?.flatMap((value) => value.stringValue ?? []),
        });
      } catch { failed.push(id); }
    }
  }));
  const sorted = Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync('src/data/listing-photos.json', `{\n${Object.entries(sorted).map(([id, value]) => `${JSON.stringify(id)}:${JSON.stringify(value)}`).join(',\n')}\n}\n`);
  console.log('listings', docs.length, 'written', Object.keys(sorted).length, 'failed', failed.length, failed.slice(0, 5));
}

void main();
