import {
  collection,
  doc,
  getDoc,
  getDocs,
  getCountFromServer,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  serverTimestamp,
  onSnapshot,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

// Re-export Timestamp for convenience
export { Timestamp };
import { db, storage } from "./firebase";
import { maskPricesInText } from "./priceFormat";

// Types
export interface Property {
  id: string;
  title?: string;
  slug?: string;
  price: number;
  propertyType?: string;
  type?: string; // Same as propertyType in some cases
  bedrooms?: number;
  bathrooms?: number;
  area: number;
  areaSqWa?: number;
  location: string | { subDistrict?: string; district?: string; province?: string } | null;
  district?: string;
  province: string;
  images: string[];
  coverImageUrl?: string;
  status: "available" | "sold" | "pending";
  // Location coordinates (for map)
  lat?: number;
  lng?: number;
  // Google Maps link (full URL, embed URL, or short link)
  mapUrl?: string;
  // Location details
  address?: string;
  locationText?: string;
  featured?: boolean;
  createdAt?: Timestamp | number;
  updatedAt?: Timestamp;
  // Listing type
  listingType?: 'sale' | 'rent';
  isRental?: boolean;
  subListingType?: string;
  directInstallment?: boolean;
  // Property details
  propertyCondition?: string;
  availability?: string;
  hotDeal?: boolean;
  showPrice?: boolean;
  description?: string;
  // หลายทำเล / หลายแบบบ้าน (ทรัพย์เดียว) — ช่องหลักด้านบนคือทำเล/แบบแรก และ price/priceMax คือช่วงของทุกแบบ
  priceMax?: number | null;
  locationDisplay?: string;
  locations?: import('./propertyGroups').PropertyLocationItem[] | null;
  variants?: import('./propertyGroups').PropertyVariantItem[] | null;
  types?: string[] | null;
  // Agent
  agentContact?: {
    name?: string;
    phone?: string;
    lineId?: string;
  };
}

// Helper to get location string
export function getLocationString(location: Property["location"]): string {
  if (typeof location === "string") return location;
  if (!location) return "";
  const parts = [location.subDistrict, location.district, location.province].filter(Boolean);
  return parts.join(", ");
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  content: string;
  images: string[];
  youtubeUrl?: string;
  authorId?: string;
  authorName?: string;
  published?: boolean;
  featured?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PopularLocation {
  id: string;
  displayName: string;
  district?: string;
  province: string;
  imageUrl?: string;
  isActive?: boolean;
  order?: number;
}

export interface HomepageSection {
  id: string;
  title: string;
  subtitle?: string;
  type: "manual" | "query";
  propertyIds?: string[];
  criteria?: Record<string, any>;
  isActive?: boolean;
  order?: number;
  isHighlighted?: boolean;
  isBlinking?: boolean;
  titleColor?: string;
}

// Helper function to convert Firestore timestamp to Date
export function toDate(timestamp?: Timestamp): Date | undefined {
  if (!timestamp) return undefined;
  return timestamp.toDate();
}

// Helper function to convert all timestamps in an object to ISO strings for client components
export function serializeProperty<T extends Record<string, any>>(data: T): T {
  const result = { ...data } as Record<string, any>;
  for (const key in result) {
    const value = result[key];
    if (value && typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
      // It's a Firestore Timestamp
      result[key] = (value as Timestamp).toDate().toISOString();
    } else if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
      result[key] = serializeProperty(value);
    }
  }
  return result as T;
}

/** แปลงเอกสารทรัพย์สำหรับหน้าเว็บ: ปิดราคาที่พิมพ์ไว้ในชื่อ รายละเอียด และชื่อแบบบ้าน */
export function toPublicProperty(data: Record<string, any>): Property {
  const property = serializeProperty(data) as Property;
  const variants = Array.isArray(property.variants) ? property.variants : null;
  const prices = [property.price, property.priceMax, ...(variants ?? []).flatMap((v) => [v.price, v.priceMax])]
    .map((price) => (price == null ? null : Number(price)));
  const mask = (text: string) => maskPricesInText(text, prices);
  return {
    ...property,
    ...(property.title ? { title: mask(property.title) } : {}),
    ...(property.description ? { description: mask(property.description) } : {}),
    ...(variants ? { variants: variants.map((v) => (v.label ? { ...v, label: mask(v.label) } : v)) } : {}),
  };
}

// ─── Properties ───────────────────────────────────────────────────────────────

export async function getPropertiesOnce(includeHidden = false, throwOnError = false): Promise<Property[]> {
  try {
    const propertiesRef = collection(db, "properties");
    const q = includeHidden
      ? query(propertiesRef, orderBy("createdAt", "desc"))
      : query(
          propertiesRef,
          where("status", "==", "available"),
          orderBy("createdAt", "desc")
        );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) =>
      toPublicProperty({
        id: doc.id,
        ...doc.data(),
      })
    ) as Property[];
  } catch (error) {
    console.error("Error fetching properties:", error);
    if (throwOnError) throw error;
    return [];
  }
}

