"use client";

import { useState } from "react";
import type { CheckoutSelection } from "@/lib/landing-data";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { BrandPhilosophy } from "./BrandPhilosophy";
import { JourneySection } from "./JourneySection";
import { PersonalCoachingSection } from "./PersonalCoachingSection";
import { DreamBodySection } from "./DreamBodySection";
import { CookbookSection } from "./CookbookSection";
import { MemberExperienceSection } from "./MemberExperienceSection";
import { MeetYourCoachSection } from "./MeetYourCoachSection";
import { HowItWorksSection } from "./HowItWorksSection";
import { TestimonialsSection } from "./TestimonialsSection";
import { BundleSection } from "./BundleSection";
import { FaqSection } from "./FaqSection";
import { FinalCtaSection } from "./FinalCtaSection";
import { Footer } from "./Footer";
import { CheckoutSheet } from "./CheckoutSheet";

export function LandingPage() {
  const [checkoutSelection, setCheckoutSelection] =
    useState<CheckoutSelection | null>(null);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />
      <main>
        <HeroSection />
        <BrandPhilosophy />
        <JourneySection />
        <PersonalCoachingSection onSelectOffer={setCheckoutSelection} />
        <DreamBodySection onSelectOffer={setCheckoutSelection} />
        <CookbookSection onSelectOffer={setCheckoutSelection} />
        <MemberExperienceSection />
        <MeetYourCoachSection />
        <HowItWorksSection />
        <TestimonialsSection />
        <BundleSection onSelectOffer={setCheckoutSelection} />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <Footer />
      <CheckoutSheet
        selection={checkoutSelection}
        onClose={() => setCheckoutSelection(null)}
      />
    </div>
  );
}
