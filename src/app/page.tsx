"use client"; // Must be client component — useEffect for Supabase fetching avoids TypeError in local dev

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { Product } from "@/types";
import HeroSection from "@/components/home/HeroSection";
import {
  MarqueeBar,
  GenderCards,
  FeaturedProducts,
  ScentFamilyGrid,
  BrandStrip,
  Testimonials,
  InstagramTeaser,
} from "@/components/home/HomeSections";

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchFeatured = async () => {
      const supabase = getSupabase();
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("is_featured", true)
        .eq("in_stock", true)
        .order("created_at", { ascending: false })
        .limit(8);
      if (data) setFeaturedProducts(data as Product[]);
    };
    fetchFeatured();
  }, []);

  return (
    <>
      <HeroSection />
      {/* Scrolling scent notes ticker between hero and categories */}
      <MarqueeBar />
      <GenderCards />
      <FeaturedProducts products={featuredProducts} />
      <ScentFamilyGrid />
      <BrandStrip />
      <Testimonials />
      <InstagramTeaser />
    </>
  );
}
