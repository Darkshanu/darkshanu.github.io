"use client";

import dynamic from "next/dynamic";
import MouseProvider from "@/components/providers/MouseProvider";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
import LoadingScreen from "@/components/ui/LoadingScreen";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import FeaturedVideoSpotlight from "@/components/sections/FeaturedVideoSpotlight";
import DeveloperHub from "@/components/sections/DeveloperHub";
import UtilityPlayground from "@/components/sections/UtilityPlayground";
import TrendingSection from "@/components/sections/TrendingSection";
import AiDirectory from "@/components/sections/AiDirectory";
import FaqSection from "@/components/sections/FaqSection";
import Footer from "@/components/Footer";
import Background from "@/components/Background";
import AgentFloatingWidget from "@/components/AgentFloatingWidget";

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
          <FeaturedVideoSpotlight />
          <DeveloperHub />
          <UtilityPlayground />
          <TrendingSection />
          <AiDirectory />
          <FaqSection />
        </main>
        <Footer />
        <AgentFloatingWidget />
      </SmoothScrollProvider>
    </MouseProvider>
  );
}
