'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin } from "lucide-react";
import { PROPERTY_TYPE_OPTIONS } from "@/constants/propertyTypes";
import { track } from "@/lib/track";

const PRICE_RANGES = [
  { label: "ทุกราคา", min: "", max: "" },
  { label: "ไม่เกิน 1 ล้าน", min: "", max: "1000000" },
  { label: "1 - 2 ล้าน", min: "1000000", max: "2000000" },
  { label: "2 - 3 ล้าน", min: "2000000", max: "3000000" },
  { label: "3 - 5 ล้าน", min: "3000000", max: "5000000" },
  { label: "5 - 10 ล้าน", min: "5000000", max: "10000000" },
  { label: "10 ล้านขึ้นไป", min: "10000000", max: "" },
];

// Quick search locations
const QUICK_LOCATIONS = [
  { label: "ชลบุรี", value: "ชลบุรี" },
  { label: "อมตะ", value: "อมตะ" },
  { label: "พานทอง", value: "พานทอง" },
  { label: "ศรีราชา", value: "ศรีราชา" },
  { label: "บ้านบึง", value: "บ้านบึง" },
  { label: "ต่ำกว่า 2 ล้าน", value: "price-0-2000000" },
];

const TABS = [
  { id: "buy", label: "ซื้อ" },
  { id: "rent", label: "เช่า" },
  { id: "installment", label: "ผ่อนตรง" },
];

const fieldClass = "w-full min-h-[52px] px-3 rounded border border-[#DCE4F2] bg-white text-[15px] text-[#0F1B3D] focus:border-blue-900 focus:outline-none";

/** กล่องค้นหาหน้าแรก (ดีไซน์ "แบบผสม") — วางคร่อมขอบล่างของสไลด์ hero */
export default function HomeSearch() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("buy");
  const [searchQuery, setSearchQuery] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [priceRange, setPriceRange] = useState(PRICE_RANGES[0]);

  const createSearchParams = () => {
    const params = new URLSearchParams();

    if (activeTab === "buy") {
      params.set("listingType", "sale");
    } else if (activeTab === "rent") {
      params.set("listingType", "rent");
    } else if (activeTab === "installment") {
      params.set("listingType", "rent");
      params.set("subListingType", "installment_only");
    }

    return params;
  };

  const handleSearch = () => {
    const params = createSearchParams();
    const query = searchQuery.trim();
    track("search", { search_term: query || "(ตัวกรอง)", property_type: propertyType || undefined });

    if (query) params.set("q", query);
    if (propertyType) params.set("propertyType", propertyType);
    if (priceRange.min || priceRange.max) {
      params.set("priceRange", `${priceRange.min || "0"}-${priceRange.max}`);
    }

    const queryString = params.toString();
    router.push(queryString ? `/properties?${queryString}` : "/properties");
  };

  const handleQuickSearch = (value: string) => {
    const params = createSearchParams();

    if (value.startsWith("price-")) {
      const [, min = "", max = ""] = value.split("-");
      params.set("priceRange", `${min}-${max}`);
    } else {
      params.set("location", value);
    }

    const queryString = params.toString();
    router.push(queryString ? `/properties?${queryString}` : "/properties");
  };

  return (
    <div>
      <div className="bg-white border border-[#DCE4F2] rounded shadow-[0_8px_24px_rgba(15,27,61,0.08)]">
        <div role="tablist" aria-label="ประเภทการค้นหา" className="flex max-w-[480px] border-b border-[#DCE4F2]">
          {TABS.map((tab) => {
            const on = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-h-[48px] text-[15px] transition-colors ${on ? "font-semibold text-[#0F1B3D] shadow-[inset_0_-2px_0_#1E3A8A]" : "font-medium text-[#4A5878] hover:text-[#0F1B3D]"}`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <form
          className="p-4 sm:p-5 flex flex-wrap gap-3"
          onSubmit={(event) => { event.preventDefault(); handleSearch(); }}
        >
          <div className="flex-[2_1_280px] flex items-center gap-2.5 min-h-[52px] px-3.5 rounded border border-[#DCE4F2] bg-[#F2F6FF] focus-within:border-blue-900">
            <MapPin className="h-[18px] w-[18px] text-[#4A5878] shrink-0" aria-hidden="true" />
            <label htmlFor="home-search-location" className="sr-only">ค้นหาทำเล โครงการ หรือรหัสทรัพย์</label>
            <input
              id="home-search-location"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="ทำเล, โครงการ หรือรหัสทรัพย์"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-base text-[#0F1B3D] placeholder:text-[#5A6A8C]"
            />
          </div>

          <div className="flex-[1_1_160px]">
            <label htmlFor="home-property-type" className="sr-only">ประเภททรัพย์</label>
            <select id="home-property-type" value={propertyType} onChange={(event) => setPropertyType(event.target.value)} className={fieldClass}>
              <option value="">ทุกประเภท</option>
              {PROPERTY_TYPE_OPTIONS.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
            </select>
          </div>

          <div className="flex-[1_1_160px]">
            <label htmlFor="home-price-range" className="sr-only">ช่วงราคา</label>
            <select
              id="home-price-range"
              value={`${priceRange.min}-${priceRange.max}`}
              onChange={(event) => {
                const selected = PRICE_RANGES.find((range) => `${range.min}-${range.max}` === event.target.value);
                if (selected) setPriceRange(selected);
              }}
              className={fieldClass}
            >
              {PRICE_RANGES.map((range) => <option key={range.label} value={`${range.min}-${range.max}`}>{range.label}</option>)}
            </select>
          </div>

          <button type="submit" className="flex-[1_1_140px] min-h-[52px] px-6 flex items-center justify-center gap-2 rounded bg-blue-900 text-white text-base font-semibold hover:bg-blue-800 transition-colors">
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />ค้นหา
          </button>
        </form>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="ค้นหายอดนิยม">
        {QUICK_LOCATIONS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => handleQuickSearch(item.value)}
            className="min-h-[44px] px-4 inline-flex items-center rounded-full border border-[#DCE4F2] bg-white text-[15px] text-[#0F1B3D] hover:border-blue-900 hover:text-blue-900 transition-colors"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
