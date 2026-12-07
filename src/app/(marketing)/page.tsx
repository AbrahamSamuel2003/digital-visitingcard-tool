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
      <SectionCurveDivider topColor="#F1ECE1" bottomColor="#101A45" variant="arch" />
      <FeaturesSection />
      <SectionCurveDivider topColor="#101A45" bottomColor="#F1ECE1" variant="wave" />
      <ProductDemo />
      <SectionCurveDivider topColor="#F1ECE1" bottomColor="#101A45" variant="dip" />
      <AboutSection />
      <SectionCurveDivider topColor="#101A45" bottomColor="#1F45D8" variant="arch" />
      <FinalCta />
      <SectionCurveDivider topColor="#1F45D8" bottomColor="#070B18" variant="wave" />
    </>
  );
}
