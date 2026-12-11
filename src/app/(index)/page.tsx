import LandingNav from "@/components/landing/nav";
import Hero from "@/components/landing/hero";
import { Faq, Features, FinalCta, HowItWorks, LandingFooter, Pricing } from "@/components/landing/sections";

export default function Home() {
  return (
    <>
      <LandingNav />
      <main className="overflow-x-clip bg-canvas text-ink">
        <Hero />
        <HowItWorks />
        <Features />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <LandingFooter />
    </>
  );
}
