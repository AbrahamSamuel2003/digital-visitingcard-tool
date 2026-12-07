import { HeroStory } from "@/components/marketing/hero-story";
import { FeaturesSection } from "@/components/marketing/features";
import { ProductDemo } from "@/components/marketing/product-demo";
import { AboutSection } from "@/components/marketing/about";
import { FinalCta } from "@/components/marketing/final-cta";

export default function LandingPage() {
  return (
    <>
      <HeroStory />
      <FeaturesSection />
      <ProductDemo />
      <AboutSection />
      <FinalCta />
    </>
  );
}