/** ดึงเฉพาะทรัพย์ล่าสุด (ไม่ดึงทั้ง collection) — ใช้กับหน้าแรก/ส่วนแนะนำ */
export async function getRecentProperties(limitCount = 6): Promise<Property[]> {
  try {
    const q = query(
      collection(db, "properties"),
      where("status", "==", "available"),
      orderBy("createdAt", "desc"),
      limit(limitCount)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) =>
      toPublicProperty({
        id: doc.id,
        ...doc.data(),
      })
    ) as Property[];
  } catch (error) {
    console.error("Error fetching recent properties:", error);
    return [];
  }
}

/** นับจำนวนทรัพย์ที่ประกาศอยู่ โดยไม่ดึงเอกสารทั้งหมด (aggregation query) */
export async function getPropertiesCount(): Promise<number> {
  try {
    const q = query(collection(db, "properties"), where("status", "==", "available"));
    const snapshot = await getCountFromServer(q);
    return snapshot.data().count;
  } catch (error) {
    console.error("Error counting properties:", error);
    return 0;
  }
}

/** รายการทรัพย์สำหรับหน้า listing — cache ใน memory 60 วินาที ลด Firestore reads ต่อ request */
const LISTING_CACHE_TTL_MS = 60_000;
let listingCache: { data: Property[]; expiresAt: number } | null = null;

export async function getPropertiesForListing(forceRefresh = false): Promise<Property[]> {
  if (!forceRefresh && listingCache && listingCache.expiresAt > Date.now()) {
    return listingCache.data;
  }
  const data = await getPropertiesOnce(true, true);
  listingCache = { data, expiresAt: Date.now() + LISTING_CACHE_TTL_MS };
  return data;
}

export async function getPropertyById(id: string): Promise<Property | null> {
  try {
    const docRef = doc(db, "properties", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return toPublicProperty({ id: docSnap.id, ...docSnap.data() }) as Property;
  } catch (error) {
    console.error("Error fetching property:", error);
    return null;
  }
}

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  try {
    const propertiesRef = collection(db, "properties");
    const q = query(propertiesRef, where("slug", "==", slug), limit(1));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const doc = snapshot.docs[0];
    return toPublicProperty({ id: doc.id, ...doc.data() });
  } catch (error) {
    console.error("Error fetching property by slug:", error);
    return null;
  }
}

export async function getFeaturedProperties(limitCount = 4): Promise<Property[]> {
  try {
    const propertiesRef = collection(db, "properties");
    // Fetch available properties and filter featured in JS
    // This avoids needing a composite index for status + featured
    const q = query(
      propertiesRef,
      where("status", "==", "available"),
      orderBy("createdAt", "desc"),
      limit(200)
    );
    const snapshot = await getDocs(q);
    const allProperties = snapshot.docs.map((doc) =>
      toPublicProperty({
        id: doc.id,
        ...doc.data(),
      })
    ) as Property[];

    // Filter featured properties in JavaScript
    return allProperties
      .filter((p) => p.featured === true)
      .slice(0, limitCount);
  } catch (error) {
    console.error("Error fetching featured properties:", error);
    return [];
  }
}

