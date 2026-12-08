"use client";

import dynamic from "next/dynamic";
import MouseProvider from "@/components/providers/MouseProvider";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
import LoadingScreen from "@/components/ui/LoadingScreen";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import QuotesSection from "@/components/sections/QuotesSection";
import StatsBanner from "@/components/sections/StatsBanner";
import PartnerMarquee from "@/components/sections/PartnerMarquee";
import TrendingSection from "@/components/sections/TrendingSection";
import AiDirectory from "@/components/sections/AiDirectory";
import UtilityPlayground from "@/components/sections/UtilityPlayground";
import PromptLibrary from "@/components/sections/PromptLibrary";
import LearningHub from "@/components/sections/LearningHub";
import DeveloperHub from "@/components/sections/DeveloperHub";
import BlogSection from "@/components/sections/BlogSection";
import FaqSection from "@/components/sections/FaqSection";
import Newsletter from "@/components/sections/Newsletter";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/Footer";
import Background from "@/components/Background";

const CustomCursor = dynamic(() => import("@/components/Cursor"), {
  ssr: false,
});

export default function HomeShell() {
  return (
    <MouseProvider>
      <SmoothScrollProvider>
        <LoadingScreen />
        <CustomCursor />
        <Background />
        <Navbar />
        <main>
          <Hero />
          <PartnerMarquee />
          <QuotesSection />
          <StatsBanner />
          <DeveloperHub />
          <UtilityPlayground />
          <TrendingSection />
          <AiDirectory />
          <PromptLibrary />
          <LearningHub />
          <BlogSection />
          <FaqSection />
          <Newsletter />
          <Contact />
        </main>
        <Footer />
      </SmoothScrollProvider>
    </MouseProvider>
  );
}
