import { CheckoutProvider } from "./CheckoutProvider";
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

export function LandingPage({
  heroHeadline,
  heroSubcopy,
}: {
  heroHeadline?: string;
  heroSubcopy?: string;
}) {
  return (
    <CheckoutProvider>
      <div className="min-h-screen bg-pure-white text-deep-charcoal">
        <Navbar />
        <main>
          <HeroSection
            heroHeadline={heroHeadline}
            heroSubcopy={heroSubcopy}
          />
          <BrandPhilosophy />
          <JourneySection />
          <PersonalCoachingSection />
          <DreamBodySection />
          <CookbookSection />
          <MemberExperienceSection />
          <MeetYourCoachSection />
          <HowItWorksSection />
          <TestimonialsSection />
          <BundleSection />
          <FaqSection />
          <FinalCtaSection />
        </main>
        <Footer />
      </div>
    </CheckoutProvider>
  );
}
