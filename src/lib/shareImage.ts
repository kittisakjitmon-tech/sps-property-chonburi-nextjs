/** รูปตอนแชร์ลิงก์หน้าหลักใน LINE และ Facebook (\n = ขึ้นบรรทัดใหม่) วาดโดย src/app/og/page/[name]/route.tsx */
export const SHARE_PAGES = {
  home: { photo: 'banner-estate.webp', title: 'ขายบ้าน คอนโด\nใกล้อมตะซิตี้\nชลบุรี', note: 'ซื้อ เช่า ผ่อนตรง และปรึกษาสินเชื่อ' },
  properties: { photo: 'banner-zones.webp', title: 'บ้านและคอนโด\nชลบุรี\nและภาคตะวันออก', note: 'เลือกตามทำเล ประเภท และงบประมาณ' },
  loan: { photo: 'banner-debt.webp', title: 'คำนวณสินเชื่อบ้าน\nและปรึกษารวมหนี้', note: 'ดูค่างวดเบื้องต้นได้ทันที' },
  contact: { photo: 'banner-buy.webp', title: 'นัดชมบ้าน\nและปรึกษา\nอสังหาริมทรัพย์', note: 'ทีมงานพร้อมตอบตลอด 24 ชั่วโมง' },
  post: { photo: 'banner-agent.webp', title: 'ฝากขาย ให้เช่า\nบ้านและคอนโด\nชลบุรี', note: 'ลงประกาศฟรี' },
  portfolio: { photo: 'banner-buy.webp', title: 'ผลงานซื้อขาย\nและโอนบ้าน\nชลบุรี', note: 'บ้าน คอนโด และที่ดิน' },
  blogs: { photo: 'banner-rental.webp', title: 'บทความซื้อบ้าน\nเช่า และสินเชื่อ', note: 'อ่านก่อนตัดสินใจซื้อบ้านในชลบุรี' },
} as const;

export type SharePage = keyof typeof SHARE_PAGES;

export const shareImages = (page: SharePage) => [{ url: `/og/page/${page}`, width: 1200, height: 630, alt: SHARE_PAGES[page].title.replace(/\n/g, ' ') }];
