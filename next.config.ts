import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // เก็บรูปที่ย่อแล้ว 31 วัน (ค่าเดิม 4 ชั่วโมง) รูปที่อัปโหลดใหม่ได้ URL ใหม่เสมอ จึงไม่ค้างรูปเก่า
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
      },
      {
        protocol: "https",
        hostname: "sps-property.firebasestorage.app",
      },
    ],
  },
};

export default nextConfig;
