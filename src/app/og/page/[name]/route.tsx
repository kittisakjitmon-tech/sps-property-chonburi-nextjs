import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { googleOgFont } from '@/lib/ogFont';
import { ogTextImage, type OgTextImage } from '@/lib/ogText';
import { SHARE_PAGES, type SharePage } from '@/lib/shareImage';

/** รูปตอนแชร์ของหน้าหลัก 1200×630 สร้างครั้งเดียวตอน build: รูปบ้านซ้าย ชื่อหน้าขวา */
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(SHARE_PAGES).map((name) => ({ name }));
}

const WIDTH = 1200;
const HEIGHT = 630;
const PHOTO_WIDTH = 610;
const PADDING = 52;
const TEXT_WIDTH = WIDTH - PHOTO_WIDTH - PADDING * 2;

function Text({ image, style }: { image: OgTextImage; style?: React.CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={image.src} width={image.width} height={image.height} style={style} alt="" />;
}

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const page = SHARE_PAGES[name as SharePage];
  if (!page) return new Response('Not found', { status: 404 });

  const [regular, bold, file] = await Promise.all([
    googleOgFont('Prompt', 400),
    googleOgFont('Prompt', 600),
    readFile(path.join(process.cwd(), 'public/home', page.photo)),
  ]);
  // ตัวเรนเดอร์ของ next/og ไม่รองรับ WebP
  const photo = await sharp(file).resize(PHOTO_WIDTH, HEIGHT, { fit: 'cover' }).jpeg({ quality: 86 }).toBuffer();

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', backgroundColor: '#2142e7' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/jpeg;base64,${photo.toString('base64')}`} width={PHOTO_WIDTH} height={HEIGHT} alt="" />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: PADDING }}>
          <Text image={ogTextImage(bold, 'SPS Property Solution', { size: 28, color: '#ffc93c', maxWidth: TEXT_WIDTH })} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {page.title.split('\n').map((line) => <Text key={line} image={ogTextImage(bold, line, { size: 56, color: 'white', maxWidth: TEXT_WIDTH, lineHeight: 1.42 })} />)}
            <Text image={ogTextImage(regular, page.note, { size: 28, color: 'white', maxWidth: TEXT_WIDTH, maxLines: 2, lineHeight: 1.5 })} style={{ marginTop: 18 }} />
          </div>
          <Text image={ogTextImage(regular, 'spspropertysolution.com', { size: 24, color: 'white', maxWidth: TEXT_WIDTH })} />
        </div>
      </div>
    ),
    { width: WIDTH, height: HEIGHT },
  );
}