// ─── Blogs ─────────────────────────────────────────────────────────────────

/** Published blogs, newest first. Omit `limitCount` to fetch all of them. */
export async function getBlogsOnce(limitCount?: number): Promise<Blog[]> {
  try {
    const blogsRef = collection(db, "blogs");
    const constraints = [
      where("published", "==", true),
      orderBy("createdAt", "desc"),
      ...(limitCount ? [limit(limitCount)] : []),
    ];
    const q = query(blogsRef, ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) =>
      serializeProperty({
        id: doc.id,
        ...doc.data(),
      })
    ) as Blog[];
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return [];
  }
}

export async function getFeaturedBlogs(limitCount = 4): Promise<Blog[]> {
  try {
    const blogsRef = collection(db, "blogs");
    // Note: Old project uses `isFeatured` field
    const q = query(
      blogsRef,
      where("published", "==", true),
      where("isFeatured", "==", true),
      orderBy("createdAt", "desc"),
      limit(limitCount)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Blog[];
  } catch (error) {
    console.error("Error fetching featured blogs:", error);
    return [];
  }
}

export async function getBlogBySlug(slug: string): Promise<Blog | null> {
  try {
    const blogsRef = collection(db, "blogs");
    const q = query(blogsRef, where("slug", "==", slug), limit(1));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() } as Blog;
  } catch (error) {
    console.error("Error fetching blog by slug:", error);
    return null;
  }
}

