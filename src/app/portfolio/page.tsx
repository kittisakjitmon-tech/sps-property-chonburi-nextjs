"use client";

import PageHero from '@/components/PageHero';
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {
  MessageCircle,
  Mail,
  MapPin,
  Star,
  Users,
  Clock,
  Shield,
  Zap,
  CheckCircle,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";
import Link from "next/link";
import { getPortfolioItems, PortfolioItem } from "@/lib/firestore";

// Animation Hook
function useInView(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        }
      },
      { threshold }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isInView };
}

// Animated Section Component
function AnimatedSection({
  children,
  className = "",
  delay = 0
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const { ref, isInView } = useInView(0.1);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${className}`}
      style={{
        opacity: isInView ? 1 : 0,
        transform: isInView ? 'translateY(0)' : 'translateY(40px)',
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

// Staggered Animation for Grid Items
function StaggeredGrid({
  children,
  className = ""
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { ref, isInView } = useInView(0.1);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isInView ? 1 : 0,
        transition: 'opacity 0.5s ease',
      }}
    >
      {children}
    </div>
  );
}

// Sample Portfolio Data
const portfolioData = [
  {
    id: 1,
    title: "โอนบ้านเดี่ยว ชลบุรี",
    category: "บ้านเดี่ยว",
    location: "ชลบุรี",
    image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800",
    year: 2025,
    description: "โอนกรรมสิทธิ์บ้านเดี่ยว 2 ชั้น พร้อมสวน",
  },
  {
    id: 2,
    title: "โอนคอนโด บางนา",
    category: "คอนโด",
    location: "บางนา",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
    year: 2025,
    description: "โอนคอนโด High Rise 1 ห้องนอน",
  },
  {
    id: 3,
    title: "โอนทาวน์เฮ้าส์ พัทยา",
    category: "ทาวน์เฮ้าส์",
    location: "พัทยา",
    image: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800",
    year: 2025,
    description: "โอนทาวน์เฮ้าส์ 3 ชั้น ใกล้หาด",
  },
  {
    id: 4,
    title: "โอนที่ดิน ระยอง",
    category: "ที่ดิน",
    location: "ระยอง",
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800",
    year: 2024,
    description: "โอนที่ดิน 5 ไร่ สำหรับพัฒนาอสังหา",
  },
  {
    id: 5,
    title: "โอนบ้าน สมุทรปราการ",
    category: "บ้านเดี่ยว",
    location: "สมุทรปราการ",
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800",
    year: 2024,
    description: "โอนบ้านจัดสรร ใหม่ 100%",
  },
  {
    id: 6,
    title: "โอนคอนโด พัทยา",
    category: "คอนโด",
    location: "พัทยา",
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
    year: 2024,
    description: "โอนคอนโด Sea View 2 ห้องนอน",
  },
  {
    id: 7,
    title: "โอนอพาร์ตเมนต์ ศรีราชา",
    category: "อพาร์ตเมนต์",
    location: "ศรีราชา",
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800",
    year: 2024,
    description: "โอนอพาร์ตเมนต์ 10 ยูนิต",
  },
  {
    id: 8,
    title: "โอนที่ดิน ฉะเชิงเทรา",
    category: "ที่ดิน",
    location: "ฉะเชิงเทรา",
    image: "https://images.unsplash.com/photo-1628624747186-a941c476b7ef?w=800",
    year: 2024,
    description: "โอนที่ดิน 10 ไร่ เกษตรกรรม",
  },
  {
    id: 9,
    title: "โอนบ้านเดี่ยว ระยอง",
    category: "บ้านเดี่ยว",
    location: "ระยอง",
    image: "https://images.unsplash.com/photo-1599427303058-f04cbcf4756f?w=800",
    year: 2024,
    description: "โอนบ้านพร้อมที่จอดรถ 2 คัน",
  },
  {
    id: 10,
    title: "โอนคอนโด บางลำภาร่วม",
    category: "คอนโด",
    location: "บางลำภาร่วม",
    image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
    year: 2024,
    description: "โอนคอนโดใจกลางเมือง",
  },
  {
    id: 11,
    title: "โอนทาวน์เฮ้าส์ ชลบุรี",
    category: "ทาวน์เฮ้าส์",
    location: "ชลบุรี",
    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800",
    year: 2023,
    description: "โอนทาวน์เฮ้าส์ มือ 2 พร้อมอยู่",
  },
  {
    id: 12,
    title: "โอนที่ดิน สัตหีบ",
    category: "ที่ดิน",
    location: "สัตหีบ",
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800",
    year: 2023,
    description: "โอนที่ดินติดถนน ใกล้ชายหาด",
  },
];

const categories = ["ทั้งหมด", "บ้านเดี่ยว", "คอนโด", "ทาวน์เฮ้าส์", "ที่ดิน", "อพาร์ตเมนต์"];

const testimonials = [
  {
    name: "คุณธนา สุขเกษม",
    location: "อมตะ ชลบุรี",
    review: "โอนบ้านเสร็จเร็วมาก ใช้เวลาพิจารณาแค่ 3 วัน ทีมงานเป็นมืออาชีพ ช่วยดูแลเอกสารทุกอย่างจนโอนสำเร็จ ตอนนี้อยู่บ้านใหม่แล้ว ดีใจมากครับ!",
    rating: 5,
    avatar: "ธ",
    job: "พนักงานบริษัท อมตะ",
  },
  {
    name: "คุณพิมพ์ใจ วงศ์สกุล",
    location: "ศรีราชา",
    review: "ตอนแรกกังวลเรื่องสัญญาและภาษีมาก แต่ทีมงานอธิบายให้เข้าใจตั้งแต่ต้น ช่วยจัดการทุกอย่างจนโอนเสร็จสมบูรณ์ แนะนำให้เพื่อนๆ เลยค่ะ",
    rating: 5,
    avatar: "พ",
    job: "ครูโรงเรียนเอกชน ศรีราชา",
  },
  {
    name: "คุณสมชาย รักดี",
    location: "พานทอง",
    review: "บริการดีมาก โอนคอนโดให้ลูก ทีมงานสุภาพ เป็นมิตร ตอบคำถามรวดเร็ว ค่าใช้จ่ายชัดเจน ไม่มีค่าใช้จ่ายแอบแฝง ประทับใจมากครับ",
    rating: 5,
    avatar: "ส",
    job: "ผู้จัดการโรงงาน พานทอง",
  },
  {
    name: "คุณวิไล พันธุ์สุข",
    location: "ชลบุรี",
    review: "ซื้อบ้านมือ 2 ผ่านการโอนกับทีมงานที่นี่ ช่วยตรวจสอบสถานะทางการเงินให้ด้วย ทำให้มั่นใจว่าไม่มีปัญหา บริการดีเยี่ยมมากค่ะ",
    rating: 5,
    avatar: "ว",
    job: "แม่บ้าน ชลบุรี",
  },
];

const areas = ["ทั้งหมด", "อมตะ", "ชลบุรี", "ศรีราชา", "พานทอง"];

// Counter Animation Hook
function useCounter(end: number, duration: number = 2000, start: number = 0) {
  const [count, setCount] = useState(start);
  const [hasStarted, setHasStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted) {
          setHasStarted(true);
        }
      },
      { threshold: 0.5 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [hasStarted]);

  useEffect(() => {
    if (!hasStarted) return;

    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easeOut * (end - start) + start));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [hasStarted, end, duration, start]);

  return { count, ref };
}

// Animated Counter Component
function AnimatedCounter({ end, suffix = "", duration = 2000 }: { end: number; suffix?: string; duration?: number }) {
  const { count, ref } = useCounter(end, duration);

  return (
    <div ref={ref} className="font-bold text-4xl">
      {count}{suffix}
    </div>
  );
}

// Gallery Item Type (for display)
interface GalleryItem {
  id: string;
  image: string;
  title?: string;
  location?: string;
  category?: string;
  year?: number;
  description?: string;
}

// Simple Lightbox Component
function SimpleLightbox({
  isOpen,
  onClose,
  items,
  currentIndex,
  setCurrentIndex
}: {
  isOpen: boolean;
  onClose: () => void;
  items: GalleryItem[];
  currentIndex: number;
  setCurrentIndex: (idx: number) => void;
}) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") setCurrentIndex(Math.max(0, currentIndex - 1));
      if (e.key === "ArrowRight") setCurrentIndex(Math.min(items.length - 1, currentIndex + 1));
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [isOpen, currentIndex, items.length, onClose, setCurrentIndex]);

  if (!isOpen || !items[currentIndex]) return null;

  const item = items[currentIndex];

  return (
    <div className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center animate-fadeIn">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all hover:scale-110"
      >
        <X className="h-6 w-6" />
      </button>

      <button
        onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
        disabled={currentIndex === 0}
        className="absolute left-4 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all hover:scale-110 disabled:opacity-30"
      >
        <ChevronLeft className="h-8 w-8" />
      </button>
      <button
        onClick={() => setCurrentIndex(Math.min(items.length - 1, currentIndex + 1))}
        disabled={currentIndex === items.length - 1}
        className="absolute right-4 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all hover:scale-110 disabled:opacity-30"
      >
        <ChevronRight className="h-8 w-8" />
      </button>

      <div className="relative w-full max-w-5xl h-[70vh] mx-16 animate-scaleIn">
        <Image
          src={item.image}
          alt={String(item.title || "ผลงานโอนบ้าน")}
          fill
          className="object-contain"
          sizes="100vw"
        />
      </div>

      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 animate-slideUp">
        <div className="max-w-5xl mx-auto">
          <h3 className="text-white text-xl font-bold">{item.title || "ผลงานโอนบ้าน"}</h3>
          <p className="text-white/80 flex items-center gap-2 mt-1">
            <MapPin className="h-4 w-4" />
            {item.location} • {item.category} • {item.year}
          </p>
          <p className="text-white/70 mt-2">{item.description}</p>
          <p className="text-white/50 text-sm mt-2">{currentIndex + 1} / {items.length}</p>
        </div>
      </div>
    </div>
  );
}

export default function PortfolioPage() {
  const [selectedCategory, setSelectedCategory] = useState("ทั้งหมด");
  const [selectedArea, setSelectedArea] = useState("ทั้งหมด");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPortfolio() {
      try {
        const items = await getPortfolioItems();
        setPortfolioItems(items);
      } catch (error) {
        console.error("Error fetching portfolio:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchPortfolio();
  }, []);

  const filteredData = portfolioItems
    .filter((item) => {
      const categoryMatch = selectedCategory === "ทั้งหมด" || item.category === selectedCategory;
      const areaMatch = selectedArea === "ทั้งหมด" || item.location === selectedArea;
      return categoryMatch && areaMatch;
    })
    .map((item) => ({
      ...item,
      image: item.imageUrl,
      year: item.createdAt ? new Date((item.createdAt as any).seconds ? (item.createdAt as any).seconds * 1000 : Date.now()).getFullYear() : 2024,
    }));

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
  };

  return (
    <div className="min-h-screen bg-white">
      <PageHero title="ผลงานการโอนบ้าน 500+ ราย" text="บริการโอนบ้าน คอนโด ที่ดิน ในพื้นที่ อมตะ ชลบุรี ศรีราชา พานทอง" photo="/home/banner-buy.webp">
        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={() => document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' })} className="inline-flex min-h-14 items-center rounded-full bg-white px-8 text-[17px] font-semibold text-ink hover:bg-lamp">ดูผลงาน</button>
          <Link href="/contact" className="inline-flex min-h-14 items-center rounded-full bg-white/20 px-8 text-[17px] font-semibold text-white no-underline hover:bg-white/30">ปรึกษาฟรี</Link>
        </div>
      </PageHero>

      {/* Stats Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <AnimatedSection delay={0} className="text-center group">
              <div className="flex items-center justify-center gap-2 mb-2">
                <CheckCircle className="h-8 w-8 text-green-600 group-hover:scale-125 transition-transform" />
                <span className="text-4xl font-bold text-gray-900"><AnimatedCounter end={500} suffix="+" /></span>
              </div>
              <p className="text-gray-600">รายโอนสำเร็จ</p>
            </AnimatedSection>
            <AnimatedSection delay={100} className="text-center group">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Clock className="h-8 w-8 text-blue-600" />
                <span className="text-4xl font-bold text-gray-900"><AnimatedCounter end={5} suffix=" ปี" /></span>
              </div>
              <p className="text-gray-600">ประสบการณ์</p>
            </AnimatedSection>
            <AnimatedSection delay={200} className="text-center group">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Star className="h-8 w-8 text-blue-600" />
                <span className="text-4xl font-bold text-gray-900"><AnimatedCounter end={98} suffix="%" /></span>
              </div>
              <p className="text-gray-600">ลูกค้าพึงพอใจ</p>
            </AnimatedSection>
            <AnimatedSection delay={300} className="text-center group">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Shield className="h-8 w-8 text-blue-600" />
                <span className="text-4xl font-bold text-gray-900"><AnimatedCounter end={100} suffix="%" /></span>
              </div>
              <p className="text-gray-600">โอนสำเร็จ</p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Why Us Section */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <AnimatedSection className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              ทำไมต้องเลือกเรา
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              บริการโอนบ้านครบวงจร ด้วยทีมงานมืออาชีพ ประสบการณ์กว่า 5 ปี
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-8">
            <AnimatedSection delay={0}>
              <div className="bg-mist rounded-[24px] p-8 h-full">
                <div className="mb-6">
                  <Zap className="h-9 w-9 text-blue-900" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">รวดเร็ว</h3>
                <p className="text-gray-600">โอนเสร็จภายใน 7-14 วัน ไม่ต้องรอนาน</p>
              </div>
            </AnimatedSection>
            <AnimatedSection delay={100}>
              <div className="bg-mist rounded-[24px] p-8 h-full">
                <div className="mb-6">
                  <Shield className="h-9 w-9 text-blue-900" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">ถูกต้อง</h3>
                <p className="text-gray-600">เอกสารครบถ้วน ตรวจสอบได้ ปลอดภัย 100%</p>
              </div>
            </AnimatedSection>
            <AnimatedSection delay={200}>
              <div className="bg-mist rounded-[24px] p-8 h-full">
                <div className="mb-6">
                  <Users className="h-9 w-9 text-blue-900" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">ใส่ใจ</h3>
                <p className="text-gray-600">ดูแลทุกขั้นตอน ให้คำปรึกษาตลอดการทำงาน</p>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="mx-3 rounded-[36px] bg-mist py-16 sm:mx-5 md:py-24">
        <div className="max-w-7xl mx-auto px-4">
          <AnimatedSection className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              ขั้นตอนการโอน
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              ง่ายๆ เพียง 4 ขั้นตอน กับการโอนบ้านที่ไม่ยุ่งยาก
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: 1, title: "ปรึกษาฟรี", desc: "ติดต่อมาก ประเมินราคา และข้อมูลเบื้องต้น", icon: MessageCircle },
              { step: 2, title: "เตรียมเอกสาร", desc: "รวบรวมเอกสารที่จำเป็น ตรวจสอบความถูกต้อง", icon: FileText },
              { step: 3, title: "ดำเนินการโอน", desc: "นัดลงนาม จ่ายค่าประกัน โอนกรรมสิทธิ์", icon: ArrowRight },
              { step: 4, title: "เสร็จสิ้น", desc: "รับโฉนด เอกสารการโอนครบถ้วน", icon: CheckCircle },
            ].map((item, index) => (
              <AnimatedSection key={item.step} delay={index * 100}>
                <div className="relative h-full rounded-[24px] bg-white p-6">
                  <div className="absolute -top-4 left-6 flex h-9 w-9 items-center justify-center rounded-full bg-ink font-semibold text-white">
                    {item.step}
                  </div>
                  <div className="pt-4">
                    <item.icon className="h-8 w-8 text-blue-600 mb-4" />
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-gray-600 text-sm">{item.desc}</p>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Gallery Section */}
      <section id="gallery" className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <AnimatedSection className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              ผลงานที่ผ่านมา
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              รวบรวมผลงานการโอนบ้าน คอนโด ที่ดิน ทั่วภาคตะวันออก
            </p>
          </AnimatedSection>



          {/* Gallery Loading */}
          {loading && (
            <div className="flex items-center justify-center py-16">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-slate-500">กำลังโหลดผลงาน...</p>
              </div>
            </div>
          )}

          {/* Gallery Empty */}
          {!loading && filteredData.length === 0 && portfolioItems.length === 0 && (
            <AnimatedSection className="text-center py-16 bg-slate-50 rounded-2xl">
              <p className="text-gray-500 text-lg mb-2">ยังไม่มีผลงาน</p>
              <p className="text-gray-400">รูปผลงานจะแสดงหลังจากอัปโหลดในระบบ Admin</p>
            </AnimatedSection>
          )}

          {/* Gallery No Results */}
          {!loading && filteredData.length === 0 && portfolioItems.length > 0 && (
            <AnimatedSection className="text-center py-16">
              <p className="text-gray-500">ไม่พบผลงานในหมวดหมู่ที่เลือก</p>
            </AnimatedSection>
          )}

          {/* Gallery Grid */}
          {!loading && filteredData.length > 0 && (
            <StaggeredGrid className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredData.map((item, index) => (
                <div
                  key={item.id}
                  className="group relative aspect-[4/3] rounded-2xl overflow-hidden cursor-pointer bg-gray-100 hover:shadow-2xl hover:scale-105 transition-all duration-300"
                  onClick={() => openLightbox(index)}
                  style={{
                    animationDelay: `${index * 50}ms`,
                  }}
                >
                  <Image
                    src={item.image}
                    alt={item.title || "ผลงาน"}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-120"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                      <p className="font-semibold text-sm">{item.title || "ผลงาน"}</p>
                      {item.location && (
                        <p className="text-xs text-white/80 flex items-center gap-1 mt-1">
                          <MapPin className="h-3 w-3" />
                          {item.location}
                        </p>
                      )}
                    </div>
                  </div>
                  {item.category && (
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-medium text-gray-700">
                      {item.category}
                    </div>
                  )}
                </div>
              ))}
            </StaggeredGrid>
          )}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="mx-3 rounded-[36px] bg-ink py-16 sm:mx-5 md:py-24">
        <div className="max-w-7xl mx-auto px-4">
          <AnimatedSection className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              ลูกค้าพูดถึงเรา
            </h2>
            <p className="text-white/80 max-w-2xl mx-auto">
              รีวิวจากลูกค้าจริงที่ใช้บริการ
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((item, index) => (
              <AnimatedSection key={index} delay={index * 100}>
                <div className="flex h-full flex-col rounded-[24px] bg-white/10 p-6">
                  <div className="flex gap-1 mb-4">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-lamp fill-lamp" />
                    ))}
                  </div>
                  <p className="text-white/90 mb-6 flex-1 text-sm leading-relaxed">"{item.review}"</p>
                  <div className="flex items-start gap-3 pt-4 border-t border-white/10">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-lamp text-lg font-semibold text-ink">
                      {item.avatar || item.name[0]}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-white">{item.name}</p>
                      <p className="text-white/80 text-xs mb-1">{item.job}</p>
                      <p className="text-white/60 text-xs flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {item.location}
                      </p>
                    </div>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Service Areas Section */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <AnimatedSection className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              พื้นที่ให้บริการ
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              บริการโอนบ้าน ครอบคลุมพื้นที่อมตะ ชลบุรี ศรีราชา และพานทอง
            </p>
          </AnimatedSection>

          <AnimatedSection className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {[
              { name: "อมตะซิตี้", slug: "amata-city-chonburi" },
              { name: "ชลบุรี", slug: "chonburi" },
              { name: "ศรีราชา", slug: "si-racha" },
              { name: "พานทอง", slug: "phan-thong" },
            ].map((area) => (
              <Link
                key={area.slug}
                href={`/area/${area.slug}`}
                className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-mist px-4 font-medium text-ink no-underline hover:bg-ink hover:text-white"
              >
                <MapPin className="h-5 w-5" aria-hidden="true" />
                {area.name}
              </Link>
            ))}
          </AnimatedSection>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative mx-3 my-5 overflow-hidden rounded-[36px] bg-blue-900 py-16 sm:mx-5 md:py-24">
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <AnimatedSection>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              อยากโอนบ้าน? ปรึกษาฟรี!
            </h2>
            <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
              ทีมงานพร้อมให้บริการ ตอบทุกคำถาม ช่วยประเมินราคา และดำเนินการโอนให้ครบถ้วน
            </p>
          </AnimatedSection>
          <AnimatedSection delay={200} className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/contact"
              className="inline-flex min-h-14 items-center gap-2 rounded-full bg-white px-8 font-semibold text-ink no-underline hover:bg-lamp"
            >
              <Mail className="h-5 w-5" />
              ติดต่อเรา
            </Link>
          </AnimatedSection>
        </div>
      </section>

      {/* Simple Lightbox */}
      <SimpleLightbox
        isOpen={lightboxOpen}
        onClose={closeLightbox}
        items={filteredData}
        currentIndex={lightboxIndex}
        setCurrentIndex={setLightboxIndex}
      />

      {/* Global Styles for Animations */}
      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes bounceIn {
          0% { opacity: 0; transform: scale(0.3); }
          50% { transform: scale(1.05); }
          70% { transform: scale(0.9); }
          100% { opacity: 1; transform: scale(1); }
        }
        
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.5s ease forwards;
        }
        
        .animate-scaleIn {
          animation: scaleIn 0.3s ease forwards;
        }
        
        .animate-slideUp {
          animation: slideUp 0.3s ease forwards;
        }
        
        .animate-bounceIn {
          animation: bounceIn 0.8s ease forwards;
        }
        
        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease forwards;
        }
        
        .delay-200 {
          animation-delay: 200ms;
        }
        
        .delay-300 {
          animation-delay: 300ms;
        }
      `}</style>
    </div>
  );
}
