import { HeroStory } from "@/components/marketing/hero-story";
import { FeaturesSection } from "@/components/marketing/features";
import { ProductDemo } from "@/components/marketing/product-demo";
import { AboutSection } from "@/components/marketing/about";
import { FinalCta } from "@/components/marketing/final-cta";
import { SectionCurveDivider } from "@/components/marketing/section-curve";

export default function LandingPage() {
  return (
    <>
      <HeroStory />
      <SectionCurveDivider topColor="#F1ECE1" bottomColor="#EFF6FF" variant="arch" />
      <FeaturesSection />
      <SectionCurveDivider topColor="#EFF6FF" bottomColor="#F8FAFC" variant="wave" />
      <ProductDemo />
      <SectionCurveDivider topColor="#F8FAFC" bottomColor="#F7F3EA" variant="dip" />
      <AboutSection />
      <SectionCurveDivider topColor="#F7F3EA" bottomColor="#EFF6FF" variant="arch" />
      <FinalCta />
      <SectionCurveDivider topColor="#DBEAFE" bottomColor="#101A45" variant="wave" />
    </>
  );
}