export async function getBlogById(id: string): Promise<Blog | null> {
  try {
    const docRef = doc(db, "blogs", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return serializeProperty({ id: docSnap.id, ...docSnap.data() }) as Blog;
  } catch (error) {
    console.error("Error fetching blog by id:", error);
    return null;
  }
}

// ─── Popular Locations ───────────────────────────────────────────────────────

export async function getPopularLocationsOnce(): Promise<PopularLocation[]> {
  try {
    const locationsRef = collection(db, "popular_locations");
    const q = query(
      locationsRef,
      where("isActive", "==", true),
      orderBy("order", "asc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as PopularLocation[];
  } catch (error) {
    console.error("Error fetching popular locations:", error);
    return [];
  }
}

// ─── Homepage Sections ────────────────────────────────────────────────────────

export async function getHomepageSectionsOnce(): Promise<HomepageSection[]> {
  try {
    const sectionsRef = collection(db, "homepage_sections");
    const q = query(
      sectionsRef,
      where("isActive", "==", true),
      orderBy("order", "asc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as HomepageSection[];
  } catch (error) {
    console.error("Error fetching homepage sections:", error);
    return [];
  }
}

// ─── Hero Slides ──────────────────────────────────────────────────────────────

export interface HeroSlide {
  id: string;
  imageUrl?: string;
  image?: string;
  url?: string;
  order?: number;
  isActive?: boolean;
}

export async function getHeroSlidesOnce(): Promise<HeroSlide[]> {
  try {
    // Get all hero slides and sort in JavaScript (like old project)
    const slidesRef = collection(db, "hero_slides");
    const snapshot = await getDocs(slidesRef);
    const slides = snapshot.docs.map((doc) =>
      serializeProperty({
        id: doc.id,
        ...doc.data(),
      })
    ) as HeroSlide[];

    // Sort by order field
    return slides.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    console.error("Error fetching hero slides:", error);
    return [];
  }
}

// ─── Filter Helpers ───────────────────────────────────────────────────────────

export function filterPropertiesByCriteria(
  properties: Property[],
  criteria: Record<string, any>
): Property[] {
  return properties.filter((property) => {
    // Budget filter
    if (criteria.budgetMin && property.price < criteria.budgetMin) return false;
    if (criteria.budgetMax && property.price > criteria.budgetMax) return false;

    // Property type filter
    if (criteria.propertyType && property.propertyType !== criteria.propertyType)
      return false;

    // Bedrooms filter
    if (criteria.bedrooms && property.bedrooms != null && property.bedrooms < criteria.bedrooms) return false;

    // Location filter
    if (criteria.province && property.province !== criteria.province) return false;

    return true;
  });
}

// ─── Appointments ─────────────────────────────────────────────────────────────

export async function createAppointment(data: {
  type: 'Customer' | 'Agent';
  contactName: string;
  tel: string;
  date: string;
  time: string;
  propertyId: string;
  propertyTitle: string;
  agentName?: string;
}): Promise<void> {
  try {
    const appointmentsRef = collection(db, "appointments");
    await addDoc(appointmentsRef, {
      ...data,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error creating appointment:", error);
    throw error;
  }
}

// ─── Property Views Tracking ─────────────────────────────────────────────────

export async function recordPropertyView(data: {
  propertyId: string;
  type?: string;
}): Promise<void> {
  try {
    const viewsRef = collection(db, "property_views");
    await addDoc(viewsRef, {
      ...data,
      viewedAt: serverTimestamp(),
    });
  } catch (error) {
    // Silently fail - tracking is non-critical
    console.error("Error recording property view:", error);
  }
}

// ─── Share Links ─────────────────────────────────────────────────────────────

export async function createOrReuseShareLink(data: {
  propertyId: string;
  createdBy: string;
  ttlHours: number;
}): Promise<{ id: string }> {
  // For now, create a simple link ID
  const linksRef = collection(db, "share_links");
  const newLink = await addDoc(linksRef, {
    ...data,
    createdAt: serverTimestamp(),
    expiresAt: new Date(Date.now() + data.ttlHours * 60 * 60 * 1000),
  });
  return { id: newLink.id };
}

// ─── Image Uploads ─────────────────────────────────────────────────────────────

/**
 * Upload a property image to Firebase Storage
 * @param {File} file - Image file to upload
 * @param {string} propertyId - Property ID
 * @returns {Promise<string>} Download URL
 */
export async function uploadPropertyImage(
  file: File,
  propertyId: string
): Promise<string> {
  const name = `properties/${propertyId}/${Date.now()}_${file.name}`;
  const storageRef = ref(storage, name);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

/**
 * Upload a pending property image to Firebase Storage
 * @param {File} file - Image file to upload
 * @param {string} pendingId - Pending property ID
 * @returns {Promise<string>} Download URL
 */
export async function uploadPendingPropertyImage(
  file: File,
  pendingId: string
): Promise<string> {
  const name = `pending_properties/${pendingId}/${Date.now()}_${file.name}`;
  const storageRef = ref(storage, name);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

// ─── Leads & Inquiries ───────────────────────────────────────────────────────

export async function createInquiry(data: {
  name: string;
  phone: string;
  message?: string;
}): Promise<void> {
  await addDoc(collection(db, "inquiries"), {
    ...data,
    read: false,
    createdAt: serverTimestamp(),
  });
}

export async function createLead(data: {
  name: string;
  phone: string;
  propertyId?: string;
  propertyTitle?: string;
  message?: string;
  source?: string;
}): Promise<void> {
  await addDoc(collection(db, "leads"), {
    ...data,
    read: false,
    contacted: false,
    createdAt: serverTimestamp(),
  });
}

// ─── Loan Requests ───────────────────────────────────────────────────────────

export async function createLoanRequest(data: {
  name: string;
  phone: string;
  occupation: string;
  monthlyIncome: number;
  monthlyDebt?: number;
  creditHistory: string;
  lineId?: string;
  additionalInfo?: string;
}): Promise<void> {
  await addDoc(collection(db, "loan_requests"), {
    ...data,
    status: "pending",
    createdAt: serverTimestamp(),
  });
}

// ─── Portfolio ────────────────────────────────────────────────────────────────

export interface PortfolioItem {
  id: string;
  imageUrl: string;
  title?: string;
  category?: string;
  description?: string;
  location?: string;
  order?: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export async function getPortfolioItems(): Promise<PortfolioItem[]> {
  const q = query(collection(db, "portfolio"), orderBy("order", "asc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as PortfolioItem[];
}

export function getPortfolioSnapshot(callback: (items: PortfolioItem[]) => void) {
  const q = query(collection(db, "portfolio"), orderBy("order", "asc"));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as PortfolioItem[];
    callback(items);
  });
}
