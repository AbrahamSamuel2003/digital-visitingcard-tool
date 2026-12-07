import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { FeaturesSection } from "@/components/marketing/features";
import { ProductDemo } from "@/components/marketing/product-demo";
import { AboutSection } from "@/components/marketing/about";
import { FinalCta } from "@/components/marketing/final-cta";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <FeaturesSection />
      <ProductDemo />
      <AboutSection />
      <FinalCta />
    </>
  );
}
