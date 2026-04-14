"use client";

import { motion } from "framer-motion";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { FeaturesSection } from "@/components/home/FeaturesSection";
import { HeroSection } from "@/components/home/HeroSection";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { OutfitGenerator } from "@/components/outfit/OutfitGenerator";
import { WardrobeSection } from "@/components/wardrobe/WardrobeSection";

export default function Home() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <Navbar />
      <main className="pt-20">
        <HeroSection />
        <OutfitGenerator />
        <FeaturesSection />
        <WardrobeSection />
        <HowItWorks />
      </main>
      <Footer />
      <ChatWidget />
    </motion.div>
  );
}
